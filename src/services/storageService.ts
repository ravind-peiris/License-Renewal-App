// src/services/storageService.ts
// Local persistence layer using AsyncStorage

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Vehicle } from '../types';

const VEHICLES_KEY = '@VehicleReminder:vehicles';

/**
 * Load all vehicles from AsyncStorage.
 * Returns an empty array if nothing is stored yet.
 */
export async function getVehicles(): Promise<Vehicle[]> {
  try {
    const raw = await AsyncStorage.getItem(VEHICLES_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Vehicle[];
  } catch (error) {
    console.error('[Storage] Failed to load vehicles:', error);
    return [];
  }
}

/**
 * Persist the full vehicles array to AsyncStorage.
 */
async function saveVehicles(vehicles: Vehicle[]): Promise<void> {
  try {
    await AsyncStorage.setItem(VEHICLES_KEY, JSON.stringify(vehicles));
  } catch (error) {
    console.error('[Storage] Failed to save vehicles:', error);
    throw error;
  }
}

/**
 * Add a new vehicle. Throws if a vehicle with the same number already exists.
 */
export async function addVehicle(vehicle: Vehicle): Promise<void> {
  const vehicles = await getVehicles();

  // Duplicate check (case-insensitive)
  const duplicate = vehicles.find(
    (v) =>
      v.vehicleNumber.toUpperCase() === vehicle.vehicleNumber.toUpperCase()
  );
  if (duplicate) {
    throw new Error(
      `A vehicle with number "${vehicle.vehicleNumber}" already exists.`
    );
  }

  vehicles.push(vehicle);
  await saveVehicles(vehicles);
}

/**
 * Update an existing vehicle by ID.
 * Throws if the vehicle is not found.
 */
export async function updateVehicle(updated: Vehicle): Promise<void> {
  const vehicles = await getVehicles();
  const idx = vehicles.findIndex((v) => v.id === updated.id);

  if (idx === -1) {
    throw new Error(`Vehicle with ID "${updated.id}" not found.`);
  }

  // If vehicle number changed, check for duplicates
  const duplicate = vehicles.find(
    (v) =>
      v.id !== updated.id &&
      v.vehicleNumber.toUpperCase() === updated.vehicleNumber.toUpperCase()
  );
  if (duplicate) {
    throw new Error(
      `Another vehicle with number "${updated.vehicleNumber}" already exists.`
    );
  }

  vehicles[idx] = { ...updated, updatedAt: new Date().toISOString() };
  await saveVehicles(vehicles);
}

/**
 * Delete a vehicle by ID.
 */
export async function deleteVehicle(id: string): Promise<void> {
  const vehicles = await getVehicles();
  const filtered = vehicles.filter((v) => v.id !== id);
  await saveVehicles(filtered);
}

/**
 * Retrieve a single vehicle by ID, or null if not found.
 */
export async function getVehicleById(id: string): Promise<Vehicle | null> {
  const vehicles = await getVehicles();
  return vehicles.find((v) => v.id === id) ?? null;
}
