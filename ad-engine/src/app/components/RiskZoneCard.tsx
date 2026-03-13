import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { MapPin, AlertTriangle, Zap } from "lucide-react";
import { PestType } from "@/lib/riskEngine";
import { getRiskLevel, getRiskColor } from "@/lib/riskEngine";

interface RiskItem {
  pestType: PestType;
  riskScore: number;
}

interface RiskZoneCardProps {
  zone: string;
  lat: number;
  lng: number;
  risks: RiskItem[];
  temperature: number;
  humidity: number;
  onCreateCampaign?: (pestType: PestType, riskScore: number) => void;
}

export function RiskZoneCard({
  zone,
  lat,
  lng,
  risks,
  temperature,
  humidity,
  onCreateCampaign,
}: RiskZoneCardProps) {
  // Sort risks by score descending
  const sortedRisks = [...risks].sort((a, b) => b.riskScore - a.riskScore);

  // Get top 3 risks
  const topRisks = sortedRisks.slice(0, 3);
  const hasHighRisk = sortedRisks.some((r) => r.riskScore > 70);

  return (
    <Card className="p-6 hover:shadow-md transition-shadow border-border/50">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3 flex-1">
          <div className="p-2 rounded-lg bg-primary/10">
            <MapPin className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-lg">{zone}</h3>
            <div className="text-xs text-muted-foreground">
              {lat.toFixed(3)}, {lng.toFixed(3)}
            </div>
          </div>
        </div>
        {hasHighRisk && (
          <Badge variant="destructive" className="flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            High Risk
          </Badge>
        )}
      </div>

      {/* Weather Stats */}
      <div className="grid grid-cols-2 gap-2 mb-4 p-3 bg-secondary/50 rounded-lg">
        <div>
          <div className="text-xs text-muted-foreground">Temperature</div>
          <div className="text-sm font-semibold">{Math.round(temperature)}°F</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Humidity</div>
          <div className="text-sm font-semibold">{Math.round(humidity)}%</div>
        </div>
      </div>

      {/* Risk Bars */}
      <div className="space-y-3 mb-4">
        {topRisks.map((risk) => {
          const level = getRiskLevel(risk.riskScore);
          const color = getRiskColor(risk.riskScore);

          return (
            <div key={risk.pestType}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium">{risk.pestType}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{risk.riskScore}</span>
                  <Badge
                    variant="outline"
                    className="text-xs"
                    style={{
                      backgroundColor: `${color}15`,
                      color: color,
                      borderColor: color,
                    }}
                  >
                    {level}
                  </Badge>
                </div>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full transition-all"
                  style={{
                    width: `${risk.riskScore}%`,
                    backgroundColor: color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Button */}
      {hasHighRisk && (
        <Button
          className="w-full bg-primary text-white flex items-center justify-center gap-2"
          onClick={() => {
            const topRisk = sortedRisks[0];
            onCreateCampaign?.(topRisk.pestType, topRisk.riskScore);
          }}
        >
          <Zap className="w-4 h-4" />
          Create Campaign
        </Button>
      )}

      {!hasHighRisk && (
        <Button variant="outline" className="w-full" disabled>
          No High-Risk Threats
        </Button>
      )}
    </Card>
  );
}
