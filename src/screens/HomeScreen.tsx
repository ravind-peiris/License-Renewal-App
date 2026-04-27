// src/screens/HomeScreen.tsx
// Main screen: vehicle list + dashboard summary + add button

import React, { useContext } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  StatusBar,
  Text,
} from 'react-native';
import { FAB, useTheme, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { VehicleCard } from '../components/VehicleCard';
import { EmptyState } from '../components/EmptyState';
import { DashboardSummary } from '../components/DashboardSummary';
import { RootStackParamList, VehicleWithRenewals } from '../types';
import { VehiclesContext } from '../navigation/VehiclesContext';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const HomeScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<Nav>();
  const { vehicles, isLoading, refresh, deleteVehicle } =
    useContext(VehiclesContext);

  const handleAdd = () => navigation.navigate('AddEditVehicle', {});
  const handleEdit = (id: string) =>
    navigation.navigate('AddEditVehicle', { vehicleId: id });

  if (isLoading) {
    return (
      <View style={[styles.loader, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[styles.loadingText, { color: theme.colors.onSurfaceVariant }]}>
          Loading vehicles...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={['top']}
    >
      <StatusBar
        barStyle={theme.dark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.background}
      />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: theme.colors.onBackground }]}>
            My Vehicles
          </Text>
          <Text style={[styles.headerSub, { color: theme.colors.onSurfaceVariant }]}>
            {vehicles.length} vehicle{vehicles.length !== 1 ? 's' : ''} tracked
          </Text>
        </View>
      </View>

      <FlatList
        data={vehicles}
        keyExtractor={(item) => item.id}
        contentContainerStyle={
          vehicles.length === 0 ? styles.emptyList : styles.list
        }
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refresh}
            tintColor={theme.colors.primary}
          />
        }
        ListHeaderComponent={
          vehicles.length > 0 ? (
            <DashboardSummary vehicles={vehicles} />
          ) : null
        }
        ListEmptyComponent={<EmptyState onAdd={handleAdd} />}
        renderItem={({ item }) => (
          <VehicleCard
            vehicle={item}
            onEdit={handleEdit}
            onDelete={deleteVehicle}
          />
        )}
        showsVerticalScrollIndicator={false}
      />

      {/* Floating Add Button */}
      {vehicles.length > 0 && (
        <FAB
          icon="plus"
          style={[styles.fab, { backgroundColor: theme.colors.primary }]}
          color="#fff"
          onPress={handleAdd}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 14,
    marginTop: 2,
  },
  list: {
    paddingBottom: 100,
  },
  emptyList: {
    flexGrow: 1,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    borderRadius: 18,
  },
});
