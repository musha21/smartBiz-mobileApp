import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import InvoiceListScreen from '../screens/InvoiceListScreen';
import SalesEntryScreen from '../screens/SalesEntryScreen';

const Stack = createNativeStackNavigator();

const InvoiceStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="InvoiceList"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="InvoiceList" component={InvoiceListScreen} />
      <Stack.Screen name="CreateInvoice" component={SalesEntryScreen} />
    </Stack.Navigator>
  );
};

export default InvoiceStack;
