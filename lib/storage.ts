import localforage from 'localforage';

// Configure localforage
localforage.config({
  name: 'FarmerApp',
  storeName: 'farm_events',
  description: 'Offline storage for farm events and app data',
});

export interface FarmEvent {
  id: string;
  type: 'sowing' | 'irrigation' | 'pestSighting' | 'harvest' | 'fertilization' | 'pruning' | 'other';
  date: string;
  description: string;
  location?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  createdAt: string;
  updatedAt: string;
  synced: boolean;
}

export interface SyncStatus {
  isOnline: boolean;
  lastSync: string | null;
  pendingChanges: number;
  isSyncing: boolean;
}

export interface AppSettings {
  language: 'en' | 'ta' | 'kn';
  theme: 'light' | 'dark' | 'system';
  notifications: boolean;
  autoSync: boolean;
}

// Storage keys
const STORAGE_KEYS = {
  FARM_EVENTS: 'farm_events',
  SYNC_STATUS: 'sync_status',
  APP_SETTINGS: 'app_settings',
  PENDING_SYNC: 'pending_sync',
} as const;

// Farm Events Storage
export const farmEventsStorage = {
  async getAll(): Promise<FarmEvent[]> {
    try {
      const events = await localforage.getItem<FarmEvent[]>(STORAGE_KEYS.FARM_EVENTS);
      return events || [];
    } catch (error) {
      console.error('Error getting farm events:', error);
      return [];
    }
  },

  async getById(id: string): Promise<FarmEvent | null> {
    try {
      const events = await this.getAll();
      return events.find(event => event.id === id) || null;
    } catch (error) {
      console.error('Error getting farm event by ID:', error);
      return null;
    }
  },

  async save(event: FarmEvent): Promise<void> {
    try {
      const events = await this.getAll();
      const existingIndex = events.findIndex(e => e.id === event.id);
      
      if (existingIndex >= 0) {
        events[existingIndex] = { ...event, updatedAt: new Date().toISOString() };
      } else {
        events.push(event);
      }
      
      await localforage.setItem(STORAGE_KEYS.FARM_EVENTS, events);
    } catch (error) {
      console.error('Error saving farm event:', error);
      throw error;
    }
  },

  async delete(id: string): Promise<void> {
    try {
      const events = await this.getAll();
      const filteredEvents = events.filter(event => event.id !== id);
      await localforage.setItem(STORAGE_KEYS.FARM_EVENTS, filteredEvents);
    } catch (error) {
      console.error('Error deleting farm event:', error);
      throw error;
    }
  },

  async getPendingSync(): Promise<FarmEvent[]> {
    try {
      const events = await this.getAll();
      return events.filter(event => !event.synced);
    } catch (error) {
      console.error('Error getting pending sync events:', error);
      return [];
    }
  },

  async markAsSynced(ids: string[]): Promise<void> {
    try {
      const events = await this.getAll();
      const updatedEvents = events.map(event => 
        ids.includes(event.id) ? { ...event, synced: true } : event
      );
      await localforage.setItem(STORAGE_KEYS.FARM_EVENTS, updatedEvents);
    } catch (error) {
      console.error('Error marking events as synced:', error);
      throw error;
    }
  },
};

// Sync Status Storage
export const syncStatusStorage = {
  async get(): Promise<SyncStatus> {
    try {
      const status = await localforage.getItem<SyncStatus>(STORAGE_KEYS.SYNC_STATUS);
      return status || {
        isOnline: navigator.onLine,
        lastSync: null,
        pendingChanges: 0,
        isSyncing: false,
      };
    } catch (error) {
      console.error('Error getting sync status:', error);
      return {
        isOnline: navigator.onLine,
        lastSync: null,
        pendingChanges: 0,
        isSyncing: false,
      };
    }
  },

  async update(updates: Partial<SyncStatus>): Promise<void> {
    try {
      const currentStatus = await this.get();
      const newStatus = { ...currentStatus, ...updates };
      await localforage.setItem(STORAGE_KEYS.SYNC_STATUS, newStatus);
    } catch (error) {
      console.error('Error updating sync status:', error);
      throw error;
    }
  },
};

// App Settings Storage
export const appSettingsStorage = {
  async get(): Promise<AppSettings> {
    try {
      const settings = await localforage.getItem<AppSettings>(STORAGE_KEYS.APP_SETTINGS);
      return settings || {
        language: 'en',
        theme: 'system',
        notifications: true,
        autoSync: true,
      };
    } catch (error) {
      console.error('Error getting app settings:', error);
      return {
        language: 'en',
        theme: 'system',
        notifications: true,
        autoSync: true,
      };
    }
  },

  async update(updates: Partial<AppSettings>): Promise<void> {
    try {
      const currentSettings = await this.get();
      const newSettings = { ...currentSettings, ...updates };
      await localforage.setItem(STORAGE_KEYS.APP_SETTINGS, newSettings);
    } catch (error) {
      console.error('Error updating app settings:', error);
      throw error;
    }
  },
};

// Utility functions
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const formatDate = (date: string | Date): string => {
  const d = new Date(date);
  return d.toLocaleDateString();
};

export const formatDateTime = (date: string | Date): string => {
  const d = new Date(date);
  return d.toLocaleString();
};
