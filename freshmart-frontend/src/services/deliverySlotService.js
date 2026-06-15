import api from './api';

export const deliverySlotService = {
  getSlots: async (onlyActive = false) => {
    const response = await api.get(`/api/delivery-slots/?only_active=${onlyActive}`);
    return response.data;
  },
  getSlotById: async (id) => {
    const response = await api.get(`/api/delivery-slots/${id}`);
    return response.data;
  },
  createSlot: async (data) => {
    const response = await api.post('/api/delivery-slots/', data);
    return response.data;
  },
  updateSlot: async (id, data) => {
    const response = await api.put(`/api/delivery-slots/${id}`, data);
    return response.data;
  },
  deleteSlot: async (id) => {
    const response = await api.delete(`/api/delivery-slots/${id}`);
    return response.data;
  },
  bookSlot: async (id) => {
    const response = await api.post(`/api/delivery-slots/${id}/book`);
    return response.data;
  }
};
