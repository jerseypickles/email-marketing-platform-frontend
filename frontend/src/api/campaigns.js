// frontend/src/api/campaigns.js
import apiClient from './client';

export const campaignsApi = {
  getAll: async (params) => {
    const response = await apiClient.get('/campaigns', { params });
    return response.data;
  },

  getOne: async (id) => {
    const response = await apiClient.get(`/campaigns/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await apiClient.post('/campaigns', data);
    return response.data;
  },

  createFromTemplate: async (data) => {
    const response = await apiClient.post('/campaigns/from-template', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await apiClient.put(`/campaigns/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await apiClient.delete(`/campaigns/${id}`);
    return response.data;
  },

  send: async (id, data = {}) => {
    const response = await apiClient.post(`/campaigns/${id}/send`, data);
    return response.data;
  },

  duplicate: async (id) => {
    const response = await apiClient.post(`/campaigns/${id}/duplicate`);
    return response.data;
  },

  getStats: async (id) => {
    const response = await apiClient.get(`/campaigns/${id}/stats`);
    return response.data;
  },
};