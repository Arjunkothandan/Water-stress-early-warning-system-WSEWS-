import { Link } from "wouter";
import { motion } from "framer-motion";
import { useGetDashboard } from "@workspace/api-client-react";
import { getRiskColor, getRiskBgColor } from "@/lib/risk-colors";
import { Gauge } from "@/components/gauge";
import {
  Activity, Bot, BarChart3, Database, Cpu, Droplets, Map, SlidersHorizontal, Lightbulb, AlertTriangle, ArrowRight, Droplet
} from "lucide-react";

const FEATURES = [
  { icon: Droplets, title: "Reservoir Monitor", desc: "Real-time levels across 8 major water storage facilities with 90-day trend history.", href: "/reservoirs" },
  { icon: BarChart3, title: "AI Forecasting", desc: "30/60/90-day predictions with Prophet & LSTM models. Confidence intervals included.", href: "/forecast" },
  { icon: Map, title: "Risk Heatmap", desc: "Regional stress visualization with color-coded risk zones across 12 monitored areas.", href: "/heatmap" },
  { icon: SlidersHorizontal, title: "Digital Twin", desc: "Simulate rainfall deficits, population growth, and conservation policies in real-time.", href: "/simulate" },
  { icon: Bot, title: "AI Water Advisor", desc: "Context-aware guidance for governments, farmers, industry, and citizens.", href: "/advisor" },
  { icon: Database, title: "Dataset Manager", desc: "Upload, validate, and manage hydrological datasets with automated quality scoring.", href: "/datasets" },
  { icon: Cpu, title: "Model Training", desc: "Train XGBoost, Prophet, and LSTM models on your own regional datasets.", href: "/models" },
  { icon: AlertTriangle, title: "Alerts Center", desc: "Intelligent early warning system with priority classification and resolution tracking.", href: "/alerts" },
];

const FADE_UP = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0 },
};

const STAGGER = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

export default function Home() {
  const { data } = useGetDashboard();

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Ambient orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <div className="absolute rounded-full" style={{ width: 800, height: 800, top: -200, left: -300, background: "radial-gradient(circle, hsl(180 80% 40% / 0.08) 0%, transparent 60%)", animation: "ambient-float 20s ease-in-out infinite" }} />
        <div className="absolute rounded-full" style={{ width: 600, height: 600, bottom: 0, right: -100, background: "radial-gradient(circle, hsl(200 80% 60% / 0.06) 0%, transparent 60%)", animation: "ambient-float 25s ease-in-out infinite reverse" }} />
        <div className="absolute rounded-full" style={{ width: 400, height: 400, top: "40%", right: "20%", background: "radial-gradient(circle, hsl(40 90% 50% / 0.04) 0%, transparent 60%)", animation: "ambient-float 15s ease-in-out infinite 5s" }} />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-border/50">
        <div className="flex items-center gap-2">
          <Droplet className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg tracking-tight">WSEWS</span>
          <span className="ml-2 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium border border-primary/20">v2.0</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="px-3 py-1 rounded-full bg-teal-500/10 text-teal-400 text-xs border border-teal-500/20 font-medium">🌊 SDG 6 Aligned</div>
          <Link href="/dashboard">
            <motion.span
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium cursor-pointer"
            >
              Open Dashboard <ArrowRight className="h-3.5 w-3.5" />
            </motion.span>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center text-center pt-20 pb-16 px-8">
        <motion.div
          initial="hidden" animate="show" variants={STAGGER}
          className="flex flex-col items-center gap-6 max-w-4xl"
        >
          <motion.div variants={FADE_UP} className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-border bg-card/50 text-sm text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            AI-Powered Water Security Platform · Real-time monitoring active
          </motion.div>

          <motion.h1 variants={FADE_UP} className="text-6xl font-bold tracking-tight leading-[1.1]">
            Predict{" "}
            <span style={{ background: "linear-gradient(135deg, hsl(180,80%,40%), hsl(200,80%,60%))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Water Scarcity
            </span>
            {" "}Before It Happens
          </motion.h1>

          <motion.p variants={FADE_UP} className="text-xl text-muted-foreground max-w-2xl leading-relaxed">
            Advanced hydrological AI platform for governments, municipalities, farmers, and industries to make proactive water-management decisions using machine learning and real-time data.
          </motion.p>

          <motion.div variants={FADE_UP} className="flex items-center gap-4">
            <Link href="/dashboard">
              <motion.span
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold text-base cursor-pointer"
                style={{ boxShadow: "0 0 30px hsl(180 80% 40% / 0.3)" }}
              >
                <Activity className="h-4 w-4" /> Open Dashboard
              </motion.span>
            </Link>
            <Link href="/advisor">
              <motion.span
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="flex items-center gap-2 px-8 py-3.5 rounded-xl border border-border bg-card/60 text-foreground font-semibold text-base cursor-pointer"
              >
                <Bot className="h-4 w-4" /> Ask AI Advisor
              </motion.span>
            </Link>
          </motion.div>
        </motion.div>

        {/* Live stress gauge */}
        {data && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-16 p-8 rounded-2xl border border-border"
            style={{ background: "hsl(var(--card) / 0.5)", backdropFilter: "blur(16px)" }}
          >
            <div className="text-sm text-muted-foreground mb-4 uppercase tracking-widest text-center">Live System Status</div>
            <div className="flex items-center gap-12">
              <Gauge score={data.waterStressScore} category={data.riskCategory} size={180} />
              <div className="grid grid-cols-2 gap-6 text-left">
                {[
                  { label: "Reservoirs", value: `${data.avgReservoirLevel.toFixed(1)}%`, sub: "average fill" },
                  { label: "Active Alerts", value: data.alertCount, sub: `${data.criticalAlertCount} critical` },
                  { label: "Consumption", value: `${data.totalConsumption.toLocaleString()}`, sub: "ML/day" },
                  { label: "Rainfall 30d", value: `${data.rainfallLast30Days}mm`, sub: "recent total" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <div className="text-xs text-muted-foreground uppercase tracking-wide">{stat.label}</div>
                    <div className="text-2xl font-bold mt-0.5" style={{ color: stat.label === "Active Alerts" && data.criticalAlertCount > 0 ? "hsl(0,84%,60%)" : undefined }}>
                      {stat.value}
                    </div>
                    <div className="text-xs text-muted-foreground">{stat.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </section>

      {/* Features grid */}
      <section className="relative z-10 px-8 pb-20">
        <motion.div
          initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} variants={STAGGER}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-7xl mx-auto"
        >
          {FEATURES.map((feature) => (
            <motion.div key={feature.title} variants={FADE_UP}>
              <Link href={feature.href}>
                <div
                  className="group p-5 rounded-xl border border-border cursor-pointer transition-all duration-200 hover:border-primary/40 h-full"
                  style={{ background: "hsl(var(--card) / 0.5)", backdropFilter: "blur(8px)" }}
                >
                  <div className="p-2 rounded-lg bg-primary/10 w-fit mb-3 group-hover:bg-primary/20 transition-colors">
                    <feature.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-base mb-1 group-hover:text-primary transition-colors">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                  <div className="mt-3 flex items-center gap-1 text-primary text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                    Open <ArrowRight className="h-3 w-3" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/50 px-8 py-6 text-center text-xs text-muted-foreground">
        <p>WSEWS · Water Stress Early Warning System · Built for SDG 6 — Clean Water and Sanitation</p>
      </footer>
    </div>
  );
}
