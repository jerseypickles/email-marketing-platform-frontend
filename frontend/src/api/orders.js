// frontend/src/api/orders.js
import apiClient from './client';

export const ordersApi = {
  getAll: async (params) => {
    const response = await apiClient.get('/orders', { params });
    return response.data;
  },

  getOne: async (id) => {
    const response = await apiClient.get(`/orders/${id}`);
    return response.data;
  },

  sync: async () => {
    const response = await apiClient.post('/orders/sync');
    return response.data;
  },

  stats: async () => {
    const response = await apiClient.get('/orders/stats');
    return response.data;
  },

  revenueTimeline: async (days = 30) => {
    const response = await apiClient.get('/orders/revenue-timeline', {
      params: { days },
    });
    return response.data;
  },
};