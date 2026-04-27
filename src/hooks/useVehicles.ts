// src/hooks/useVehicles.ts
// Central state hook — loads, adds, updates, deletes vehicles

import { useState, useEffect, useCallback } from 'react';
import { Vehicle, VehicleWithRenewals } from '../types';
import {
  getVehicles,
  addVehicle as addVehicleStorage,
  updateVehicle as updateVehicleStorage,
  deleteVehicle as deleteVehicleStorage,
} from '../services/storageService';
import {
  scheduleVehicleNotifications,
  cancelVehicleNotifications,
  rescheduleAllNotifications,
} from '../services/notificationService';
import { enrichVehicle, sortVehiclesByUrgency } from '../utils/dateHelpers';

export interface UseVehiclesReturn {
  vehicles: VehicleWithRenewals[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addVehicle: (vehicle: Vehicle) => Promise<void>;
  updateVehicle: (vehicle: Vehicle) => Promise<void>;
  deleteVehicle: (id: string) => Promise<void>;
}

export function useVehicles(): UseVehiclesReturn {
  const [rawVehicles, setRawVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Derived: enrich and sort vehicles
  const vehicles = sortVehiclesByUrgency(rawVehicles.map(enrichVehicle));

  /** Load vehicles from storage and reschedule notifications */
  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getVehicles();
      setRawVehicles(data);
      // Reschedule all notifications whenever we refresh (covers app restarts)
      await rescheduleAllNotifications(data);
    } catch (err) {
      setError('Failed to load vehicles. Please try again.');
      console.error('[useVehicles] refresh error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    refresh();
  }, [refresh]);

  const addVehicle = useCallback(async (vehicle: Vehicle) => {
    await addVehicleStorage(vehicle);
    await scheduleVehicleNotifications(vehicle);
    setRawVehicles((prev) => [...prev, vehicle]);
  }, []);

  const updateVehicle = useCallback(async (vehicle: Vehicle) => {
    await updateVehicleStorage(vehicle);
    await scheduleVehicleNotifications(vehicle); // Reschedule with new dates
    setRawVehicles((prev) =>
      prev.map((v) => (v.id === vehicle.id ? vehicle : v))
    );
  }, []);

  const deleteVehicle = useCallback(async (id: string) => {
    await deleteVehicleStorage(id);
    await cancelVehicleNotifications(id);
    setRawVehicles((prev) => prev.filter((v) => v.id !== id));
  }, []);

  return {
    vehicles,
    isLoading,
    error,
    refresh,
    addVehicle,
    updateVehicle,
    deleteVehicle,
  };
}
