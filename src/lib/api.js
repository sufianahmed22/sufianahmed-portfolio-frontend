/** Every call to the backend goes through here. */
const BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');

const TOKEN_KEY = 'portfolio.admin.token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

async function request(path, { method = 'GET', body, auth = false, raw = false } = {}) {
  const headers = {};
  if (body && !raw) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE}/api${path}`, {
    method,
    headers,
    body: raw ? body : body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) return null;

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && auth) clearToken();
    throw new Error(payload.error || `Request failed (${response.status})`);
  }
  return payload;
}

export const api = {
  health: () => request('/health'),

  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  me: () => request('/auth/me', { auth: true }),

  getContent: () => request('/content'),
  saveContent: (content) => request('/content', { method: 'PUT', body: content, auth: true }),
  resetContent: () => request('/content/reset', { method: 'POST', auth: true }),

  mediaStatus: () => request('/media/status'),
  listMedia: () => request('/media', { auth: true }),
  uploadMedia: (formData) => request('/media/upload', { method: 'POST', body: formData, auth: true, raw: true }),
  deleteMedia: (name) => request(`/media/${encodeURIComponent(name)}`, { method: 'DELETE', auth: true }),

  analytics: (days = 30) => request(`/analytics/summary?days=${days}`, { auth: true }),
  clearAnalytics: () => request('/analytics', { method: 'DELETE', auth: true }),

  sendEnquiry: (enquiry) => request('/enquiries', { method: 'POST', body: enquiry }),
  listEnquiries: () => request('/enquiries', { auth: true }),
  setEnquiryStatus: (id, status) => request(`/enquiries/${id}`, { method: 'PATCH', body: { status }, auth: true }),
  deleteEnquiry: (id) => request(`/enquiries/${id}`, { method: 'DELETE', auth: true }),

  seoAudit: () => request('/seo/audit', { auth: true }),
  seoRefresh: () => request('/seo/refresh', { method: 'POST', auth: true }),
};
