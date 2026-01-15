import { apiClient } from './api';
import { User } from '@/types/parking';

export interface CreateUserRequest {
  username: string;
  password: string;
  name: string;
  role: 'admin' | 'operator';
}

export interface UpdateUserRequest {
  name?: string;
  password?: string;
  role?: 'admin' | 'operator';
}

class UserService {
  async getUsers(): Promise<User[]> {
    return apiClient.get<User[]>('/api/users');
  }

  async getUserById(id: string): Promise<User> {
    return apiClient.get<User>(`/api/users/${id}`);
  }

  async createUser(data: CreateUserRequest): Promise<User> {
    return apiClient.post<User>('/api/users', data);
  }

  async updateUser(id: string, data: UpdateUserRequest): Promise<User> {
    return apiClient.put<User>(`/api/users/${id}`, data);
  }

  async deleteUser(id: string): Promise<void> {
    return apiClient.delete<void>(`/api/users/${id}`);
  }
}

export const userService = new UserService();


