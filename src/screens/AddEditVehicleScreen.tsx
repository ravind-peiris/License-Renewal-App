// src/screens/AddEditVehicleScreen.tsx
// Form screen for adding a new vehicle or editing an existing one

import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { TextInput, Button, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

import { RootStackParamList, Vehicle } from '../types';
import { validateVehicleForm, normalizeVehicleNumber } from '../utils/validation';
import { DatePickerField } from '../components/DatePickerField';
import { VehiclesContext } from '../navigation/VehiclesContext';
import { getVehicleById } from '../services/storageService';
import { toISODateString } from '../utils/dateHelpers';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'AddEditVehicle'>;

interface FormState {
  vehicleNumber: string;
  licenseRenewalDate: string;
  insuranceRenewalDate: string;
  ecoTestDate: string;
}

const todayISO = toISODateString(new Date());

const INITIAL_FORM: FormState = {
  vehicleNumber: '',
  licenseRenewalDate: '',
  insuranceRenewalDate: '',
  ecoTestDate: '',
};

export const AddEditVehicleScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { addVehicle, updateVehicle } = useContext(VehiclesContext);

  const vehicleId = route.params?.vehicleId;
  const isEditing = Boolean(vehicleId);

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load existing vehicle data when editing
  useEffect(() => {
    if (vehicleId) {
      getVehicleById(vehicleId).then((vehicle) => {
        if (vehicle) {
          setForm({
            vehicleNumber: vehicle.vehicleNumber,
            licenseRenewalDate: vehicle.licenseRenewalDate,
            insuranceRenewalDate: vehicle.insuranceRenewalDate,
            ecoTestDate: vehicle.ecoTestDate,
          });
        }
      });
    }
  }, [vehicleId]);

  const setField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    // Clear error on change
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = async () => {
    // Normalize vehicle number before validation
    const normalized = { ...form, vehicleNumber: normalizeVehicleNumber(form.vehicleNumber) };
    const validationErrors = validateVehicleForm(normalized);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const now = new Date().toISOString();

      if (isEditing && vehicleId) {
        const updated: Vehicle = {
          id: vehicleId,
          vehicleNumber: normalized.vehicleNumber,
          licenseRenewalDate: normalized.licenseRenewalDate,
          insuranceRenewalDate: normalized.insuranceRenewalDate,
          ecoTestDate: normalized.ecoTestDate,
          createdAt: now, // will be preserved by updateVehicle
          updatedAt: now,
        };
        await updateVehicle(updated);
      } else {
        const newVehicle: Vehicle = {
          id: uuidv4(),
          vehicleNumber: normalized.vehicleNumber,
          licenseRenewalDate: normalized.licenseRenewalDate,
          insuranceRenewalDate: normalized.insuranceRenewalDate,
          ecoTestDate: normalized.ecoTestDate,
          createdAt: now,
          updatedAt: now,
        };
        await addVehicle(newVehicle);
      }

      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={['bottom']}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Section header */}
          <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Vehicle Details
          </Text>

          {/* Vehicle Number */}
          <TextInput
            label="Vehicle Number *"
            value={form.vehicleNumber}
            onChangeText={(v) => setField('vehicleNumber', v)}
            error={Boolean(errors.vehicleNumber)}
            placeholder="e.g. WP ABC-1234"
            autoCapitalize="characters"
            autoCorrect={false}
            mode="outlined"
            outlineStyle={{ borderRadius: 12 }}
            style={styles.input}
            left={<TextInput.Icon icon="card-account-details-outline" />}
          />
          {errors.vehicleNumber && (
            <Text style={[styles.errorText, { color: theme.colors.error }]}>
              {errors.vehicleNumber}
            </Text>
          )}

          <View style={styles.divider} />
          <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Renewal Dates
          </Text>
          <Text style={[styles.sectionHint, { color: theme.colors.onSurfaceVariant }]}>
            Enter the date on your documents. We'll calculate the next annual renewal automatically.
          </Text>

          {/* License Date */}
          <DatePickerField
            label="License Renewal Date *"
            value={form.licenseRenewalDate}
            onChange={(v) => setField('licenseRenewalDate', v)}
            error={errors.licenseRenewalDate}
          />

          {/* Insurance Date */}
          <DatePickerField
            label="Insurance Renewal Date *"
            value={form.insuranceRenewalDate}
            onChange={(v) => setField('insuranceRenewalDate', v)}
            error={errors.insuranceRenewalDate}
          />

          {/* Eco Test Date */}
          <DatePickerField
            label="Eco Test Date *"
            value={form.ecoTestDate}
            onChange={(v) => setField('ecoTestDate', v)}
            error={errors.ecoTestDate}
          />

          {/* Notification note */}
          <View
            style={[
              styles.infoBox,
              { backgroundColor: theme.colors.primary + '15', borderColor: theme.colors.primary + '40' },
            ]}
          >
            <Text style={[styles.infoText, { color: theme.colors.primary }]}>
              🔔 You'll receive a push notification 7 days before each renewal date.
            </Text>
          </View>

          {/* Submit */}
          <Button
            mode="contained"
            onPress={handleSubmit}
            loading={isSubmitting}
            disabled={isSubmitting}
            style={styles.submitBtn}
            contentStyle={styles.submitContent}
            icon={isEditing ? 'content-save' : 'car-plus'}
          >
            {isEditing ? 'Save Changes' : 'Add Vehicle'}
          </Button>

          <Button
            mode="text"
            onPress={() => navigation.goBack()}
            style={styles.cancelBtn}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: -0.2,
  },
  sectionHint: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 16,
    marginTop: -6,
  },
  input: {
    marginBottom: 4,
  },
  errorText: {
    fontSize: 12,
    marginBottom: 8,
    marginTop: 2,
    marginLeft: 4,
  },
  divider: {
    height: 1,
    backgroundColor: 'transparent',
    marginVertical: 16,
  },
  infoBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 24,
    marginTop: 8,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '500',
  },
  submitBtn: {
    borderRadius: 14,
    marginBottom: 8,
  },
  submitContent: {
    paddingVertical: 6,
  },
  cancelBtn: {
    borderRadius: 12,
  },
});
