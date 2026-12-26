import axios from 'axios';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://api.namasteyindia.in/api/v1';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let unauthorizedCallback = null;
export const setOnUnauthorized = (cb) => {
  unauthorizedCallback = typeof cb === 'function' ? cb : null;
};

// Request interceptor — could add request logging here
api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

// Response interceptor — normalize errors and handle expired JWT sessions
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      const reqUrl = String(error.config?.url || '');
      const hasAuthHeader = Boolean(
        error.config?.headers?.Authorization || api.defaults.headers.common['Authorization']
      );
      if (
        error.response.status === 401 &&
        hasAuthHeader &&
        !reqUrl.includes('/auth/login') &&
        !reqUrl.includes('/auth/register')
      ) {
        unauthorizedCallback?.();
      }
      return Promise.reject(error);
    } else if (error.code === 'ECONNABORTED') {
      return Promise.reject({
        response: {
          data: { message: 'Server request timed out. Please try again.' },
        },
      });
    } else if (error.request) {
      // No response received
      return Promise.reject({
        response: {
          data: { message: `Unable to reach server (${BASE_URL}). Check Wi-Fi / Firewall.` },
        },
      });
    }
    return Promise.reject(error);
  }
);

export const setAuthHeader = (token) => {
  api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
};

export const removeAuthHeader = () => {
  delete api.defaults.headers.common['Authorization'];
};

export default api;
