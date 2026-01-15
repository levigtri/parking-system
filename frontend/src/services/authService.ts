import { apiClient } from './api';
import { User } from '@/types/parking';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface RegisterRequest {
  username: string;
  password: string;
  name: string;
  role: 'admin' | 'operator';
}

class AuthService {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>('/api/auth/login', credentials);
    apiClient.setToken(response.token);
    return response;
  }

  async register(data: RegisterRequest): Promise<User> {
    return apiClient.post<User>('/api/auth/register', data);
  }

  async getCurrentUser(): Promise<User> {
    return apiClient.get<User>('/api/auth/me');
  }

  logout() {
    apiClient.clearToken();
  }
}

export const authService = new AuthService();


