import { Link } from "react-router";
import { KPICard } from "../components/KPICard";
import { Card } from "../components/ui/card";
import { WeatherWidget } from "../components/WeatherWidget";
import { Button } from "../components/ui/button";
import {
  TrendingUp,
  Activity,
  DollarSign,
  Eye,
  Zap,
  BarChart3,
} from "lucide-react";
import { useCampaigns } from "../context/CampaignContext";

export function Dashboard() {
  const { campaigns } = useCampaigns();

  // Calculate KPIs
  const activeCampaigns = campaigns.filter((c) => c.status === "active").length;
  const totalMonthlySpend = campaigns.reduce((sum, c) => sum + c.totalSpend, 0);
  const totalImpressions = campaigns.reduce((sum, c) => sum + c.impressions, 0);
  const totalClicks = campaigns.reduce((sum, c) => sum + c.clicks, 0);
  const totalConversions = campaigns.reduce((sum, c) => sum + c.conversions, 0);
  const overallCTR = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : "0.00";

  // Recent activity (last 5 campaigns)
  const recentCampaigns = campaigns.slice(-5).reverse();

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's your ad performance overview.
          </p>
        </div>
        <Link to="/risk-analysis">
          <Button className="bg-primary text-white flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Check Risk & Create Campaigns
          </Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <KPICard
          title="Active Campaigns"
          value={String(activeCampaigns)}
          description={`${campaigns.length} total campaigns`}
          icon={Activity}
          iconColor="text-primary"
        />
        <KPICard
          title="Total Monthly Spend"
          value={`$${totalMonthlySpend.toFixed(0)}`}
          description="across all platforms"
          icon={DollarSign}
          iconColor="text-accent"
        />
        <KPICard
          title="Total Impressions"
          value={totalImpressions.toLocaleString()}
          description="all campaigns"
          icon={Eye}
          iconColor="text-chart-1"
        />
        <KPICard
          title="Total Clicks"
          value={totalClicks.toLocaleString()}
          description={`${totalConversions} conversions`}
          icon={TrendingUp}
          iconColor="text-chart-2"
        />
        <KPICard
          title="Overall CTR"
          value={`${overallCTR}%`}
          description="click-through rate"
          icon={BarChart3}
          iconColor="text-chart-3"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weather Widget - spans 1 column */}
        <div>
          <WeatherWidget />
        </div>

        {/* Performance Summary - spans 2 columns */}
        <div className="lg:col-span-2">
          <Card className="p-6 h-full">
            <h2 className="text-lg font-semibold mb-4">Campaign Performance Summary</h2>

            {campaigns.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-muted-foreground mb-4">
                  No campaigns yet. Start by analyzing risk and creating your first campaign.
                </div>
                <Link to="/risk-analysis">
                  <Button className="bg-primary text-white">
                    Analyze Risk Now
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {campaigns.map((campaign) => {
                  const ctr = campaign.clicks > 0 ? ((campaign.clicks / campaign.impressions) * 100).toFixed(2) : "0.00";
                  const cpc = campaign.clicks > 0 ? (campaign.totalSpend / campaign.clicks).toFixed(2) : "0.00";

                  return (
                    <div key={campaign.id} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg hover:bg-secondary transition-colors">
                      <div className="flex-1">
                        <div className="font-semibold text-sm">{campaign.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {campaign.zone} • {campaign.pestType} • {campaign.platform}
                        </div>
                      </div>
                      <div className="text-right text-sm">
                        <div className="font-semibold">{campaign.impressions.toLocaleString()} impressions</div>
                        <div className="text-xs text-muted-foreground">
                          {ctr}% CTR • ${cpc} CPC
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Recent Activity */}
      {recentCampaigns.length > 0 && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Recent Campaign Activity</h2>
          <div className="space-y-3">
            {recentCampaigns.map((campaign) => (
              <div key={campaign.id} className="flex items-center justify-between p-3 border-b border-border last:border-0">
                <div className="flex items-center gap-3 flex-1">
                  <div className={`w-3 h-3 rounded-full ${campaign.status === "active" ? "bg-green-500" : campaign.status === "paused" ? "bg-yellow-500" : "bg-gray-500"}`} />
                  <div>
                    <div className="font-semibold text-sm">{campaign.name}</div>
                    <div className="text-xs text-muted-foreground">
                      Created {new Date(campaign.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="text-right text-sm">
                  <div className="font-semibold capitalize">{campaign.status}</div>
                  <div className="text-xs text-muted-foreground">
                    ${campaign.totalSpend.toFixed(0)} spend
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
