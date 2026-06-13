import { motion } from "framer-motion";
import { useGetDashboard } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Gauge } from "@/components/gauge";
import { getRiskBgColor, getRiskColor } from "@/lib/risk-colors";
import { AlertTriangle, Droplets, ArrowUpRight, ArrowDownRight, ArrowRight, TrendingUp } from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";

const CARD_VARIANTS = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.4, delay: i * 0.06, ease: "easeOut" } }),
};

function BarChartIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" x2="12" y1="20" y2="10" />
      <line x1="18" x2="18" y1="20" y2="4" />
      <line x1="6" x2="6" y1="20" y2="16" />
    </svg>
  );
}

export default function Dashboard() {
  const { data, isLoading } = useGetDashboard();

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-36 w-full rounded-xl" />)}
        </div>
        <Skeleton className="h-[360px] w-full rounded-xl" />
      </div>
    );
  }

  const TrendIcon = data.trend === "improving" ? ArrowDownRight : data.trend === "worsening" ? ArrowUpRight : ArrowRight;
  const trendColor = data.trend === "improving" ? "text-teal-400" : data.trend === "worsening" ? "text-red-400" : "text-slate-400";

  return (
    <div className="space-y-6">
      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Global Overview</h2>
          <p className="text-sm text-muted-foreground mt-0.5">System-wide water stress metrics and active alerts.</p>
        </div>
        <Badge className={`${getRiskBgColor(data.riskCategory)} px-4 py-1.5 text-sm uppercase tracking-wider font-semibold border`}>
          System: {data.riskCategory}
        </Badge>
      </motion.div>

      {/* Primary row: Gauge + stat cards */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Gauge card */}
        <motion.div custom={0} variants={CARD_VARIANTS} initial="hidden" animate="show">
          <Card className="flex flex-col items-center justify-center py-4 overflow-hidden relative h-full" style={{ minHeight: 200 }}>
            <div className="absolute inset-0 pointer-events-none" style={{
              background: `radial-gradient(circle at center, ${getRiskColor(data.riskCategory)}10 0%, transparent 70%)`
            }} />
            <CardHeader className="pb-1 text-center w-full">
              <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground">Water Stress Index</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-2 w-full pt-0">
              <Gauge score={data.waterStressScore} category={data.riskCategory} size={160} />
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <TrendIcon className={`h-4 w-4 ${trendColor}`} />
                <span className="capitalize">{data.trend} trend</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Stat cards */}
        {[
          {
            title: "Avg Reservoir Level",
            value: `${data.avgReservoirLevel.toFixed(1)}%`,
            sub: `${data.rainfallLast30Days}mm rainfall 30d`,
            icon: <Droplets className="h-4 w-4 text-muted-foreground" />,
            progress: data.avgReservoirLevel,
          },
          {
            title: "Active Alerts",
            value: String(data.alertCount),
            sub: `${data.criticalAlertCount} critical require attention`,
            icon: <AlertTriangle className="h-4 w-4 text-muted-foreground" />,
            isAlert: data.criticalAlertCount > 0,
          },
          {
            title: "Total Consumption",
            value: `${data.totalConsumption.toLocaleString()}`,
            sub: "ML/day across all regions",
            icon: <BarChartIcon className="h-4 w-4 text-muted-foreground" />,
          },
        ].map((stat, i) => (
          <motion.div key={stat.title} custom={i + 1} variants={CARD_VARIANTS} initial="hidden" animate="show">
            <Card className="h-full overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {stat.title}
                </CardTitle>
                {stat.icon}
              </CardHeader>
              <CardContent>
                <div className={`text-3xl font-bold tracking-tighter ${stat.isAlert ? "text-red-400" : ""}`}>
                  {stat.value}
                  {stat.title === "Total Consumption" && <span className="text-muted-foreground font-mono text-sm ml-1">ML/day</span>}
                </div>
                <p className="text-xs text-muted-foreground mt-2">{stat.sub}</p>
                {stat.progress !== undefined && (
                  <div className="mt-3 h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-primary rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${stat.progress}%` }}
                      transition={{ duration: 1.2, delay: 0.5 }}
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Stress history chart */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Stress Score History
            </CardTitle>
            <Badge className={`${getRiskBgColor(data.riskCategory)} border text-xs`}>{data.riskCategory}</Badge>
          </CardHeader>
          <CardContent>
            <div className="h-[340px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.stressHistory} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tickFormatter={(v) => new Date(v).toLocaleDateString(undefined, { month: "short", day: "numeric" })} stroke="hsl(var(--muted-foreground))" fontSize={11} tickMargin={10} />
                  <YAxis domain={[0, 100]} stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={(v) => `${v}`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "8px" }}
                    labelFormatter={(v) => new Date(v).toLocaleDateString()}
                    itemStyle={{ color: "hsl(var(--foreground))" }}
                  />
                  <Area type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2.5} fillOpacity={1} fill="url(#colorScore)" animationDuration={1500} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
