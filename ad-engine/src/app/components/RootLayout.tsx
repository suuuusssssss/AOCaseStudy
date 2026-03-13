import { Outlet, Link, useLocation } from "react-router";
import {
  LayoutDashboard,
  Cloud,
  Zap,
  MessageSquare,
  BarChart3,
} from "lucide-react";

export function RootLayout() {
  const location = useLocation();

  const navItems = [
    { path: "/", label: "Dashboard", icon: LayoutDashboard },
    { path: "/risk-analysis", label: "Forecast & Risk", icon: Cloud },
    { path: "/ad-creator", label: "Ad Creator", icon: MessageSquare },
    { path: "/campaigns", label: "Campaign Manager", icon: BarChart3 },
  ];

  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="bg-primary text-primary-foreground shadow-sm sticky top-0 z-50">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-white/20 rounded-lg">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-semibold text-white">PestPulse</h1>
            </div>
            <div className="text-xs text-primary-foreground/70">
              Ad Automation Platform
            </div>
          </div>
        </div>
        <nav className="px-6 border-t border-primary-foreground/10">
          <div className="flex gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`
                    flex items-center gap-2 px-4 py-3 text-sm font-medium
                    transition-colors relative
                    ${
                      active
                        ? "text-white"
                        : "text-primary-foreground/70 hover:text-primary-foreground/90"
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                  {active && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}