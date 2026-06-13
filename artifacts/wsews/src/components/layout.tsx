import { Link, useLocation } from "wouter";
import { 
  Activity, 
  AlertTriangle, 
  BarChart3, 
  Droplets, 
  Map as MapIcon, 
  Settings2, 
  SlidersHorizontal,
  Lightbulb,
  Droplet
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: Activity },
  { name: "Reservoirs", href: "/reservoirs", icon: Droplets },
  { name: "Forecast", href: "/forecast", icon: BarChart3 },
  { name: "Risk Heatmap", href: "/heatmap", icon: MapIcon },
  { name: "Prediction Engine", href: "/predict", icon: Settings2 },
  { name: "Simulator", href: "/simulate", icon: SlidersHorizontal },
  { name: "Recommendations", href: "/recommendations", icon: Lightbulb },
  { name: "Alerts", href: "/alerts", icon: AlertTriangle },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      {/* Sidebar */}
      <div className="w-64 flex-shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
        <div className="flex h-16 items-center px-6 border-b border-sidebar-border">
          <Droplet className="h-6 w-6 text-primary mr-2" />
          <span className="font-bold text-lg tracking-tight">WSEWS</span>
        </div>
        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-4rem)]">
          {navigation.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link key={item.name} href={item.href}>
                <span
                  className={cn(
                    "flex items-center px-3 py-2 text-sm font-medium rounded-md cursor-pointer transition-colors group",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                  )}
                >
                  <item.icon
                    className={cn(
                      "mr-3 h-5 w-5 flex-shrink-0 transition-colors",
                      isActive ? "text-primary" : "text-sidebar-foreground/50 group-hover:text-primary"
                    )}
                  />
                  {item.name}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 flex-shrink-0 border-b border-border bg-card flex items-center px-8">
          <h1 className="text-xl font-semibold text-card-foreground">
            {navigation.find((item) => location === item.href || (item.href !== "/" && location.startsWith(item.href)))?.name || "Water Stress Early Warning System"}
          </h1>
        </header>
        <main className="flex-1 overflow-y-auto p-8 bg-background">
          <div className="max-w-7xl mx-auto space-y-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
