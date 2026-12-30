import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Event listener mechanism for auth events (401, expired tokens)
const authListeners = new Set();

export function onAuthError(listener) {
  authListeners.add(listener);
  return () => authListeners.delete(listener);
}

function notifyAuthError(message) {
  authListeners.forEach((fn) => {
    try {
      fn(message);
    } catch (e) {
      console.error('Error in auth listener:', e);
    }
  });
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    const isLoginOrRegister =
      err.config?.url?.includes('/auth/login') ||
      err.config?.url?.includes('/auth/register');

    if (status === 401 && !isLoginOrRegister) {
      // Clear credentials
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      // Dispatch event to inform AuthContext without hard page reload
      notifyAuthError('Your session has expired. Please log in again.');
      window.dispatchEvent(
        new CustomEvent('auth:expired', {
          detail: { message: 'Your session has expired. Please log in again.' },
        })
      );
    }

    return Promise.reject(err);
  }
);

export default api;
