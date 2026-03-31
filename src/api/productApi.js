import api from './client';

export const productApi = {
  getProducts: async () => {
    try {
      const response = await api.get('/products');
      return response.data;
    } catch (error) {
      console.error('Fetch products error:', error);
      throw error;
    }
  },

  createProduct: async (productData) => {
    try {
      const response = await api.post('/products', productData);
      return response.data;
    } catch (error) {
      console.error('Create product error:', error);
      throw error;
    }
  },

  archiveProduct: async (id) => {
    try {
      const response = await api.delete(`/products/${id}`);
      return response.data;
    } catch (error) {
      console.error('Delete product error:', error);
      throw error;
    }
  },

  fetchBatches: async (productId) => {
    try {
      const response = await api.get(`/product-batches/product/${productId}`);
      return response.data;
    } catch (error) {
      console.error('Fetch batches error:', error);
      throw error;
    }
  },

  addBatch: async (batchData) => {
    try {
      const response = await api.post('/product-batches', batchData);
      return response.data;
    } catch (error) {
      console.error('Add batch error:', error);
      throw error;
    }
  },
};


