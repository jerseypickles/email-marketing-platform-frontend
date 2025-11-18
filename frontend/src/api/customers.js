// frontend/src/api/customers.js
import apiClient from './client';

export const customersApi = {
  getAll: async (params) => {
    const response = await apiClient.get('/customers', { params });
    return response.data;
  },

  getOne: async (id) => {
    const response = await apiClient.get(`/customers/${id}`);
    return response.data;
  },

  sync: async () => {
    const response = await apiClient.post('/customers/sync');
    return response.data;
  },

  stats: async () => {
    const response = await apiClient.get('/customers/stats');
    return response.data;
  },

  testShopify: async () => {
    const response = await apiClient.get('/customers/test-shopify');
    return response.data;
  },
};