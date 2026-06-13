import { useState } from "react";
import { useGetForecast, useListReservoirs, getGetForecastQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getRiskBgColor, getRiskColor } from "@/lib/risk-colors";
import {
  Area, AreaChart, CartesianGrid, ComposedChart, Line,
  ResponsiveContainer, Tooltip, XAxis, YAxis, Legend
} from "recharts";

export default function Forecast() {
  const [reservoirId, setReservoirId] = useState<number | undefined>(undefined);
  const { data: reservoirs } = useListReservoirs();
  const { data, isLoading } = useGetForecast(
    reservoirId ? { reservoirId } : {},
    { query: { queryKey: getGetForecastQueryKey(reservoirId ? { reservoirId } : {}) } }
  );

  const timeline90 = data?.timeline ?? [];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Reservoir Forecast</h2>
          <p className="text-muted-foreground mt-1">Predictive modeling for 30, 60, and 90 day water levels with confidence intervals.</p>
        </div>
        <Select onValueChange={(v) => setReservoirId(v === "all" ? undefined : parseInt(v, 10))}>
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Select reservoir..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Reservoirs (Avg)</SelectItem>
            {reservoirs?.map((r) => (
              <SelectItem key={r.id} value={String(r.id)}>{r.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      ) : data ? (
        <>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "30-Day Forecast", fp: data.day30, days: 30 },
              { label: "60-Day Forecast", fp: data.day60, days: 60 },
              { label: "90-Day Forecast", fp: data.day90, days: 90 },
            ].map(({ label, fp }) => (
              <Card key={label} className="overflow-hidden relative">
                <div
                  className="absolute inset-0 opacity-5"
                  style={{ backgroundColor: getRiskColor(fp.riskCategory) }}
                />
                <CardContent className="pt-5 relative z-10">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
                  <p className="text-4xl font-bold mt-2" style={{ color: getRiskColor(fp.riskCategory) }}>
                    {fp.percentFull.toFixed(1)}%
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge className={`${getRiskBgColor(fp.riskCategory)} text-xs border uppercase tracking-wide`}>
                      {fp.riskCategory}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{(fp.confidence * 100).toFixed(0)}% conf.</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{fp.level.toLocaleString()} ML predicted</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>90-Day Level Projection with Confidence Band</CardTitle>
              <p className="text-sm text-muted-foreground">Shaded area represents model confidence interval</p>
            </CardHeader>
            <CardContent>
              <div className="h-[380px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={timeline90} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="fcGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={11}
                      tickFormatter={(v) => new Date(v).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      interval={14}
                    />
                    <YAxis domain={[0, 100]} stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={(v) => `${v}%`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                      labelFormatter={(l) => new Date(l).toLocaleDateString()}
                      formatter={(val: number, name: string) => [`${val.toFixed(1)}%`, name === 'predicted' ? 'Predicted' : name === 'upper' ? 'Upper Bound' : 'Lower Bound']}
                    />
                    <Legend formatter={(v) => v === 'predicted' ? 'Predicted Level' : v === 'upper' ? 'Upper Bound' : 'Lower Bound'} />
                    <Area type="monotone" dataKey="upper" stroke="transparent" fill="url(#fcGrad)" />
                    <Area type="monotone" dataKey="lower" stroke="transparent" fill="white" fillOpacity={0} />
                    <Line type="monotone" dataKey="predicted" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={false} />
                    <Line type="monotone" dataKey="upper" stroke="hsl(var(--primary))" strokeWidth={1} strokeDasharray="4 4" dot={false} opacity={0.5} />
                    <Line type="monotone" dataKey="lower" stroke="hsl(var(--primary))" strokeWidth={1} strokeDasharray="4 4" dot={false} opacity={0.5} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">Select a reservoir to view its forecast.</CardContent>
        </Card>
      )}
    </div>
  );
}
