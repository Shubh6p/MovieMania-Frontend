const RAW_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://moviemania-backend-31wk.onrender.com';
export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');

export function getAuthToken() {
  return sessionStorage.getItem('jwt_token') || '';
}

export async function apiFetch(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  return fetch(url, options);
}

export async function authFetch(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = {
    ...(options.headers || {}),
    Authorization: `Bearer ${token}`,
  };
  return apiFetch(endpoint, { ...options, headers });
}

export function buildAuthenticatedUrl(endpoint) {
  const token = getAuthToken();
  const sep = endpoint.includes('?') ? '&' : '?';
  return `${API_BASE_URL}${endpoint}${sep}token=${encodeURIComponent(token)}`;
}
