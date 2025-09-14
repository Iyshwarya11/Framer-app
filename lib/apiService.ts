// API Service for backend communication
// Handles all HTTP requests to the backend API

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: any[];
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ApiError {
  message: string;
  status: number;
  code?: string;
}

class ApiService {
  private baseURL: string;
  private token: string | null = null;

  constructor() {
    this.baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
    this.loadToken();
  }

  private loadToken() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('auth_token');
    }
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    const data = await response.json();

    if (!response.ok) {
      throw {
        message: data.message || 'An error occurred',
        status: response.status,
        code: data.code,
      } as ApiError;
    }

    return data;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      return await this.handleResponse<T>(response);
    } catch (error) {
      if (error instanceof TypeError) {
        throw {
          message: 'Network error. Please check your connection.',
          status: 0,
          code: 'NETWORK_ERROR',
        } as ApiError;
      }
      throw error;
    }
  }

  // Authentication methods
  async login(email: string, password: string): Promise<ApiResponse<{ user: any; token: string }>> {
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.success && response.data?.token) {
      this.token = response.data.token;
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth_token', response.data.token);
      }
    }

    return response;
  }

  async register(userData: {
    username: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    role?: string;
  }): Promise<ApiResponse<{ user: any; token: string }>> {
    const response = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    if (response.success && response.data?.token) {
      this.token = response.data.token;
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth_token', response.data.token);
      }
    }

    return response;
  }

  async getCurrentUser(): Promise<ApiResponse<{ user: any }>> {
    return this.request('/auth/me');
  }

  async updateProfile(profileData: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    farmInfo?: any;
  }): Promise<ApiResponse<{ user: any }>> {
    return this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  async updatePreferences(preferences: {
    language?: string;
    theme?: string;
    notifications?: boolean;
    autoSync?: boolean;
  }): Promise<ApiResponse<{ user: any }>> {
    return this.request('/auth/preferences', {
      method: 'PUT',
      body: JSON.stringify(preferences),
    });
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<ApiResponse> {
    return this.request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  async logout(): Promise<void> {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }

  // Farm Events methods
  async getFarmEvents(params?: {
    page?: number;
    limit?: number;
    type?: string;
    status?: string;
    priority?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
  }): Promise<ApiResponse<{ events: any[]; pagination: PaginationInfo }>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });
    }
    
    const endpoint = queryParams.toString() ? `/farm-events?${queryParams}` : '/farm-events';
    return this.request(endpoint);
  }

  async getFarmEvent(id: string): Promise<ApiResponse<{ event: any }>> {
    return this.request(`/farm-events/${id}`);
  }

  async createFarmEvent(eventData: any): Promise<ApiResponse<{ event: any }>> {
    return this.request('/farm-events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });
  }

  async updateFarmEvent(id: string, eventData: any): Promise<ApiResponse<{ event: any }>> {
    return this.request(`/farm-events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(eventData),
    });
  }

  async deleteFarmEvent(id: string): Promise<ApiResponse> {
    return this.request(`/farm-events/${id}`, {
      method: 'DELETE',
    });
  }

  async getFarmEventStats(): Promise<ApiResponse<{
    totalEvents: number;
    pendingEvents: number;
    completedEvents: number;
    eventsByType: any[];
    recentEvents: any[];
  }>> {
    return this.request('/farm-events/stats/overview');
  }

  async getCalendarEvents(year: number, month: number): Promise<ApiResponse<{ events: any[] }>> {
    return this.request(`/farm-events/calendar/${year}/${month}`);
  }

  // Sync methods
  async uploadEvents(events: any[], lastSyncTime?: string): Promise<ApiResponse<{
    results: {
      created: number;
      updated: number;
      errors: any[];
    };
    timestamp: string;
  }>> {
    return this.request('/sync/upload', {
      method: 'POST',
      body: JSON.stringify({ events, lastSyncTime }),
    });
  }

  async downloadEvents(lastSyncTime?: string, limit?: number): Promise<ApiResponse<{
    events: any[];
    timestamp: string;
    count: number;
  }>> {
    const queryParams = new URLSearchParams();
    if (lastSyncTime) queryParams.append('lastSyncTime', lastSyncTime);
    if (limit) queryParams.append('limit', limit.toString());
    
    const endpoint = queryParams.toString() ? `/sync/download?${queryParams}` : '/sync/download';
    return this.request(endpoint);
  }

  async performFullSync(events: any[], lastSyncTime?: string): Promise<ApiResponse<{
    results: {
      upload: {
        created: number;
        updated: number;
        errors: any[];
      };
      download: {
        events: any[];
        count: number;
      };
    };
    timestamp: string;
  }>> {
    return this.request('/sync/full', {
      method: 'POST',
      body: JSON.stringify({ events, lastSyncTime }),
    });
  }

  async getSyncStatus(): Promise<ApiResponse<{
    totalEvents: number;
    syncedEvents: number;
    pendingEvents: number;
    lastSyncTime: string | null;
    syncPercentage: number;
  }>> {
    return this.request('/sync/status');
  }

  async retryFailedSync(): Promise<ApiResponse<{
    results: {
      retried: number;
      errors: any[];
    };
    timestamp: string;
  }>> {
    return this.request('/sync/retry', {
      method: 'POST',
    });
  }

  // Utility methods
  isAuthenticated(): boolean {
    return !!this.token;
  }

  getToken(): string | null {
    return this.token;
  }

  setToken(token: string): void {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }
}

// Export singleton instance
export const apiService = new ApiService();
export default apiService;
