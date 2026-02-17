import { apiRequest } from './client';
import type { ApiResponse, LoginRequest, TokenResponse, UserResponse, EmployeeResponse } from '../types';

export async function login(credentials: LoginRequest): Promise<ApiResponse<TokenResponse>> {
  return apiRequest<ApiResponse<TokenResponse>>('/auth/login', {
    method: 'POST',
    body: credentials,
    auth: false,
  });
}

export async function logout(): Promise<ApiResponse<null>> {
  return apiRequest<ApiResponse<null>>('/auth/logout', {
    method: 'POST',
  });
}

export async function getMe(): Promise<ApiResponse<UserResponse>> {
  return apiRequest<ApiResponse<UserResponse>>('/users/me');
}

export async function getMyEmployee(): Promise<ApiResponse<EmployeeResponse>> {
  return apiRequest<ApiResponse<EmployeeResponse>>('/employees/me');
}
