import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_BASE_URL = 'http://192.168.8.104:8080/v1/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to include JWT token
client.interceptors.request.use(
  async (config) => {
    try {
      let token = await AsyncStorage.getItem('jwt_token');
      
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url} - Token Attached`);
      } else {
        console.warn(`[API Request] ${config.method?.toUpperCase()} ${config.url} - NO TOKEN FOUND`);
      }
    } catch (error) {
      console.error('Error fetching token from storage:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Helper to manually set the token in Axios defaults (useful for immediate injection after login)
 */
export const setAuthToken = (token) => {
  if (token) {
    client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete client.defaults.headers.common['Authorization'];
  }
};

export default client;

