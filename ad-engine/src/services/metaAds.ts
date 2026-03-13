/**
 * Meta Marketing API Service Module — REAL IMPLEMENTATION
 * Matches the working Welta Python patterns from meta_api_test.py
 *
 * Required env vars:
 *   VITE_META_ACCESS_TOKEN
 *   VITE_META_AD_ACCOUNT_ID   (numeric, without "act_" prefix)
 *   VITE_META_PAGE_ID          (Facebook Page ID for ad creatives)
 */

export interface MetaAdsConfig {
  campaignName: string;
  zone: string;
  pestType: string;
  headline: string;
  description: string;
  linkUrl: string;
  ctaType?: string;
  dailyBudget: number; // dollars
  lat: number;
  lng: number;
  radius: number; // miles
  imageHash?: string; // from uploadAdImage()
}

export interface CampaignInsights {
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  ctr: number;
  cpc: number;
  reach: number;
}

class MetaAdsService {
  // Match the Python: v25.0
  private apiVersion = "v25.0";
  private baseUrl = "/api/meta";
  private accessToken = import.meta.env.VITE_META_ACCESS_TOKEN || "";
  private adAccountId = import.meta.env.VITE_META_AD_ACCOUNT_ID || "";
  private pageId = import.meta.env.VITE_META_PAGE_ID || "";

  get isConfigured(): boolean {
    return !!(this.accessToken && this.adAccountId);
  }

  private accountPath() {
    return `${this.baseUrl}/${this.apiVersion}/act_${this.adAccountId}`;
  }

  /**
   * POST helper — matches the Python graph_post() pattern:
   * sends access_token + all params as form-encoded data.
   * Objects are JSON.stringify'd (like json.dumps in Python).
   */
  private async post(url: string, body: Record<string, any>) {
    const formData: Record<string, string> = {
      access_token: this.accessToken,
    };

    for (const [key, value] of Object.entries(body)) {
      if (typeof value === "object") {
        // Match Python: json.dumps(value)
        formData[key] = JSON.stringify(value);
      } else {
        formData[key] = String(value);
      }
    }

    console.log(`📤 META POST: ${url}`);
    console.log(`📤 Params:`, { ...formData, access_token: "***" });

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(formData).toString(),
    });

    const data = await res.json();

    if (data.error) {
      console.error("❌ Meta API FULL error:", JSON.stringify(data.error, null, 2));
      const msg = data.error.error_user_msg || data.error.message || "Unknown error";
      const subcode = data.error.error_subcode ? ` (subcode ${data.error.error_subcode})` : "";
      throw new Error(`Meta API error: ${msg}${subcode} [code ${data.error.code}]`);
    }

    console.log(`✅ Meta response:`, data);
    return data;
  }

  private async get(url: string, params: Record<string, string> = {}) {
    const searchParams = new URLSearchParams({
      access_token: this.accessToken,
      ...params,
    });
    const res = await fetch(`${url}?${searchParams.toString()}`);
    const data = await res.json();
    if (data.error) {
      throw new Error(`Meta API error: ${data.error.message}`);
    }
    return data;
  }

  /**
   * Upload a base64-encoded image to the ad account's image library.
   * Returns the image_hash needed for ad creatives.
   * Matches Python: POST /act_{id}/adimages with bytes param.
   */
  async uploadAdImage(base64Data: string): Promise<string> {
    if (!this.isConfigured) throw new Error("Meta Ads not configured");

    console.log("📤 Uploading image to Meta ad account...");
    const act = this.accountPath();

    const data = await this.post(`${act}/adimages`, {
      bytes: base64Data,
    });

    // Response: { images: { bytes: { hash: "abc123", ... } } }
    const images = data.images || {};
    const firstKey = Object.keys(images)[0];
    const imageHash = images[firstKey]?.hash;

    if (!imageHash) {
      throw new Error(`Image upload failed - no hash returned: ${JSON.stringify(data)}`);
    }

    console.log("✅ Image uploaded, hash:", imageHash);
    return imageHash;
  }

  /**
   * Create full campaign funnel matching the Python create_minimal_chain() pattern:
   * Campaign → Ad Set → Creative → Ad (all PAUSED first)
   */
  async createMetaCampaign(config: MetaAdsConfig): Promise<{
    campaignId: string;
    adSetId: string;
    creativeId: string;
    adId: string;
  }> {
    if (!this.isConfigured) {
      throw new Error("Meta Ads API credentials not configured. Set VITE_META_* env vars.");
    }

    const act = this.accountPath();

    // ── Step 1: Create Campaign ──
    // Match Python: special_ad_categories="[]", is_adset_budget_sharing_enabled="false"
    console.log("🚀 Step 1: Creating campaign...");
    const camp = await this.post(`${act}/campaigns`, {
      name: config.campaignName,
      objective: "OUTCOME_TRAFFIC",
      status: "PAUSED",
      special_ad_categories: "[]",
      is_adset_budget_sharing_enabled: "false",
    });
    const campaignId = camp.id;
    if (!campaignId) throw new Error(`Campaign create did not return id: ${JSON.stringify(camp)}`);
    console.log("✅ campaign_id:", campaignId);

    // ── Step 2: Create Ad Set ──
    // Match Python: daily_budget as string cents, targeting as json.dumps
    console.log("🚀 Step 2: Creating ad set...");
    const dailyBudgetCents = String(Math.round(config.dailyBudget * 100));

    const targeting = {
      geo_locations: {
        custom_locations: [
          {
            latitude: config.lat,
            longitude: config.lng,
            radius: config.radius,
            distance_unit: "mile",
          },
        ],
      },
    };

    const adset = await this.post(`${act}/adsets`, {
      name: `${config.zone} - ${config.pestType}`,
      campaign_id: campaignId,
      daily_budget: dailyBudgetCents,
      billing_event: "IMPRESSIONS",
      optimization_goal: "LINK_CLICKS",
      bid_strategy: "LOWEST_COST_WITHOUT_CAP",
      targeting: targeting,
      status: "PAUSED",
    });
    const adSetId = adset.id;
    if (!adSetId) throw new Error(`AdSet create did not return id: ${JSON.stringify(adset)}`);
    console.log("✅ adset_id:", adSetId);

    // ── Step 3: Create Creative ──
    // Match Python: object_story_spec as json.dumps({page_id, link_data})
    console.log("🚀 Step 3: Creating creative...");
    let creativeId: string;

    if (this.pageId) {
      const linkData: Record<string, any> = {
        message: config.description,
        link: config.linkUrl || "https://greenshieldpest.com",
        name: config.headline,
        call_to_action: {
          type: config.ctaType || "LEARN_MORE",
        },
      };

      // Use image_hash if available (from Gemini-generated + uploaded image)
      if (config.imageHash) {
        linkData.image_hash = config.imageHash;
        console.log("🖼️ Using generated image hash:", config.imageHash);
      }

      const objectStorySpec = {
        page_id: this.pageId,
        link_data: linkData,
      };

      const creative = await this.post(`${act}/adcreatives`, {
        name: `Creative - ${config.zone} ${config.pestType}`,
        object_story_spec: objectStorySpec,
      });
      creativeId = creative.id;
    } else {
      const creative = await this.post(`${act}/adcreatives`, {
        name: `Creative - ${config.zone} ${config.pestType}`,
        title: config.headline,
        body: config.description,
        link_url: config.linkUrl || "https://greenshieldpest.com",
      });
      creativeId = creative.id;
    }
    if (!creativeId) throw new Error("Creative create did not return id");
    console.log("✅ creative_id:", creativeId);

    // ── Step 4: Create Ad ──
    // Match Python: creative=json.dumps({"creative_id": creative_id})
    console.log("🚀 Step 4: Creating ad...");
    const ad = await this.post(`${act}/ads`, {
      name: `Ad - ${config.zone} ${config.pestType}`,
      adset_id: adSetId,
      creative: { creative_id: creativeId },
      status: "PAUSED",
    });
    const adId = ad.id;
    if (!adId) throw new Error(`Ad create did not return id: ${JSON.stringify(ad)}`);
    console.log("✅ ad_id:", adId);

    console.log("🎉 Full Meta campaign chain created:", { campaignId, adSetId, creativeId, adId });

    return { campaignId, adSetId, creativeId, adId };
  }

  async getMetaCampaignInsights(campaignId: string): Promise<CampaignInsights> {
    if (!this.isConfigured) throw new Error("Meta Ads not configured");

    const data = await this.get(
      `${this.baseUrl}/${this.apiVersion}/${campaignId}/insights`,
      {
        fields: "impressions,clicks,spend,ctr,cpc,reach,actions",
        date_preset: "last_7d",
      }
    );

    if (!data.data || data.data.length === 0) {
      return { impressions: 0, clicks: 0, conversions: 0, spend: 0, ctr: 0, cpc: 0, reach: 0 };
    }

    const row = data.data[0];
    const conversions =
      row.actions?.find((a: any) => a.action_type === "offsite_conversion")?.value || 0;

    return {
      impressions: parseInt(row.impressions || "0"),
      clicks: parseInt(row.clicks || "0"),
      conversions: parseInt(conversions),
      spend: parseFloat(row.spend || "0"),
      ctr: parseFloat(row.ctr || "0"),
      cpc: parseFloat(row.cpc || "0"),
      reach: parseInt(row.reach || "0"),
    };
  }

  async pauseMetaCampaign(campaignId: string): Promise<void> {
    if (!this.isConfigured) throw new Error("Meta Ads not configured");
    await this.post(`${this.baseUrl}/${this.apiVersion}/${campaignId}`, { status: "PAUSED" });
  }

  async resumeMetaCampaign(campaignId: string): Promise<void> {
    if (!this.isConfigured) throw new Error("Meta Ads not configured");
    await this.post(`${this.baseUrl}/${this.apiVersion}/${campaignId}`, { status: "ACTIVE" });
  }

  async deleteMetaCampaign(campaignId: string): Promise<void> {
    if (!this.isConfigured) throw new Error("Meta Ads not configured");
    await this.post(`${this.baseUrl}/${this.apiVersion}/${campaignId}`, { status: "DELETED" });
  }
}

export const metaAdsService = new MetaAdsService();
