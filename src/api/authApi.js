import api from './client';

export const authApi = {
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      return response.data; // Expected: { user: { id, name, email }, token: '...' }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },
};



