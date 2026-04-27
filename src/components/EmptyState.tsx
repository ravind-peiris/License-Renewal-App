// src/components/EmptyState.tsx
// Shown when there are no vehicles yet

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme, Button } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  onAdd: () => void;
}

export const EmptyState: React.FC<Props> = ({ onAdd }) => {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: theme.colors.primary + '18' },
        ]}
      >
        <Ionicons name="car-sport-outline" size={60} color={theme.colors.primary} />
      </View>
      <Text style={[styles.title, { color: theme.colors.onSurface }]}>
        No Vehicles Yet
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
        Add your first vehicle to start tracking license, insurance, and eco test renewals.
      </Text>
      <Button
        mode="contained"
        onPress={onAdd}
        style={styles.button}
        contentStyle={styles.buttonContent}
        icon="plus"
      >
        Add Vehicle
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingBottom: 60,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  button: {
    borderRadius: 14,
    width: '100%',
  },
  buttonContent: {
    paddingVertical: 6,
  },
});
