import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useGetDashboard, useListReservoirs, useListModels } from "@workspace/api-client-react";
import { Settings as SettingsIcon, Server, Database, Cpu, Globe, Shield, Droplet, Activity } from "lucide-react";

const API_ENDPOINTS = [
  { method: "GET", path: "/api/dashboard", desc: "System overview metrics" },
  { method: "GET", path: "/api/reservoirs", desc: "List all reservoirs" },
  { method: "GET", path: "/api/reservoirs/:id", desc: "Reservoir detail + history" },
  { method: "GET", path: "/api/forecast", desc: "30/60/90-day predictions" },
  { method: "GET", path: "/api/heatmap", desc: "Regional risk heatmap data" },
  { method: "GET", path: "/api/alerts", desc: "Active water stress alerts" },
  { method: "POST", path: "/api/alerts/:id/resolve", desc: "Resolve an alert" },
  { method: "GET", path: "/api/predictions/history", desc: "Past predictions" },
  { method: "POST", path: "/api/predictions", desc: "Run stress prediction" },
  { method: "POST", path: "/api/simulate", desc: "Digital twin simulation" },
  { method: "GET", path: "/api/recommendations", desc: "AI-generated actions" },
  { method: "GET", path: "/api/datasets", desc: "List datasets" },
  { method: "POST", path: "/api/datasets", desc: "Create dataset record" },
  { method: "GET", path: "/api/models", desc: "List trained models" },
  { method: "POST", path: "/api/models/train", desc: "Trigger model training" },
  { method: "POST", path: "/api/advisor/message", desc: "AI water advisor query" },
];

const METHOD_COLORS: Record<string, string> = {
  GET: "bg-teal-500/10 text-teal-400 border-teal-500/20",
  POST: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  DELETE: "bg-red-500/10 text-red-400 border-red-500/20",
};

export default function Settings() {
  const { data: dashboard } = useGetDashboard();
  const { data: reservoirs } = useListReservoirs();
  const { data: models } = useListModels();

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <SettingsIcon className="h-6 w-6 text-primary" />
          Settings & System Info
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">System configuration, API reference, and platform information.</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* System status */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2"><Server className="h-4 w-4 text-primary" /> System Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: "API Server", value: "Online", icon: Activity, ok: true },
                { label: "Database", value: "Connected", icon: Database, ok: true },
                { label: "ML Pipeline", value: `${models?.length ?? 0} models`, icon: Cpu, ok: true },
                { label: "Monitoring", value: `${reservoirs?.length ?? 0} reservoirs`, icon: Droplet, ok: true },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between py-1.5 border-b border-border/50 last:border-0">
                  <div className="flex items-center gap-2">
                    <item.icon className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-sm">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`h-1.5 w-1.5 rounded-full ${item.ok ? "bg-teal-400 animate-pulse" : "bg-red-400"}`} />
                    <span className="text-xs text-muted-foreground">{item.value}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2"><Globe className="h-4 w-4 text-primary" /> Platform Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              {[
                { label: "Version", value: "2.0.0-ai" },
                { label: "Runtime", value: "Node.js 24 + Express 5" },
                { label: "Database", value: "PostgreSQL + Drizzle ORM" },
                { label: "Frontend", value: "React 19 + Vite 7" },
                { label: "Charts", value: "Recharts + Framer Motion" },
                { label: "ML Models", value: "XGBoost, Prophet, LSTM" },
                { label: "SDG Alignment", value: "Goal 6 — Clean Water" },
                { label: "Last Updated", value: new Date().toLocaleDateString() },
              ].map((item) => (
                <div key={item.label} className="flex justify-between text-xs border-b border-border/30 pb-1.5 last:border-0">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="font-medium">{item.value}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2"><Shield className="h-4 w-4 text-primary" /> Data Sources</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 text-xs text-muted-foreground">
              {[
                "Central Water Commission (CWC) India",
                "India Meteorological Department (IMD)",
                "Central Groundwater Board (CGWB)",
                "NITI Aayog Water Management Index",
                "NASA GRACE Satellite Hydrology",
                "FAO AQUASTAT Global Database",
                "World Bank Climate Risk Data",
              ].map((src) => (
                <div key={src} className="flex items-center gap-1.5">
                  <span className="h-1 w-1 rounded-full bg-primary/50 flex-shrink-0" />
                  {src}
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* API reference */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-2 space-y-4">
          {dashboard && (
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: "Stress Score", value: `${dashboard.waterStressScore.toFixed(1)}`, sub: dashboard.riskCategory },
                { label: "Reservoirs", value: reservoirs?.length ?? "—", sub: "monitored" },
                { label: "Active Alerts", value: dashboard.alertCount, sub: `${dashboard.criticalAlertCount} critical` },
                { label: "Models", value: models?.length ?? "—", sub: "in registry" },
              ].map((stat) => (
                <Card key={stat.label}>
                  <CardContent className="pt-4 text-center">
                    <div className="text-2xl font-bold text-primary">{stat.value}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
                    <div className="text-xs text-muted-foreground capitalize">{stat.sub}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-base">API Reference</CardTitle>
              <p className="text-xs text-muted-foreground">Base URL: <code className="bg-secondary px-1.5 py-0.5 rounded font-mono">/api</code></p>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/50">
                {API_ENDPOINTS.map((ep) => (
                  <div key={`${ep.method}-${ep.path}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-secondary/20 transition-colors">
                    <Badge className={`${METHOD_COLORS[ep.method] ?? ""} border text-xs w-12 justify-center flex-shrink-0 font-mono`}>{ep.method}</Badge>
                    <code className="text-xs font-mono text-muted-foreground flex-1">{ep.path}</code>
                    <span className="text-xs text-muted-foreground text-right">{ep.desc}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">About WSEWS</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-3 leading-relaxed">
              <p>The <strong className="text-foreground">Water Stress Early Warning System (WSEWS)</strong> is an AI-powered platform for predicting water scarcity before it happens. It enables governments, municipalities, farmers, industries, and citizens to make proactive water-management decisions.</p>
              <p>WSEWS integrates multi-source hydrological data, machine learning models (XGBoost, Prophet, LSTM), digital twin simulation, and explainable AI recommendations — all aligned with <strong className="text-primary">UN Sustainable Development Goal 6</strong>: Clean Water and Sanitation.</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {["SDG 6", "Climate Tech", "Hydrology", "Machine Learning", "Early Warning", "Open Data"].map((tag) => (
                  <span key={tag} className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs border border-primary/20">{tag}</span>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
