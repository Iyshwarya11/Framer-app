import { useState, useEffect } from 'react';
import { authService, AuthState, LoginCredentials, RegisterData, User } from '@/lib/authService';

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>(authService.getState());

  useEffect(() => {
    const unsubscribe = authService.subscribe(setAuthState);
    return unsubscribe;
  }, []);

  const login = async (credentials: LoginCredentials) => {
    try {
      await authService.login(credentials);
    } catch (error) {
      throw error;
    }
  };

  const register = async (userData: RegisterData) => {
    try {
      await authService.register(userData);
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const updateProfile = async (profileData: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    farmInfo?: any;
  }) => {
    try {
      await authService.updateProfile(profileData);
    } catch (error) {
      throw error;
    }
  };

  const updatePreferences = async (preferences: {
    language?: 'en' | 'ta' | 'kn';
    theme?: 'light' | 'dark' | 'system';
    notifications?: boolean;
    autoSync?: boolean;
  }) => {
    try {
      await authService.updatePreferences(preferences);
    } catch (error) {
      throw error;
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    try {
      await authService.changePassword(currentPassword, newPassword);
    } catch (error) {
      throw error;
    }
  };

  const clearError = () => {
    authService.clearError();
  };

  return {
    ...authState,
    login,
    register,
    logout,
    updateProfile,
    updatePreferences,
    changePassword,
    clearError,
    isAdmin: authService.isAdmin(),
    isAdvisor: authService.isAdvisor(),
    isFarmer: authService.isFarmer(),
    getUserName: authService.getUserName(),
    getUserInitials: authService.getUserInitials(),
  };
};
