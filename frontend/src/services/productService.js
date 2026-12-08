import api from './api';

export const productService = {
  async list(params) {
    const { data } = await api.get('/products', { params });
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/products/${id}`);
    return data;
  },

  async create(payload) {
    const { data } = await api.post('/products', payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await api.put(`/products/${id}`, payload);
    return data;
  },

  async remove(id) {
    const { data } = await api.delete(`/products/${id}`);
    return data;
  },

  async reorder(orders) {
    const { data } = await api.put('/products/reorder', { orders });
    return data;
  },

  async uploadImages(files) {
    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));
    const { data } = await api.post('/products/upload-images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};
