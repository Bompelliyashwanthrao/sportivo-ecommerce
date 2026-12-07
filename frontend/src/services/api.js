import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 8000,
});

// Attach JWT token to outgoing requests when signed in
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sportivo_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let cachedHealthPromise = null;

export const checkBackendHealth = async () => {
  if (!cachedHealthPromise) {
    cachedHealthPromise = api
      .get('/health')
      .then(({ data }) => ({
        online: true,
        dbConnected: Boolean(data.dbConnected),
        message: data.message,
      }))
      .catch(() => ({
        online: false,
        dbConnected: false,
        message: 'Backend server unreachable. Running in Frontend Demo Mode.',
      }));
  }
  return cachedHealthPromise;
};

export const isDbReady = async () => {
  const status = await checkBackendHealth();
  return status.online && status.dbConnected;
};

export default api;
