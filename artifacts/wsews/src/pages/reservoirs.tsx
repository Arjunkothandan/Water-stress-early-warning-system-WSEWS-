import { Link } from "wouter";
import { useListReservoirs } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getRiskBgColor, getRiskColor } from "@/lib/risk-colors";
import { Droplets, ChevronRight } from "lucide-react";

export default function Reservoirs() {
  const { data, isLoading } = useListReservoirs();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Reservoir Monitor</h2>
        <p className="text-muted-foreground mt-1">Real-time levels across all monitored water storage facilities.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data?.map((reservoir) => (
            <Link key={reservoir.id} href={`/reservoirs/${reservoir.id}`}>
              <Card className="cursor-pointer hover:border-primary/50 transition-all duration-200 hover:shadow-md group">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base font-semibold group-hover:text-primary transition-colors">
                        {reservoir.name}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-0.5">{reservoir.region}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={`${getRiskBgColor(reservoir.status)} text-xs uppercase tracking-wider border`}>
                        {reservoir.status}
                      </Badge>
                      <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-end justify-between">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold" style={{ color: getRiskColor(reservoir.status) }}>
                        {reservoir.percentFull.toFixed(1)}%
                      </span>
                      <span className="text-sm text-muted-foreground">capacity</span>
                    </div>
                    <div className="text-right text-sm text-muted-foreground">
                      <div>{reservoir.currentLevel.toLocaleString()} ML</div>
                      <div>/ {reservoir.capacity.toLocaleString()} ML</div>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.min(100, reservoir.percentFull)}%`,
                        backgroundColor: getRiskColor(reservoir.status),
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Updated {new Date(reservoir.lastUpdated).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
