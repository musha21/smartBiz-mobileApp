import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../api/authApi';
import { setAuthToken } from '../api/client';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for stored token on startup
    const loadStoredAuth = async () => {
      try {
        const token = await AsyncStorage.getItem('jwt_token');
        const storedUser = await AsyncStorage.getItem('user_data');
        
        if (token && storedUser) {
          setAuthToken(token);
          setUser(JSON.parse(storedUser));
        }
      } catch (e) {
        console.error('Failed to load auth state', e);
      } finally {
        setLoading(false);
      }
    };

    loadStoredAuth();
  }, []);

  const login = async (email, password) => {
    try {
      console.log('Attempting login for:', email);
      const response = await authApi.login(email, password);
      console.log('Login API Response:', response);
      
      const userData = response.user || response.userData || response;
      const token = response.token || response.accessToken;
      
      if (!userData || !token) {
        console.warn('Login response missing user or token:', response);
        throw new Error('Invalid login response');
      }

      await AsyncStorage.setItem('jwt_token', token);
      await AsyncStorage.setItem('user_data', JSON.stringify(userData));
      
      // Synchronously update axios instance before switching UI
      setAuthToken(token);
      
      console.log('Setting user state:', userData);
      setUser(userData);
      return { success: true };
    } catch (error) {
      console.error('Login error in AuthContext:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || error.message || 'Login failed' 
      };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('jwt_token');
      await AsyncStorage.removeItem('user_data');
      setAuthToken(null);
      setUser(null);
    } catch (e) {
      console.error('Logout failed', e);
    }
  };


  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};


export const useAuth = () => useContext(AuthContext);
