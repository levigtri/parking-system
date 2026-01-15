import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Vehicle, ParkingSlot, ParkingConfig, AuditLog } from '@/types/parking';
import { useAuth } from './AuthContext';
import { parkingService } from '@/services/parkingService';

interface ParkingContextType {
  vehicles: Vehicle[];
  activeVehicles: Vehicle[];
  slots: ParkingSlot[];
  config: ParkingConfig;
  logs: AuditLog[];
  loading: boolean;
  addVehicle: (vehicle: Omit<Vehicle, 'id' | 'entryTime'>) => Promise<Vehicle>;
  exitVehicle: (vehicleId: string) => Promise<Vehicle | null>;
  updateConfig: (config: Partial<ParkingConfig>) => Promise<void>;
  calculateAmount: (entryTime: string, exitTime: string) => Promise<number>;
  getAvailableSlots: () => ParkingSlot[];
  getOccupiedSlots: () => ParkingSlot[];
  refreshData: () => Promise<void>;
  getTodayStats: () => Promise<{ entries: number; exits: number; revenue: number; occupancy: number }>;
  getVehicleHistory: (startDate?: string, endDate?: string) => Promise<Vehicle[]>;
}

const ParkingContext = createContext<ParkingContextType | undefined>(undefined);

export function ParkingProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [config, setConfig] = useState<ParkingConfig | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshData = async () => {
    try {
      const [vehiclesData, slotsData, configData, logsData] = await Promise.all([
        parkingService.getVehicles(),
        parkingService.getSlots(),
        parkingService.getConfig(),
        parkingService.getLogs(100),
      ]);
      setVehicles(vehiclesData);
      setSlots(slotsData.filter((s: any) => s.active));
      setConfig(configData);
      setLogs(logsData);
    } catch (error) {
      console.error('Failed to refresh data:', error);
    }
  };

  useEffect(() => {
    if (user) {
      setLoading(true);
      refreshData().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  const refreshSlots = async () => {
    try {
      const slotsData = await parkingService.getSlots();
      setSlots(slotsData);
    } catch (error) {
      console.error('Failed to refresh slots:', error);
    }
  };

  const calculateAmount = async (entryTime: string, exitTime: string): Promise<number> => {
    return parkingService.calculateAmount(entryTime, exitTime);
  };

  const getAvailableSlots = (): ParkingSlot[] => {
    return slots.filter((slot) => !slot.vehicleId);
  };

  const getOccupiedSlots = (): ParkingSlot[] => {
    return slots.filter((slot) => slot.vehicleId);
  };

  const addVehicle = async (vehicleData: Omit<Vehicle, 'id' | 'entryTime'>): Promise<Vehicle> => {
    const newVehicle = await parkingService.createVehicle({
      plate: vehicleData.plate,
      model: vehicleData.model,
      color: vehicleData.color,
      type: vehicleData.type,
      driverName: vehicleData.driverName,
    });
    await refreshData();
    return newVehicle;
  };

  const exitVehicle = async (vehicleId: string): Promise<Vehicle | null> => {
    try {
      const exitedVehicle = await parkingService.exitVehicle(vehicleId);
      await refreshData();
      return exitedVehicle;
    } catch (error) {
      console.error('Failed to exit vehicle:', error);
      return null;
    }
  };

  const updateConfig = async (newConfig: Partial<ParkingConfig>) => {
    await parkingService.updateConfig(newConfig);
    await refreshData();
  };

  const activeVehicles = vehicles.filter((v) => !v.exitTime);

  const getTodayStats = async () => {
    return parkingService.getTodayStats();
  };

  const getVehicleHistory = async (startDate?: string, endDate?: string): Promise<Vehicle[]> => {
    return parkingService.getVehicleHistory(startDate, endDate);
  };

  if (user && !config) {
    return <div>Carregando...</div>;
  }

  const defaultConfig: ParkingConfig = {
    totalSlots: 0,
    motoSlots: 0,
    largeSlots: 0,
    pricing: {
      hourlyRate: 0,
      fractionRate: 0,
      fractionMinutes: 15,
      dailyRate: 0,
      overnightRate: 0,
      overnightStartHour: 22,
      overnightEndHour: 6,
    },
  };

  return (
    <ParkingContext.Provider
      value={{
        vehicles,
        activeVehicles,
        slots,
        config: config || defaultConfig,
        logs,
        loading,
        addVehicle,
        exitVehicle,
        updateConfig,
        calculateAmount,
        getAvailableSlots,
        getOccupiedSlots,
        refreshData,
        getTodayStats,
        getVehicleHistory,
      }}
    >
      {children}
    </ParkingContext.Provider>
  );
}

export function useParking() {
  const context = useContext(ParkingContext);
  if (context === undefined) {
    throw new Error('useParking must be used within a ParkingProvider');
  }
  return context;
}
