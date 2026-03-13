"use client";

import { useEffect, useState, useCallback } from "react";
import { AlertTriangle, Droplets, Thermometer, Wind, MapPin, RefreshCw, Bug, Leaf } from "lucide-react";

/* ─── Types ─── */
interface WeatherData {
  temperature: number;
  humidity: number;
  rainfall: number;
  soilMoisture: number;
  windSpeed: number;
  weatherCode: number;
}

interface PestRisk {
  name: string;
  score: number;
  icon: string;
}

interface LocationData {
  name: string;
  lat: number;
  lng: number;
  weather: WeatherData | null;
  pestRisks: PestRisk[];
  lawnRisks: { name: string; score: number }[];
  loading: boolean;
}

/* ─── OKC Metro Locations ─── */
const LOCATIONS: { name: string; lat: number; lng: number }[] = [
  { name: "Norman", lat: 35.2226, lng: -97.4395 },
  { name: "Moore", lat: 35.3395, lng: -97.4867 },
  { name: "South OKC", lat: 35.3859, lng: -97.4957 },
  { name: "Edmond", lat: 35.6528, lng: -97.4781 },
  { name: "Midwest City", lat: 35.4495, lng: -97.3967 },
  { name: "Noble", lat: 35.1392, lng: -97.3948 },
  { name: "Del City", lat: 35.4420, lng: -97.4409 },
  { name: "Yukon", lat: 35.5067, lng: -97.7625 },
];

/* ─── Risk Engine ─── */
function calcPestRisks(w: WeatherData): PestRisk[] {
  const t = w.temperature;
  const h = w.humidity;
  const r = w.rainfall;
  const s = w.soilMoisture;

  const clamp = (v: number) => Math.min(100, Math.max(0, Math.round(v)));

  return [
    {
      name: "Termites",
      icon: "🪵",
      score: clamp(
        (t >= 70 && t <= 90 ? 90 : t >= 60 ? 65 : 35) * 0.3 +
        (h >= 60 ? 85 : h >= 40 ? 60 : 30) * 0.25 +
        (r >= 0.5 ? 90 : r >= 0.2 ? 65 : 35) * 0.25 +
        (s >= 50 ? 95 : s >= 30 ? 70 : 40) * 0.2
      ),
    },
    {
      name: "Mosquitoes",
      icon: "🦟",
      score: clamp(
        (t >= 60 && t <= 90 ? 95 : t >= 50 ? 55 : 15) * 0.25 +
        (h >= 70 ? 100 : h >= 50 ? 75 : 25) * 0.3 +
        (r >= 0.3 ? 100 : r >= 0.1 ? 70 : 20) * 0.3 +
        (s >= 60 ? 90 : s >= 40 ? 65 : 40) * 0.15
      ),
    },
    {
      name: "Ants",
      icon: "🐜",
      score: clamp(
        (t >= 65 && t <= 85 ? 90 : t >= 55 ? 65 : 35) * 0.3 +
        (h >= 60 ? 80 : h >= 40 ? 60 : 40) * 0.25 +
        (r >= 0.3 ? 75 : r >= 0.1 ? 55 : 35) * 0.2 +
        (s >= 30 && s <= 70 ? 80 : 60) * 0.25
      ),
    },
    {
      name: "Roaches",
      icon: "🪳",
      score: clamp(
        (t >= 70 && t <= 90 ? 90 : t >= 60 ? 75 : 30) * 0.25 +
        (h >= 70 ? 95 : h >= 50 ? 65 : 25) * 0.35 +
        (r >= 0.3 ? 80 : r >= 0.1 ? 60 : 35) * 0.2 +
        (s >= 60 ? 85 : s >= 40 ? 60 : 30) * 0.2
      ),
    },
    {
      name: "Spiders",
      icon: "🕷️",
      score: clamp(
        (t >= 50 && t <= 75 ? 90 : t > 75 ? 60 : 45) * 0.3 +
        (h >= 40 && h <= 70 ? 85 : 60) * 0.25 +
        (r >= 0.2 ? 70 : 55) * 0.2 +
        (s >= 40 && s <= 70 ? 80 : 65) * 0.25
      ),
    },
    {
      name: "Ticks",
      icon: "🎯",
      score: clamp(
        (t >= 45 && t <= 85 ? 90 : t > 85 ? 55 : 35) * 0.25 +
        (h >= 70 ? 95 : h >= 50 ? 75 : 35) * 0.3 +
        (r >= 0.3 ? 80 : r >= 0.1 ? 65 : 35) * 0.2 +
        (s >= 60 ? 95 : s >= 40 ? 75 : 45) * 0.25
      ),
    },
  ];
}

function calcLawnRisks(w: WeatherData): { name: string; score: number }[] {
  const t = w.temperature;
  const h = w.humidity;
  const r = w.rainfall;
  const clamp = (v: number) => Math.min(100, Math.max(0, Math.round(v)));

  return [
    {
      name: "Crabgrass",
      score: clamp((t >= 70 && t <= 95 ? 85 : 35) * 0.4 + (r < 0.2 ? 70 : 40) * 0.3 + (h < 50 ? 65 : 40) * 0.3),
    },
    {
      name: "Brown Patch",
      score: clamp((t >= 75 && t <= 95 ? 90 : 30) * 0.35 + (h >= 70 ? 95 : 40) * 0.35 + (r >= 0.3 ? 80 : 35) * 0.3),
    },
    {
      name: "Grub Damage",
      score: clamp((t >= 65 && t <= 85 ? 80 : 30) * 0.3 + (w.soilMoisture >= 50 ? 85 : 40) * 0.4 + (h >= 60 ? 70 : 40) * 0.3),
    },
  ];
}

/* ─── Fetch Weather ─── */
async function fetchWeather(lat: number, lng: number): Promise<WeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,rain,wind_speed_10m,weather_code,soil_moisture_0_to_1cm&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch`;

  const res = await fetch(url);
  const data = await res.json();
  const c = data.current;

  return {
    temperature: Math.round(c.temperature_2m),
    humidity: Math.round(c.relative_humidity_2m),
    rainfall: c.rain ?? 0,
    soilMoisture: Math.round((c.soil_moisture_0_to_1cm ?? 0.3) * 100),
    windSpeed: Math.round(c.wind_speed_10m),
    weatherCode: c.weather_code,
  };
}

/* ─── Helpers ─── */
function getRiskColor(score: number): string {
  if (score >= 75) return "#ef4444";
  if (score >= 55) return "#FF9600";
  if (score >= 35) return "#FFC800";
  return "#58CC02";
}

function getRiskLabel(score: number): string {
  if (score >= 75) return "Critical";
  if (score >= 55) return "High";
  if (score >= 35) return "Moderate";
  return "Low";
}

function getWeatherEmoji(code: number): string {
  if (code === 0) return "☀️";
  if (code <= 3) return "⛅";
  if (code <= 48) return "🌫️";
  if (code <= 67) return "🌧️";
  if (code <= 77) return "🌨️";
  if (code <= 82) return "🌧️";
  if (code <= 86) return "🌨️";
  return "⛈️";
}

/* ─── Component ─── */
export default function Forecasting() {
  const [locations, setLocations] = useState<LocationData[]>(
    LOCATIONS.map((loc) => ({
      ...loc,
      weather: null,
      pestRisks: [],
      lawnRisks: [],
      loading: true,
    }))
  );
  const [selectedLocation, setSelectedLocation] = useState<number>(0);
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [refreshing, setRefreshing] = useState(false);

  const loadAllWeather = useCallback(async () => {
    setRefreshing(true);
    const updated = await Promise.all(
      LOCATIONS.map(async (loc) => {
        try {
          const weather = await fetchWeather(loc.lat, loc.lng);
          return {
            ...loc,
            weather,
            pestRisks: calcPestRisks(weather),
            lawnRisks: calcLawnRisks(weather),
            loading: false,
          };
        } catch {
          return { ...loc, weather: null, pestRisks: [], lawnRisks: [], loading: false };
        }
      })
    );
    setLocations(updated);
    setLastUpdated(new Date().toLocaleTimeString());
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadAllWeather();
  }, [loadAllWeather]);

  const sel = locations[selectedLocation];
  const maxPestRisk = sel.pestRisks.length > 0 ? Math.max(...sel.pestRisks.map((p) => p.score)) : 0;

  return (
    <div style={{ backgroundColor: "#FFFFFF", minHeight: "100vh" }}>
      {/* Hero */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 text-center" style={{ backgroundColor: "#F7F7F7" }}>
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl lg:text-6xl font-bold mb-4" style={{ color: "#4B4B4B" }}>
            Live Pest <span style={{ color: "#58CC02" }}>Forecast</span>
          </h1>
          <p className="text-xl mb-6" style={{ color: "#4B4B4B" }}>
            Real-time pest and lawn risk across the OKC metro — powered by live weather data
          </p>
          <div className="flex items-center justify-center gap-3 text-sm" style={{ color: "#4B4B4B" }}>
            <span>Last updated: {lastUpdated || "Loading..."}</span>
            <button
              onClick={loadAllWeather}
              disabled={refreshing}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-full font-bold text-white transition-all hover:shadow-lg"
              style={{ backgroundColor: "#58CC02" }}
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-3 gap-8">

          {/* ─── Map + Location Picker (Left 2/3) ─── */}
          <div className="lg:col-span-2 space-y-6">

            {/* OKC Metro Risk Map */}
            <div className="rounded-3xl overflow-hidden shadow-lg relative" style={{ border: "4px solid #58CC02", backgroundColor: "#e8f4e8" }}>
              {/* Base map — zoomed out to OKC metro */}
              <iframe
                width="100%"
                height="480"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src="https://www.google.com/maps/embed/v1/view?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&center=35.42,-97.50&zoom=10&maptype=roadmap"
              />
              {/* Risk label overlay */}
              <div className="absolute inset-0 pointer-events-none">
                {(() => {
                  // Map geo bounds (approximate for zoom=10 centered at 35.42, -97.50)
                  const centerLat = 35.42;
                  const centerLng = -97.50;
                  const latSpan = 0.55; // approximate visible lat range
                  const lngSpan = 0.85; // approximate visible lng range
                  const minLat = centerLat - latSpan / 2;
                  const minLng = centerLng - lngSpan / 2;

                  return locations.map((loc, i) => {
                    const locMaxRisk = loc.pestRisks.length > 0 ? Math.max(...loc.pestRisks.map((p) => p.score)) : 0;
                    const topPest = loc.pestRisks.length > 0
                      ? [...loc.pestRisks].sort((a, b) => b.score - a.score)[0]
                      : null;
                    // Convert lat/lng to percentage position
                    const xPct = ((loc.lng - minLng) / lngSpan) * 100;
                    const yPct = ((1 - (loc.lat - minLat) / latSpan)) * 100;

                    return (
                      <button
                        key={loc.name}
                        onClick={() => setSelectedLocation(i)}
                        className="absolute pointer-events-auto transform -translate-x-1/2 -translate-y-1/2 transition-all hover:scale-110 cursor-pointer"
                        style={{ left: `${xPct}%`, top: `${yPct}%` }}
                      >
                        <div
                          className="rounded-2xl px-3 py-2 shadow-lg text-center min-w-[90px]"
                          style={{
                            backgroundColor: i === selectedLocation ? "#58CC02" : "rgba(255,255,255,0.95)",
                            border: `3px solid ${getRiskColor(locMaxRisk)}`,
                          }}
                        >
                          <div
                            className="text-xs font-bold leading-tight"
                            style={{ color: i === selectedLocation ? "#fff" : "#4B4B4B" }}
                          >
                            {loc.name}
                          </div>
                          {!loc.loading && topPest && (
                            <>
                              <div
                                className="text-[10px] font-bold mt-0.5"
                                style={{ color: i === selectedLocation ? "#fff" : getRiskColor(locMaxRisk) }}
                              >
                                {topPest.icon} {topPest.name}
                              </div>
                              <div
                                className="text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 inline-block text-white"
                                style={{ backgroundColor: getRiskColor(locMaxRisk) }}
                              >
                                {getRiskLabel(locMaxRisk)} ({locMaxRisk})
                              </div>
                            </>
                          )}
                          {loc.loading && (
                            <div className="text-[10px] mt-0.5" style={{ color: "#999" }}>Loading...</div>
                          )}
                        </div>
                        {/* Pin marker */}
                        <div className="flex justify-center">
                          <div
                            className="w-3 h-3 rotate-45 -mt-1.5"
                            style={{
                              backgroundColor: i === selectedLocation ? "#58CC02" : "rgba(255,255,255,0.95)",
                              borderRight: `3px solid ${getRiskColor(locMaxRisk)}`,
                              borderBottom: `3px solid ${getRiskColor(locMaxRisk)}`,
                            }}
                          />
                        </div>
                      </button>
                    );
                  });
                })()}
              </div>
            </div>

            {/* Location Buttons */}
            <div className="flex flex-wrap gap-3">
              {locations.map((loc, i) => {
                const locMaxRisk = loc.pestRisks.length > 0 ? Math.max(...loc.pestRisks.map((p) => p.score)) : 0;
                const isSelected = i === selectedLocation;
                return (
                  <button
                    key={loc.name}
                    onClick={() => setSelectedLocation(i)}
                    className="flex items-center gap-2 px-5 py-3 rounded-2xl font-bold transition-all hover:scale-105"
                    style={{
                      backgroundColor: isSelected ? "#58CC02" : "#F7F7F7",
                      color: isSelected ? "#FFFFFF" : "#4B4B4B",
                      border: isSelected ? "none" : `2px solid ${getRiskColor(locMaxRisk)}`,
                    }}
                  >
                    <MapPin className="w-4 h-4" />
                    {loc.name}
                    {!loc.loading && loc.weather && (
                      <span
                        className="ml-1 text-xs px-2 py-0.5 rounded-full text-white"
                        style={{ backgroundColor: getRiskColor(locMaxRisk) }}
                      >
                        {getRiskLabel(locMaxRisk)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Pest Risk Breakdown */}
            <div className="rounded-3xl p-8 shadow-lg" style={{ backgroundColor: "#F7F7F7" }}>
              <div className="flex items-center gap-3 mb-6">
                <Bug className="w-6 h-6" style={{ color: "#FF9600" }} />
                <h2 className="text-2xl font-bold" style={{ color: "#4B4B4B" }}>
                  Pest Risk in {sel.name}
                </h2>
              </div>

              {sel.loading ? (
                <div className="text-center py-12" style={{ color: "#4B4B4B" }}>
                  <RefreshCw className="w-8 h-8 mx-auto mb-3 animate-spin" />
                  Fetching live weather data...
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {sel.pestRisks.map((pest) => (
                    <div
                      key={pest.name}
                      className="p-5 rounded-2xl transition-all hover:scale-105"
                      style={{
                        backgroundColor: "#FFFFFF",
                        borderLeft: `5px solid ${getRiskColor(pest.score)}`,
                      }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{pest.icon}</span>
                          <span className="font-bold" style={{ color: "#4B4B4B" }}>
                            {pest.name}
                          </span>
                        </div>
                        <span
                          className="text-xs font-bold px-2 py-1 rounded-full text-white"
                          style={{ backgroundColor: getRiskColor(pest.score) }}
                        >
                          {pest.score}
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full" style={{ backgroundColor: "#E5E7EB" }}>
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${pest.score}%`,
                            backgroundColor: getRiskColor(pest.score),
                          }}
                        />
                      </div>
                      <span className="text-xs mt-2 block font-bold" style={{ color: getRiskColor(pest.score) }}>
                        {getRiskLabel(pest.score)} Risk
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Lawn Risk */}
            {!sel.loading && sel.lawnRisks.length > 0 && (
              <div className="rounded-3xl p-8 shadow-lg" style={{ backgroundColor: "#F7F7F7" }}>
                <div className="flex items-center gap-3 mb-6">
                  <Leaf className="w-6 h-6" style={{ color: "#58CC02" }} />
                  <h2 className="text-2xl font-bold" style={{ color: "#4B4B4B" }}>
                    Lawn Health Risks in {sel.name}
                  </h2>
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  {sel.lawnRisks.map((risk) => (
                    <div
                      key={risk.name}
                      className="p-5 rounded-2xl"
                      style={{
                        backgroundColor: "#FFFFFF",
                        borderLeft: `5px solid ${getRiskColor(risk.score)}`,
                      }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-bold" style={{ color: "#4B4B4B" }}>{risk.name}</span>
                        <span
                          className="text-xs font-bold px-2 py-1 rounded-full text-white"
                          style={{ backgroundColor: getRiskColor(risk.score) }}
                        >
                          {risk.score}
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full" style={{ backgroundColor: "#E5E7EB" }}>
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${risk.score}%`, backgroundColor: getRiskColor(risk.score) }}
                        />
                      </div>
                      <span className="text-xs mt-2 block font-bold" style={{ color: getRiskColor(risk.score) }}>
                        {getRiskLabel(risk.score)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ─── Weather Sidebar (Right 1/3) ─── */}
          <div className="space-y-6">

            {/* Current Weather Card */}
            {sel.weather && !sel.loading && (
              <div
                className="rounded-3xl p-8 shadow-lg text-center"
                style={{ backgroundColor: "#58CC02" }}
              >
                <span className="text-6xl block mb-2">{getWeatherEmoji(sel.weather.weatherCode)}</span>
                <h3 className="text-xl font-bold text-white mb-1">{sel.name} — Right Now</h3>
                <p className="text-6xl font-bold text-white mb-4">{sel.weather.temperature}°F</p>

                <div className="grid grid-cols-2 gap-3 text-left">
                  {[
                    { icon: <Droplets className="w-4 h-4" />, label: "Humidity", value: `${sel.weather.humidity}%` },
                    { icon: <Wind className="w-4 h-4" />, label: "Wind", value: `${sel.weather.windSpeed} mph` },
                    { icon: <Thermometer className="w-4 h-4" />, label: "Rain", value: `${sel.weather.rainfall}"` },
                    { icon: <Droplets className="w-4 h-4" />, label: "Soil Moist.", value: `${sel.weather.soilMoisture}%` },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-white text-sm p-2 rounded-xl" style={{ backgroundColor: "rgba(255,255,255,0.15)" }}>
                      {item.icon}
                      <div>
                        <div className="text-xs opacity-80">{item.label}</div>
                        <div className="font-bold">{item.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Risk Summary */}
            <div className="rounded-3xl p-6 shadow-lg" style={{ backgroundColor: "#F7F7F7" }}>
              <h3 className="text-lg font-bold mb-4" style={{ color: "#4B4B4B" }}>
                Highest Risk Right Now
              </h3>
              {sel.pestRisks.length > 0 ? (
                <div className="space-y-3">
                  {[...sel.pestRisks]
                    .sort((a, b) => b.score - a.score)
                    .slice(0, 3)
                    .map((pest) => (
                      <div key={pest.name} className="flex items-center justify-between p-3 rounded-2xl" style={{ backgroundColor: "#FFFFFF" }}>
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{pest.icon}</span>
                          <span className="font-bold text-sm" style={{ color: "#4B4B4B" }}>{pest.name}</span>
                        </div>
                        <span
                          className="text-xs font-bold px-3 py-1 rounded-full text-white"
                          style={{ backgroundColor: getRiskColor(pest.score) }}
                        >
                          {pest.score}
                        </span>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-sm" style={{ color: "#4B4B4B" }}>Loading...</p>
              )}
            </div>

            {/* All Zones Quick View */}
            <div className="rounded-3xl p-6 shadow-lg" style={{ backgroundColor: "#F7F7F7" }}>
              <h3 className="text-lg font-bold mb-4" style={{ color: "#4B4B4B" }}>
                All Zones Overview
              </h3>
              <div className="space-y-2">
                {locations.map((loc, i) => {
                  const locMax = loc.pestRisks.length > 0 ? Math.max(...loc.pestRisks.map((p) => p.score)) : 0;
                  return (
                    <button
                      key={loc.name}
                      onClick={() => setSelectedLocation(i)}
                      className="w-full flex items-center justify-between p-3 rounded-2xl transition-all hover:scale-[1.02]"
                      style={{
                        backgroundColor: i === selectedLocation ? "#58CC02" : "#FFFFFF",
                        color: i === selectedLocation ? "#FFFFFF" : "#4B4B4B",
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3 h-3" />
                        <span className="font-bold text-sm">{loc.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {loc.weather && (
                          <span className="text-xs">{loc.weather.temperature}°F</span>
                        )}
                        {!loc.loading && (
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: i === selectedLocation ? "#FFFFFF" : getRiskColor(locMax) }}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CTA */}
            <a
              href="/services"
              className="block text-center py-4 rounded-3xl font-bold text-white transition-all hover:shadow-lg hover:scale-105"
              style={{ backgroundColor: "#FF9600" }}
            >
              <AlertTriangle className="w-5 h-5 inline mr-2" />
              Schedule Prevention Now
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
