// ============================================================
// DevCity - shared frontend helper
// Change API_BASE if your backend runs on a different port.
// ============================================================
const API_BASE = 'http://localhost:5000/api';

const DevCity = {
  token() {
    return localStorage.getItem('devcity_token');
  },
  setSession({ token, user, company }) {
    if (token) localStorage.setItem('devcity_token', token);
    if (user) localStorage.setItem('devcity_user', JSON.stringify(user));
    if (company) localStorage.setItem('devcity_company', JSON.stringify(company));
  },
  user() {
    try { return JSON.parse(localStorage.getItem('devcity_user')); } catch { return null; }
  },
  company() {
    try { return JSON.parse(localStorage.getItem('devcity_company')); } catch { return null; }
  },
  logout() {
    localStorage.removeItem('devcity_token');
    localStorage.removeItem('devcity_user');
    localStorage.removeItem('devcity_company');
    window.location.href = 'login.html';
  },
  requireAuth() {
    if (!this.token()) window.location.href = 'login.html';
  },

  async request(path, { method = 'GET', body } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    const token = this.token();
    if (token) headers.Authorization = `Bearer ${token}`;

    let res;
    try {
      res = await fetch(`${API_BASE}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (networkErr) {
      throw new Error('Could not reach the DevCity server. Is it running on port 5000?');
    }

    const data = await res.json().catch(() => ({}));

    if (res.status === 401) {
      this.logout();
      return;
    }
    if (!res.ok) {
      throw new Error(data.message || 'Request failed.');
    }
    return data;
  },

  timeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  },
};

// Highlight the current page in the nav, if a nav exists
document.addEventListener('DOMContentLoaded', () => {
  const current = window.location.pathname.split('/').pop();
  document.querySelectorAll('.nav-links a').forEach((a) => {
    if (a.getAttribute('href') === current) a.style.color = 'var(--amber)';
  });
});
