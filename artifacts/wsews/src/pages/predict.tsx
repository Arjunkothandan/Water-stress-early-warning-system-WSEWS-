import { useState } from "react";
import { useRunPrediction, useGetPredictionHistory, getGetPredictionHistoryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { getRiskBgColor, getRiskColor } from "@/lib/risk-colors";
import { BarChart, Bar, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const FIELDS = [
  { key: "rainfall", label: "Monthly Rainfall (mm)", min: 0, max: 300, step: 0.5, default: 45 },
  { key: "temperature", label: "Avg Temperature (°C)", min: 0, max: 50, step: 0.5, default: 28 },
  { key: "reservoirLevel", label: "Reservoir Level (%)", min: 0, max: 100, step: 1, default: 62 },
  { key: "groundwaterLevel", label: "Groundwater Depth (m)", min: 0, max: 100, step: 0.5, default: 14 },
  { key: "population", label: "Population", min: 100000, max: 50000000, step: 100000, default: 5000000 },
  { key: "waterConsumption", label: "Daily Consumption (ML)", min: 10, max: 10000, step: 10, default: 1200 },
];

export default function Predict() {
  const [form, setForm] = useState<Record<string, number>>(
    Object.fromEntries(FIELDS.map((f) => [f.key, f.default]))
  );
  const mutation = useRunPrediction();
  const queryClient = useQueryClient();
  const { data: history } = useGetPredictionHistory();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(
      { data: form as any },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetPredictionHistoryQueryKey() });
        },
      }
    );
  };

  const result = mutation.data;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Prediction Engine</h2>
        <p className="text-muted-foreground mt-1">Input hydrological and demographic parameters to compute water stress risk.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle>Input Parameters</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {FIELDS.map((field) => (
                <div key={field.key} className="space-y-1.5">
                  <Label htmlFor={field.key} className="text-sm text-muted-foreground">{field.label}</Label>
                  <Input
                    id={field.key}
                    type="number"
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    value={form[field.key]}
                    onChange={(e) => setForm((prev) => ({ ...prev, [field.key]: parseFloat(e.target.value) || 0 }))}
                    className="font-mono"
                  />
                </div>
              ))}
              <Button type="submit" className="w-full" disabled={mutation.isPending}>
                {mutation.isPending ? "Computing..." : "Run Prediction"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Result */}
        <div className="space-y-6">
          {mutation.isPending && (
            <Card>
              <CardContent className="pt-6 space-y-3">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-40 w-full" />
              </CardContent>
            </Card>
          )}

          {result && (
            <>
              <Card className="overflow-hidden">
                <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(circle at top right, ${getRiskColor(result.riskCategory)}22 0%, transparent 70%)` }} />
                <CardContent className="pt-6 relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm text-muted-foreground uppercase tracking-wider">Water Stress Score</p>
                    <Badge className={`${getRiskBgColor(result.riskCategory)} border uppercase tracking-wider font-semibold`}>
                      {result.riskCategory}
                    </Badge>
                  </div>
                  <div className="text-center py-4">
                    <span className="text-8xl font-bold tabular-nums" style={{ color: getRiskColor(result.riskCategory) }}>
                      {result.stressScore.toFixed(0)}
                    </span>
                    <span className="text-2xl text-muted-foreground ml-2">/ 100</span>
                  </div>
                  <div className="h-3 bg-secondary rounded-full overflow-hidden mt-2">
                    <div
                      className="h-full rounded-full transition-all duration-1000"
                      style={{ width: `${result.stressScore}%`, backgroundColor: getRiskColor(result.riskCategory) }}
                    />
                  </div>
                  <p className="text-xs text-center text-muted-foreground mt-2">Confidence: {(result.confidence * 100).toFixed(0)}%</p>
                  <p className="text-sm text-muted-foreground mt-4 text-center leading-relaxed">{result.recommendation}</p>
                </CardContent>
              </Card>

              {result.factors && result.factors.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Contributing Factors</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[220px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={result.factors} layout="vertical" margin={{ left: 20, right: 20 }}>
                          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                          <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                          <YAxis type="category" dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} width={120} />
                          <Tooltip
                            contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                            formatter={(val: number) => [val.toFixed(2), "Impact Score"]}
                          />
                          <Bar dataKey="impact" radius={[0, 4, 4, 0]}>
                            {result.factors.map((entry, i) => (
                              <Cell key={i} fill={entry.impact > 15 ? 'hsl(0,84%,60%)' : entry.impact > 8 ? 'hsl(25,90%,50%)' : 'hsl(var(--primary))'} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {history && history.length > 0 && !result && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recent Assessments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {history.slice(0, 6).map((p) => (
                    <div key={p.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                      <div>
                        <span className="text-sm font-medium">{p.region ?? "Manual Input"}</span>
                        <span className="text-xs text-muted-foreground ml-2">{new Date(p.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold" style={{ color: getRiskColor(p.riskCategory) }}>{p.stressScore.toFixed(1)}</span>
                        <Badge className={`${getRiskBgColor(p.riskCategory)} text-xs border uppercase`}>{p.riskCategory}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
