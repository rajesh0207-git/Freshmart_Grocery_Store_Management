import api from './api';

export const recommendationService = {
  getPopularProducts: async (limit = 8) => {
    const response = await api.get(`/api/recommendations/popular?limit=${limit}`);
    return response.data;
  },
  
  getFrequentlyBoughtTogether: async (productId, limit = 4) => {
    const response = await api.get(`/api/recommendations/frequently-bought-together/${productId}?limit=${limit}`);
    return response.data;
  },
  
  getPersonalizedRecommendations: async (limit = 8) => {
    const response = await api.get(`/api/recommendations/personalized?limit=${limit}`);
    return response.data;
  }
};
