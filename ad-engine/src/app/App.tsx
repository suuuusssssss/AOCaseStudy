import { RouterProvider } from "react-router";
import { router } from "./routes";
import { CampaignProvider } from "./context/CampaignContext";
import { WeatherProvider } from "./context/WeatherContext";

export default function App() {
  return (
    <WeatherProvider>
      <CampaignProvider>
        <RouterProvider router={router} />
      </CampaignProvider>
    </WeatherProvider>
  );
}