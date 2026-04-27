// src/navigation/AppNavigator.tsx
// Root navigation setup — stack navigator wrapping all screens

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme, TouchableRipple } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';

import { HomeScreen } from '../screens/HomeScreen';
import { AddEditVehicleScreen } from '../screens/AddEditVehicleScreen';
import { RootStackParamList } from '../types';
import { VehiclesProvider } from './VehiclesContext';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  const theme = useTheme();

  return (
    <VehiclesProvider>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: {
              backgroundColor: theme.colors.surface,
            },
            headerTintColor: theme.colors.onSurface,
            headerTitleStyle: {
              fontWeight: '700',
              fontSize: 17,
            },
            headerShadowVisible: false,
            contentStyle: {
              backgroundColor: theme.colors.background,
            },
          }}
        >
          <Stack.Screen
            name="MainTabs"
            component={HomeScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AddEditVehicle"
            component={AddEditVehicleScreen}
            options={({ route }) => ({
              title: route.params?.vehicleId ? 'Edit Vehicle' : 'Add Vehicle',
              presentation: 'modal',
              headerStyle: { backgroundColor: theme.colors.surface },
            })}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </VehiclesProvider>
  );
};
