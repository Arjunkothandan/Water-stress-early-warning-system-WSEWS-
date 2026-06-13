import { useState } from "react";
import { useRunSimulation, useListReservoirs } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getRiskBgColor, getRiskColor } from "@/lib/risk-colors";
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowRight, ArrowDown, ArrowUp } from "lucide-react";

const SLIDERS = [
  { key: "rainfallChange", label: "Rainfall Change", unit: "%", min: -80, max: 80, description: "Simulate reduced/increased seasonal rainfall" },
  { key: "populationChange", label: "Population Growth", unit: "%", min: -20, max: 100, description: "Projected population shift in the region" },
  { key: "reservoirCapacityChange", label: "Reservoir Expansion", unit: "%", min: -50, max: 100, description: "Infrastructure upgrade or decommission" },
  { key: "conservationEffort", label: "Conservation Effort", unit: "%", min: 0, max: 50, description: "Reduction in per-capita water use" },
  { key: "industryReduction", label: "Industrial Reduction", unit: "%", min: 0, max: 100, description: "Industrial water use cutback" },
];

export default function Simulate() {
  const { data: reservoirs } = useListReservoirs();
  const [reservoirId, setReservoirId] = useState<number>(1);
  const [params, setParams] = useState<Record<string, number>>({
    rainfallChange: 0,
    populationChange: 0,
    reservoirCapacityChange: 0,
    conservationEffort: 0,
    industryReduction: 0,
  });
  const mutation = useRunSimulation();

  const handleRun = () => {
    mutation.mutate({ data: { baselineReservoirId: reservoirId, ...params } as any });
  };

  const result = mutation.data;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Digital Twin Simulator</h2>
        <p className="text-muted-foreground mt-1">Model future water stress scenarios by adjusting environmental and demographic variables.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Controls */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Simulation Parameters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-sm text-muted-foreground">Baseline Reservoir</label>
                <Select value={String(reservoirId)} onValueChange={(v) => setReservoirId(parseInt(v, 10))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {reservoirs?.map((r) => (
                      <SelectItem key={r.id} value={String(r.id)}>{r.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {SLIDERS.map(({ key, label, unit, min, max, description }) => (
                <div key={key} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">{label}</label>
                    <span className={`text-sm font-bold tabular-nums ${params[key] > 0 ? 'text-primary' : params[key] < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
                      {params[key] > 0 ? '+' : ''}{params[key]}{unit}
                    </span>
                  </div>
                  <Slider
                    min={min}
                    max={max}
                    step={1}
                    value={[params[key]]}
                    onValueChange={([v]) => setParams((prev) => ({ ...prev, [key]: v }))}
                  />
                  <p className="text-xs text-muted-foreground">{description}</p>
                </div>
              ))}

              <Button onClick={handleRun} className="w-full" disabled={mutation.isPending}>
                {mutation.isPending ? "Running simulation..." : "Run Simulation"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Results */}
        <div className="lg:col-span-3 space-y-6">
          {mutation.isPending && (
            <div className="space-y-4">
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-80 w-full" />
            </div>
          )}

          {result && (
            <>
              {/* Score comparison */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-center gap-6">
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Baseline</p>
                      <div className="text-5xl font-bold" style={{ color: getRiskColor(result.baselineCategory) }}>
                        {result.baselineScore.toFixed(1)}
                      </div>
                      <Badge className={`${getRiskBgColor(result.baselineCategory)} border uppercase mt-2`}>{result.baselineCategory}</Badge>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <ArrowRight className="h-8 w-8 text-muted-foreground" />
                      <div className={`text-lg font-bold ${result.delta < 0 ? 'text-teal-400' : result.delta > 0 ? 'text-red-400' : 'text-muted-foreground'}`}>
                        {result.delta > 0 ? <ArrowUp className="h-4 w-4 inline" /> : <ArrowDown className="h-4 w-4 inline" />}
                        {Math.abs(result.delta).toFixed(1)} pts
                      </div>
                    </div>

                    <div className="text-center">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Simulated</p>
                      <div className="text-5xl font-bold" style={{ color: getRiskColor(result.simulatedCategory) }}>
                        {result.simulatedScore.toFixed(1)}
                      </div>
                      <Badge className={`${getRiskBgColor(result.simulatedCategory)} border uppercase mt-2`}>{result.simulatedCategory}</Badge>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground text-center mt-4 leading-relaxed">{result.recommendation}</p>
                </CardContent>
              </Card>

              {/* Timeline */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">12-Month Stress Projection</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={result.timelineComparison} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="baseGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="simGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                        <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                        <YAxis domain={[0, 100]} stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={(v) => `${v}`} />
                        <Tooltip
                          contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                          formatter={(val: number, name: string) => [`${val.toFixed(1)}`, name === 'baseline' ? 'Baseline' : 'Simulated']}
                        />
                        <Legend formatter={(v) => v === 'baseline' ? 'Baseline Scenario' : 'Simulated Scenario'} />
                        <Area type="monotone" dataKey="baseline" stroke="hsl(var(--muted-foreground))" strokeWidth={2} fill="url(#baseGrad)" strokeDasharray="5 5" />
                        <Area type="monotone" dataKey="simulated" stroke="hsl(var(--primary))" strokeWidth={2.5} fill="url(#simGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Impact table */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Impact Summary</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left p-4 text-muted-foreground font-medium text-xs uppercase tracking-wider">Factor</th>
                        <th className="text-right p-4 text-muted-foreground font-medium text-xs uppercase tracking-wider">Baseline</th>
                        <th className="text-right p-4 text-muted-foreground font-medium text-xs uppercase tracking-wider">Simulated</th>
                        <th className="text-right p-4 text-muted-foreground font-medium text-xs uppercase tracking-wider">Change</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.impacts.map((imp, i) => (
                        <tr key={i} className="border-b border-border/50 last:border-0">
                          <td className="p-4 font-medium">{imp.factor}</td>
                          <td className="p-4 text-right text-muted-foreground">{imp.baselineValue.toFixed(1)} {imp.unit}</td>
                          <td className="p-4 text-right font-semibold">{imp.simulatedValue.toFixed(1)} {imp.unit}</td>
                          <td className="p-4 text-right">
                            <span className={imp.change < 0 ? 'text-teal-400' : imp.change > 0 ? 'text-red-400' : 'text-muted-foreground'}>
                              {imp.change > 0 ? '+' : ''}{imp.change.toFixed(1)} {imp.unit}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </>
          )}

          {!result && !mutation.isPending && (
            <Card>
              <CardContent className="py-20 text-center">
                <div className="text-muted-foreground">
                  <p className="text-lg font-medium">Adjust the sliders and run a simulation</p>
                  <p className="text-sm mt-1">Results will appear here</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
