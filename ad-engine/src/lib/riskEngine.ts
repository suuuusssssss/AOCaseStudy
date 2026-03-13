/**
 * Pest Risk Scoring Engine
 * Calculates risk scores (0-100) for different pest types based on weather conditions
 */

export type PestType = "Termites" | "Mosquitoes" | "Ants" | "Roaches" | "Spiders" | "Ticks";

export interface WeatherConditions {
  temperature: number; // Fahrenheit
  humidity: number; // 0-100
  rainfall: number; // inches
  soilMoisture: number; // 0-100
}

export interface PestRiskScores {
  [key: string]: number;
  Termites: number;
  Mosquitoes: number;
  Ants: number;
  Roaches: number;
  Spiders: number;
  Ticks: number;
}

/**
 * Calculate seasonal base risk for a pest type based on current month
 */
function getSeasonalBase(pestType: PestType, month: number): number {
  // Month is 1-12
  switch (pestType) {
    case "Termites":
      // Peak in spring/early summer (March-July)
      if (month >= 3 && month <= 7) return 85;
      if (month >= 2 || month === 8) return 70;
      return 55;

    case "Mosquitoes":
      // Peak in summer/early fall (May-September)
      if (month >= 5 && month <= 9) return 90;
      if (month === 4 || month === 10) return 75;
      if (month >= 6 && month <= 8) return 95;
      return 40;

    case "Ants":
      // Active most of the year, peak spring/summer
      if (month >= 4 && month <= 9) return 80;
      return 60;

    case "Roaches":
      // High year-round, peak in summer
      if (month >= 6 && month <= 9) return 85;
      return 75;

    case "Spiders":
      // Peak in fall (Sept-Oct) when seeking shelter
      if (month === 9 || month === 10) return 85;
      if (month >= 8 && month <= 11) return 75;
      return 55;

    case "Ticks":
      // Peak in spring/early summer (April-June) and fall (Sept-Oct)
      if ((month >= 4 && month <= 6) || (month === 9 || month === 10)) return 85;
      return 50;

    default:
      return 50;
  }
}

/**
 * Calculate temperature factor based on optimal temperature ranges
 */
function calculateTempFactor(pestType: PestType, temp: number): number {
  switch (pestType) {
    case "Termites":
      // Optimal range: 70-90°F
      if (temp >= 70 && temp <= 90) return 100;
      if (temp >= 60 && temp < 70) return 70;
      if (temp > 90 && temp <= 100) return 80;
      return 40;

    case "Mosquitoes":
      // Optimal range: 50-95°F
      if (temp >= 60 && temp <= 90) return 100;
      if (temp >= 50 && temp < 60) return 60;
      if (temp > 90 && temp <= 95) return 80;
      return 20;

    case "Ants":
      // Optimal range: 65-85°F
      if (temp >= 65 && temp <= 85) return 100;
      if (temp >= 55 && temp < 65) return 70;
      if (temp > 85 && temp <= 95) return 80;
      return 40;

    case "Roaches":
      // Optimal range: 70-90°F
      if (temp >= 70 && temp <= 90) return 100;
      if (temp >= 60 && temp < 70) return 80;
      if (temp > 90 && temp <= 100) return 90;
      return 30;

    case "Spiders":
      // Moderate temperatures, peak in fall
      if (temp >= 50 && temp <= 75) return 100;
      if (temp > 75 && temp <= 85) return 70;
      return 50;

    case "Ticks":
      // Optimal range: 45-85°F
      if (temp >= 45 && temp <= 85) return 100;
      if (temp > 85 && temp <= 95) return 60;
      return 40;

    default:
      return 50;
  }
}

/**
 * Calculate humidity factor
 */
function calculateHumidityFactor(pestType: PestType, humidity: number): number {
  switch (pestType) {
    case "Termites":
      // High humidity increases termite activity
      if (humidity >= 60) return 90;
      if (humidity >= 40) return 70;
      return 30;

    case "Mosquitoes":
      // High humidity is critical for mosquitoes
      if (humidity >= 70) return 100;
      if (humidity >= 50) return 80;
      if (humidity >= 30) return 50;
      return 20;

    case "Ants":
      // Moderate to high humidity
      if (humidity >= 60) return 90;
      if (humidity >= 40) return 70;
      return 50;

    case "Roaches":
      // Very high humidity required
      if (humidity >= 70) return 100;
      if (humidity >= 50) return 70;
      return 30;

    case "Spiders":
      // Prefer moderate humidity
      if (humidity >= 40 && humidity <= 70) return 90;
      if (humidity >= 30) return 70;
      return 60;

    case "Ticks":
      // Need high humidity to survive
      if (humidity >= 70) return 100;
      if (humidity >= 50) return 80;
      return 40;

    default:
      return 50;
  }
}

/**
 * Calculate rainfall impact factor
 */
function calculateRainFactor(pestType: PestType, rainfall: number): number {
  switch (pestType) {
    case "Termites":
      // Rainfall increases soil moisture, boosting termite activity
      if (rainfall >= 0.5) return 90;
      if (rainfall >= 0.2) return 70;
      return 40;

    case "Mosquitoes":
      // Standing water from rainfall = breeding grounds
      if (rainfall >= 0.3) return 100;
      if (rainfall >= 0.1) return 80;
      return 30;

    case "Ants":
      // Moderate rainfall increases activity
      if (rainfall >= 0.3) return 80;
      if (rainfall >= 0.1) return 60;
      return 40;

    case "Roaches":
      // Rainfall and wet conditions increase activity
      if (rainfall >= 0.3) return 85;
      if (rainfall >= 0.1) return 70;
      return 40;

    case "Spiders":
      // Rainfall increases insect activity, which brings spiders
      if (rainfall >= 0.2) return 75;
      if (rainfall >= 0.1) return 60;
      return 50;

    case "Ticks":
      // Rainfall increases humidity, which ticks need
      if (rainfall >= 0.3) return 85;
      if (rainfall >= 0.1) return 70;
      return 40;

    default:
      return 50;
  }
}

/**
 * Calculate soil moisture factor (important for many pests)
 */
function calculateSoilFactor(pestType: PestType, soilMoisture: number): number {
  switch (pestType) {
    case "Termites":
      // Termites need moist soil
      if (soilMoisture >= 50) return 100;
      if (soilMoisture >= 30) return 75;
      return 40;

    case "Mosquitoes":
      // Needs moist areas for breeding
      if (soilMoisture >= 60) return 95;
      if (soilMoisture >= 40) return 75;
      return 50;

    case "Ants":
      // Prefer drier conditions but need some moisture
      if (soilMoisture >= 30 && soilMoisture <= 70) return 85;
      if (soilMoisture < 30) return 70;
      return 75;

    case "Roaches":
      // High moisture attracts roaches
      if (soilMoisture >= 60) return 90;
      if (soilMoisture >= 40) return 70;
      return 40;

    case "Spiders":
      // Moderate moisture
      if (soilMoisture >= 40 && soilMoisture <= 70) return 85;
      return 70;

    case "Ticks":
      // High moisture needed
      if (soilMoisture >= 60) return 100;
      if (soilMoisture >= 40) return 80;
      return 50;

    default:
      return 50;
  }
}

/**
 * Calculate overall risk score for a pest type given weather conditions
 * Risk score: 0-100 where 0 is no risk and 100 is critical risk
 */
export function calculatePestRisk(
  pestType: PestType,
  weather: WeatherConditions,
  month: number = new Date().getMonth() + 1
): number {
  const baseRisk = getSeasonalBase(pestType, month);
  const tempFactor = calculateTempFactor(pestType, weather.temperature);
  const humidityFactor = calculateHumidityFactor(pestType, weather.humidity);
  const rainFactor = calculateRainFactor(pestType, weather.rainfall);
  const soilFactor = calculateSoilFactor(pestType, weather.soilMoisture);

  // Weighted calculation
  const riskScore =
    baseRisk * 0.3 + // Seasonal component (30%)
    tempFactor * 0.25 + // Temperature (25%)
    humidityFactor * 0.2 + // Humidity (20%)
    rainFactor * 0.15 + // Recent rainfall (15%)
    soilFactor * 0.1; // Soil moisture (10%)

  // Clamp to 0-100 range
  return Math.min(100, Math.max(0, Math.round(riskScore)));
}

/**
 * Calculate risk scores for all pest types given weather conditions
 */
export function calculateAllPestRisks(
  weather: WeatherConditions,
  month?: number
): PestRiskScores {
  const pestTypes: PestType[] = ["Termites", "Mosquitoes", "Ants", "Roaches", "Spiders", "Ticks"];

  const risks: PestRiskScores = {
    Termites: 0,
    Mosquitoes: 0,
    Ants: 0,
    Roaches: 0,
    Spiders: 0,
    Ticks: 0,
  };

  pestTypes.forEach((pest) => {
    risks[pest] = calculatePestRisk(pest, weather, month);
  });

  return risks;
}

/**
 * Get risk level label based on score
 */
export function getRiskLevel(score: number): "Low" | "Moderate" | "High" | "Critical" {
  if (score < 30) return "Low";
  if (score < 60) return "Moderate";
  if (score < 80) return "High";
  return "Critical";
}

/**
 * Get color for risk level
 */
export function getRiskColor(score: number): string {
  if (score < 30) return "#10b981"; // Green
  if (score < 60) return "#f59e0b"; // Amber
  if (score < 80) return "#ff9600"; // Orange
  return "#ef4444"; // Red
}
