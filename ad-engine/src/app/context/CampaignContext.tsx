import { createContext, useContext, useState } from "react";

export interface Campaign {
  id: string;
  name: string;
  zone: string;
  pestType: string;
  platform: "google" | "meta" | "both";
  status: "active" | "paused" | "ended";
  dailyBudget: number;
  totalSpend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  createdAt: Date;
  startDate: Date;
  endDate?: Date;
  radius: number; // miles
  duration: number; // days
  keywords: string[];
  googleCampaignId?: string;
  metaCampaignId?: string;
  adHeadline: string;
  adDescription: string;
  performanceData?: Array<{
    date: Date;
    impressions: number;
    clicks: number;
    spend: number;
  }>;
}

interface CampaignContextType {
  campaigns: Campaign[];
  addCampaign: (campaign: Campaign) => void;
  updateCampaign: (id: string, updates: Partial<Campaign>) => void;
  removeCampaign: (id: string) => void;
  getCampaignById: (id: string) => Campaign | undefined;
  getCampaignsByZone: (zone: string) => Campaign[];
  getCampaignsByStatus: (status: Campaign["status"]) => Campaign[];
}

const CampaignContext = createContext<CampaignContextType | undefined>(undefined);

export function CampaignProvider({ children }: { children: React.ReactNode }) {
  const [campaigns, setCampaigns] = useState<Campaign[]>([
    // Sample campaign for demo (no fake API IDs — avoids bad API calls)
    {
      id: "camp-001",
      name: "Norman Termite Spring",
      zone: "Norman",
      pestType: "Termites",
      platform: "both",
      status: "active",
      dailyBudget: 50,
      totalSpend: 350,
      impressions: 12500,
      clicks: 287,
      conversions: 18,
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() + 23 * 24 * 60 * 60 * 1000),
      radius: 10,
      duration: 30,
      keywords: ["termite inspection norman", "termite control norman", "pest control near me"],
      // No fake API IDs — real ones get set when publishing
      googleCampaignId: undefined,
      metaCampaignId: undefined,
      adHeadline: "Termite Season Alert in Norman",
      adDescription: "Protect your home before termite damage spreads. Free inspection from GreenShield.",
      performanceData: [
        { date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), impressions: 1800, clicks: 42, spend: 50 },
        { date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), impressions: 1950, clicks: 45, spend: 50 },
        { date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), impressions: 2100, clicks: 48, spend: 50 },
        { date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), impressions: 2200, clicks: 51, spend: 50 },
        { date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), impressions: 2300, clicks: 53, spend: 50 },
        { date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), impressions: 1250, clicks: 48, spend: 50 },
      ],
    },
  ]);

  const addCampaign = (campaign: Campaign) => {
    setCampaigns([...campaigns, campaign]);
  };

  const updateCampaign = (id: string, updates: Partial<Campaign>) => {
    setCampaigns(campaigns.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const removeCampaign = (id: string) => {
    setCampaigns(campaigns.filter((c) => c.id !== id));
  };

  const getCampaignById = (id: string) => {
    return campaigns.find((c) => c.id === id);
  };

  const getCampaignsByZone = (zone: string) => {
    return campaigns.filter((c) => c.zone === zone);
  };

  const getCampaignsByStatus = (status: Campaign["status"]) => {
    return campaigns.filter((c) => c.status === status);
  };

  return (
    <CampaignContext.Provider
      value={{
        campaigns,
        addCampaign,
        updateCampaign,
        removeCampaign,
        getCampaignById,
        getCampaignsByZone,
        getCampaignsByStatus,
      }}
    >
      {children}
    </CampaignContext.Provider>
  );
}

export function useCampaigns() {
  const context = useContext(CampaignContext);
  if (!context) {
    throw new Error("useCampaigns must be used within a CampaignProvider");
  }
  return context;
}
