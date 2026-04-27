// src/components/VehicleCard.tsx
// Card component showing a vehicle and its upcoming renewals

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { VehicleWithRenewals } from '../types';
import { RenewalBadge } from './RenewalBadge';
import { getUrgencyColor } from '../utils/dateHelpers';

interface Props {
  vehicle: VehicleWithRenewals;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export const VehicleCard: React.FC<Props> = ({ vehicle, onEdit, onDelete }) => {
  const theme = useTheme();

  const handleDelete = () => {
    Alert.alert(
      'Delete Vehicle',
      `Remove ${vehicle.vehicleNumber} from your list? This will also cancel all reminders.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete(vehicle.id),
        },
      ]
    );
  };

  // Determine card accent color from most urgent renewal
  const urgentDays = vehicle.mostUrgentRenewal?.daysUntil ?? 999;
  const accentColor = getUrgencyColor(urgentDays);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderLeftColor: accentColor,
          shadowColor: theme.dark ? '#000' : '#1C2535',
        },
      ]}
    >
      {/* Header row */}
      <View style={styles.header}>
        <View style={styles.plateContainer}>
          <Ionicons
            name="car-sport"
            size={18}
            color={theme.colors.primary}
            style={styles.carIcon}
          />
          <Text style={[styles.vehicleNumber, { color: theme.colors.onSurface }]}>
            {vehicle.vehicleNumber}
          </Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            onPress={() => onEdit(vehicle.id)}
            style={styles.actionBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="pencil" size={18} color={theme.colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleDelete}
            style={styles.actionBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="trash-outline" size={18} color={theme.colors.error} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Renewal badges */}
      <View style={styles.badges}>
        {vehicle.renewals.map((renewal) => (
          <RenewalBadge
            key={renewal.type}
            daysUntil={renewal.daysUntil}
            label={renewal.label}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    marginHorizontal: 16,
    marginVertical: 7,
    padding: 16,
    borderLeftWidth: 4,
    // iOS shadow
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    // Android elevation
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  plateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  carIcon: {
    marginRight: 8,
  },
  vehicleNumber: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    padding: 4,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
