'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  AlertTriangle, 
  Droplets, 
  Bug, 
  CloudRain, 
  Thermometer,
  RefreshCw
} from 'lucide-react';

interface Alert {
  id: string;
  type: 'cropHealth' | 'droughtRisk' | 'pestAlert' | 'weatherAlert';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  timestamp: string;
  acknowledged: boolean;
}

export function AlertsPanel() {
  const { t } = useTranslation();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Simulate loading alerts (in real app, this would be from an API)
  useEffect(() => {
    const loadAlerts = async () => {
      setIsLoading(true);
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock alerts data
      const mockAlerts: Alert[] = [
        {
          id: '1',
          type: 'cropHealth',
          title: 'Crop Health Alert',
          description: 'Your rice crop shows signs of nutrient deficiency. Consider applying nitrogen fertilizer.',
          severity: 'medium',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
          acknowledged: false,
        },
        {
          id: '2',
          type: 'droughtRisk',
          title: 'Drought Risk Warning',
          description: 'Low soil moisture detected. Irrigation recommended within 24 hours.',
          severity: 'high',
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
          acknowledged: false,
        },
        {
          id: '3',
          type: 'pestAlert',
          title: 'Pest Activity Detected',
          description: 'Increased aphid activity observed in the northern section of your field.',
          severity: 'low',
          timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
          acknowledged: true,
        },
        {
          id: '4',
          type: 'weatherAlert',
          title: 'Weather Advisory',
          description: 'Heavy rainfall expected in the next 48 hours. Consider delaying irrigation.',
          severity: 'medium',
          timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
          acknowledged: false,
        },
      ];
      
      setAlerts(mockAlerts);
      setIsLoading(false);
    };

    loadAlerts();
  }, []);

  const getAlertIcon = (type: Alert['type']) => {
    switch (type) {
      case 'cropHealth':
        return <Thermometer className="w-5 h-5" />;
      case 'droughtRisk':
        return <Droplets className="w-5 h-5" />;
      case 'pestAlert':
        return <Bug className="w-5 h-5" />;
      case 'weatherAlert':
        return <CloudRain className="w-5 h-5" />;
      default:
        return <AlertTriangle className="w-5 h-5" />;
    }
  };

  const getSeverityColor = (severity: Alert['severity']) => {
    switch (severity) {
      case 'low':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId 
          ? { ...alert, acknowledged: true }
          : alert
      )
    );
  };

  const refreshAlerts = async () => {
    setIsLoading(true);
    // Simulate refresh
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  const unacknowledgedAlerts = alerts.filter(alert => !alert.acknowledged);
  const acknowledgedAlerts = alerts.filter(alert => alert.acknowledged);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5" />
            <span>{t('alerts.title')}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="w-6 h-6 animate-spin text-gray-500" />
            <span className="ml-2 text-gray-500">{t('common.loading')}</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">{t('alerts.title')}</h2>
        <Button variant="outline" onClick={refreshAlerts} disabled={isLoading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Unacknowledged Alerts */}
      {unacknowledgedAlerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <span>Active Alerts ({unacknowledgedAlerts.length})</span>
            </CardTitle>
            <CardDescription>
              These alerts require your attention
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {unacknowledgedAlerts.map((alert) => (
              <Alert key={alert.id} className="border-l-4 border-l-red-500">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-0.5">
                    {getAlertIcon(alert.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <AlertTitle className="flex items-center justify-between">
                      <span>{alert.title}</span>
                      <Badge className={getSeverityColor(alert.severity)}>
                        {alert.severity}
                      </Badge>
                    </AlertTitle>
                    <AlertDescription className="mt-2">
                      {alert.description}
                    </AlertDescription>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-gray-500">
                        {new Date(alert.timestamp).toLocaleString()}
                      </span>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => acknowledgeAlert(alert.id)}
                      >
                        Acknowledge
                      </Button>
                    </div>
                  </div>
                </div>
              </Alert>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Acknowledged Alerts */}
      {acknowledgedAlerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-gray-500" />
              <span>Acknowledged Alerts ({acknowledgedAlerts.length})</span>
            </CardTitle>
            <CardDescription>
              Previously reviewed alerts
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {acknowledgedAlerts.map((alert) => (
              <Alert key={alert.id} className="border-l-4 border-l-gray-300 opacity-75">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-0.5">
                    {getAlertIcon(alert.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <AlertTitle className="flex items-center justify-between">
                      <span>{alert.title}</span>
                      <Badge className={getSeverityColor(alert.severity)}>
                        {alert.severity}
                      </Badge>
                    </AlertTitle>
                    <AlertDescription className="mt-2">
                      {alert.description}
                    </AlertDescription>
                    <div className="mt-3">
                      <span className="text-xs text-gray-500">
                        Acknowledged • {new Date(alert.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </Alert>
            ))}
          </CardContent>
        </Card>
      )}

      {/* No Alerts */}
      {alerts.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {t('alerts.noAlerts')}
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              All systems are running smoothly. Check back later for updates.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
