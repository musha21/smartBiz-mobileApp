import React from 'react';
import { View } from 'react-native';
import { ActivityIndicator, useTheme } from 'react-native-paper';
import { useAuth } from '../store/AuthContext';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';

const RootNavigator = () => {
  const { user, loading } = useAuth();
  const theme = useTheme();

  console.log('RootNavigator: current user state:', user);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator animating={true} color={theme.colors.primary} size="large" />
      </View>
    );
  }

  return user ? <MainTabs /> : <AuthStack />;
};

export default RootNavigator;
