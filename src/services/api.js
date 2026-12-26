import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

console.log('API URL:', API_URL); // Debug log

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  maxBodyLength: 52428800, // 50mb
  maxContentLength: 52428800,
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// On 401, clear stale token and redirect to login. Sign-in and password-reset
// requests also answer 401 for wrong details; those pages show the error themselves.
const HANDLES_OWN_401 = ['/auth/login', '/auth/admin/verify', '/auth/forgot-password'];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !HANDLES_OWN_401.includes(error.config?.url)) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  registerBusiness: (data) => api.post('/auth/register-business', data),
  login: (data) => api.post('/auth/login', data),
  verifyAdmin: (data) => api.post('/auth/admin/verify', data),
  // Plain axios: the token is passed in because it is cleared from storage right after.
  logout: (token) =>
    axios.post(`${API_URL}/auth/logout`, {}, { headers: { Authorization: `Bearer ${token}` } }),
  getCurrentUser: () => api.get('/auth/me'),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  updateInterests: (data) => api.post('/auth/interests', data),
};

// Business endpoints
export const businessAPI = {
  getAll: (params) => api.get('/businesses', { params }),
  getStats: () => api.get('/businesses/stats'),
  getFeatured: (limit = 3) => api.get('/businesses/featured', { params: { limit } }),
  getRecommended: (params) => api.get('/businesses/recommended/for-you', { params }),
  getMy: () => api.get('/businesses/my'),
  getById: (id) => api.get(`/businesses/${id}`),
  create: (data) => api.post('/businesses', data),
  update: (id, data) => api.put(`/businesses/${id}`, data),
  delete: (id) => api.delete(`/businesses/${id}`),
};

// Review endpoints
export const reviewAPI = {
  getByBusiness: (businessId) => api.get(`/reviews/business/${businessId}`),
  create: (data) => api.post('/reviews', data),
  reply: (id, reply) => api.post(`/reviews/${id}/reply`, { reply }),
  delete: (id) => api.delete(`/reviews/${id}`),
};

// Favorite endpoints
export const favoriteAPI = {
  getAll: () => api.get('/favorites'),
  add: (businessId) => api.post('/favorites', { business_id: businessId }),
  remove: (businessId) => api.delete(`/favorites/${businessId}`),
};

// Analytics endpoints
export const analyticsAPI = {
  recordEvent: (business_id, event_type) => api.post('/analytics/event', { business_id, event_type }),
  getSummary: (businessId) => api.get(`/analytics/summary/${businessId}`),
};

// Photos endpoints
export const photosAPI = {
  getByBusiness: (businessId) => api.get(`/photos/${businessId}`),
  add: (data) => api.post('/photos', data),
  remove: (photoId) => api.delete(`/photos/${photoId}`),
};

// Admin endpoints
export const adminAPI = {
  getTwoFactor: () => api.get('/admin/two-factor'),
  changeTwoFactor: (code) => api.post('/admin/two-factor/change', { code }),
  getUsers: () => api.get('/admin/users'),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getReviews: () => api.get('/admin/reviews'),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`),
  getBusinesses: () => api.get('/admin/businesses'),
  updateBusiness: (id, data) => api.put(`/admin/businesses/${id}`, data),
  deleteBusiness: (id) => api.delete(`/admin/businesses/${id}`),
};

export default api;
