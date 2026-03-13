import { useState, useEffect, useCallback } from "react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { CampaignTable } from "../components/CampaignTable";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useCampaigns, Campaign } from "../context/CampaignContext";
import { googleAdsService } from "@/services/googleAds";
import { metaAdsService } from "@/services/metaAds";
import { Filter, TrendingUp, RefreshCw, AlertTriangle } from "lucide-react";

export function CampaignManager() {
  const { campaigns, updateCampaign, removeCampaign } = useCampaigns();

  // Filters
  const [platformFilter, setPlatformFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [zoneFilter, setZoneFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Sync state
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [syncError, setSyncError] = useState<string>("");

  /**
   * Fetch live performance data from Google Ads & Meta APIs
   * and update each campaign's metrics in local state.
   */
  const syncPerformanceData = useCallback(async () => {
    if (campaigns.length === 0) return;

    setIsSyncing(true);
    setSyncError("");

    let errors: string[] = [];

    for (const campaign of campaigns) {
      try {
        let impressions = campaign.impressions;
        let clicks = campaign.clicks;
        let conversions = campaign.conversions;
        let totalSpend = campaign.totalSpend;

        // Fetch from Google Ads
        if (campaign.googleCampaignId && googleAdsService.isConfigured) {
          try {
            const gPerf = await googleAdsService.getGoogleCampaignPerformance(campaign.googleCampaignId);
            impressions = gPerf.impressions;
            clicks = gPerf.clicks;
            conversions = gPerf.conversions;
            totalSpend = gPerf.spend;
          } catch (e: any) {
            console.warn(`Google Ads fetch failed for ${campaign.name}:`, e.message);
          }
        }

        // Fetch from Meta Ads (add to Google totals if "both")
        if (campaign.metaCampaignId && metaAdsService.isConfigured) {
          try {
            const mPerf = await metaAdsService.getMetaCampaignInsights(campaign.metaCampaignId);
            if (campaign.platform === "both") {
              impressions += mPerf.impressions;
              clicks += mPerf.clicks;
              conversions += mPerf.conversions;
              totalSpend += mPerf.spend;
            } else {
              impressions = mPerf.impressions;
              clicks = mPerf.clicks;
              conversions = mPerf.conversions;
              totalSpend = mPerf.spend;
            }
          } catch (e: any) {
            console.warn(`Meta Ads fetch failed for ${campaign.name}:`, e.message);
          }
        }

        updateCampaign(campaign.id, { impressions, clicks, conversions, totalSpend });
      } catch (e: any) {
        errors.push(`${campaign.name}: ${e.message}`);
      }
    }

    if (errors.length > 0) {
      setSyncError(`Some campaigns failed to sync: ${errors.join("; ")}`);
    }

    setLastSynced(new Date());
    setIsSyncing(false);
  }, [campaigns, updateCampaign]);

  // Auto-sync on mount if APIs are configured
  useEffect(() => {
    if (googleAdsService.isConfigured || metaAdsService.isConfigured) {
      syncPerformanceData();
    }
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filter campaigns
  const filteredCampaigns = campaigns.filter((c) => {
    const platformMatch =
      platformFilter === "all" || c.platform === platformFilter || c.platform === "both";
    const statusMatch = statusFilter === "all" || c.status === statusFilter;
    const zoneMatch = zoneFilter === "all" || c.zone === zoneFilter;
    const searchMatch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.zone.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.pestType.toLowerCase().includes(searchTerm.toLowerCase());

    return platformMatch && statusMatch && zoneMatch && searchMatch;
  });

  // Get unique zones
  const uniqueZones = Array.from(new Set(campaigns.map((c) => c.zone)));

  // Calculate aggregate metrics
  const totalImpressions = filteredCampaigns.reduce((sum, c) => sum + c.impressions, 0);
  const totalClicks = filteredCampaigns.reduce((sum, c) => sum + c.clicks, 0);
  const totalSpend = filteredCampaigns.reduce((sum, c) => sum + c.totalSpend, 0);
  const totalConversions = filteredCampaigns.reduce((sum, c) => sum + c.conversions, 0);
  const overallCTR = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : "0.00";

  // Performance chart data
  const performanceData =
    campaigns.length > 0 && campaigns[0].performanceData
      ? campaigns[0].performanceData.map((d) => ({
          date: new Date(d.date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          impressions: d.impressions,
          clicks: d.clicks,
          spend: d.spend,
        }))
      : [];

  // Campaign status pie data
  const statusCounts = {
    active: campaigns.filter((c) => c.status === "active").length,
    paused: campaigns.filter((c) => c.status === "paused").length,
    ended: campaigns.filter((c) => c.status === "ended").length,
  };

  /**
   * Pause a campaign on both the real ad platform(s) and locally.
   */
  const handlePause = async (id: string) => {
    const campaign = campaigns.find((c) => c.id === id);
    if (!campaign) return;

    try {
      if (campaign.googleCampaignId && googleAdsService.isConfigured) {
        await googleAdsService.pauseGoogleCampaign(campaign.googleCampaignId);
      }
      if (campaign.metaCampaignId && metaAdsService.isConfigured) {
        await metaAdsService.pauseMetaCampaign(campaign.metaCampaignId);
      }
    } catch (e: any) {
      console.error("Error pausing via API:", e.message);
      // Still update locally so the UI reflects intent
    }

    updateCampaign(id, { status: "paused" });
  };

  /**
   * Resume a campaign on both the real ad platform(s) and locally.
   */
  const handleResume = async (id: string) => {
    const campaign = campaigns.find((c) => c.id === id);
    if (!campaign) return;

    try {
      if (campaign.googleCampaignId && googleAdsService.isConfigured) {
        await googleAdsService.resumeGoogleCampaign(campaign.googleCampaignId);
      }
      if (campaign.metaCampaignId && metaAdsService.isConfigured) {
        await metaAdsService.resumeMetaCampaign(campaign.metaCampaignId);
      }
    } catch (e: any) {
      console.error("Error resuming via API:", e.message);
    }

    updateCampaign(id, { status: "active" });
  };

  /**
   * Delete/remove a campaign from both the real ad platform(s) and locally.
   */
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this campaign? This will also remove it from Google/Meta Ads.")) {
      return;
    }

    const campaign = campaigns.find((c) => c.id === id);
    if (!campaign) return;

    try {
      if (campaign.googleCampaignId && googleAdsService.isConfigured) {
        await googleAdsService.removeGoogleCampaign(campaign.googleCampaignId);
      }
      if (campaign.metaCampaignId && metaAdsService.isConfigured) {
        await metaAdsService.deleteMetaCampaign(campaign.metaCampaignId);
      }
    } catch (e: any) {
      console.error("Error deleting via API:", e.message);
    }

    removeCampaign(id);
  };

  const googleConfigured = googleAdsService.isConfigured;
  const metaConfigured = metaAdsService.isConfigured;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">Campaign Manager</h1>
          <p className="text-muted-foreground">
            Manage and monitor all your active advertising campaigns
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={syncPerformanceData}
            disabled={isSyncing}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`} />
            {isSyncing ? "Syncing..." : "Sync Data"}
          </Button>
          <Badge className="bg-primary text-white text-lg px-3 py-1">
            {campaigns.length} Campaigns
          </Badge>
        </div>
      </div>

      {/* API Status Banner */}
      {(!googleConfigured || !metaConfigured) && (
        <Card className="p-4 border-yellow-300 bg-yellow-50">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 shrink-0" />
            <div>
              <h3 className="font-semibold text-yellow-800 mb-1">Live Data Sync</h3>
              <p className="text-sm text-yellow-700 mb-2">
                Configure API credentials in your <code className="bg-yellow-200 px-1 rounded">.env</code> file to sync real performance data from ad platforms.
              </p>
              <div className="flex gap-3 text-sm">
                <span className={googleConfigured ? "text-green-700" : "text-red-700"}>
                  {googleConfigured ? "✓" : "✗"} Google Ads
                </span>
                <span className={metaConfigured ? "text-green-700" : "text-red-700"}>
                  {metaConfigured ? "✓" : "✗"} Meta Ads
                </span>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Sync Status */}
      {lastSynced && (
        <div className="text-xs text-muted-foreground">
          Last synced: {lastSynced.toLocaleTimeString()}
          {syncError && <span className="text-red-500 ml-2">{syncError}</span>}
        </div>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-sm text-muted-foreground mb-1">Total Impressions</div>
          <div className="text-2xl font-bold">{totalImpressions.toLocaleString()}</div>
          <div className="text-xs text-muted-foreground mt-2">
            {filteredCampaigns.length} campaigns
          </div>
        </Card>

        <Card className="p-4">
          <div className="text-sm text-muted-foreground mb-1">Total Clicks</div>
          <div className="text-2xl font-bold">{totalClicks.toLocaleString()}</div>
          <div className="text-xs text-muted-foreground mt-2">{overallCTR}% CTR</div>
        </Card>

        <Card className="p-4">
          <div className="text-sm text-muted-foreground mb-1">Total Spend</div>
          <div className="text-2xl font-bold">${totalSpend.toFixed(0)}</div>
          <div className="text-xs text-muted-foreground mt-2">
            {totalClicks > 0 ? `$${(totalSpend / totalClicks).toFixed(2)}` : "$0.00"} per click
          </div>
        </Card>

        <Card className="p-4">
          <div className="text-sm text-muted-foreground mb-1">Conversions</div>
          <div className="text-2xl font-bold">{totalConversions}</div>
          <div className="text-xs text-muted-foreground mt-2">
            {totalClicks > 0
              ? `${((totalConversions / totalClicks) * 100).toFixed(1)}%`
              : "0%"} conversion rate
          </div>
        </Card>
      </div>

      {/* Charts */}
      {performanceData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Impressions & Clicks Trend */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Campaign Performance Trend
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="impressions"
                  stroke="#58CC02"
                  strokeWidth={2}
                  name="Impressions"
                  connectNulls
                />
                <Line
                  type="monotone"
                  dataKey="clicks"
                  stroke="#FF9600"
                  strokeWidth={2}
                  name="Clicks"
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Spend Trend */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Daily Spend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
                <Legend />
                <Bar dataKey="spend" fill="#58CC02" name="Spend ($)" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}

      {/* Campaign Status Overview */}
      {campaigns.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Campaign Status Overview</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
              <div>
                <div className="text-sm font-medium text-green-800">Active</div>
                <div className="text-2xl font-bold text-green-800">{statusCounts.active}</div>
              </div>
              <div className="w-12 h-12 rounded-full bg-green-200 flex items-center justify-center">
                <span className="text-lg font-bold text-green-800">
                  {campaigns.length > 0 ? ((statusCounts.active / campaigns.length) * 100).toFixed(0) : 0}%
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <div>
                <div className="text-sm font-medium text-yellow-800">Paused</div>
                <div className="text-2xl font-bold text-yellow-800">{statusCounts.paused}</div>
              </div>
              <div className="w-12 h-12 rounded-full bg-yellow-200 flex items-center justify-center">
                <span className="text-lg font-bold text-yellow-800">
                  {campaigns.length > 0 ? ((statusCounts.paused / campaigns.length) * 100).toFixed(0) : 0}%
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div>
                <div className="text-sm font-medium text-gray-800">Ended</div>
                <div className="text-2xl font-bold text-gray-800">{statusCounts.ended}</div>
              </div>
              <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                <span className="text-lg font-bold text-gray-800">
                  {campaigns.length > 0 ? ((statusCounts.ended / campaigns.length) * 100).toFixed(0) : 0}%
                </span>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Filters */}
      <Card className="p-4 bg-secondary/50">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:gap-4">
          <div className="flex-1">
            <label className="text-sm font-semibold text-muted-foreground">Search</label>
            <Input
              placeholder="Search by name, zone, or pest type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="mt-1"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-muted-foreground block mb-1">
              Platform
            </label>
            <Select value={platformFilter} onValueChange={setPlatformFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Platforms</SelectItem>
                <SelectItem value="google">Google Ads</SelectItem>
                <SelectItem value="meta">Meta Ads</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-semibold text-muted-foreground block mb-1">
              Status
            </label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="paused">Paused</SelectItem>
                <SelectItem value="ended">Ended</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-semibold text-muted-foreground block mb-1">Zone</label>
            <Select value={zoneFilter} onValueChange={setZoneFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Zones</SelectItem>
                {uniqueZones.map((zone) => (
                  <SelectItem key={zone} value={zone}>
                    {zone}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setPlatformFilter("all");
              setStatusFilter("all");
              setZoneFilter("all");
              setSearchTerm("");
            }}
            className="flex items-center gap-2"
          >
            <Filter className="w-4 h-4" />
            Clear
          </Button>
        </div>

        <div className="text-sm text-muted-foreground mt-3">
          Showing {filteredCampaigns.length} of {campaigns.length} campaigns
        </div>
      </Card>

      {/* Campaigns Table */}
      <CampaignTable
        campaigns={filteredCampaigns}
        onPause={handlePause}
        onResume={handleResume}
        onDelete={handleDelete}
      />

      {/* Empty State */}
      {campaigns.length === 0 && (
        <Card className="p-12 text-center">
          <h3 className="text-xl font-semibold mb-2">No campaigns yet</h3>
          <p className="text-muted-foreground mb-4">
            Create your first campaign by analyzing risk and setting up targeted ads.
          </p>
          <Button className="bg-primary text-white">Create Campaign</Button>
        </Card>
      )}
    </div>
  );
}
