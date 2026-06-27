import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({
  baseURL: API,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Automatically inject JWT authorization token if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// API endpoints
export const endpoints = {
  // Admin Login
  adminLogin: (password) => api.post('/admin/login', { password }),

  // Puja & Payments
  createPujaOrder: (data) => api.post('/puja/create-order', data),
  verifyPayment: (data) => api.post('/puja/verify-payment', data),
  createDonationOrder: (data) => api.post('/donation/create-order', data),
  verifyDonationPayment: (data) => api.post('/donation/verify-payment', data),
  getPujas: () => api.get('/pujas'),
  
  // Contact
  submitContact: (data) => api.post('/contact', data),
  
  // Seva
  registerSeva: (data) => api.post('/seva/register', data),
  
  // Kundali
  submitKundaliRequest: (data) => api.post('/kundali/request', data),
  submitKundaliMilan: (data) => api.post('/kundali/milan', data),
  createKundaliOrder: (data) => api.post('/kundali/create-order', data),
  verifyKundaliPayment: (data) => api.post('/kundali/verify-payment', data),
  createMilanOrder: (data) => api.post('/kundali/milan-create-order', data),
  verifyMilanPayment: (data) => api.post('/kundali/milan-verify-payment', data),
  calculateKundali: (data) => api.post('/kundali/calculate', data),
  matchKundali: (data) => api.post('/kundali/match', data),
  
  // Devotee Auth
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getUserPayments: (email) => api.get('/user/payments', { params: { email } }),
  
  // Newsletter
  subscribeNewsletter: (data) => api.post('/newsletter/subscribe', data),
  
  // Content
  getEvents: () => api.get('/events'),
  getTestimonials: () => api.get('/testimonials'),
  getTeachings: () => api.get('/teachings'),
  getTeaching: (id) => api.get(`/teachings/${id}`),
  
  // Gallery
  getGallery: (category) => api.get('/gallery', { params: category ? { category } : {} }),
  getGalleryCategories: () => api.get('/gallery/categories'),
  addGalleryItem: (data) => api.post('/gallery', data),
  deleteGalleryItem: (id) => api.delete(`/gallery/${id}`),
  updateGalleryItem: (id, data) => api.put(`/gallery/${id}`, data),
  
  // Videos
  getVideos: (category) => api.get('/videos', { params: category ? { category } : {} }),
  getLiveVideo: () => api.get('/videos/live'),
  addVideo: (data) => api.post('/videos', data),
  deleteVideo: (id) => api.delete(`/videos/${id}`),
  updateVideo: (id, data) => api.put(`/videos/${id}`, data),
  
  // Events
  registerEvent: (eventId, data) => api.post(`/events/${eventId}/register`, data),
  
  // Testimonials
  submitTestimonial: (data) => api.post('/testimonials', data),
  
  // Home Images settings
  getHomeImages: () => api.get('/settings/home-images'),
  updateHomeImages: (data) => api.post('/settings/home-images', data),

  // Events Admin Endpoints
  createEvent: (data) => api.post('/events', data),
  updateEvent: (id, data) => api.put(`/events/${id}`, data),
  deleteEvent: (id) => api.delete(`/events/${id}`),
  getEventRegistrations: (eventId) => api.get(`/events/${eventId}/registrations`),
  
  // Geocoding Autocomplete
  searchLocation: (query) => api.get('/location/search', { params: { query } }),

  // Products
  getProducts: (category) => api.get('/products', { params: category ? { category } : {} }),
  createProduct: (data) => api.post('/products', data),
  updateProduct: (id, data) => api.put(`/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/products/${id}`),
  createShopOrder: (data) => api.post('/shop/create-order', data),
  verifyShopPayment: (data) => api.post('/shop/verify-payment', data),
  
  // Admin Endpoints
  getContacts: () => api.get('/contacts'),
  getSevaRegistrations: () => api.get('/seva/registrations'),
  getPujaBookings: () => api.get('/puja/bookings'),
  getDonations: () => api.get('/donations/list'),
  getKundaliRequests: () => api.get('/kundali/requests/list'),
  getNewsletterSubscribers: () => api.get('/newsletter/subscribers')
};

export default api;