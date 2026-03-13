import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { AdPreviewCard } from "../components/AdPreviewCard";
import { Textarea } from "../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import { Badge } from "../components/ui/badge";
import { useCampaigns } from "../context/CampaignContext";
import { googleAdsService } from "@/services/googleAds";
import { metaAdsService } from "@/services/metaAds";
import { geminiImageService } from "@/services/geminiImageGen";
import { ArrowRight, Zap, AlertTriangle, ImageIcon } from "lucide-react";

interface CampaignDraft {
  zone: string;
  lat: number;
  lng: number;
  pestType: string;
  riskScore: number;
  adHeadline: string;
  adDescription: string;
  keywords: string[];
  allHeadlines: string[];
  allDescriptions: string[];
}

export function AdCreator() {
  const navigate = useNavigate();
  const { addCampaign } = useCampaigns();

  // Form state
  const [campaignName, setCampaignName] = useState("");
  const [platform, setPlatform] = useState<"google" | "meta" | "both">("meta");
  const [dailyBudget, setDailyBudget] = useState("50");
  const [duration, setDuration] = useState("30");
  const [radius, setRadius] = useState("10");
  const [headline, setHeadline] = useState("");
  const [description, setDescription] = useState("");
  const [keywords, setKeywords] = useState<string[]>([]);
  const [keywordInput, setKeywordInput] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishStatus, setPublishStatus] = useState<"idle" | "success" | "error">("idle");
  const [publishError, setPublishError] = useState<string>("");
  const [publishStep, setPublishStep] = useState<string>("");

  // Load draft from sessionStorage
  const [draft, setDraft] = useState<CampaignDraft | null>(null);

  useEffect(() => {
    const savedDraft = sessionStorage.getItem("campaignDraft");
    if (savedDraft) {
      const parsed = JSON.parse(savedDraft);
      setDraft(parsed);
      setCampaignName(`${parsed.zone} ${parsed.pestType}`);
      setHeadline(parsed.adHeadline);
      setDescription(parsed.adDescription);
      setKeywords(parsed.keywords);
      sessionStorage.removeItem("campaignDraft");
    }
  }, []);

  const handleAddKeyword = () => {
    if (keywordInput.trim() && !keywords.includes(keywordInput.trim())) {
      setKeywords([...keywords, keywordInput.trim()]);
      setKeywordInput("");
    }
  };

  const handleRemoveKeyword = (index: number) => {
    setKeywords(keywords.filter((_, i) => i !== index));
  };

  const handlePublish = async () => {
    if (!draft) return;

    setIsPublishing(true);
    setPublishStatus("idle");
    setPublishError("");

    let googleCampaignId: string | undefined;
    let metaCampaignId: string | undefined;

    try {
      // ── Publish to Google Ads ──
      if (platform !== "meta") {
        if (!googleAdsService.isConfigured) {
          throw new Error("Google Ads API not configured. Please set VITE_GOOGLE_ADS_* environment variables in your .env file.");
        }
        setPublishStep("Creating Google Ads campaign...");
        const googleResult = await googleAdsService.createGoogleAdsCampaign({
          campaignName,
          zone: draft.zone,
          pestType: draft.pestType,
          headline,
          description,
          displayUrl: "greenshieldpest.com",
          finalUrl: "https://greenshieldpest.com/quote",
          dailyBudget: parseFloat(dailyBudget),
          keywords,
          lat: draft.lat,
          lng: draft.lng,
          radius: parseFloat(radius),
        });
        googleCampaignId = googleResult.campaignId;
      }

      // ── Publish to Meta Ads ──
      if (platform !== "google") {
        if (!metaAdsService.isConfigured) {
          throw new Error("Meta Ads API not configured. Please set VITE_META_* environment variables in your .env file.");
        }

        // Generate ad image with Gemini AI
        let imageHash: string | undefined;
        if (geminiImageService.isConfigured) {
          try {
            setPublishStep("🎨 Generating ad image with AI...");
            const { base64Data } = await geminiImageService.generateAdImage({
              pestType: draft.pestType,
              zone: draft.zone,
              headline,
              description,
            });

            setPublishStep("📤 Uploading image to Meta...");
            imageHash = await metaAdsService.uploadAdImage(base64Data);
          } catch (imgErr: any) {
            console.warn("Image generation failed, continuing without image:", imgErr.message);
            // Continue without image — the ad will still work as a link ad
          }
        }

        setPublishStep("Creating Meta Ads campaign...");
        const metaResult = await metaAdsService.createMetaCampaign({
          campaignName,
          zone: draft.zone,
          pestType: draft.pestType,
          headline,
          description,
          linkUrl: "https://greenshieldpest.com/quote",
          ctaType: "GET_QUOTE",
          dailyBudget: parseFloat(dailyBudget),
          lat: draft.lat,
          lng: draft.lng,
          radius: parseFloat(radius),
          imageHash,
        });
        metaCampaignId = metaResult.campaignId;
      }

      setPublishStep("");

      // Create campaign object for local tracking
      const newCampaign = {
        id: `camp-${Date.now()}`,
        name: campaignName,
        zone: draft.zone,
        pestType: draft.pestType,
        platform,
        status: "active" as const,
        dailyBudget: parseFloat(dailyBudget),
        totalSpend: 0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        createdAt: new Date(),
        startDate: new Date(),
        endDate: new Date(Date.now() + parseInt(duration) * 24 * 60 * 60 * 1000),
        radius: parseFloat(radius),
        duration: parseInt(duration),
        keywords,
        googleCampaignId,
        metaCampaignId,
        adHeadline: headline,
        adDescription: description,
      };

      addCampaign(newCampaign);
      setPublishStatus("success");

      setTimeout(() => {
        navigate("/campaigns");
      }, 2000);
    } catch (error: any) {
      console.error("Error publishing campaign:", error);
      setPublishError(error?.message || "Unknown error occurred while publishing.");
      setPublishStatus("error");
      setPublishStep("");
    } finally {
      setIsPublishing(false);
    }
  };

  if (!draft) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Card className="p-8 text-center">
          <Zap className="w-12 h-12 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-semibold mb-2">No Campaign Data</h2>
          <p className="text-muted-foreground mb-4">
            Please go back to Risk Analysis to create a campaign from there.
          </p>
          <Button onClick={() => navigate("/risk-analysis")} className="bg-primary text-white">
            Back to Risk Analysis
          </Button>
        </Card>
      </div>
    );
  }

  const googleConfigured = googleAdsService.isConfigured;
  const metaConfigured = metaAdsService.isConfigured;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">Ad Creator</h1>
        <p className="text-muted-foreground">
          Create and customize ad campaigns for {draft.zone}
        </p>
      </div>

      {/* API Configuration Warning */}
      {(!googleConfigured || !metaConfigured) && (
        <Card className="p-4 border-yellow-300 bg-yellow-50">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 shrink-0" />
            <div>
              <h3 className="font-semibold text-yellow-800 mb-1">API Configuration Required</h3>
              <p className="text-sm text-yellow-700 mb-2">
                Some ad platforms are not configured. Create a <code className="bg-yellow-200 px-1 rounded">.env</code> file based on <code className="bg-yellow-200 px-1 rounded">.env.example</code> with your API credentials.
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

      {/* Campaign Info Banner */}
      <Card className="p-4 bg-primary/5 border-primary/20">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold mb-1">{draft.zone} - {draft.pestType}</h3>
            <p className="text-sm text-muted-foreground">
              Risk Score: <span className="font-semibold text-primary">{draft.riskScore}</span>
            </p>
          </div>
          <Badge className="bg-primary text-white">Risk: {draft.riskScore}/100</Badge>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Campaign Details */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Campaign Details</h2>

            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Campaign Name</Label>
                <Input
                  id="name"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  placeholder="e.g., Norman Termite Spring 2026"
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="platform">Platform</Label>
                  <Select value={platform} onValueChange={(v: any) => setPlatform(v)}>
                    <SelectTrigger id="platform" className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="google">Google Ads</SelectItem>
                      <SelectItem value="meta">Meta Ads</SelectItem>
                      <SelectItem value="both">Both</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="budget">Daily Budget</Label>
                  <Select value={dailyBudget} onValueChange={setDailyBudget}>
                    <SelectTrigger id="budget" className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">$10</SelectItem>
                      <SelectItem value="25">$25</SelectItem>
                      <SelectItem value="50">$50</SelectItem>
                      <SelectItem value="100">$100</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="duration">Duration (days)</Label>
                  <Select value={duration} onValueChange={setDuration}>
                    <SelectTrigger id="duration" className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7">7 days</SelectItem>
                      <SelectItem value="14">14 days</SelectItem>
                      <SelectItem value="30">30 days</SelectItem>
                      <SelectItem value="60">60 days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="radius">Radius (miles)</Label>
                  <Select value={radius} onValueChange={setRadius}>
                    <SelectTrigger id="radius" className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5 miles</SelectItem>
                      <SelectItem value="10">10 miles</SelectItem>
                      <SelectItem value="15">15 miles</SelectItem>
                      <SelectItem value="25">25 miles</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </Card>

          {/* Ad Copy */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Ad Copy</h2>

            <Tabs defaultValue="headline" className="space-y-4">
              <TabsList>
                <TabsTrigger value="headline">Headline</TabsTrigger>
                <TabsTrigger value="description">Description</TabsTrigger>
                <TabsTrigger value="keywords">Keywords</TabsTrigger>
              </TabsList>

              <TabsContent value="headline" className="space-y-3">
                <div>
                  <Label htmlFor="headline">Primary Headline</Label>
                  <Input
                    id="headline"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="Campaign headline"
                    maxLength={30}
                    className="mt-1"
                  />
                  <div className="text-xs text-muted-foreground mt-1">
                    {headline.length}/30 characters
                  </div>
                </div>

                {draft.allHeadlines.length > 0 && (
                  <div>
                    <Label className="text-xs">Suggested Headlines</Label>
                    <div className="mt-2 space-y-2">
                      {draft.allHeadlines.slice(1).map((h, i) => (
                        <button
                          key={i}
                          onClick={() => setHeadline(h)}
                          className="block w-full text-left p-2 bg-secondary/50 hover:bg-secondary rounded text-sm hover:text-primary transition-colors"
                        >
                          {h}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="description" className="space-y-3">
                <div>
                  <Label htmlFor="desc">Primary Description</Label>
                  <Textarea
                    id="desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Ad description"
                    maxLength={90}
                    rows={4}
                    className="mt-1"
                  />
                  <div className="text-xs text-muted-foreground mt-1">
                    {description.length}/90 characters
                  </div>
                </div>

                {draft.allDescriptions.length > 0 && (
                  <div>
                    <Label className="text-xs">Suggested Descriptions</Label>
                    <div className="mt-2 space-y-2">
                      {draft.allDescriptions.slice(1).map((d, i) => (
                        <button
                          key={i}
                          onClick={() => setDescription(d)}
                          className="block w-full text-left p-2 bg-secondary/50 hover:bg-secondary rounded text-sm hover:text-primary transition-colors text-left"
                        >
                          {d.substring(0, 85)}...
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="keywords" className="space-y-3">
                <div>
                  <Label htmlFor="keyword-input">Add Keywords</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      id="keyword-input"
                      value={keywordInput}
                      onChange={(e) => setKeywordInput(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleAddKeyword()}
                      placeholder="Type and press Enter"
                    />
                    <Button onClick={handleAddKeyword} variant="outline">
                      Add
                    </Button>
                  </div>
                </div>

                {keywords.length > 0 && (
                  <div>
                    <Label className="text-xs">Keywords</Label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {keywords.map((kw, i) => (
                        <Badge
                          key={i}
                          variant="outline"
                          className="cursor-pointer hover:bg-destructive/20"
                          onClick={() => handleRemoveKeyword(i)}
                        >
                          {kw} ✕
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </Card>
        </div>

        {/* Preview Section */}
        <div className="space-y-6">
          <Card className="p-6 sticky top-6">
            <h2 className="text-lg font-semibold mb-4">Campaign Summary</h2>

            <div className="space-y-3 text-sm mb-6">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Zone:</span>
                <span className="font-semibold">{draft.zone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Pest Type:</span>
                <span className="font-semibold">{draft.pestType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Platform:</span>
                <span className="font-semibold capitalize">{platform}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Daily Budget:</span>
                <span className="font-semibold">${dailyBudget}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Duration:</span>
                <span className="font-semibold">{duration} days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Radius:</span>
                <span className="font-semibold">{radius} miles</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Est. Total:</span>
                <span className="font-semibold text-primary">
                  ${(parseFloat(dailyBudget) * parseInt(duration)).toFixed(0)}
                </span>
              </div>
            </div>

            <div className="border-t border-border pt-6 space-y-3">
              <h3 className="font-semibold text-sm mb-3">Previews</h3>

              {(platform === "google" || platform === "both") && (
                <AdPreviewCard
                  platform="google"
                  headline={headline || "Your Ad Headline"}
                  description={description || "Your ad description here"}
                  displayUrl="pestcontrol.com"
                />
              )}

              {(platform === "meta" || platform === "both") && (
                <AdPreviewCard
                  platform="meta"
                  headline={headline || "Your Ad Headline"}
                  description={description || "Your ad description here"}
                  imageUrl="https://via.placeholder.com/500x500?text=Pest+Control"
                />
              )}
            </div>

            <Button
              onClick={handlePublish}
              disabled={isPublishing || !campaignName || !headline || !description}
              className="w-full bg-primary text-white mt-6 flex items-center justify-center gap-2"
            >
              {isPublishing ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  {publishStep || "Publishing..."}
                </>
              ) : (
                <>
                  Publish Campaign
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>

            {publishStatus === "success" && (
              <div className="mt-3 p-3 bg-green-100 text-green-800 rounded text-sm">
                Campaign published successfully to {platform === "both" ? "Google Ads & Meta" : platform === "google" ? "Google Ads" : "Meta Ads"}! Redirecting...
              </div>
            )}

            {publishStatus === "error" && (
              <div className="mt-3 p-3 bg-red-100 text-red-800 rounded text-sm">
                <p className="font-semibold mb-1">Publishing failed</p>
                <p className="text-xs">{publishError}</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
