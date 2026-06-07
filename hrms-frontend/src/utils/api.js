import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
});

// Attach access token to every request
api.interceptors.request.use((config) => {
  const auth = JSON.parse(localStorage.getItem('hirenex-auth') || '{}');
  const token = auth?.state?.accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      const msg = error.response?.data?.message || '';
      if (msg.includes('revoked') || msg.includes('Session expired')) {
        localStorage.removeItem('hirenex-auth');
        window.location.href = '/login';
        return Promise.reject(error);
      }
      original._retry = true;
      try {
        const { data } = await axios.post(
          `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        // Update token in store
        const stored = JSON.parse(localStorage.getItem('hirenex-auth') || '{}');
        if (stored?.state) {
          stored.state.accessToken = data.accessToken;
          localStorage.setItem('hirenex-auth', JSON.stringify(stored));
        }
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch (_) {
        localStorage.removeItem('hirenex-auth');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
