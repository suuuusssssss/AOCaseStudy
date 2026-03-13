/**
 * Google Ads API Service Module — REAL IMPLEMENTATION
 * Uses Google Ads REST API v18 with OAuth2 refresh token flow.
 *
 * Required env vars:
 *   VITE_GOOGLE_ADS_DEVELOPER_TOKEN
 *   VITE_GOOGLE_ADS_CLIENT_ID
 *   VITE_GOOGLE_ADS_CLIENT_SECRET
 *   VITE_GOOGLE_ADS_REFRESH_TOKEN
 *   VITE_GOOGLE_ADS_CUSTOMER_ID    (10-digit, no dashes)
 *   VITE_GOOGLE_ADS_LOGIN_CUSTOMER_ID (MCC manager ID)
 */

export interface GoogleAdsConfig {
  campaignName: string;
  zone: string;
  pestType: string;
  headline: string;
  description: string;
  displayUrl: string;
  finalUrl: string;
  dailyBudget: number; // dollars
  keywords: string[];
  lat: number;
  lng: number;
  radius: number; // miles
}

export interface CampaignPerformance {
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  ctr: number;
  cpc: number;
}

class GoogleAdsService {
  private apiVersion = "v18";
  // Proxied via Vite dev server to avoid CORS
  private baseUrl = "/api/google";
  private oauthUrl = "/api/oauth";

  private developerToken = import.meta.env.VITE_GOOGLE_ADS_DEVELOPER_TOKEN || "";
  private clientId = import.meta.env.VITE_GOOGLE_ADS_CLIENT_ID || "";
  private clientSecret = import.meta.env.VITE_GOOGLE_ADS_CLIENT_SECRET || "";
  private refreshToken = import.meta.env.VITE_GOOGLE_ADS_REFRESH_TOKEN || "";
  private customerId = (import.meta.env.VITE_GOOGLE_ADS_CUSTOMER_ID || "").replace(/-/g, "");
  private loginCustomerId = (import.meta.env.VITE_GOOGLE_ADS_LOGIN_CUSTOMER_ID || "").replace(/-/g, "");

  // Cached access token
  private accessToken = "";
  private tokenExpiresAt = 0;

  get isConfigured(): boolean {
    return !!(this.developerToken && this.clientId && this.clientSecret && this.refreshToken && this.customerId);
  }

  /**
   * Exchange the refresh token for a fresh access token via Google OAuth2.
   * Tokens are cached for ~55 minutes (they expire after 60).
   */
  private async getAccessToken(): Promise<string> {
    // Return cached token if still valid (with 5-minute buffer)
    if (this.accessToken && Date.now() < this.tokenExpiresAt) {
      return this.accessToken;
    }

    const body = new URLSearchParams({
      client_id: this.clientId,
      client_secret: this.clientSecret,
      refresh_token: this.refreshToken,
      grant_type: "refresh_token",
    });

    const res = await fetch(`${this.oauthUrl}/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });

    const data = await res.json();

    if (data.error) {
      throw new Error(`OAuth token error: ${data.error} — ${data.error_description || ""}`);
    }

    this.accessToken = data.access_token;
    // Cache for (expires_in - 300) seconds (default 3600s → cache ~55 min)
    this.tokenExpiresAt = Date.now() + (data.expires_in - 300) * 1000;

    console.log("🔑 Google OAuth access token refreshed");
    return this.accessToken;
  }

  private async headers(): Promise<Record<string, string>> {
    const token = await this.getAccessToken();
    const h: Record<string, string> = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      "developer-token": this.developerToken,
    };
    if (this.loginCustomerId) {
      h["login-customer-id"] = this.loginCustomerId;
    }
    return h;
  }

  private customerPath() {
    return `${this.baseUrl}/${this.apiVersion}/customers/${this.customerId}`;
  }

  /** Helper to make a mutate request */
  private async mutate(resource: string, operations: any[]) {
    const url = `${this.customerPath()}/${resource}:mutate`;
    const res = await fetch(url, {
      method: "POST",
      headers: await this.headers(),
      body: JSON.stringify({ operations }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      console.error(`Google Ads ${resource} mutate error:`, err);
      const msg = err?.error?.message || err?.[0]?.error?.message || JSON.stringify(err);
      throw new Error(`Google Ads API error (${res.status}): ${msg}`);
    }
    return res.json();
  }

  /** Helper to run a GAQL search query */
  private async search(query: string) {
    const url = `${this.customerPath()}/googleAds:searchStream`;
    const res = await fetch(url, {
      method: "POST",
      headers: await this.headers(),
      body: JSON.stringify({ query }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(`Google Ads search error: ${JSON.stringify(err?.error?.message || err)}`);
    }
    return res.json();
  }

  /**
   * Create a full campaign: Budget → Campaign → Ad Group → Keywords → Responsive Search Ad
   */
  async createGoogleAdsCampaign(config: GoogleAdsConfig): Promise<{
    campaignId: string;
    adGroupId: string;
    adId: string;
    budgetId: string;
  }> {
    if (!this.isConfigured) {
      throw new Error("Google Ads API credentials not configured. Set VITE_GOOGLE_ADS_* env vars.");
    }

    const budgetMicros = Math.round(config.dailyBudget * 1_000_000);

    // ── Step 1: Create Campaign Budget ──
    const budgetResult = await this.mutate("campaignBudgets", [
      {
        create: {
          name: `Budget - ${config.campaignName} - ${Date.now()}`,
          amountMicros: budgetMicros.toString(),
          deliveryMethod: "STANDARD",
        },
      },
    ]);
    const budgetResourceName = budgetResult.results[0].resourceName;

    // ── Step 2: Create Campaign ──
    const campaignResult = await this.mutate("campaigns", [
      {
        create: {
          name: config.campaignName,
          advertisingChannelType: "SEARCH",
          status: "ENABLED",
          campaignBudget: budgetResourceName,
          manualCpc: { enhancedCpcEnabled: false },
          startDate: new Date().toISOString().split("T")[0].replace(/-/g, ""),
          networkSettings: {
            targetGoogleSearch: true,
            targetSearchNetwork: true,
            targetContentNetwork: false,
          },
          geoTargetTypeSetting: {
            positiveGeoTargetType: "PRESENCE",
            negativeGeoTargetType: "PRESENCE_OR_INTEREST",
          },
        },
      },
    ]);
    const campaignResourceName = campaignResult.results[0].resourceName;
    const campaignId = campaignResourceName.split("/").pop()!;

    // ── Step 3: Add proximity (radius) targeting ──
    await this.mutate("campaignCriteria", [
      {
        create: {
          campaign: campaignResourceName,
          proximity: {
            geoPoint: {
              latitudeInMicroDegrees: Math.round(config.lat * 1_000_000),
              longitudeInMicroDegrees: Math.round(config.lng * 1_000_000),
            },
            radius: config.radius,
            radiusUnits: "MILES",
            address: {
              cityName: config.zone,
              provinceCode: "OK",
              countryCode: "US",
            },
          },
        },
      },
    ]);

    // ── Step 4: Create Ad Group ──
    const adGroupResult = await this.mutate("adGroups", [
      {
        create: {
          name: `${config.zone} - ${config.pestType}`,
          campaign: campaignResourceName,
          status: "ENABLED",
          type: "SEARCH_STANDARD",
          cpcBidMicros: "2000000", // $2.00 default max CPC
        },
      },
    ]);
    const adGroupResourceName = adGroupResult.results[0].resourceName;
    const adGroupId = adGroupResourceName.split("/").pop()!;

    // ── Step 5: Add Keywords ──
    if (config.keywords.length > 0) {
      const keywordOps = config.keywords.map((kw) => ({
        create: {
          adGroup: adGroupResourceName,
          status: "ENABLED",
          keyword: {
            text: kw,
            matchType: "PHRASE",
          },
        },
      }));
      await this.mutate("adGroupCriteria", keywordOps);
    }

    // ── Step 6: Create Responsive Search Ad ──
    const adResult = await this.mutate("adGroupAds", [
      {
        create: {
          adGroup: adGroupResourceName,
          status: "ENABLED",
          ad: {
            responsiveSearchAd: {
              headlines: [
                { text: config.headline.substring(0, 30), pinnedField: "HEADLINE_1" },
                { text: `${config.pestType} Control in ${config.zone}`.substring(0, 30) },
                { text: `Professional ${config.pestType} Service`.substring(0, 30) },
              ],
              descriptions: [
                { text: config.description.substring(0, 90), pinnedField: "DESCRIPTION_1" },
                {
                  text: `Trusted by ${config.zone} homeowners for 60+ years. Free estimates. Call today!`.substring(0, 90),
                },
              ],
              path1: config.pestType.toLowerCase().replace(/\s+/g, "-").substring(0, 15),
              path2: config.zone.toLowerCase().replace(/\s+/g, "-").substring(0, 15),
            },
            finalUrls: [config.finalUrl],
          },
        },
      },
    ]);
    const adId = adResult.results[0].resourceName.split("/").pop()!;

    console.log("✅ Google Ads campaign created:", { campaignId, adGroupId, adId });

    return {
      campaignId,
      adGroupId,
      adId,
      budgetId: budgetResourceName.split("/").pop()!,
    };
  }

  /**
   * Get real performance metrics for a campaign
   */
  async getGoogleCampaignPerformance(campaignId: string): Promise<CampaignPerformance> {
    if (!this.isConfigured) throw new Error("Google Ads not configured");

    const data = await this.search(
      `SELECT campaign.name, metrics.impressions, metrics.clicks, metrics.conversions, metrics.cost_micros, metrics.ctr, metrics.average_cpc FROM campaign WHERE campaign.id = ${campaignId}`
    );

    const row = data?.[0]?.results?.[0];
    if (!row) {
      return { impressions: 0, clicks: 0, conversions: 0, spend: 0, ctr: 0, cpc: 0 };
    }

    const m = row.metrics;
    return {
      impressions: parseInt(m.impressions || "0"),
      clicks: parseInt(m.clicks || "0"),
      conversions: parseFloat(m.conversions || "0"),
      spend: parseInt(m.costMicros || "0") / 1_000_000,
      ctr: parseFloat(m.ctr || "0") * 100,
      cpc: parseInt(m.averageCpc || "0") / 1_000_000,
    };
  }

  async pauseGoogleCampaign(campaignId: string): Promise<void> {
    if (!this.isConfigured) throw new Error("Google Ads not configured");
    await this.mutate("campaigns", [
      {
        update: {
          resourceName: `customers/${this.customerId}/campaigns/${campaignId}`,
          status: "PAUSED",
        },
        updateMask: "status",
      },
    ]);
    console.log("⏸️ Google campaign paused:", campaignId);
  }

  async resumeGoogleCampaign(campaignId: string): Promise<void> {
    if (!this.isConfigured) throw new Error("Google Ads not configured");
    await this.mutate("campaigns", [
      {
        update: {
          resourceName: `customers/${this.customerId}/campaigns/${campaignId}`,
          status: "ENABLED",
        },
        updateMask: "status",
      },
    ]);
    console.log("▶️ Google campaign resumed:", campaignId);
  }

  async removeGoogleCampaign(campaignId: string): Promise<void> {
    if (!this.isConfigured) throw new Error("Google Ads not configured");
    await this.mutate("campaigns", [
      {
        remove: `customers/${this.customerId}/campaigns/${campaignId}`,
      },
    ]);
    console.log("🗑️ Google campaign removed:", campaignId);
  }
}

export const googleAdsService = new GoogleAdsService();
