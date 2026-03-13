import { useState } from "react";
import { useNavigate } from "react-router";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { RiskZoneCard } from "../components/RiskZoneCard";
import { WeatherWidget } from "../components/WeatherWidget";
import { useWeather } from "../context/WeatherContext";
import { calculateAllPestRisks, PestType } from "@/lib/riskEngine";
import { generateCompleteCampaign } from "@/lib/adCopyGenerator";
import { AlertCircle, Zap, TrendingUp } from "lucide-react";

export function RiskAnalysis() {
  const navigate = useNavigate();
  const { zones } = useWeather();
  const [selectedZone, setSelectedZone] = useState<string | null>(null);

  // Calculate risk for each zone
  const zoneRisks = zones.map((zone) => ({
    zone: zone.zone,
    lat: zone.lat,
    lng: zone.lng,
    risks: Object.entries(
      calculateAllPestRisks(
        {
          temperature: zone.weather.temperature,
          humidity: zone.weather.humidity,
          rainfall: zone.weather.rainfall,
          soilMoisture: zone.weather.soilMoisture,
        },
        new Date().getMonth() + 1
      )
    ).map(([pestType, score]) => ({
      pestType: pestType as PestType,
      riskScore: score,
    })),
    temperature: zone.weather.temperature,
    humidity: zone.weather.humidity,
  }));

  // Get high-risk zones (those with any pest > 70 risk)
  const highRiskZones = zoneRisks.filter((z) =>
    z.risks.some((r) => r.riskScore > 70)
  );

  const handleCreateCampaign = (
    zoneData: (typeof zoneRisks)[0],
    pestType: PestType,
    riskScore: number
  ) => {
    // Generate ad copy
    const season = getSeasonForMonth(new Date().getMonth() + 1);
    const adCopy = generateCompleteCampaign({
      pestType,
      riskScore,
      zone: zoneData.zone,
      season,
    });

    // Store the campaign draft in sessionStorage for AdCreator
    const campaignDraft = {
      zone: zoneData.zone,
      lat: zoneData.lat,
      lng: zoneData.lng,
      pestType,
      riskScore,
      adHeadline: adCopy.primaryHeadline,
      adDescription: adCopy.primaryDescription,
      keywords: adCopy.keywords,
      allHeadlines: adCopy.headlines,
      allDescriptions: adCopy.descriptions,
    };

    sessionStorage.setItem("campaignDraft", JSON.stringify(campaignDraft));

    // Navigate to ad creator
    navigate("/ad-creator");
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">Forecast & Risk Analysis</h1>
        <p className="text-muted-foreground">
          Monitor weather conditions and pest risk across OKC metro zones
        </p>
      </div>

      {/* Weather Widget */}
      <WeatherWidget />

      {/* High-Risk Alert */}
      {highRiskZones.length > 0 && (
        <Card className="p-4 bg-accent/10 border-accent/30 flex items-start gap-4">
          <AlertCircle className="w-6 h-6 text-accent flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold mb-1">High-Risk Zones Detected</h3>
            <p className="text-sm text-muted-foreground mb-3">
              {highRiskZones.length} zone(s) have pest risks above 70%. Consider creating targeted
              campaigns for these areas.
            </p>
            <Button
              size="sm"
              className="bg-accent text-white"
              onClick={() => {
                const topZone = highRiskZones[0];
                const topPest = topZone.risks[0];
                handleCreateCampaign(topZone, topPest.pestType, topPest.riskScore);
              }}
            >
              <Zap className="w-4 h-4 mr-2" />
              Create Campaign for Highest Risk
            </Button>
          </div>
        </Card>
      )}

      {/* Zone Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Risk by Zone
          </h2>
          <div className="text-sm text-muted-foreground">
            {highRiskZones.length} zones with elevated risk
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {zoneRisks.map((zone) => (
            <RiskZoneCard
              key={zone.zone}
              zone={zone.zone}
              lat={zone.lat}
              lng={zone.lng}
              risks={zone.risks}
              temperature={zone.temperature}
              humidity={zone.humidity}
              onCreateCampaign={(pestType, riskScore) =>
                handleCreateCampaign(zone, pestType, riskScore)
              }
            />
          ))}
        </div>
      </div>

      {/* Risk Details Table */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4">Detailed Risk Analysis</h2>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-2 font-semibold">Zone</th>
                <th className="text-left py-2 px-2 font-semibold">Termites</th>
                <th className="text-left py-2 px-2 font-semibold">Mosquitoes</th>
                <th className="text-left py-2 px-2 font-semibold">Ants</th>
                <th className="text-left py-2 px-2 font-semibold">Roaches</th>
                <th className="text-left py-2 px-2 font-semibold">Spiders</th>
                <th className="text-left py-2 px-2 font-semibold">Ticks</th>
              </tr>
            </thead>
            <tbody>
              {zoneRisks.map((zone) => (
                <tr key={zone.zone} className="border-b border-border hover:bg-secondary/50">
                  <td className="py-2 px-2 font-semibold">{zone.zone}</td>
                  {zone.risks.map((risk) => {
                    const score = risk.riskScore;
                    const level =
                      score < 30 ? "Low" : score < 60 ? "Moderate" : score < 80 ? "High" : "Critical";
                    const color =
                      score < 30
                        ? "bg-green-100 text-green-800"
                        : score < 60
                          ? "bg-yellow-100 text-yellow-800"
                          : score < 80
                            ? "bg-orange-100 text-orange-800"
                            : "bg-red-100 text-red-800";

                    return (
                      <td key={risk.pestType} className="py-2 px-2">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${color}`}>
                          {score}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Info Box */}
      <Card className="p-6 bg-primary/5 border-primary/20">
        <h3 className="font-semibold mb-2">How Risk Scoring Works</h3>
        <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
          <li>
            <span className="font-semibold">Seasonal Component (30%):</span> Peak risk periods for each pest
            type
          </li>
          <li>
            <span className="font-semibold">Temperature (25%):</span> Optimal temperature ranges for pest
            activity
          </li>
          <li>
            <span className="font-semibold">Humidity (20%):</span> Moisture requirements and preferences
          </li>
          <li>
            <span className="font-semibold">Rainfall (15%):</span> Recent precipitation impacts
          </li>
          <li>
            <span className="font-semibold">Soil Moisture (10%):</span> Ground conditions and breeding
            habitats
          </li>
        </ul>
      </Card>
    </div>
  );
}

function getSeasonForMonth(month: number): "Spring" | "Summer" | "Fall" | "Winter" {
  if (month >= 3 && month <= 5) return "Spring";
  if (month >= 6 && month <= 8) return "Summer";
  if (month >= 9 && month <= 11) return "Fall";
  return "Winter";
}
