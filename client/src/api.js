import axios from 'axios';

// One axios instance for the whole app. The JWT is added to every request.
const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('campusConnectToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired or missing token sends the student back to the login page.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRequest = error.config?.url?.startsWith('/auth/');
    if (error.response?.status === 401 && !isAuthRequest) {
      localStorage.removeItem('campusConnectUser');
      localStorage.removeItem('campusConnectToken');
      if (window.location.pathname !== '/login') window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

export default api;
