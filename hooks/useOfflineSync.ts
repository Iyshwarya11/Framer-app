import { useState, useEffect, useCallback } from 'react';
import { farmEventsStorage, syncStatusStorage, FarmEvent, SyncStatus } from '@/lib/storage';
import { syncService } from '@/lib/syncService';

export const useOfflineSync = () => {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    isOnline: true,
    lastSync: null,
    pendingChanges: 0,
    isSyncing: false,
  });

  const [pendingEvents, setPendingEvents] = useState<FarmEvent[]>([]);

  // Initialize sync status
  useEffect(() => {
    const initializeSyncStatus = async () => {
      const status = await syncStatusStorage.get();
      setSyncStatus(status);
    };
    initializeSyncStatus();
  }, []);

  // Listen for online/offline events
  useEffect(() => {
    const handleOnline = () => {
      setSyncStatus(prev => ({ ...prev, isOnline: true }));
      syncStatusStorage.update({ isOnline: true });
    };

    const handleOffline = () => {
      setSyncStatus(prev => ({ ...prev, isOnline: false }));
      syncStatusStorage.update({ isOnline: false });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Start periodic sync
    syncService.startPeriodicSync();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      syncService.stopPeriodicSync();
    };
  }, []);

  // Update pending changes count
  useEffect(() => {
    const updatePendingCount = async () => {
      const pending = await farmEventsStorage.getPendingSync();
      setPendingEvents(pending);
      setSyncStatus(prev => ({ ...prev, pendingChanges: pending.length }));
      await syncStatusStorage.update({ pendingChanges: pending.length });
    };

    updatePendingCount();
  }, []);

  // Sync with server using the sync service
  const syncWithServer = useCallback(async () => {
    if (syncStatus.isSyncing || !syncStatus.isOnline) return;

    setSyncStatus(prev => ({ ...prev, isSyncing: true }));
    await syncStatusStorage.update({ isSyncing: true });

    try {
      const result = await syncService.performSync({
        onProgress: (progress) => {
          console.log('Sync progress:', progress);
        },
        onComplete: (result) => {
          console.log('Sync completed:', result);
        },
        onError: (error) => {
          console.error('Sync error:', error);
        },
      });

      if (result.success) {
        setSyncStatus(prev => ({ 
          ...prev, 
          isSyncing: false, 
          lastSync: result.timestamp,
          pendingChanges: 0
        }));
        await syncStatusStorage.update({ 
          isSyncing: false, 
          lastSync: result.timestamp,
          pendingChanges: 0
        });

        // Update pending events
        const updatedPending = await farmEventsStorage.getPendingSync();
        setPendingEvents(updatedPending);
      } else {
        throw new Error(result.error || 'Sync failed');
      }

    } catch (error) {
      console.error('Sync failed:', error);
      setSyncStatus(prev => ({ ...prev, isSyncing: false }));
      await syncStatusStorage.update({ isSyncing: false });
    }
  }, [syncStatus.isSyncing, syncStatus.isOnline]);

  // Auto-sync when coming online
  useEffect(() => {
    if (syncStatus.isOnline && syncStatus.pendingChanges > 0 && !syncStatus.isSyncing) {
      const autoSync = async () => {
        await new Promise(resolve => setTimeout(resolve, 1000)); // Small delay
        await syncWithServer();
      };
      autoSync();
    }
  }, [syncStatus.isOnline, syncStatus.pendingChanges, syncStatus.isSyncing, syncWithServer]);

  return {
    syncStatus,
    pendingEvents,
    syncWithServer,
    refreshPendingCount: async () => {
      const pending = await farmEventsStorage.getPendingSync();
      setPendingEvents(pending);
      setSyncStatus(prev => ({ ...prev, pendingChanges: pending.length }));
      await syncStatusStorage.update({ pendingChanges: pending.length });
    },
  };
};
