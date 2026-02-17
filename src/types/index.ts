export interface LoginRequest {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  role: 'admin' | 'hr' | 'employee';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EmployeeResponse {
  id: string;
  user_id: string;
  employee_number: string;
  company_id: string;
  department_id: string;
  position_id: string;
  shift_id: string;
  gender: string;
  birth_place: string;
  birth_date: string;
  religion: string;
  marital_status: string;
  nik: string;
  npwp: string;
  last_education: string;
  bank_name: string;
  bank_account: string;
  bpjs_tk_no: string;
  bpjs_kes_no: string;
  join_date: string;
  resign_date: string;
  employee_status: 'tetap' | 'kontrak' | 'probation';
  user: UserResponse;
  company: { id: string; name: string };
  department: { id: string; name: string };
  position: { id: string; name: string };
  shift: ShiftResponse;
  created_at: string;
  updated_at: string;
}

export interface ShiftResponse {
  id: string;
  name: string;
  start_time: string;
  end_time: string;
}

export type AttendanceStatus =
  | 'hadir'
  | 'alpha'
  | 'terlambat'
  | 'izin'
  | 'sakit'
  | 'cuti'
  | 'early_in'
  | 'on_time'
  | 'late_in';

export interface AttendanceResponse {
  id: string;
  employee_id: string;
  date: string;
  clock_in: string;
  clock_out: string;
  status: AttendanceStatus;
  overtime_hours: number;
  notes: string;
  shift_id: string;
  employee: EmployeeResponse;
  created_at: string;
  updated_at: string;
}

export interface PaginatedAttendanceResponse {
  data: AttendanceResponse[];
  page: number;
  limit: number;
  total_items: number;
  total_pages: number;
}

export interface ClockInRequest {
  employee_id: string;
  notes?: string;
}

export interface ClockOutRequest {
  notes?: string;
}
