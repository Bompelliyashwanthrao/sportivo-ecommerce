const { app, BrowserWindow, Menu, net, protocol, session, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

// Configuration constants (no secrets stored in desktop client)
const APP_ID = 'com.sportivo.desktop';
const APP_TITLE = 'SPORTIVO — GEAR UP. GAME ON.';
const APP_SCHEME = 'app';
const APP_HOST = 'sportivo';
const APP_ORIGIN = `${APP_SCHEME}://${APP_HOST}`;
const PROD_API_ORIGIN = 'https://sportivo-api-1mr8.onrender.com';

const isDev = process.env.ELECTRON_DEV === 'true';
const DEV_URL = process.env.ELECTRON_START_URL || 'http://localhost:5173';
const DIST_DIR = path.join(__dirname, '..', 'frontend', 'dist');
const ICON_PATH = path.join(__dirname, 'assets', 'icon.ico');

// Register custom app:// scheme as privileged before app is ready.
// This lets React Router (BrowserRouter) and root-relative /images/... paths
// work identically to the web app without modifying React components.
protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

let mainWindow = null;

function isSafeExternalUrl(urlString) {
  try {
    const parsed = new URL(urlString);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isAllowedAppUrl(urlString) {
  try {
    const parsed = new URL(urlString);
    if (isDev) {
      const devOrigin = new URL(DEV_URL).origin;
      return parsed.origin === devOrigin;
    }
    return parsed.origin === APP_ORIGIN;
  } catch {
    return false;
  }
}

function registerAppProtocol() {
  protocol.handle(APP_SCHEME, async (request) => {
    try {
      const reqUrl = new URL(request.url);
      if (reqUrl.hostname !== APP_HOST) {
        return new Response('Forbidden', { status: 403 });
      }

      const decodedPath = decodeURIComponent(reqUrl.pathname || '/');
      const relativePath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
      const resolvedPath = path.resolve(DIST_DIR, relativePath);
      const distRoot = path.resolve(DIST_DIR);

      // Guard against directory traversal outside frontend/dist
      if (resolvedPath !== distRoot && !resolvedPath.startsWith(distRoot + path.sep)) {
        return new Response('Forbidden', { status: 403 });
      }

      let filePath = resolvedPath;
      const exists = fs.existsSync(filePath) && fs.statSync(filePath).isFile();

      // SPA fallback for client-side React Router routes (e.g. /equipment/cricket, /admin)
      if (!exists) {
        if (!path.extname(relativePath)) {
          filePath = path.join(DIST_DIR, 'index.html');
        } else {
          return new Response('Not Found', { status: 404 });
        }
      }

      const ext = path.extname(filePath).toLowerCase();
      const response = await net.fetch(pathToFileURL(filePath).toString());
      const headers = new Headers(response.headers);
      headers.set('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');

      return new Response(response.body, {
        status: response.status,
        headers,
      });
    } catch (error) {
      console.error('[SPORTIVO Desktop] Protocol error:', error.message);
      return new Response('Internal Error', { status: 500 });
    }
  });
}

function configureSessionSecurity() {
  const activeOrigin = isDev ? new URL(DEV_URL).origin : APP_ORIGIN;
  const csp = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    `img-src 'self' data: blob: https: ${APP_ORIGIN}`,
    `connect-src 'self' ${PROD_API_ORIGIN} https://fonts.googleapis.com https://fonts.gstatic.com`,
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
  ].join('; ');

  // Use a SINGLE onHeadersReceived listener (Electron replaces previous listeners
  // if registered multiple times on the same session).
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    const responseHeaders = { ...details.responseHeaders };

    // Scope CORS header adjustment strictly to the existing Render API so the
    // unmodified production backend responds cleanly to the desktop app origin.
    if (details.url.startsWith(PROD_API_ORIGIN)) {
      for (const key of Object.keys(responseHeaders)) {
        if (
          key.toLowerCase() === 'access-control-allow-origin' ||
          key.toLowerCase() === 'access-control-allow-credentials'
        ) {
          delete responseHeaders[key];
        }
      }
      responseHeaders['access-control-allow-origin'] = [activeOrigin];
      responseHeaders['access-control-allow-credentials'] = ['true'];
    } else if (!isDev && details.url.startsWith(APP_ORIGIN)) {
      // Content Security Policy for the packaged production renderer
      responseHeaders['Content-Security-Policy'] = [csp];
    }

    callback({ responseHeaders });
  });

  // Deny unnecessary permission requests (camera, microphone, geolocation, etc.)
  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
    callback(false);
  });
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    title: APP_TITLE,
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 680,
    show: false,
    backgroundColor: '#101010',
    autoHideMenuBar: true,
    icon: fs.existsSync(ICON_PATH) ? ICON_PATH : undefined,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      spellcheck: false,
    },
  });

  // Clean minimal application menu (standard Windows desktop feel)
  const menuTemplate = [
    {
      label: 'File',
      submenu: [{ role: 'quit', label: 'Exit SPORTIVO' }],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        ...(isDev ? [{ role: 'toggleDevTools' }] : []),
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Window',
      submenu: [{ role: 'minimize' }, { role: 'close' }],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(menuTemplate));

  // Keep consistent branded window title
  mainWindow.on('page-title-updated', (event) => {
    event.preventDefault();
    mainWindow.setTitle(APP_TITLE);
  });

  // Smooth startup without white flash
  mainWindow.once('ready-to-show', () => {
    if (!mainWindow.isVisible()) {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  mainWindow.webContents.once('did-finish-load', () => {
    if (mainWindow && !mainWindow.isVisible()) {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  mainWindow.webContents.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL) => {
    console.error(`[SPORTIVO Desktop] Failed to load ${validatedURL}: (${errorCode}) ${errorDescription}`);
  });

  // Block unsafe popup windows; open external http(s) links in default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isSafeExternalUrl(url) && !isAllowedAppUrl(url)) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  // Restrict top-level navigation strictly to the app origin
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!isAllowedAppUrl(url)) {
      event.preventDefault();
      if (isSafeExternalUrl(url)) {
        shell.openExternal(url);
      }
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  const startUrl = isDev ? DEV_URL : `${APP_ORIGIN}/`;
  mainWindow.loadURL(startUrl);
}

// Ensure single running desktop instance (like WhatsApp Desktop / Spotify)
const gotLock = app.requestSingleInstanceLock();

if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    app.setAppUserModelId(APP_ID);

    if (!isDev) {
      registerAppProtocol();
    }

    configureSessionSecurity();
    createMainWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
