// src/components/DashboardSummary.tsx
// Top summary card showing the next upcoming renewal across all vehicles

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { VehicleWithRenewals } from '../types';
import { getUrgencyColor, getUrgencyLabel, formatDate } from '../utils/dateHelpers';
import { brand } from '../utils/theme';

interface Props {
  vehicles: VehicleWithRenewals[];
}

export const DashboardSummary: React.FC<Props> = ({ vehicles }) => {
  const theme = useTheme();

  if (vehicles.length === 0) return null;

  // The first vehicle (sorted by urgency) has the most pressing renewal
  const topVehicle = vehicles[0];
  const topRenewal = topVehicle?.mostUrgentRenewal;

  if (!topRenewal) return null;

  const color = getUrgencyColor(topRenewal.daysUntil);

  // Count urgent + expired renewals across all vehicles
  const urgentCount = vehicles.flatMap((v) => v.renewals).filter(
    (r) => r.isUrgent || r.isExpired
  ).length;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      {/* Most urgent renewal */}
      <View style={styles.mainSection}>
        <View style={[styles.iconWrap, { backgroundColor: color + '20' }]}>
          <Ionicons name="alarm" size={28} color={color} />
        </View>
        <View style={styles.mainInfo}>
          <Text style={[styles.sectionTitle, { color: theme.colors.onSurfaceVariant }]}>
            Next Reminder
          </Text>
          <Text style={[styles.vehicleNum, { color: theme.colors.onSurface }]}>
            {topVehicle.vehicleNumber}
          </Text>
          <Text style={[styles.renewalLabel, { color }]}>
            {topRenewal.label} — {getUrgencyLabel(topRenewal.daysUntil)}
          </Text>
          <Text style={[styles.date, { color: theme.colors.onSurfaceVariant }]}>
            Due: {formatDate(topRenewal.nextDate)}
          </Text>
        </View>
      </View>

      {/* Stats row */}
      <View style={[styles.divider, { backgroundColor: theme.colors.outline }]} />
      <View style={styles.statsRow}>
        <StatItem
          icon="car"
          label="Vehicles"
          value={String(vehicles.length)}
          color={brand.primary}
          theme={theme}
        />
        <StatItem
          icon="warning"
          label="Need Attention"
          value={String(urgentCount)}
          color={urgentCount > 0 ? brand.accent : brand.success}
          theme={theme}
        />
      </View>
    </View>
  );
};

const StatItem = ({
  icon,
  label,
  value,
  color,
  theme,
}: {
  icon: string;
  label: string;
  value: string;
  color: string;
  theme: any;
}) => (
  <View style={styles.statItem}>
    <Ionicons name={icon as any} size={20} color={color} />
    <Text style={[styles.statValue, { color: theme.colors.onSurface }]}>{value}</Text>
    <Text style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>
      {label}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    margin: 16,
    borderRadius: 18,
    padding: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  mainSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainInfo: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  vehicleNum: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  renewalLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  date: {
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: 16,
    opacity: 0.4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
});
