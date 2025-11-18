// frontend/src/api/analytics.js
import apiClient from './client';

export const analyticsApi = {
  getDashboard: async () => {
    const response = await apiClient.get('/analytics/dashboard');
    return response.data;
  },

  getTopCustomers: async (limit = 10) => {
    const response = await apiClient.get('/analytics/top-customers', {
      params: { limit },
    });
    return response.data;
  },

  getRevenueTimeline: async (days = 30) => {
    const response = await apiClient.get('/analytics/revenue-timeline', {
      params: { days },
    });
    return response.data;
  },

  getCampaignPerformance: async () => {
    const response = await apiClient.get('/analytics/campaign-performance');
    return response.data;
  },

  getEmailTimeline: async (days = 30) => {
    const response = await apiClient.get('/analytics/email-timeline', {
      params: { days },
    });
    return response.data;
  },
};