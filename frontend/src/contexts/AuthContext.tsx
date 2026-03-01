import React, { createContext, useReducer, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { AuthUser, AuthState, LoginCredentials, RegisterData, ApiResponse } from '../types';

interface AuthContextType extends AuthState {
  login: (creds: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<AuthUser>) => Promise<void>;
  clearError: () => void;
}

type AuthAction =
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; payload: AuthUser }
  | { type: 'AUTH_FAIL'; payload: string }
  | { type: 'LOGOUT' }
  | { type: 'CLEAR_ERROR' }
  | { type: 'UPDATE_USER'; payload: Partial<AuthUser> };

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'AUTH_START':
      return { ...state, isLoading: true, error: null };
    case 'AUTH_SUCCESS':
      return { ...state, isLoading: false, isAuthenticated: true, user: action.payload, error: null };
    case 'AUTH_FAIL':
      return { ...state, isLoading: false, isAuthenticated: false, user: null, error: action.payload };
    case 'LOGOUT':
      return { ...initialState, isLoading: false };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'UPDATE_USER':
      return { ...state, user: state.user ? { ...state.user, ...action.payload } : null };
    default:
      return state;
  }
};

export const AuthContext = createContext<AuthContextType>({
  ...initialState,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  updateProfile: async () => {},
  clearError: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check for stored auth on mount
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        dispatch({ type: 'LOGOUT' });
        return;
      }
      try {
        const { data } = await api.get<ApiResponse<{ user: AuthUser }>>('/auth/me');
        if (data.success && data.data?.user) {
          const user = {
            ...data.data.user,
            token,
            refreshToken: localStorage.getItem('refreshToken') || '',
          };
          dispatch({ type: 'AUTH_SUCCESS', payload: user });
        } else {
          dispatch({ type: 'LOGOUT' });
        }
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        dispatch({ type: 'LOGOUT' });
      }
    };
    loadUser();
  }, []);

  const login = useCallback(async (creds: LoginCredentials) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const { data } = await api.post<
        ApiResponse<{ user: AuthUser; token: string; refreshToken: string }>
      >('/auth/login', creds);
      if (data.success && data.data) {
        const { user, token, refreshToken } = data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('refreshToken', refreshToken);
        dispatch({ type: 'AUTH_SUCCESS', payload: { ...user, token, refreshToken } });
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Login failed';
      dispatch({ type: 'AUTH_FAIL', payload: msg });
      throw new Error(msg);
    }
  }, []);

  const register = useCallback(async (regData: RegisterData) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const { data } = await api.post<
        ApiResponse<{ user: AuthUser; token: string; refreshToken: string }>
      >('/auth/register', regData);
      if (data.success && data.data) {
        const { user, token, refreshToken } = data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('refreshToken', refreshToken);
        dispatch({ type: 'AUTH_SUCCESS', payload: { ...user, token, refreshToken } });
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Registration failed';
      dispatch({ type: 'AUTH_FAIL', payload: msg });
      throw new Error(msg);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    dispatch({ type: 'LOGOUT' });
  }, []);

  const updateProfile = useCallback(async (updates: Partial<AuthUser>) => {
    try {
      const { data } = await api.put<ApiResponse<{ user: AuthUser }>>('/users/profile', updates);
      if (data.success && data.data?.user) {
        dispatch({ type: 'UPDATE_USER', payload: data.data.user });
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Update failed';
      throw new Error(msg);
    }
  }, []);

  const clearError = useCallback(() => dispatch({ type: 'CLEAR_ERROR' }), []);

  return (
    <AuthContext.Provider
      value={{ ...state, login, register, logout, updateProfile, clearError }}
    >
      {children}
    </AuthContext.Provider>
  );
};
