// Offline Sync Service
// This service handles synchronization between local storage and remote server

import { apiService, ApiError } from './apiService';

export interface SyncResult {
  success: boolean;
  syncedCount: number;
  error?: string;
  timestamp: string;
}

export interface SyncOptions {
  forceSync?: boolean;
  onProgress?: (progress: number) => void;
  onComplete?: (result: SyncResult) => void;
  onError?: (error: Error) => void;
}

class SyncService {
  private isOnline: boolean = navigator.onLine;
  private syncInProgress: boolean = false;
  private lastSyncTime: string | null = null;
  private syncInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.setupEventListeners();
    this.loadLastSyncTime();
  }

  private setupEventListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.autoSync();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
    });
  }

  private loadLastSyncTime() {
    if (typeof window !== 'undefined') {
      this.lastSyncTime = localStorage.getItem('lastSyncTime');
    }
  }

  private saveLastSyncTime(timestamp: string) {
    this.lastSyncTime = timestamp;
    if (typeof window !== 'undefined') {
      localStorage.setItem('lastSyncTime', timestamp);
    }
  }

  // Sync farm events to server
  async syncFarmEvents(events: any[]): Promise<SyncResult> {
    if (!this.isOnline) {
      throw new Error('Device is offline');
    }

    try {
      const response = await apiService.uploadEvents(events, this.lastSyncTime || undefined);
      
      if (response.success && response.data) {
        return {
          success: true,
          syncedCount: response.data.results.created + response.data.results.updated,
          timestamp: response.data.timestamp,
        };
      } else {
        throw new Error(response.message || 'Sync failed');
      }
    } catch (error) {
      const errorMessage = error instanceof ApiError ? error.message : 'Unknown error';
      return {
        success: false,
        syncedCount: 0,
        error: errorMessage,
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Fetch updates from server
  async fetchUpdates(lastSyncTime?: string): Promise<any[]> {
    if (!this.isOnline) {
      throw new Error('Device is offline');
    }

    try {
      const response = await apiService.downloadEvents(lastSyncTime);
      
      if (response.success && response.data) {
        return response.data.events || [];
      } else {
        throw new Error(response.message || 'Failed to fetch updates');
      }
    } catch (error) {
      console.error('Failed to fetch updates:', error);
      return [];
    }
  }

  // Perform full synchronization
  async performSync(options: SyncOptions = {}): Promise<SyncResult> {
    if (this.syncInProgress && !options.forceSync) {
      throw new Error('Sync already in progress');
    }

    if (!this.isOnline) {
      throw new Error('Device is offline');
    }

    this.syncInProgress = true;
    const startTime = Date.now();

    try {
      // Import storage functions dynamically to avoid circular dependencies
      const { farmEventsStorage } = await import('./storage');
      
      // Get pending events
      const pendingEvents = await farmEventsStorage.getPendingSync();
      
      // Use full sync API endpoint for better performance
      const response = await apiService.performFullSync(pendingEvents, this.lastSyncTime || undefined);
      
      if (response.success && response.data) {
        const { results } = response.data;
        
        // Mark uploaded events as synced
        if (results.upload.created > 0 || results.upload.updated > 0) {
          const syncedIds = pendingEvents.map(event => event.id);
          await farmEventsStorage.markAsSynced(syncedIds);
        }
        
        // Save downloaded events
        if (results.download.events.length > 0) {
          for (const event of results.download.events) {
            await farmEventsStorage.save(event);
          }
        }
        
        this.saveLastSyncTime(response.data.timestamp);
        this.syncInProgress = false;
        
        const result: SyncResult = {
          success: true,
          syncedCount: results.upload.created + results.upload.updated,
          timestamp: response.data.timestamp,
        };
        
        options.onComplete?.(result);
        return result;
      } else {
        throw new Error(response.message || 'Sync failed');
      }
      
    } catch (error) {
      this.syncInProgress = false;
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      const result: SyncResult = {
        success: false,
        syncedCount: 0,
        error: errorMessage,
        timestamp: new Date().toISOString(),
      };
      
      options.onError?.(error instanceof Error ? error : new Error(errorMessage));
      return result;
    }
  }

  // Auto-sync when coming online
  private async autoSync() {
    if (this.isOnline && !this.syncInProgress) {
      try {
        await this.performSync();
      } catch (error) {
        console.error('Auto-sync failed:', error);
      }
    }
  }

  // Start periodic sync
  startPeriodicSync(intervalMs: number = 5 * 60 * 1000) { // 5 minutes
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }
    
    this.syncInterval = setInterval(() => {
      if (this.isOnline && !this.syncInProgress) {
        this.performSync().catch(error => {
          console.error('Periodic sync failed:', error);
        });
      }
    }, intervalMs);
  }

  // Stop periodic sync
  stopPeriodicSync() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  // Get sync status
  getSyncStatus() {
    return {
      isOnline: this.isOnline,
      syncInProgress: this.syncInProgress,
      lastSyncTime: this.lastSyncTime,
    };
  }

  // Check if device is online
  isDeviceOnline(): boolean {
    return this.isOnline;
  }

  // Check if sync is in progress
  isSyncInProgress(): boolean {
    return this.syncInProgress;
  }
}

// Export singleton instance
export const syncService = new SyncService();
