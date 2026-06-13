import { useState } from "react";
import { useListAlerts, useResolveAlert, getListAlertsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getRiskBgColor, getRiskColor } from "@/lib/risk-colors";
import { AlertTriangle, CheckCircle, Clock } from "lucide-react";

const SEVERITIES = ["", "critical", "high", "medium", "low"];
const SEV_LABELS: Record<string, string> = { "": "All", critical: "Critical", high: "High", medium: "Medium", low: "Low" };

export default function Alerts() {
  const [severity, setSeverity] = useState<string>("");
  const [showResolved, setShowResolved] = useState(false);
  const queryClient = useQueryClient();

  const params = {
    ...(severity ? { severity } : {}),
    ...(showResolved ? { resolved: true } : {}),
  };

  const { data, isLoading } = useListAlerts(
    Object.keys(params).length > 0 ? params : {},
    { query: { queryKey: getListAlertsQueryKey(Object.keys(params).length > 0 ? params : {}) } }
  );

  const resolveMutation = useResolveAlert({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAlertsQueryKey({}) });
        queryClient.invalidateQueries({ queryKey: getListAlertsQueryKey(params) });
      },
    },
  });

  const alerts = data?.filter((a) => showResolved ? true : !a.resolved) ?? [];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Alert Feed</h2>
          <p className="text-muted-foreground mt-1">Active water stress alerts and system warnings across all monitored regions.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-sm text-muted-foreground">{alerts.filter((a) => !a.resolved).length} active</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        {SEVERITIES.map((sev) => (
          <button
            key={sev}
            onClick={() => setSeverity(sev)}
            className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${
              severity === sev
                ? sev
                  ? `border-transparent text-white`
                  : "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:border-primary/50"
            }`}
            style={severity === sev && sev ? { backgroundColor: getRiskColor(sev === "low" ? "watch" : sev), borderColor: 'transparent', color: '#fff' } : {}}
          >
            {SEV_LABELS[sev]}
          </button>
        ))}
        <button
          onClick={() => setShowResolved(!showResolved)}
          className={`px-3 py-1.5 rounded-lg text-sm border transition-all ml-auto ${
            showResolved
              ? "bg-secondary text-foreground border-secondary"
              : "border-border text-muted-foreground hover:border-primary/50"
          }`}
        >
          {showResolved ? "Hide Resolved" : "Show Resolved"}
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}
        </div>
      ) : alerts.length === 0 ? (
        <Card>
          <CardContent className="py-20 text-center">
            <CheckCircle className="h-10 w-10 text-teal-400 mx-auto mb-3" />
            <p className="text-muted-foreground font-medium">No alerts matching current filters.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <Card
              key={alert.id}
              className={`transition-all duration-200 ${alert.resolved ? 'opacity-60' : ''} ${
                alert.severity === 'critical' ? 'border-red-500/30' :
                alert.severity === 'high' ? 'border-orange-500/30' : ''
              }`}
            >
              <CardContent className="pt-4 pb-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <AlertTriangle
                      className={`h-5 w-5 mt-0.5 flex-shrink-0 ${
                        alert.severity === 'critical' ? 'text-red-500' :
                        alert.severity === 'high' ? 'text-orange-500' :
                        alert.severity === 'medium' ? 'text-amber-500' : 'text-blue-400'
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <Badge className={`${getRiskBgColor(alert.severity === 'low' ? 'watch' : alert.severity)} border text-xs uppercase tracking-wide`}>
                          {alert.severity}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{alert.region}</span>
                        {alert.resolved && (
                          <Badge className="bg-teal-500/10 text-teal-400 border-teal-500/20 border text-xs">Resolved</Badge>
                        )}
                      </div>
                      <h3 className="font-semibold text-base">{alert.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{alert.message}</p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        <span>Issued {new Date(alert.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        {alert.resolved && alert.resolvedAt && (
                          <>
                            <span>·</span>
                            <span>Resolved {new Date(alert.resolvedAt).toLocaleDateString()}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  {!alert.resolved && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-shrink-0 text-teal-400 border-teal-400/30 hover:bg-teal-400/10"
                      onClick={() => resolveMutation.mutate({ id: alert.id })}
                      disabled={resolveMutation.isPending}
                    >
                      Resolve
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
