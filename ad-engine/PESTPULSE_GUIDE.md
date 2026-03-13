# PestPulse Implementation Guide

## Quick Start

### Prerequisites
- Node.js 16+
- npm or yarn

### Installation
```bash
cd /sessions/affectionate-ecstatic-clarke/mnt/Case-Study-Pest-and-Lawn-main/part2-decreasing-cost
npm install
```

### Development
```bash
npm run dev
# Opens http://localhost:3001
```

### Build for Production
```bash
npm run build
npm run preview  # Test production build
```

## Environment Setup

Create a `.env.local` file with your API credentials:

```env
VITE_GOOGLE_ADS_DEVELOPER_TOKEN=your_developer_token
VITE_GOOGLE_ADS_ACCESS_TOKEN=your_oauth2_token
VITE_GOOGLE_ADS_CUSTOMER_ID=your_customer_id
VITE_META_ACCESS_TOKEN=your_meta_token
VITE_META_AD_ACCOUNT_ID=act_your_account_id
```

See `.env.example` for template.

## Architecture Overview

### Data Flow

```
Weather API (Open-Meteo)
         ↓
   WeatherContext
         ↓
   Risk Analysis Page
         ↓
  Risk Engine (calculates 0-100 scores)
         ↓
  Ad Copy Generator (pest-specific copy)
         ↓
   Ad Creator Page (user customization)
         ↓
   Google/Meta API Services
         ↓
   Campaign Context
         ↓
   Campaign Manager (monitoring & reporting)
```

### Component Hierarchy

```
RootLayout
├── Dashboard
│   ├── WeatherWidget
│   ├── KPICard (x5)
│   └── Campaign Summary
├── RiskAnalysis
│   ├── WeatherWidget
│   ├── RiskZoneCard (x6)
│   └── Risk Details Table
├── AdCreator
│   ├── Campaign Details Form
│   ├── Ad Copy Editor (Tabs)
│   └── AdPreviewCard (x1-2)
└── CampaignManager
    ├── Metrics Cards
    ├── Performance Charts
    └── CampaignTable
```

## Core Modules

### 1. Risk Engine (`src/lib/riskEngine.ts`)

**Purpose**: Calculate pest risk scores 0-100 based on weather conditions

**Key Functions**:
- `calculatePestRisk(pestType, weather, month)` - Single pest score
- `calculateAllPestRisks(weather, month)` - All pests (returns object)
- `getRiskLevel(score)` - Returns "Low" | "Moderate" | "High" | "Critical"
- `getRiskColor(score)` - Returns hex color for visualization

**Algorithm**:
```
Risk = (Seasonal × 0.3) + (Temp × 0.25) + (Humidity × 0.2) + (Rainfall × 0.15) + (Soil × 0.1)
```

**Pest Types**: Termites, Mosquitoes, Ants, Roaches, Spiders, Ticks

**Example**:
```typescript
import { calculateAllPestRisks } from '@/lib/riskEngine';

const weather = {
  temperature: 78,
  humidity: 65,
  rainfall: 0.2,
  soilMoisture: 55
};

const risks = calculateAllPestRisks(weather);
// {
//   Termites: 72,
//   Mosquitoes: 85,
//   Ants: 68,
//   Roaches: 70,
//   Spiders: 52,
//   Ticks: 64
// }
```

### 2. Ad Copy Generator (`src/lib/adCopyGenerator.ts`)

**Purpose**: Generate dynamic, contextual ad copy for campaigns

**Key Functions**:
- `generateAdCopy(config)` - Returns headlines, descriptions, keywords
- `generatePrimaryHeadline(config)` - Single best headline
- `generatePrimaryDescription(config)` - Single best description
- `generateCompleteCampaign(config)` - Full campaign with variants

**Config**:
```typescript
interface AdCopyConfig {
  pestType: PestType;
  riskScore: number;
  zone: string;
  season: "Spring" | "Summer" | "Fall" | "Winter";
}
```

**Features**:
- Pest-specific language (termites → "damage", "inspection")
- Risk-modulated urgency (high risk adds "ALERT" or "URGENT")
- Zone-specific mentions
- Seasonal awareness
- 3-5 headline variants
- 2-3 description variants
- Auto-suggested keywords

**Example**:
```typescript
import { generateCompleteCampaign } from '@/lib/adCopyGenerator';

const campaign = generateCompleteCampaign({
  pestType: 'Termites',
  riskScore: 85,
  zone: 'Norman',
  season: 'Spring'
});

// Returns:
// {
//   headlines: [
//     'Alert: Termite Season in Norman',
//     'Protect Your Norman Home from Termites',
//     'Norman Termite Inspection Available',
//     'Don't Wait: Termite Damage Prevention',
//     'Norman Homeowners: Termite Protection'
//   ],
//   descriptions: [...],
//   keywords: ['termite inspection norman', ...],
//   primaryHeadline: 'Alert: Termite Season in Norman',
//   primaryDescription: 'Prevent costly termite damage...'
// }
```

### 3. Weather Context (`src/app/context/WeatherContext.tsx`)

**Purpose**: Fetch and cache real-time weather data from Open-Meteo API

**Zones**:
- Norman (35.2226, -97.4395)
- Moore (35.3395, -97.4867)
- South OKC (35.3859, -97.4957)
- Noble (35.1392, -97.3948)
- Edmond (35.6528, -97.4781)
- Midwest City (35.4495, -97.3967)

**Data Provided**:
```typescript
interface WeatherData {
  temperature: number;        // °F
  humidity: number;           // 0-100
  rainfall: number;           // inches
  soilMoisture: number;       // 0-100 (estimated)
  windSpeed: number;          // mph
  condition: string;          // "Clear", "Rainy", etc.
  feelsLike: number;          // °F
  timestamp: Date;
}
```

**Usage**:
```typescript
import { useWeather } from '@/app/context/WeatherContext';

function MyComponent() {
  const { zones, loading, error, refreshWeather } = useWeather();

  // zones is array of { zone, lat, lng, weather }
  const normanWeather = zones.find(z => z.zone === 'Norman')?.weather;
}
```

**Auto-refresh**: Every 30 minutes

### 4. Campaign Context (`src/app/context/CampaignContext.tsx`)

**Purpose**: Manage campaign state (create, update, delete, query)

**State Methods**:
- `addCampaign(campaign)` - Add new campaign
- `updateCampaign(id, updates)` - Partial update
- `removeCampaign(id)` - Delete campaign
- `getCampaignById(id)` - Find single campaign
- `getCampaignsByZone(zone)` - Filter by zone
- `getCampaignsByStatus(status)` - Filter by status

**Campaign Object**:
```typescript
interface Campaign {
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
  radius: number;  // miles
  duration: number;  // days
  keywords: string[];
  googleCampaignId?: string;
  metaCampaignId?: string;
  adHeadline: string;
  adDescription: string;
  performanceData?: PerformanceDataPoint[];
}
```

**Usage**:
```typescript
import { useCampaigns } from '@/app/context/CampaignContext';

function MyComponent() {
  const { campaigns, addCampaign, updateCampaign } = useCampaigns();

  const newCampaign = {
    id: 'camp-001',
    name: 'Norman Termites',
    zone: 'Norman',
    pestType: 'Termites',
    platform: 'google',
    status: 'active',
    dailyBudget: 50,
    // ... other fields
  };

  addCampaign(newCampaign);
  updateCampaign('camp-001', { status: 'paused' });
}
```

### 5. Google Ads Service (`src/services/googleAds.ts`)

**Methods**:
- `createGoogleAdsCampaign(config)` - Create full campaign+ads
- `getGoogleCampaignPerformance(campaignId)` - Fetch metrics
- `pauseGoogleCampaign(campaignId)` - Pause campaign
- `resumeGoogleCampaign(campaignId)` - Resume campaign
- `updateCampaignBudget(campaignId, dailyBudgetMicros)` - Update budget

**Config**:
```typescript
interface GoogleAdsConfig {
  campaignName: string;
  zone: string;
  pestType: string;
  headline: string;
  description: string;
  displayUrl: string;
  finalUrl: string;
  dailyBudget: number;
  keywords: string[];
  lat: number;
  lng: number;
  radius: number;
}
```

**Usage**:
```typescript
import { googleAdsService } from '@/services/googleAds';

const result = await googleAdsService.createGoogleAdsCampaign({
  campaignName: 'Norman Termites Spring',
  zone: 'Norman',
  pestType: 'Termites',
  headline: 'Termite Season Alert in Norman',
  description: 'Protect your home...',
  displayUrl: 'pestcontrol.com',
  finalUrl: 'https://pestcontrol.com/quote',
  dailyBudget: 50,
  keywords: ['termite control norman', ...],
  lat: 35.2226,
  lng: -97.4395,
  radius: 10
});

// Returns: { campaignId, adGroupId, adId }
```

### 6. Meta Ads Service (`src/services/metaAds.ts`)

**Methods**:
- `createMetaCampaign(config)` - Create full campaign
- `getMetaCampaignInsights(campaignId)` - Fetch insights
- `pauseMetaCampaign(campaignId)` - Pause campaign
- `resumeMetaCampaign(campaignId)` - Resume campaign
- `updateAdSetBudget(adSetId, dailyBudgetCents)` - Update budget

**Similar config to Google Ads but Meta-specific fields**

## Page Flows

### Dashboard Flow
1. User opens app
2. WeatherContext fetches weather for all zones
3. Dashboard displays KPIs from CampaignContext
4. WeatherWidget shows current conditions
5. Performance summary shows top campaigns

### Risk Analysis Flow
1. User navigates to Risk Analysis
2. Fetch all zone weather data
3. Run calculateAllPestRisks for each zone
4. Display RiskZoneCards with color-coded risks
5. User clicks "Create Campaign" on high-risk zone
6. Store campaign draft in sessionStorage
7. Navigate to AdCreator

### Ad Creator Flow
1. Load campaign draft from sessionStorage
2. Auto-populate headlines, descriptions, keywords
3. User customizes ad copy via tabs
4. Real-time previews for Google & Meta formats
5. User configures targeting (budget, radius, duration)
6. Click "Publish Campaign"
7. Call googleAdsService and/or metaAdsService
8. Add to CampaignContext
9. Redirect to Campaign Manager

### Campaign Manager Flow
1. Display all campaigns in table
2. Show performance charts (first campaign's data)
3. Display status breakdown (active/paused/ended)
4. Filter by platform, status, zone
5. Search by name
6. Click row for details (expandable)
7. Action menu: Pause, Resume, Edit, Delete
8. Update CampaignContext on action

## Styling & Theme

### Tailwind Configuration
- Primary: `#58CC02` (green)
- Secondary: `#FFC800` (yellow)
- Accent: `#FF9600` (orange)
- Foreground: `#4B4B4B` (dark gray)
- Background: `#FFFFFF` (white)
- Border: `#E2E8F0` (light gray)

### Component Patterns
- Cards: `border-border/50 hover:shadow-md`
- Buttons: Primary (green), Secondary (gray), Outline, Ghost
- Badges: For status, severity, categories
- Tabs: For organizing form sections
- Tables: Full-width with striped rows

### Responsive Design
- Mobile-first approach
- Grid cols: 1 (mobile) → 2 (tablet) → 3-4 (desktop)
- Sticky headers on tables
- Collapsible menus on mobile

## Testing

### Test the Risk Engine
```typescript
import { calculatePestRisk, getRiskLevel } from '@/lib/riskEngine';

const score = calculatePestRisk('Mosquitoes', {
  temperature: 80,
  humidity: 75,
  rainfall: 0.3,
  soilMoisture: 60
}, 6); // June

console.log(score);  // ~85
console.log(getRiskLevel(score));  // "Critical"
```

### Test Ad Copy Generation
```typescript
import { generateCompleteCampaign } from '@/lib/adCopyGenerator';

const campaign = generateCompleteCampaign({
  pestType: 'Mosquitoes',
  riskScore: 90,
  zone: 'Moore',
  season: 'Summer'
});

console.log(campaign.primaryHeadline);
console.log(campaign.primaryDescription);
console.log(campaign.keywords);
```

### Test Weather API
```typescript
// Look at browser console when visiting pages
// WeatherContext logs fetch status and data
// Check Network tab for Open-Meteo API calls
```

## Common Tasks

### Add a New Pest Type
1. Add to `PestType` union in riskEngine.ts
2. Add to `adCopyGenerator.ts` templates
3. Add seasonal/temperature/humidity factors in risk functions
4. Update UI type definitions

### Customize Ad Copy Templates
Edit `adCopyGenerator.ts`:
- `templates` object in `generateHeadlines()`
- `templates` object in `generateDescriptions()`
- Keyword generation in `generateKeywords()`

### Adjust Risk Weights
In `riskEngine.ts`, adjust these values in `calculatePestRisk()`:
```typescript
// Currently:
baseRisk * 0.3 +      // Seasonal (30%)
tempFactor * 0.25 +   // Temperature (25%)
humidityFactor * 0.2 + // Humidity (20%)
rainFactor * 0.15 +   // Rainfall (15%)
soilFactor * 0.1;     // Soil (10%)
```

### Add a New Zone
1. Add to `ZONES` array in WeatherContext.tsx
2. Update coordinates from map service
3. Risk Analysis automatically includes it
4. No other changes needed

### Connect Real Google Ads API
In `googleAds.ts`, replace TODO comments with actual API calls:
```typescript
// Currently mocked:
const response = await fetch(
  `${this.baseUrl}/${this.apiVersion}/customers/${this.customerId}/campaigns:mutate`,
  {
    method: 'POST',
    headers: this.headers(),
    body: JSON.stringify({
      // campaign creation payload
    })
  }
);
```

## Performance Optimization

### Weather Caching
- Updates every 30 minutes
- Falls back to mock data on API error
- Prevents unnecessary re-renders with Context

### Campaign State
- Uses React Context (consider Redux for large scale)
- Filter operations are O(n) - acceptable for 100s campaigns
- For thousands, implement pagination

### Ad Preview Generation
- Happens on demand during editing
- No heavy computation, instant rendering

### Charts
- Recharts handles optimization
- Limited to first campaign's performance data
- Can paginate if needed

## Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

### Docker
```dockerfile
FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["npm", "run", "preview"]
```

### Static Hosting (with backend)
```bash
npm run build
# Upload dist/ folder to static host
# Point API calls to backend for Ads API operations
```

## Troubleshooting

### Weather not loading
- Check browser console for API errors
- Verify Open-Meteo is not rate-limited
- Check if lat/lng coordinates are correct

### Ads API calls fail
- Verify environment variables are set
- Check API credentials in Google/Meta dashboards
- Look for 401/403 auth errors in console
- Ensure OAuth tokens are not expired

### Campaign not saving
- Check CampaignContext is properly wrapped in App.tsx
- Verify useCampaigns() hook is used in a child of CampaignProvider
- Data is in-memory (lost on refresh) - add backend persistence

### Styling looks wrong
- Clear browser cache
- Check tailwind.css is imported in styles/index.css
- Verify theme colors in src/styles/theme.css
- Check for CSS specificity conflicts

## Production Checklist

- [ ] Environment variables configured
- [ ] Google Ads API enabled and tested
- [ ] Meta Marketing API enabled and tested
- [ ] Campaign data backed up to database
- [ ] Error logging implemented (Sentry, LogRocket)
- [ ] Analytics enabled (Google Analytics, Mixpanel)
- [ ] HTTPS enforced
- [ ] Rate limiting on API calls
- [ ] User authentication/authorization
- [ ] Performance monitoring
- [ ] Uptime monitoring
- [ ] Disaster recovery plan

## Next Steps

1. Set up backend API for campaign persistence
2. Implement user authentication
3. Add A/B testing framework
4. Integrate email notifications
5. Add export/reporting features
6. Implement budget optimization AI
7. Create mobile app
8. Add customer support dashboard
