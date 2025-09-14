'use client';

import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Wifi, WifiOff, Sync, Clock } from 'lucide-react';
import { useOfflineSync } from '@/hooks/useOfflineSync';
import { formatDateTime } from '@/lib/storage';

export function SyncStatus() {
  const { t } = useTranslation();
  const { syncStatus, syncWithServer } = useOfflineSync();

  return (
    <div className="flex items-center space-x-2">
      {/* Online/Offline Status */}
      <div className="flex items-center space-x-1">
        {syncStatus.isOnline ? (
          <Wifi className="w-4 h-4 text-green-600" />
        ) : (
          <WifiOff className="w-4 h-4 text-red-600" />
        )}
        <Badge variant={syncStatus.isOnline ? 'default' : 'destructive'} className="text-xs">
          {syncStatus.isOnline ? t('sync.online') : t('sync.offline')}
        </Badge>
      </div>

      {/* Pending Changes */}
      {syncStatus.pendingChanges > 0 && (
        <div className="flex items-center space-x-1">
          <Badge variant="secondary" className="text-xs">
            {syncStatus.pendingChanges}
          </Badge>
          <Button
            size="sm"
            variant="outline"
            onClick={syncWithServer}
            disabled={syncStatus.isSyncing || !syncStatus.isOnline}
            className="h-6 px-2"
          >
            {syncStatus.isSyncing ? (
              <Sync className="w-3 h-3 animate-spin" />
            ) : (
              <Sync className="w-3 h-3" />
            )}
          </Button>
        </div>
      )}

      {/* Last Sync Time */}
      {syncStatus.lastSync && (
        <div className="flex items-center space-x-1 text-xs text-gray-500 dark:text-gray-400">
          <Clock className="w-3 h-3" />
          <span>{formatDateTime(syncStatus.lastSync)}</span>
        </div>
      )}
    </div>
  );
}
