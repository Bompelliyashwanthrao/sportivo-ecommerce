const { contextBridge } = require('electron');

// Expose only minimal, non-privileged desktop metadata to the renderer.
// Do NOT expose raw ipcRenderer, Node.js APIs, filesystem, or shell access.
contextBridge.exposeInMainWorld('sportivoDesktop', Object.freeze({
  isDesktop: true,
  platform: process.platform,
}));
