import React, { createContext, useContext, useEffect, useState } from 'react';
import { getToken, setToken, removeToken, setOnUnauthorized } from '../api/client';
import { login as apiLogin, logout as apiLogout, getMe, getMyEmployee } from '../api/auth';
import type { UserResponse, EmployeeResponse } from '../types';

interface AuthState {
  isLoading: boolean;
  isAuthenticated: boolean;
  user: UserResponse | null;
  employee: EmployeeResponse | null;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    isLoading: true,
    isAuthenticated: false,
    user: null,
    employee: null,
  });

  const handleUnauthorized = async () => {
    await removeToken();
    setState({ isLoading: false, isAuthenticated: false, user: null, employee: null });
  };

  useEffect(() => {
    setOnUnauthorized(handleUnauthorized);
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const token = await getToken();
      if (!token) {
        setState({ isLoading: false, isAuthenticated: false, user: null, employee: null });
        return;
      }
      await loadProfile();
    } catch {
      await removeToken();
      setState({ isLoading: false, isAuthenticated: false, user: null, employee: null });
    }
  }

  async function loadProfile() {
    const userRes = await getMe();
    let employee: EmployeeResponse | null = null;
    try {
      const empRes = await getMyEmployee();
      employee = empRes.data;
    } catch {
      // user may not have employee profile
    }
    setState({
      isLoading: false,
      isAuthenticated: true,
      user: userRes.data,
      employee,
    });
  }

  async function login(email: string, password: string) {
    const res = await apiLogin({ email, password });
    await setToken(res.data.access_token);
    await loadProfile();
  }

  async function logout() {
    try {
      await apiLogout();
    } catch {
      // ignore logout api errors
    }
    await removeToken();
    setState({ isLoading: false, isAuthenticated: false, user: null, employee: null });
  }

  async function refreshProfile() {
    await loadProfile();
  }

  return (
    <AuthContext.Provider value={{ ...state, login, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
