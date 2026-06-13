import { Link, useLocation } from "wouter";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bot,
  Cpu,
  Database,
  Droplets,
  Home,
  Lightbulb,
  Map as MapIcon,
  Settings,
  Settings2,
  SlidersHorizontal,
  Droplet,
  Wifi,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const NAV_SECTIONS = [
  {
    label: "Overview",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: Activity },
    ],
  },
  {
    label: "Monitoring",
    items: [
      { name: "Reservoirs", href: "/reservoirs", icon: Droplets },
      { name: "Forecast", href: "/forecast", icon: BarChart3 },
      { name: "Risk Heatmap", href: "/heatmap", icon: MapIcon },
      { name: "Alerts", href: "/alerts", icon: AlertTriangle },
    ],
  },
  {
    label: "Analysis",
    items: [
      { name: "Prediction Engine", href: "/predict", icon: Settings2 },
      { name: "Simulator", href: "/simulate", icon: SlidersHorizontal },
      { name: "Recommendations", href: "/recommendations", icon: Lightbulb },
    ],
  },
  {
    label: "AI & Data",
    items: [
      { name: "AI Water Advisor", href: "/advisor", icon: Bot },
      { name: "Dataset Manager", href: "/datasets", icon: Database },
      { name: "Model Training", href: "/models", icon: Cpu },
    ],
  },
  {
    label: "System",
    items: [
      { name: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

const ALL_NAV = NAV_SECTIONS.flatMap((s) => s.items);

function isActive(href: string, location: string) {
  if (href === "/dashboard") return location === href || location === "/";
  return location === href || (href !== "/" && location.startsWith(href));
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const activeItem = ALL_NAV.find((item) => isActive(item.href, location));

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground relative">
      {/* Ambient background orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden>
        <div
          className="absolute rounded-full"
          style={{
            width: 600, height: 600,
            top: -200, left: -200,
            background: "radial-gradient(circle, hsl(180 80% 40% / 0.06) 0%, transparent 70%)",
            animation: "ambient-float 18s ease-in-out infinite",
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: 500, height: 500,
            bottom: -150, right: -100,
            background: "radial-gradient(circle, hsl(220 80% 60% / 0.05) 0%, transparent 70%)",
            animation: "ambient-float 22s ease-in-out infinite reverse",
          }}
        />
      </div>

      {/* Sidebar */}
      <div className="relative z-10 w-64 flex-shrink-0 flex flex-col border-r border-sidebar-border" style={{
        background: "hsl(var(--sidebar) / 0.95)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}>
        {/* Logo */}
        <div className="flex h-14 items-center px-4 border-b border-sidebar-border gap-3">
          <div className="relative">
            <Droplet className="h-5 w-5 text-primary" />
            <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
          </div>
          <div>
            <span className="font-bold text-sm tracking-tight">WSEWS</span>
            <div className="text-[10px] text-muted-foreground leading-none mt-0.5">v2.0 · AI Platform</div>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <Wifi className="h-3 w-3 text-primary opacity-70" />
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 space-y-4 px-3">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              <p className="px-2 mb-1 text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-widest">
                {section.label}
              </p>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const active = isActive(item.href, location);
                  return (
                    <Link key={item.name} href={item.href}>
                      <span className={cn(
                        "relative flex items-center px-3 py-2 text-sm font-medium rounded-lg cursor-pointer transition-all duration-150 group",
                        active
                          ? "text-sidebar-accent-foreground"
                          : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/40"
                      )}>
                        {active && (
                          <motion.span
                            layoutId="active-nav"
                            className="absolute inset-0 rounded-lg"
                            style={{ background: "hsl(var(--sidebar-accent))" }}
                            initial={false}
                            transition={{ type: "spring", stiffness: 400, damping: 35 }}
                          />
                        )}
                        {active && (
                          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r bg-primary" />
                        )}
                        <item.icon className={cn(
                          "relative z-10 mr-2.5 h-4 w-4 flex-shrink-0 transition-colors",
                          active ? "text-primary" : "text-sidebar-foreground/40 group-hover:text-primary/70"
                        )} />
                        <span className="relative z-10">{item.name}</span>
                        {item.name === "Alerts" && (
                          <span className="relative z-10 ml-auto h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
                        )}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom SDG badge */}
        <div className="px-4 py-3 border-t border-sidebar-border">
          <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-primary/5 border border-primary/10">
            <span className="text-lg">🌊</span>
            <div>
              <div className="text-[10px] font-semibold text-primary">SDG 6 Aligned</div>
              <div className="text-[9px] text-muted-foreground">Clean Water & Sanitation</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="relative z-10 flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-14 flex-shrink-0 border-b border-border flex items-center px-6 gap-4" style={{
          background: "hsl(var(--card) / 0.8)",
          backdropFilter: "blur(8px)",
        }}>
          <div className="flex items-center gap-2 text-sm">
            <Link href="/">
              <span className="text-muted-foreground hover:text-foreground cursor-pointer transition-colors text-xs">Home</span>
            </Link>
            {activeItem && (
              <>
                <span className="text-muted-foreground/30 text-xs">/</span>
                <span className="font-medium text-foreground text-xs">{activeItem.name}</span>
              </>
            )}
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              Live
            </div>
            <div className="text-xs text-muted-foreground">
              {new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-background">
          <div className="max-w-7xl mx-auto p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
