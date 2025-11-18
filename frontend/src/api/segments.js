// frontend/src/api/segments.js
import apiClient from './client';

export const segmentsApi = {
  getAll: async () => {
    const response = await apiClient.get('/segments');
    return response.data;
  },

  getOne: async (id) => {
    const response = await apiClient.get(`/segments/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await apiClient.post('/segments', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await apiClient.put(`/segments/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await apiClient.delete(`/segments/${id}`);
    return response.data;
  },

  preview: async (conditions) => {
    const response = await apiClient.post('/segments/preview', { conditions });
    return response.data;
  },

  createPredefined: async () => {
    const response = await apiClient.post('/segments/predefined/create-all');
    return response.data;
  },

  getCustomers: async (id, params) => {
    const response = await apiClient.get(`/segments/${id}/customers`, { params });
    return response.data;
  },

  recalculate: async (id) => {
    const response = await apiClient.post(`/segments/${id}/recalculate`);
    return response.data;
  },
};