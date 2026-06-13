import { useRoute, Link } from "wouter";
import { useGetReservoir, useGetForecast, getGetForecastQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getRiskBgColor, getRiskColor } from "@/lib/risk-colors";
import { ArrowLeft, Droplets } from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer,
  Tooltip, XAxis, YAxis, ReferenceLine
} from "recharts";

export default function ReservoirDetail() {
  const [, params] = useRoute("/reservoirs/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;

  const { data: reservoir, isLoading } = useGetReservoir(id, { query: { enabled: !!id } });
  const { data: forecast, isLoading: forecastLoading } = useGetForecast(
    { reservoirId: id },
    { query: { enabled: !!id, queryKey: getGetForecastQueryKey({ reservoirId: id }) } }
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (!reservoir) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        <Droplets className="h-12 w-12 mx-auto mb-4 opacity-30" />
        <p className="text-lg">Reservoir not found.</p>
        <Link href="/reservoirs"><span className="text-primary cursor-pointer hover:underline mt-2 inline-block">Back to reservoirs</span></Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <Link href="/reservoirs">
          <span className="flex items-center gap-1 text-muted-foreground hover:text-foreground cursor-pointer transition-colors text-sm">
            <ArrowLeft className="h-4 w-4" /> All Reservoirs
          </span>
        </Link>
      </div>

      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{reservoir.name}</h2>
          <p className="text-muted-foreground mt-1">{reservoir.region}</p>
        </div>
        <Badge className={`${getRiskBgColor(reservoir.status)} px-4 py-1.5 text-sm uppercase tracking-wider font-semibold border`}>
          {reservoir.status}
        </Badge>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Current Level", value: `${reservoir.percentFull.toFixed(1)}%`, sub: `${reservoir.currentLevel.toLocaleString()} ML` },
          { label: "Total Capacity", value: `${reservoir.capacity.toLocaleString()} ML`, sub: "maximum" },
          { label: "Volume Available", value: `${(reservoir.capacity - reservoir.currentLevel).toLocaleString()} ML`, sub: "unfilled space" },
          { label: "Last Updated", value: new Date(reservoir.lastUpdated).toLocaleDateString(), sub: "data freshness" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="pt-5">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">{stat.label}</p>
              <p className="text-2xl font-bold mt-1" style={{ color: stat.label === "Current Level" ? getRiskColor(reservoir.status) : undefined }}>
                {stat.value}
              </p>
              <p className="text-sm text-muted-foreground">{stat.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {reservoir.history && reservoir.history.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>90-Day Level History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={reservoir.history} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="levelGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={getRiskColor(reservoir.status)} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={getRiskColor(reservoir.status)} stopOpacity={0} />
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
                    formatter={(val: number) => [`${val.toFixed(1)}%`, "Fill Level"]}
                    labelFormatter={(l) => new Date(l).toLocaleDateString()}
                  />
                  <ReferenceLine y={50} stroke="hsl(var(--muted-foreground))" strokeDasharray="4 4" label={{ value: 'Watch', position: 'right', fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                  <ReferenceLine y={30} stroke="hsl(25,90%,50%)" strokeDasharray="4 4" label={{ value: 'High', position: 'right', fontSize: 10, fill: 'hsl(25,90%,50%)' }} />
                  <Area type="monotone" dataKey="percentFull" stroke={getRiskColor(reservoir.status)} strokeWidth={2} fillOpacity={1} fill="url(#levelGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {!forecastLoading && forecast && (
        <Card>
          <CardHeader>
            <CardTitle>30 / 60 / 90 Day Forecast</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                { label: "30 Days", data: forecast.day30 },
                { label: "60 Days", data: forecast.day60 },
                { label: "90 Days", data: forecast.day90 },
              ].map(({ label, data: fp }) => (
                <div key={label} className="p-4 rounded-lg bg-secondary/50 border border-border text-center">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
                  <p className="text-2xl font-bold" style={{ color: getRiskColor(fp.riskCategory) }}>
                    {fp.percentFull.toFixed(1)}%
                  </p>
                  <Badge className={`${getRiskBgColor(fp.riskCategory)} text-xs mt-2 border uppercase`}>{fp.riskCategory}</Badge>
                  <p className="text-xs text-muted-foreground mt-1">{(fp.confidence * 100).toFixed(0)}% confidence</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
