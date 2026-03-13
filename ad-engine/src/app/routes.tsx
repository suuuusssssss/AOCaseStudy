import { createBrowserRouter } from "react-router";
import { RootLayout } from "./components/RootLayout";
import { Dashboard } from "./pages/Dashboard";
import { RiskAnalysis } from "./pages/RiskAnalysis";
import { AdCreator } from "./pages/AdCreator";
import { CampaignManager } from "./pages/CampaignManager";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true, Component: Dashboard },
      { path: "risk-analysis", Component: RiskAnalysis },
      { path: "ad-creator", Component: AdCreator },
      { path: "campaigns", Component: CampaignManager },
    ],
  },
]);