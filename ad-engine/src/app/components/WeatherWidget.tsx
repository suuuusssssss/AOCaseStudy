import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
  Cloud,
  CloudRain,
  Sun,
  Wind,
  Droplets,
  Gauge,
  RefreshCw,
} from "lucide-react";
import { useWeather } from "../context/WeatherContext";
import { useState } from "react";

export function WeatherWidget() {
  const { zones, loading, error, refreshWeather } = useWeather();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshWeather();
    setIsRefreshing(false);
  };

  // Get OKC metro (primary zone for widget display)
  const primaryZone = zones.find((z) => z.zone === "Norman");

  if (!primaryZone) {
    return (
      <Card className="p-6 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <div className="text-center text-muted-foreground">
          Loading weather data...
        </div>
      </Card>
    );
  }

  const weather = primaryZone.weather;
  const isRaining = weather.rainfall > 0;
  const isCold = weather.temperature < 50;

  return (
    <Card className="p-6 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-lg mb-1">OKC Metro Weather</h3>
            <p className="text-sm text-muted-foreground">{primaryZone.zone}</p>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleRefresh}
            disabled={isRefreshing || loading}
          >
            <RefreshCw
              className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
            />
          </Button>
        </div>

        {/* Current Conditions */}
        <div className="flex items-center gap-4 bg-white/50 p-4 rounded-lg">
          <div className="text-4xl font-bold">{Math.round(weather.temperature)}°</div>
          <div className="flex-1">
            <div className="text-sm font-semibold">{weather.condition}</div>
            <div className="text-xs text-muted-foreground">
              Feels like {Math.round(weather.feelsLike)}°F
            </div>
          </div>
          <div className="text-4xl">
            {isRaining ? (
              <CloudRain className="w-10 h-10 text-blue-500" />
            ) : isCold ? (
              <Cloud className="w-10 h-10 text-gray-500" />
            ) : (
              <Sun className="w-10 h-10 text-yellow-500" />
            )}
          </div>
        </div>

        {/* Weather Details Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 p-2 bg-white/50 rounded-lg">
            <Wind className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <div className="text-xs">
              <div className="text-muted-foreground">Wind</div>
              <div className="font-semibold">{Math.round(weather.windSpeed)} mph</div>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2 bg-white/50 rounded-lg">
            <Droplets className="w-4 h-4 text-blue-500 flex-shrink-0" />
            <div className="text-xs">
              <div className="text-muted-foreground">Humidity</div>
              <div className="font-semibold">{Math.round(weather.humidity)}%</div>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2 bg-white/50 rounded-lg">
            <CloudRain className="w-4 h-4 text-blue-600 flex-shrink-0" />
            <div className="text-xs">
              <div className="text-muted-foreground">Rainfall</div>
              <div className="font-semibold">{weather.rainfall.toFixed(2)}</div>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2 bg-white/50 rounded-lg">
            <Gauge className="w-4 h-4 text-primary flex-shrink-0" />
            <div className="text-xs">
              <div className="text-muted-foreground">Soil Moisture</div>
              <div className="font-semibold">{Math.round(weather.soilMoisture)}%</div>
            </div>
          </div>
        </div>

        {/* Pest Alert */}
        <div className="p-3 bg-accent/10 border border-accent/30 rounded-lg">
          <div className="flex items-start gap-2">
            <div className="text-accent flex-shrink-0">⚠️</div>
            <div className="text-sm">
              <div className="font-semibold text-accent">Active Pest Season Alert</div>
              <div className="text-xs text-muted-foreground mt-1">
                {isRaining
                  ? "High rainfall increases mosquito and termite risk"
                  : weather.humidity > 70
                    ? "High humidity favors pest activity"
                    : "Check risk analysis for zone-specific threats"}
              </div>
            </div>
          </div>
        </div>

        {/* All Zones Quick View */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-muted-foreground">ALL ZONES</div>
          <div className="flex flex-wrap gap-2">
            {zones.map((zone) => (
              <Badge key={zone.zone} variant="outline" className="text-xs">
                {zone.zone}: {Math.round(zone.weather.temperature)}°F
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
