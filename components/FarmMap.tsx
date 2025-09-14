'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Plus, Eye, Edit3 } from 'lucide-react';

interface FarmPlot {
  id: string;
  name: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  area: number; // in acres
  cropType: string;
  lastActivity: string;
  status: 'active' | 'fallow' | 'harvested';
}

export function FarmMap() {
  const { t } = useTranslation();
  const [farmPlots, setFarmPlots] = useState<FarmPlot[]>([]);
  const [selectedPlot, setSelectedPlot] = useState<FarmPlot | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Simulate loading farm plots data
  useEffect(() => {
    const loadFarmPlots = async () => {
      setIsLoading(true);
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock farm plots data
      const mockPlots: FarmPlot[] = [
        {
          id: '1',
          name: 'North Field',
          coordinates: { lat: 13.0827, lng: 80.2707 },
          area: 2.5,
          cropType: 'Rice',
          lastActivity: '2024-01-15',
          status: 'active',
        },
        {
          id: '2',
          name: 'South Field',
          coordinates: { lat: 13.0820, lng: 80.2710 },
          area: 1.8,
          cropType: 'Wheat',
          lastActivity: '2024-01-10',
          status: 'active',
        },
        {
          id: '3',
          name: 'East Field',
          coordinates: { lat: 13.0830, lng: 80.2705 },
          area: 3.2,
          cropType: 'Corn',
          lastActivity: '2024-01-05',
          status: 'harvested',
        },
        {
          id: '4',
          name: 'West Field',
          coordinates: { lat: 13.0825, lng: 80.2715 },
          area: 2.0,
          cropType: 'Sugarcane',
          lastActivity: '2023-12-20',
          status: 'fallow',
        },
      ];
      
      setFarmPlots(mockPlots);
      setIsLoading(false);
    };

    loadFarmPlots();
  }, []);

  const getStatusColor = (status: FarmPlot['status']) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'harvested':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'fallow':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getStatusIcon = (status: FarmPlot['status']) => {
    switch (status) {
      case 'active':
        return '🌱';
      case 'harvested':
        return '🌾';
      case 'fallow':
        return '🌿';
      default:
        return '📍';
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MapPin className="w-5 h-5" />
            <span>{t('navigation.map')}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
            <span className="ml-3 text-gray-500">{t('common.loading')}</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">{t('navigation.map')}</h2>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Add Plot
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Placeholder */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Farm Plots Overview</CardTitle>
              <CardDescription>
                Interactive map showing your farm plots and their current status
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Simple map placeholder - in a real app, this would be a Leaflet map */}
              <div className="relative bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900 dark:to-green-800 rounded-lg h-96 overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <MapPin className="w-16 h-16 text-green-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-green-800 dark:text-green-200 mb-2">
                      Interactive Farm Map
                    </h3>
                    <p className="text-green-700 dark:text-green-300">
                      Click on plot markers to view details
                    </p>
                  </div>
                </div>
                
                {/* Plot markers */}
                {farmPlots.map((plot, index) => (
                  <button
                    key={plot.id}
                    onClick={() => setSelectedPlot(plot)}
                    className={`absolute w-8 h-8 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-sm font-bold transform -translate-x-1/2 -translate-y-1/2 ${
                      selectedPlot?.id === plot.id 
                        ? 'bg-blue-600 text-white scale-110' 
                        : 'bg-white text-gray-800 hover:scale-105 transition-transform'
                    }`}
                    style={{
                      left: `${20 + (index * 15)}%`,
                      top: `${30 + (index * 10)}%`,
                    }}
                  >
                    {getStatusIcon(plot.status)}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Plot Details Sidebar */}
        <div className="space-y-4">
          {selectedPlot ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <span>{getStatusIcon(selectedPlot.status)}</span>
                  <span>{selectedPlot.name}</span>
                </CardTitle>
                <CardDescription>
                  <Badge className={getStatusColor(selectedPlot.status)}>
                    {selectedPlot.status}
                  </Badge>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="font-medium text-gray-600 dark:text-gray-400">Area</div>
                    <div className="font-semibold">{selectedPlot.area} acres</div>
                  </div>
                  <div>
                    <div className="font-medium text-gray-600 dark:text-gray-400">Crop Type</div>
                    <div className="font-semibold">{selectedPlot.cropType}</div>
                  </div>
                </div>
                
                <div>
                  <div className="font-medium text-gray-600 dark:text-gray-400 mb-1">Last Activity</div>
                  <div className="text-sm">
                    {new Date(selectedPlot.lastActivity).toLocaleDateString()}
                  </div>
                </div>
                
                <div>
                  <div className="font-medium text-gray-600 dark:text-gray-400 mb-1">Coordinates</div>
                  <div className="text-sm font-mono">
                    {selectedPlot.coordinates.lat.toFixed(4)}, {selectedPlot.coordinates.lng.toFixed(4)}
                  </div>
                </div>
                
                <div className="flex space-x-2 pt-4">
                  <Button size="sm" variant="outline" className="flex-1">
                    <Eye className="w-4 h-4 mr-2" />
                    View Details
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1">
                    <Edit3 className="w-4 h-4 mr-2" />
                    Edit Plot
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  Select a Plot
                </h3>
                <p className="text-gray-500 dark:text-gray-400">
                  Click on any plot marker to view its details
                </p>
              </CardContent>
            </Card>
          )}

          {/* All Plots Summary */}
          <Card>
            <CardHeader>
              <CardTitle>All Plots</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {farmPlots.map((plot) => (
                  <div
                    key={plot.id}
                    onClick={() => setSelectedPlot(plot)}
                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedPlot?.id === plot.id
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span>{getStatusIcon(plot.status)}</span>
                        <div>
                          <div className="font-medium">{plot.name}</div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {plot.cropType} • {plot.area} acres
                          </div>
                        </div>
                      </div>
                      <Badge className={getStatusColor(plot.status)}>
                        {plot.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
