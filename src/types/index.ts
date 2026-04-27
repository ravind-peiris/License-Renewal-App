// src/types/index.ts
// Core data types for the Vehicle Reminder app

export interface Vehicle {
  id: string;
  vehicleNumber: string;
  licenseRenewalDate: string;   // ISO date string
  insuranceRenewalDate: string; // ISO date string
  ecoTestDate: string;          // ISO date string
  createdAt: string;
  updatedAt: string;
}

export type RenewalType = 'license' | 'insurance' | 'eco';

export interface RenewalInfo {
  type: RenewalType;
  label: string;
  date: string;       // stored date
  nextDate: string;   // next renewal date (+ 1 year)
  daysUntil: number;  // days until next renewal (negative = overdue)
  isExpired: boolean;
  isUrgent: boolean;  // within 7 days
}

export interface VehicleWithRenewals extends Vehicle {
  renewals: RenewalInfo[];
  mostUrgentRenewal: RenewalInfo | null;
}

export type RootStackParamList = {
  MainTabs: undefined;
  AddEditVehicle: { vehicleId?: string };
  VehicleDetail: { vehicleId: string };
};

export type MainTabParamList = {
  Home: undefined;
  Dashboard: undefined;
};

export interface NotificationData {
  vehicleId: string;
  vehicleNumber: string;
  renewalType: RenewalType;
  expiryDate: string;
}
