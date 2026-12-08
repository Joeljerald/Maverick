import axios from 'axios';

const rawEnvUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

// Works whether VITE_API_URL is set as "https://api.example.com" or "https://api.example.com/api"
export const API_BASE_URL = rawEnvUrl
  ? rawEnvUrl.endsWith('/api')
    ? rawEnvUrl
    : `${rawEnvUrl}/api`
  : '/api';

export const BACKEND_ORIGIN = rawEnvUrl
  ? rawEnvUrl.replace(/\/api$/, '')
  : '';

export function resolveAssetUrl(url) {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  if (BACKEND_ORIGIN && url.startsWith('/')) {
    return `${BACKEND_ORIGIN}${url}`;
  }
  return url;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
