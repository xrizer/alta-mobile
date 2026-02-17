import { apiRequest } from './client';
import type {
  ApiResponse,
  AttendanceResponse,
  PaginatedAttendanceResponse,
  ClockInRequest,
  ClockOutRequest,
} from '../types';

interface GetAttendancesParams {
  employee_id?: string;
  month?: number;
  year?: number;
  start_date?: string;
  end_date?: string;
  page?: number;
  limit?: number;
}

export async function getAttendances(
  params: GetAttendancesParams = {}
): Promise<ApiResponse<PaginatedAttendanceResponse>> {
  return apiRequest<ApiResponse<PaginatedAttendanceResponse>>('/attendances', {
    params: params as Record<string, string | number | undefined>,
  });
}

export async function getAttendanceById(
  id: string
): Promise<ApiResponse<AttendanceResponse>> {
  return apiRequest<ApiResponse<AttendanceResponse>>(`/attendances/${id}`);
}

export async function clockIn(
  data: ClockInRequest
): Promise<ApiResponse<AttendanceResponse>> {
  return apiRequest<ApiResponse<AttendanceResponse>>('/attendances/clock-in', {
    method: 'POST',
    body: data,
  });
}

export async function clockOut(
  attendanceId: string,
  data: ClockOutRequest = {}
): Promise<ApiResponse<AttendanceResponse>> {
  return apiRequest<ApiResponse<AttendanceResponse>>(
    `/attendances/${attendanceId}/clock-out`,
    {
      method: 'PUT',
      body: data,
    }
  );
}
