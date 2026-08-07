import api from './axios';

export const sellerApi = {
  getAll: () => api.get('/sellers'),
  getById: (id) => api.get(`/sellers/${id}`),
  create: (data) => api.post('/sellers', data),
  update: (id, data) => api.put(`/sellers/${id}`, data),
  delete: (id) => api.delete(`/sellers/${id}`),
};

export const customerApi = {
  getAll: () => api.get('/customers'),
  getById: (id) => api.get(`/customers/${id}`),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.put(`/customers/${id}`, data),
  delete: (id) => api.delete(`/customers/${id}`),
};

export const productApi = {
  getAll: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  getCategories: () => api.get('/products/categories'),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

export const orderApi = {
  getAll: () => api.get('/orders'),
  getById: (id) => api.get(`/orders/${id}`),
  place: (data) => api.post('/orders', data),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
  delete: (id) => api.delete(`/orders/${id}`),
};

export const paymentApi = {
  getAll: () => api.get('/payments'),
  getById: (id) => api.get(`/payments/${id}`),
  process: (data) => api.post('/payments/process', data),
};

export const deliveryApi = {
  getAll: () => api.get('/deliveries'),
  getById: (id) => api.get(`/deliveries/${id}`),
  create: (data) => api.post('/deliveries', data),
  updateStatus: (id, status) => api.patch(`/deliveries/${id}/status`, { status }),
};

export const reportApi = {
  getDashboard: () => api.get('/reports/dashboard'),
  getTotalRevenue: (startDate, endDate) => api.get('/reports/revenue', { params: { startDate, endDate } }),
  getSalesReport: (startDate, endDate) => api.get('/reports/sales', { params: { startDate, endDate } }),
  getRevenueByCategory: (startDate, endDate) => api.get('/reports/revenue-by-category', { params: { startDate, endDate } }),
  getTopProducts: (limit = 10) => api.get('/reports/top-products', { params: { limit } }),
  getSellerPerformance: () => api.get('/reports/seller-performance'),
  getMonthlyRevenue: (year) => api.get('/reports/monthly-revenue', { params: { year } }),
};

export const authApi = {
  login: (data) => api.post('/auth/login', data),
  logout: (data) => api.post('/auth/logout', data),
};

export const logsApi = {
  getAll: () => api.get('/logs'),
};

