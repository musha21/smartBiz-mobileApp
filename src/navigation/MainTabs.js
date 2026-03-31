import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme, IconButton } from 'react-native-paper';
import InvoiceStack from './InvoiceStack';
import InventoryStack from './InventoryStack';
import { View, Text } from 'react-native';
import { useAuth } from '../store/AuthContext';

const Tab = createBottomTabNavigator();

// Placeholder for other screens
const ProfileScreen = () => {
  const { user, logout } = useAuth();
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      <Text style={{ fontSize: 20, marginBottom: 10 }}>User Profile</Text>
      <Text>Name: {user?.name}</Text>
      <Text style={{ marginBottom: 20 }}>Email: {user?.email}</Text>
      <IconButton 
        icon="logout" 
        mode="contained" 
        size={30} 
        onPress={logout} 
      />
      <Text>Logout</Text>
    </View>
  );
};

const MainTabs = () => {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Invoices') {
            iconName = focused ? 'file-document' : 'file-document-outline';
          } else if (route.name === 'Inventory') {
            iconName = focused ? 'package-variant' : 'package-variant-closed';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'account' : 'account-outline';
          }
          return <IconButton icon={iconName} size={size} iconColor={color} />;
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: 'gray',
        headerStyle: {
          backgroundColor: theme.colors.primary,
        },
        headerTintColor: '#fff',
      })}
    >
      <Tab.Screen 
        name="Invoices" 
        component={InvoiceStack} 
        options={{ title: 'Invoices', headerShown: false }}
      />
      <Tab.Screen 
        name="Inventory" 
        component={InventoryStack} 
        options={{ title: 'Inventory', headerShown: false }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ title: 'My Profile' }}
      />
    </Tab.Navigator>
  );
};

export default MainTabs;
