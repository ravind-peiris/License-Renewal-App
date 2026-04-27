// src/components/RenewalBadge.tsx
// Small badge showing days until a renewal with color coding

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getUrgencyColor, getUrgencyLabel } from '../utils/dateHelpers';

interface Props {
  daysUntil: number;
  label: string;
}

export const RenewalBadge: React.FC<Props> = ({ daysUntil, label }) => {
  const color = getUrgencyColor(daysUntil);
  const text = getUrgencyLabel(daysUntil);

  return (
    <View style={[styles.container, { borderColor: color, backgroundColor: color + '22' }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.label, { color }]} numberOfLines={1}>
        {label}: {text}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 6,
    marginBottom: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
});
