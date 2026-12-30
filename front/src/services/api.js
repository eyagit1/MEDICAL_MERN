import axios from 'axios';
import { store } from '../redux/store';
import { logout } from '../redux/authSlice';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Before every request: adds the JWT stored in Redux
api.interceptors.request.use((config) => {
  const token = store.getState().auth.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// After every response: a 401 means the token is invalid or expired.
// logout() empties the store, then <ProtectedRoute> redirects to /login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      store.dispatch(logout());
    }
    return Promise.reject(error);
  }
);

// Message sent by Express, or a default one when the API does not answer
export const getErrorMessage = (err) =>
  err.response?.data?.message || 'The server is not responding.';

export default api;
