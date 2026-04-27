// src/components/DatePickerField.tsx
// A tappable date field that opens a native date picker

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
} from 'react-native';
import { useTheme } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { format, parseISO, isValid } from 'date-fns';

interface Props {
  label: string;
  value: string; // ISO date string or ''
  onChange: (dateStr: string) => void;
  error?: string;
}

export const DatePickerField: React.FC<Props> = ({
  label,
  value,
  onChange,
  error,
}) => {
  const theme = useTheme();
  const [showPicker, setShowPicker] = useState(false);

  // Parse current value to display
  const displayValue = value
    ? (() => {
        try {
          const d = parseISO(value);
          return isValid(d) ? format(d, 'dd MMM yyyy') : value;
        } catch {
          return value;
        }
      })()
    : 'Select date';

  // Inline date input for web/fallback — on native, we use platform pickers
  // For Expo managed workflow without extra native modules, we use a simple
  // text-based date input approach + inline "calendar" selection
  const handleDateChange = (text: string) => {
    // Accept YYYY-MM-DD from the native date input
    onChange(text);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>
        {label}
      </Text>
      <TouchableOpacity
        style={[
          styles.field,
          {
            backgroundColor: theme.colors.surfaceVariant,
            borderColor: error ? theme.colors.error : theme.colors.outline,
          },
        ]}
        onPress={() => setShowPicker(true)}
        activeOpacity={0.8}
      >
        <Ionicons
          name="calendar-outline"
          size={18}
          color={value ? theme.colors.primary : theme.colors.onSurfaceVariant}
          style={styles.icon}
        />
        <Text
          style={[
            styles.valueText,
            {
              color: value ? theme.colors.onSurface : theme.colors.onSurfaceVariant,
            },
          ]}
        >
          {displayValue}
        </Text>
        <Ionicons
          name="chevron-down"
          size={16}
          color={theme.colors.onSurfaceVariant}
        />
      </TouchableOpacity>

      {error && (
        <Text style={[styles.errorText, { color: theme.colors.error }]}>
          {error}
        </Text>
      )}

      {/* Simple date input modal */}
      <Modal
        visible={showPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}
          >
            <Text style={[styles.modalTitle, { color: theme.colors.onSurface }]}>
              {label}
            </Text>
            <Text style={[styles.modalHint, { color: theme.colors.onSurfaceVariant }]}>
              Enter date in YYYY-MM-DD format
            </Text>

            {/* Inline year/month/day picker — simple approach without extra deps */}
            <SimpleDateInput
              value={value}
              onChange={handleDateChange}
              theme={theme}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalBtn, { borderColor: theme.colors.outline }]}
                onPress={() => setShowPicker(false)}
              >
                <Text style={{ color: theme.colors.onSurface }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.confirmBtn, { backgroundColor: theme.colors.primary }]}
                onPress={() => setShowPicker(false)}
              >
                <Text style={{ color: '#fff', fontWeight: '600' }}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// Simple inline date picker — scroll wheels for year/month/day
const SimpleDateInput: React.FC<{
  value: string;
  onChange: (v: string) => void;
  theme: any;
}> = ({ value, onChange, theme }) => {
  const today = new Date();
  const parsed = value ? parseISO(value) : today;
  const safeDate = isValid(parsed) ? parsed : today;

  const [year, setYear] = useState(safeDate.getFullYear());
  const [month, setMonth] = useState(safeDate.getMonth() + 1); // 1-12
  const [day, setDay] = useState(safeDate.getDate());

  const months = [
    'Jan','Feb','Mar','Apr','May','Jun',
    'Jul','Aug','Sep','Oct','Nov','Dec',
  ];

  const daysInMonth = new Date(year, month, 0).getDate();
  const safeDay = Math.min(day, daysInMonth);

  const emit = (y: number, m: number, d: number) => {
    const ds = Math.min(d, new Date(y, m, 0).getDate());
    const padded = `${y}-${String(m).padStart(2, '0')}-${String(ds).padStart(2, '0')}`;
    onChange(padded);
  };

  const years = Array.from({ length: 10 }, (_, i) => today.getFullYear() - 5 + i);

  return (
    <View style={spinnerStyles.row}>
      {/* Day */}
      <ScrollColumn
        items={Array.from({ length: daysInMonth }, (_, i) => String(i + 1).padStart(2, '0'))}
        selected={String(safeDay).padStart(2, '0')}
        onSelect={(v) => { setDay(Number(v)); emit(year, month, Number(v)); }}
        theme={theme}
        label="Day"
      />
      {/* Month */}
      <ScrollColumn
        items={months}
        selected={months[month - 1]}
        onSelect={(v) => { const m = months.indexOf(v) + 1; setMonth(m); emit(year, m, day); }}
        theme={theme}
        label="Month"
      />
      {/* Year */}
      <ScrollColumn
        items={years.map(String)}
        selected={String(year)}
        onSelect={(v) => { setYear(Number(v)); emit(Number(v), month, day); }}
        theme={theme}
        label="Year"
      />
    </View>
  );
};

const ScrollColumn: React.FC<{
  items: string[];
  selected: string;
  onSelect: (v: string) => void;
  theme: any;
  label: string;
}> = ({ items, selected, onSelect, theme, label }) => (
  <View style={spinnerStyles.column}>
    <Text style={[spinnerStyles.colLabel, { color: theme.colors.onSurfaceVariant }]}>
      {label}
    </Text>
    <ScrollView
      style={[
        spinnerStyles.picker,
        {
          backgroundColor: theme.colors.surfaceVariant,
          borderColor: theme.colors.outline,
        },
      ]}
      contentContainerStyle={spinnerStyles.pickerContent}
      nestedScrollEnabled
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator
    >
      {items.map((item) => (
        <TouchableOpacity
          key={item}
          onPress={() => onSelect(item)}
          style={[
            spinnerStyles.item,
            item === selected && {
              backgroundColor: theme.colors.primary + '30',
            },
          ]}
        >
          <Text
            style={[
              spinnerStyles.itemText,
              {
                color:
                  item === selected
                    ? theme.colors.primary
                    : theme.colors.onSurface,
                fontWeight: item === selected ? '700' : '400',
              },
            ]}
          >
            {item}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  </View>
);

const spinnerStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 12,
  },
  column: {
    flex: 1,
  },
  colLabel: {
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  picker: {
    borderRadius: 10,
    borderWidth: 1,
    maxHeight: 180,
  },
  pickerContent: {
    paddingVertical: 4,
  },
  item: {
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 6,
  },
  itemText: {
    fontSize: 14,
    textAlign: 'center',
  },
});

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  icon: {
    marginRight: 10,
  },
  valueText: {
    flex: 1,
    fontSize: 16,
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
    marginLeft: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  modalHint: {
    fontSize: 13,
    marginBottom: 4,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  confirmBtn: {
    borderWidth: 0,
  },
});
