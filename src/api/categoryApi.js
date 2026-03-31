import api from './client';

export const categoryApi = {
  getCategories: async () => {
    try {
      const response = await api.get('/categories');
      return response.data; // Expected: [{ id, name, description }, ...]
    } catch (error) {
      console.error('Fetch categories error:', error);
      throw error;
    }
  },

  createCategory: async (categoryData) => {
    try {
      const response = await api.post('/categories', categoryData);
      return response.data;
    } catch (error) {
      console.error('Create category error:', error);
      throw error;
    }
  },

  deleteCategory: async (id) => {
    try {
      const response = await api.delete(`/categories/${id}`);
      return response.data;
    } catch (error) {
      console.error('Delete category error:', error);
      throw error;
    }
  },
};
