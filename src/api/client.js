const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const TOKEN_STORAGE_KEY = 'pulsewave_jwt';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export class ApiError extends Error {
  constructor(status, message, fieldErrors = null) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const message = data?.message || `Request failed with status ${response.status}`;
    throw new ApiError(response.status, message, data?.fieldErrors || null);
  }

  return data;
}

export const authApi = {
  register: (payload) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/api/auth/me'),
};

export const tracksApi = {
  trending: (source = 'all', limit = 16) =>
    request(`/api/tracks/trending?source=${encodeURIComponent(source)}&limit=${limit}`),
  search: (query, source = 'all', limit = 16) =>
    request(`/api/tracks/search?q=${encodeURIComponent(query)}&source=${encodeURIComponent(source)}&limit=${limit}`),
};

export const songsApi = {
  search: (query = 'tamil songs', limit = 20) => {
    const q = query && query.trim() ? query.trim() : 'tamil songs';
    return request(`/api/songs/search?q=${encodeURIComponent(q)}&limit=${limit}`);
  },
};

export const spotifyApi = {
  loginUrl: () => `${API_BASE}/api/spotify/login`,
  status: () => request('/api/spotify/status'),
  token: () => request('/api/spotify/token'),
  search: (query) => request(`/api/spotify/search?q=${encodeURIComponent(query)}`),
  play: (deviceId, uris) =>
    request('/api/spotify/play', { method: 'PUT', body: JSON.stringify({ deviceId, uris }) }),
  logout: () => request('/api/spotify/logout', { method: 'POST' }),
};

export const playlistsApi = {
  list: () => request('/api/playlists'),
  getOne: (id) => request(`/api/playlists/${id}`),
  create: (name) => request('/api/playlists', { method: 'POST', body: JSON.stringify({ name }) }),
  update: (id, name) => request(`/api/playlists/${id}`, { method: 'PUT', body: JSON.stringify({ name }) }),
  remove: (id) => request(`/api/playlists/${id}`, { method: 'DELETE' }),
  addTrack: (playlistId, trackId) =>
    request(`/api/playlists/${playlistId}/tracks/${trackId}`, { method: 'POST' }),
  removeTrack: (playlistId, trackId) =>
    request(`/api/playlists/${playlistId}/tracks/${trackId}`, { method: 'DELETE' }),
};

export const likesApi = {
  list: () => request('/api/likes'),
  like: (trackId) => request(`/api/likes/${trackId}`, { method: 'POST' }),
  unlike: (trackId) => request(`/api/likes/${trackId}`, { method: 'DELETE' }),
};

export const historyApi = {
  list: () => request('/api/history'),
  record: (trackId) => request('/api/history', { method: 'POST', body: JSON.stringify({ trackId }) }),
};
