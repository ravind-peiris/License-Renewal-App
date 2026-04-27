// src/navigation/VehiclesContext.tsx
// Shared context so all screens can access vehicle state without prop drilling

import React, { createContext } from 'react';
import { useVehicles, UseVehiclesReturn } from '../hooks/useVehicles';

// Default context value (never actually used — always provided by Provider)
export const VehiclesContext = createContext<UseVehiclesReturn>({
  vehicles: [],
  isLoading: false,
  error: null,
  refresh: async () => {},
  addVehicle: async () => {},
  updateVehicle: async () => {},
  deleteVehicle: async () => {},
});

export const VehiclesProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const vehiclesState = useVehicles();
  return (
    <VehiclesContext.Provider value={vehiclesState}>
      {children}
    </VehiclesContext.Provider>
  );
};
