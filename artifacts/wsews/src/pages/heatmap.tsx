import { useGetHeatmap } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { getRiskBgColor, getRiskColor } from "@/lib/risk-colors";

const RISK_LEVELS = ["safe", "watch", "moderate", "high", "critical"] as const;

const RISK_LABELS: Record<string, string> = {
  safe: "Safe",
  watch: "Watch",
  moderate: "Moderate",
  high: "High Risk",
  critical: "Critical",
};

const RISK_BG: Record<string, string> = {
  safe: "bg-teal-500/15 border-teal-500/30",
  watch: "bg-blue-500/15 border-blue-500/30",
  moderate: "bg-amber-500/15 border-amber-500/30",
  high: "bg-orange-500/15 border-orange-500/30",
  critical: "bg-red-500/15 border-red-500/30",
};

export default function Heatmap() {
  const { data, isLoading } = useGetHeatmap();

  const byRisk = RISK_LEVELS.map((level) => ({
    level,
    regions: data?.filter((r) => r.riskCategory === level) ?? [],
  }));

  const sorted = [...(data ?? [])].sort((a, b) => b.stressScore - a.stressScore);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Regional Risk Heatmap</h2>
        <p className="text-muted-foreground mt-1">Water stress distribution across monitored regions, classified by severity.</p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3">
        {RISK_LEVELS.map((level) => (
          <div key={level} className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm ${RISK_BG[level]}`}>
            <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: getRiskColor(level) }} />
            <span style={{ color: getRiskColor(level) }} className="font-medium">{RISK_LABELS[level]}</span>
            <span className="text-muted-foreground">({byRisk.find((r) => r.level === level)?.regions.length ?? 0})</span>
          </div>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {[...Array(12)].map((_, i) => <Skeleton key={i} className="h-36" />)}
        </div>
      ) : (
        <>
          {/* Grid heatmap */}
          <Card>
            <CardHeader>
              <CardTitle>Regional Grid</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {sorted.map((region) => (
                  <div
                    key={region.id}
                    className={`relative rounded-xl border p-4 overflow-hidden transition-all duration-200 hover:scale-[1.02] cursor-default ${RISK_BG[region.riskCategory]}`}
                  >
                    {/* Intensity bar at top */}
                    <div
                      className="absolute top-0 left-0 right-0 h-1 rounded-t-xl"
                      style={{ backgroundColor: getRiskColor(region.riskCategory), opacity: region.stressScore / 100 + 0.3 }}
                    />
                    <div className="mt-1">
                      <p className="text-sm font-semibold leading-tight">{region.name}</p>
                      <div
                        className="text-3xl font-bold mt-2 tracking-tighter"
                        style={{ color: getRiskColor(region.riskCategory) }}
                      >
                        {region.stressScore.toFixed(0)}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">stress score</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs" style={{ color: getRiskColor(region.riskCategory) }}>
                          {RISK_LABELS[region.riskCategory]}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {region.reservoirCount} res.
                        </span>
                      </div>
                      {region.rainfallAnomaly !== null && region.rainfallAnomaly !== undefined && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Rain: {region.rainfallAnomaly > 0 ? '+' : ''}{region.rainfallAnomaly.toFixed(1)}%
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Table view */}
          <Card>
            <CardHeader>
              <CardTitle>Region Detail Table</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-4 text-muted-foreground font-medium uppercase text-xs tracking-wider">Region</th>
                      <th className="text-right p-4 text-muted-foreground font-medium uppercase text-xs tracking-wider">Stress Score</th>
                      <th className="text-center p-4 text-muted-foreground font-medium uppercase text-xs tracking-wider">Status</th>
                      <th className="text-right p-4 text-muted-foreground font-medium uppercase text-xs tracking-wider">Population</th>
                      <th className="text-right p-4 text-muted-foreground font-medium uppercase text-xs tracking-wider">Rainfall Anomaly</th>
                      <th className="text-right p-4 text-muted-foreground font-medium uppercase text-xs tracking-wider">GW Depth (m)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((region, i) => (
                      <tr key={region.id} className={`border-b border-border/50 ${i % 2 === 0 ? 'bg-secondary/20' : ''}`}>
                        <td className="p-4 font-medium">{region.name}</td>
                        <td className="p-4 text-right">
                          <span className="font-bold" style={{ color: getRiskColor(region.riskCategory) }}>
                            {region.stressScore.toFixed(1)}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <Badge className={`${getRiskBgColor(region.riskCategory)} text-xs border uppercase tracking-wide`}>
                            {region.riskCategory}
                          </Badge>
                        </td>
                        <td className="p-4 text-right text-muted-foreground">{region.population.toLocaleString()}</td>
                        <td className="p-4 text-right">
                          <span className={region.rainfallAnomaly && region.rainfallAnomaly > 0 ? 'text-teal-400' : 'text-orange-400'}>
                            {region.rainfallAnomaly !== null && region.rainfallAnomaly !== undefined
                              ? `${region.rainfallAnomaly > 0 ? '+' : ''}${region.rainfallAnomaly.toFixed(1)}%`
                              : '—'}
                          </span>
                        </td>
                        <td className="p-4 text-right text-muted-foreground">
                          {region.groundwaterDepth !== null && region.groundwaterDepth !== undefined
                            ? region.groundwaterDepth.toFixed(1)
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
