'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Cloud, 
  Sun, 
  CloudRain, 
  Wind, 
  Droplets, 
  Thermometer,
  Eye,
  RefreshCw,
  MapPin
} from 'lucide-react';

interface WeatherData {
  location: string;
  current: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    precipitation: number;
    condition: string;
    icon: string;
  };
  forecast: Array<{
    date: string;
    high: number;
    low: number;
    condition: string;
    precipitation: number;
  }>;
  lastUpdated: string;
}

export function WeatherWidget() {
  const { t } = useTranslation();
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Simulate loading weather data (in real app, this would be from a weather API)
  useEffect(() => {
    const loadWeatherData = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Mock weather data
        const mockWeatherData: WeatherData = {
          location: 'Chennai, Tamil Nadu',
          current: {
            temperature: 32,
            humidity: 65,
            windSpeed: 12,
            precipitation: 0,
            condition: 'Partly Cloudy',
            icon: 'partly-cloudy',
          },
          forecast: [
            {
              date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
              high: 34,
              low: 26,
              condition: 'Sunny',
              precipitation: 0,
            },
            {
              date: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
              high: 31,
              low: 24,
              condition: 'Rainy',
              precipitation: 15,
            },
            {
              date: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(),
              high: 29,
              low: 22,
              condition: 'Cloudy',
              precipitation: 8,
            },
          ],
          lastUpdated: new Date().toISOString(),
        };
        
        setWeatherData(mockWeatherData);
      } catch (err) {
        setError('Failed to load weather data');
        console.error('Weather data error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadWeatherData();
  }, []);

  const getWeatherIcon = (condition: string) => {
    const conditionLower = condition.toLowerCase();
    if (conditionLower.includes('sunny') || conditionLower.includes('clear')) {
      return <Sun className="w-6 h-6 text-yellow-500" />;
    } else if (conditionLower.includes('cloudy')) {
      return <Cloud className="w-6 h-6 text-gray-500" />;
    } else if (conditionLower.includes('rain')) {
      return <CloudRain className="w-6 h-6 text-blue-500" />;
    } else {
      return <Cloud className="w-6 h-6 text-gray-500" />;
    }
  };

  const getTemperatureColor = (temp: number) => {
    if (temp >= 35) return 'text-red-600';
    if (temp >= 30) return 'text-orange-600';
    if (temp >= 25) return 'text-yellow-600';
    return 'text-blue-600';
  };

  const refreshWeather = async () => {
    setIsLoading(true);
    setError(null);
    // Simulate refresh
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  if (isLoading && !weatherData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Cloud className="w-5 h-5" />
            <span>{t('weather.title')}</span>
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

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Cloud className="w-5 h-5" />
            <span>{t('weather.title')}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={refreshWeather}>
              <RefreshCw className="w-4 h-4 mr-2" />
              {t('common.retry')}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!weatherData) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">{t('weather.title')}</h2>
        <Button variant="outline" onClick={refreshWeather} disabled={isLoading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Current Weather */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MapPin className="w-5 h-5" />
            <span>{t('weather.current')}</span>
          </CardTitle>
          <CardDescription>{weatherData.location}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Main Weather Info */}
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                {getWeatherIcon(weatherData.current.condition)}
                <div>
                  <div className={`text-4xl font-bold ${getTemperatureColor(weatherData.current.temperature)}`}>
                    {weatherData.current.temperature}°C
                  </div>
                  <div className="text-lg text-gray-600 dark:text-gray-400">
                    {weatherData.current.condition}
                  </div>
                </div>
              </div>
            </div>

            {/* Weather Details */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-2">
                <Droplets className="w-5 h-5 text-blue-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Humidity</div>
                  <div className="font-semibold">{weatherData.current.humidity}%</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Wind className="w-5 h-5 text-gray-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Wind Speed</div>
                  <div className="font-semibold">{weatherData.current.windSpeed} km/h</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <CloudRain className="w-5 h-5 text-blue-600" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Precipitation</div>
                  <div className="font-semibold">{weatherData.current.precipitation} mm</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Eye className="w-5 h-5 text-gray-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Visibility</div>
                  <div className="font-semibold">Good</div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-gray-500">
              Last updated: {new Date(weatherData.lastUpdated).toLocaleString()}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 3-Day Forecast */}
      <Card>
        <CardHeader>
          <CardTitle>{t('weather.forecast')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {weatherData.forecast.map((day, index) => (
              <div key={index} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium">
                    {index === 0 ? 'Tomorrow' : 
                     index === 1 ? 'Day After' : 
                     new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                  </div>
                  {getWeatherIcon(day.condition)}
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-2xl font-bold text-orange-600">{day.high}°</span>
                    <span className="text-lg text-blue-600">{day.low}°</span>
                  </div>
                  
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {day.condition}
                  </div>
                  
                  {day.precipitation > 0 && (
                    <div className="flex items-center space-x-1">
                      <CloudRain className="w-4 h-4 text-blue-500" />
                      <span className="text-sm text-blue-600">{day.precipitation}mm</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Farming Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Farming Recommendations</CardTitle>
          <CardDescription>Based on current weather conditions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {weatherData.current.temperature > 35 && (
              <div className="flex items-start space-x-2 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                <Thermometer className="w-5 h-5 text-orange-600 mt-0.5" />
                <div>
                  <div className="font-medium text-orange-800 dark:text-orange-200">
                    High Temperature Alert
                  </div>
                  <div className="text-sm text-orange-700 dark:text-orange-300">
                    Consider early morning or evening irrigation to avoid heat stress.
                  </div>
                </div>
              </div>
            )}
            
            {weatherData.forecast.some(day => day.precipitation > 10) && (
              <div className="flex items-start space-x-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <CloudRain className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <div className="font-medium text-blue-800 dark:text-blue-200">
                    Rainfall Expected
                  </div>
                  <div className="text-sm text-blue-700 dark:text-blue-300">
                    Reduce irrigation schedule. Check drainage systems.
                  </div>
                </div>
              </div>
            )}
            
            {weatherData.current.humidity > 70 && (
              <div className="flex items-start space-x-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <Droplets className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div>
                  <div className="font-medium text-yellow-800 dark:text-yellow-200">
                    High Humidity
                  </div>
                  <div className="text-sm text-yellow-700 dark:text-yellow-300">
                    Monitor for fungal diseases. Ensure good air circulation.
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
