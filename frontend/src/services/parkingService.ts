import { apiClient } from './api';
import { Vehicle, ParkingSlot, ParkingConfig, AuditLog, DailyReport } from '@/types/parking';

export interface CreateVehicleRequest {
  plate: string;
  model: string;
  color: string;
  type: Vehicle['type'];
  driverName?: string;
}

export interface ExitVehicleRequest {
  vehicleId: string;
}

export interface UpdateConfigRequest {
  totalSlots?: number;
  motoSlots?: number;
  largeSlots?: number;
  pricing?: ParkingConfig['pricing'];
}

class ParkingService {
  async getVehicles(): Promise<Vehicle[]> {
    return apiClient.get<Vehicle[]>('/api/vehicles');
  }

  async getActiveVehicles(): Promise<Vehicle[]> {
    return apiClient.get<Vehicle[]>('/api/vehicles/active');
  }

  async getVehicleById(id: string): Promise<Vehicle> {
    return apiClient.get<Vehicle>(`/api/vehicles/${id}`);
  }

  async createVehicle(data: CreateVehicleRequest): Promise<Vehicle> {
    return apiClient.post<Vehicle>('/api/vehicles', data);
  }

  async exitVehicle(vehicleId: string): Promise<Vehicle> {
    return apiClient.post<Vehicle>(`/api/vehicles/${vehicleId}/exit`, {});
  }

  async getSlots(): Promise<ParkingSlot[]> {
    return apiClient.get<ParkingSlot[]>('/api/slots');
  }

  async getAvailableSlots(): Promise<ParkingSlot[]> {
    return apiClient.get<ParkingSlot[]>('/api/slots/available');
  }

  async getOccupiedSlots(): Promise<ParkingSlot[]> {
    return apiClient.get<ParkingSlot[]>('/api/slots/occupied');
  }

  async getConfig(): Promise<ParkingConfig> {
    return apiClient.get<ParkingConfig>('/api/config');
  }

  async updateConfig(data: UpdateConfigRequest): Promise<ParkingConfig> {
    return apiClient.put<ParkingConfig>('/api/config', data);
  }

  async calculateAmount(entryTime: string, exitTime: string): Promise<number> {
    const response = await apiClient.post<{ amount: number }>('/api/pricing/calculate', {
      entryTime,
      exitTime,
    });
    return response.amount;
  }

  async getLogs(limit?: number): Promise<AuditLog[]> {
    const params = limit ? `?limit=${limit}` : '';
    return apiClient.get<AuditLog[]>(`/api/logs${params}`);
  }

  async getTodayStats(): Promise<{
    entries: number;
    exits: number;
    revenue: number;
    occupancy: number;
  }> {
    return apiClient.get('/api/stats/today');
  }

  async getVehicleHistory(startDate?: string, endDate?: string): Promise<Vehicle[]> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiClient.get<Vehicle[]>(`/api/vehicles/history${query}`);
  }

  async getDailyReport(date: string): Promise<DailyReport> {
    return apiClient.get<DailyReport>(`/api/reports/daily?date=${date}`);
  }
}

export const parkingService = new ParkingService();


