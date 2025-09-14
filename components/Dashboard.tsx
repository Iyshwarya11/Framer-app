'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Wifi, 
  WifiOff, 
  Sync, 
  AlertTriangle, 
  CloudRain, 
  MapPin,
  Settings,
  Globe
} from 'lucide-react';
import { SyncStatus } from '@/components/SyncStatus';
import { AlertsPanel } from '@/components/AlertsPanel';
import { WeatherWidget } from '@/components/WeatherWidget';
import { FarmEventForm } from '@/components/FarmEventForm';
import { LanguageSelector } from '@/components/LanguageSelector';
import { FarmMap } from '@/components/FarmMap';
import { useOfflineSync } from '@/hooks/useOfflineSync';
import { farmEventsStorage, FarmEvent } from '@/lib/storage';

export function Dashboard() {
  const { t } = useTranslation();
  const { syncStatus, syncWithServer } = useOfflineSync();
  const [recentEvents, setRecentEvents] = useState<FarmEvent[]>([]);
  const [showEventForm, setShowEventForm] = useState(false);

  // Load recent events
  useEffect(() => {
    const loadRecentEvents = async () => {
      const events = await farmEventsStorage.getAll();
      // Sort by date and take the 5 most recent
      const sorted = events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setRecentEvents(sorted.slice(0, 5));
    };

    loadRecentEvents();
  }, [showEventForm]); // Reload when form is closed

  const handleEventSaved = () => {
    setShowEventForm(false);
    // Events will be reloaded by the useEffect
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">🌱</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  {t('app.title')}
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {t('app.subtitle')}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <SyncStatus />
              <LanguageSelector />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {showEventForm ? (
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Plus className="w-5 h-5" />
                  <span>{t('events.addEvent')}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <FarmEventForm onSave={handleEventSaved} onCancel={() => setShowEventForm(false)} />
              </CardContent>
            </Card>
          </div>
        ) : (
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview">{t('navigation.dashboard')}</TabsTrigger>
              <TabsTrigger value="events">{t('navigation.events')}</TabsTrigger>
              <TabsTrigger value="alerts">{t('navigation.alerts')}</TabsTrigger>
              <TabsTrigger value="weather">{t('navigation.weather')}</TabsTrigger>
              <TabsTrigger value="map">{t('navigation.map')}</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Welcome Card */}
                <Card className="md:col-span-2">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <span>👋</span>
                      <span>{t('dashboard.welcome')}</span>
                    </CardTitle>
                    <CardDescription>
                      {t('dashboard.quickActions')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-3">
                      <Button 
                        onClick={() => setShowEventForm(true)}
                        className="flex items-center space-x-2"
                        size="lg"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{t('events.addEvent')}</span>
                      </Button>
                      <Button variant="outline" size="lg">
                        <MapPin className="w-4 h-4 mr-2" />
                        {t('navigation.map')}
                      </Button>
                      <Button variant="outline" size="lg">
                        <Settings className="w-4 h-4 mr-2" />
                        {t('navigation.settings')}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Sync Status Card */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      {syncStatus.isOnline ? (
                        <Wifi className="w-5 h-5 text-green-600" />
                      ) : (
                        <WifiOff className="w-5 h-5 text-red-600" />
                      )}
                      <span>{t('dashboard.syncStatus')}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {syncStatus.isOnline ? t('sync.online') : t('sync.offline')}
                      </span>
                      <Badge variant={syncStatus.isOnline ? 'default' : 'destructive'}>
                        {syncStatus.isOnline ? 'Online' : 'Offline'}
                      </Badge>
                    </div>
                    
                    {syncStatus.pendingChanges > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {t('sync.pendingChanges', { count: syncStatus.pendingChanges })}
                        </span>
                        <Button 
                          size="sm" 
                          onClick={syncWithServer}
                          disabled={syncStatus.isSyncing || !syncStatus.isOnline}
                        >
                          {syncStatus.isSyncing ? (
                            <Sync className="w-4 h-4 animate-spin" />
                          ) : (
                            <Sync className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Recent Events */}
              <Card>
                <CardHeader>
                  <CardTitle>{t('dashboard.recentEvents')}</CardTitle>
                </CardHeader>
                <CardContent>
                  {recentEvents.length > 0 ? (
                    <div className="space-y-3">
                      {recentEvents.map((event) => (
                        <div key={event.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <div>
                              <p className="font-medium">{t(`events.types.${event.type}`)}</p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {new Date(event.date).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <Badge variant={event.synced ? 'default' : 'secondary'}>
                            {event.synced ? 'Synced' : 'Pending'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                      <p>No events yet. Add your first farm event!</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Events Tab */}
            <TabsContent value="events">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">{t('events.title')}</h2>
                <Button onClick={() => setShowEventForm(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  {t('events.addEvent')}
                </Button>
              </div>
              {/* Events list would go here */}
            </TabsContent>

            {/* Alerts Tab */}
            <TabsContent value="alerts">
              <AlertsPanel />
            </TabsContent>

            {/* Weather Tab */}
            <TabsContent value="weather">
              <WeatherWidget />
            </TabsContent>

            {/* Map Tab */}
            <TabsContent value="map">
              <FarmMap />
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}
