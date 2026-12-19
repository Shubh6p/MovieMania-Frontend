import { apiFetch, authFetch, buildAuthenticatedUrl } from './apiClient';

// Public Movie & Series APIs
export async function getMovies() {
  const res = await apiFetch('/api/movies', { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch movies');
  return res.json();
}

export async function getMovieById(id) {
  const res = await apiFetch(`/api/movies/${encodeURIComponent(id)}`);
  if (!res.ok) throw new Error('Movie not found');
  return res.json();
}

export async function getAllSeries() {
  const res = await apiFetch('/api/series');
  if (!res.ok) throw new Error('Failed to fetch series');
  return res.json();
}

export async function getSeriesById(seriesId) {
  const res = await apiFetch(`/api/series/${encodeURIComponent(seriesId)}`);
  if (!res.ok) throw new Error('Series not found');
  return res.json();
}

// Admin Authentication
export async function adminLogin(username, password) {
  const res = await apiFetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  return res.json();
}

// Admin Profile & Sessions
export async function getProfile(username) {
  const res = await authFetch(`/api/profile?username=${encodeURIComponent(username)}`);
  if (!res.ok) {
    const err = new Error('Failed to fetch profile');
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export async function getSessions() {
  const res = await authFetch('/api/sessions');
  if (!res.ok) throw new Error('Failed to fetch sessions');
  return res.json();
}

// Admin Management
export async function getAdmins() {
  const res = await authFetch('/api/admins');
  if (!res.ok) throw new Error('Failed to fetch admins');
  return res.json();
}

export async function addAdmin({ username, password, role }) {
  const res = await authFetch('/api/admins', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, role }),
  });
  return res.json();
}

export async function updateAdmin(username, payload) {
  const res = await authFetch(`/api/admins/${encodeURIComponent(username)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function deleteAdmin(username) {
  const res = await authFetch(`/api/admins/${encodeURIComponent(username)}`, {
    method: 'DELETE',
  });
  return res.json();
}

// Poster Upload (Cloudinary)
export async function uploadPoster(file) {
  const formData = new FormData();
  formData.append('poster', file);
  const res = await authFetch('/upload-poster', {
    method: 'POST',
    body: formData,
  });
  const text = await res.text();
  if (!text.startsWith('success:')) {
    throw new Error(text || 'Poster upload failed');
  }
  return text.replace('success:', '').trim();
}

// Movies CRUD
export async function addMovie(movieData) {
  const res = await authFetch('/api/movies', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(movieData),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to add movie');
  return data;
}

export async function updateMovie(id, movieData) {
  const res = await authFetch(`/update/movie/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(movieData),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(text || 'Failed to update movie');
  return text;
}

export async function deleteMovie(id, deletedBy) {
  const res = await authFetch('/api/delete/movie', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, deletedBy }),
  });
  return res.json();
}

// Series CRUD
export async function addSeries(seriesData) {
  const res = await authFetch('/api/series', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(seriesData),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to add series');
  return data;
}

export async function deleteSeries(seriesId) {
  const res = await authFetch(`/api/series/${encodeURIComponent(seriesId)}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
  });
  return res.json();
}

// Analytics
export async function getStats() {
  const res = await authFetch('/api/stats');
  if (!res.ok) throw new Error('Failed to load analytics');
  return res.json();
}

// Notifications
export async function getNotifications() {
  const res = await authFetch('/api/notifications');
  if (!res.ok) throw new Error('Failed to load notifications');
  return res.json();
}

export async function deleteNotifications(indexes) {
  const res = await authFetch('/api/notifications/delete', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ indexes }),
  });
  return res.text();
}

// Backups
export async function getBackupDownloadUrl(type) {
  if (type === 'zip') {
    return buildAuthenticatedUrl('/api/backup/zip');
  }
  return buildAuthenticatedUrl(`/api/backup/${encodeURIComponent(type)}`);
}

// AI Movie Assistant
export async function askAiRecommendations(prompt) {
  const res = await apiFetch('/api/ai/recommend', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || 'Failed to get AI recommendations');
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function getAiUsage(page = 1, limit = 10) {
  const res = await authFetch(`/api/ai/admin/usage?page=${page}&limit=${limit}`);
  if (!res.ok) throw new Error('Failed to load AI usage stats');
  return res.json();
}

export async function clearAiLogs() {
  const res = await authFetch('/api/ai/admin/logs', {
    method: 'DELETE',
  });
  return res.json();
}
