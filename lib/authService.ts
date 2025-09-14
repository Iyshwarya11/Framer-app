// Authentication Service
// Handles user authentication state and operations

import { apiService, ApiError } from './apiService';

export interface User {
  _id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: 'farmer' | 'admin' | 'advisor';
  isActive: boolean;
  lastLogin?: string;
  preferences: {
    language: 'en' | 'ta' | 'kn';
    theme: 'light' | 'dark' | 'system';
    notifications: boolean;
    autoSync: boolean;
  };
  farmInfo?: {
    farmName?: string;
    location?: {
      address?: string;
      coordinates?: {
        lat: number;
        lng: number;
      };
    };
    farmSize?: number;
    cropTypes?: string[];
  };
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role?: string;
}

class AuthService {
  private listeners: Set<(state: AuthState) => void> = new Set();
  private state: AuthState = {
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  };

  constructor() {
    this.initializeAuth();
  }

  private async initializeAuth() {
    try {
      if (apiService.isAuthenticated()) {
        const response = await apiService.getCurrentUser();
        if (response.success && response.data?.user) {
          this.setState({
            user: response.data.user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } else {
          await this.logout();
        }
      } else {
        this.setState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      this.setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: 'Failed to initialize authentication',
      });
    }
  }

  private setState(newState: Partial<AuthState>) {
    this.state = { ...this.state, ...newState };
    this.notifyListeners();
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.state));
  }

  subscribe(listener: (state: AuthState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  getState(): AuthState {
    return { ...this.state };
  }

  async login(credentials: LoginCredentials): Promise<void> {
    try {
      this.setState({ isLoading: true, error: null });

      const response = await apiService.login(credentials.email, credentials.password);
      
      if (response.success && response.data) {
        this.setState({
          user: response.data.user,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      this.setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: errorMessage,
      });
      throw error;
    }
  }

  async register(userData: RegisterData): Promise<void> {
    try {
      this.setState({ isLoading: true, error: null });

      const response = await apiService.register(userData);
      
      if (response.success && response.data) {
        this.setState({
          user: response.data.user,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      this.setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: errorMessage,
      });
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      await apiService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    }
  }

  async updateProfile(profileData: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    farmInfo?: any;
  }): Promise<void> {
    try {
      this.setState({ isLoading: true, error: null });

      const response = await apiService.updateProfile(profileData);
      
      if (response.success && response.data?.user) {
        this.setState({
          user: response.data.user,
          isLoading: false,
          error: null,
        });
      } else {
        throw new Error(response.message || 'Profile update failed');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Profile update failed';
      this.setState({
        isLoading: false,
        error: errorMessage,
      });
      throw error;
    }
  }

  async updatePreferences(preferences: {
    language?: 'en' | 'ta' | 'kn';
    theme?: 'light' | 'dark' | 'system';
    notifications?: boolean;
    autoSync?: boolean;
  }): Promise<void> {
    try {
      this.setState({ isLoading: true, error: null });

      const response = await apiService.updatePreferences(preferences);
      
      if (response.success && response.data?.user) {
        this.setState({
          user: response.data.user,
          isLoading: false,
          error: null,
        });
      } else {
        throw new Error(response.message || 'Preferences update failed');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Preferences update failed';
      this.setState({
        isLoading: false,
        error: errorMessage,
      });
      throw error;
    }
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      this.setState({ isLoading: true, error: null });

      const response = await apiService.changePassword(currentPassword, newPassword);
      
      if (response.success) {
        this.setState({
          isLoading: false,
          error: null,
        });
      } else {
        throw new Error(response.message || 'Password change failed');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Password change failed';
      this.setState({
        isLoading: false,
        error: errorMessage,
      });
      throw error;
    }
  }

  clearError(): void {
    this.setState({ error: null });
  }

  // Helper methods
  isAdmin(): boolean {
    return this.state.user?.role === 'admin';
  }

  isAdvisor(): boolean {
    return this.state.user?.role === 'advisor';
  }

  isFarmer(): boolean {
    return this.state.user?.role === 'farmer';
  }

  getUserName(): string {
    if (!this.state.user) return '';
    return `${this.state.user.firstName} ${this.state.user.lastName}`.trim();
  }

  getUserInitials(): string {
    if (!this.state.user) return '';
    const first = this.state.user.firstName.charAt(0).toUpperCase();
    const last = this.state.user.lastName.charAt(0).toUpperCase();
    return `${first}${last}`;
  }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;
