export type VehicleType = 'moto' | 'carro' | 'suv' | 'caminhonete' | 'van';

export interface Vehicle {
  id: string;
  plate: string;
  model: string;
  color: string;
  type: VehicleType;
  driverName?: string;
  entryTime: string;
  exitTime?: string;
  totalAmount?: number;
  slotId?: string;
}

export interface ParkingSlot {
  id: string;
  number: number;
  vehicleId?: string;
  type: 'regular' | 'moto' | 'large';
  active: boolean;
}

export interface PricingConfig {
  hourlyRate: number;
  fractionRate: number;
  fractionMinutes: number;
  dailyRate: number;
  overnightRate: number;
  overnightStartHour: number;
  overnightEndHour: number;
}

export interface ParkingConfig {
  totalSlots: number;
  motoSlots: number;
  largeSlots: number;
  pricing: PricingConfig;
}

export interface User {
  id: string;
  username: string;
  password: string;
  name: string;
  role: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
}

export interface DailyReport {
  date: string;
  totalEntries: number;
  totalExits: number;
  totalRevenue: number;
  averageStayMinutes: number;
  vehicles: Vehicle[];
}
