import { useState } from "react";
import { useGetRecommendations, getGetRecommendationsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getRiskBgColor, getRiskColor } from "@/lib/risk-colors";
import { Building2, Wheat, Factory, Users, ChevronDown, ChevronUp } from "lucide-react";

const STAKEHOLDERS = [
  { value: "", label: "All Stakeholders" },
  { value: "government", label: "Government", Icon: Building2 },
  { value: "farmers", label: "Farmers", Icon: Wheat },
  { value: "industry", label: "Industry", Icon: Factory },
  { value: "citizens", label: "Citizens", Icon: Users },
];

const RISK_LEVELS = [
  { value: "", label: "All Risk Levels" },
  { value: "safe", label: "Safe" },
  { value: "watch", label: "Watch" },
  { value: "moderate", label: "Moderate" },
  { value: "high", label: "High" },
  { value: "critical", label: "Critical" },
];

const PRIORITY_COLORS: Record<string, string> = {
  low: "text-teal-400 border-teal-400/20 bg-teal-400/10",
  medium: "text-amber-400 border-amber-400/20 bg-amber-400/10",
  high: "text-orange-400 border-orange-400/20 bg-orange-400/10",
  urgent: "text-red-400 border-red-400/20 bg-red-400/10",
};

export default function Recommendations() {
  const [stakeholder, setStakeholder] = useState("");
  const [riskLevel, setRiskLevel] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);

  const { data, isLoading } = useGetRecommendations(
    { ...(stakeholder ? { stakeholder } : {}), ...(riskLevel ? { riskLevel } : {}) },
    { query: { queryKey: getGetRecommendationsQueryKey({ ...(stakeholder ? { stakeholder } : {}), ...(riskLevel ? { riskLevel } : {}) }) } }
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">AI Recommendations</h2>
        <p className="text-muted-foreground mt-1">Evidence-based water management guidance tailored by stakeholder and risk level.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex gap-2 flex-wrap">
          {STAKEHOLDERS.map(({ value, label, Icon }) => (
            <button
              key={value}
              onClick={() => setStakeholder(value)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border transition-all ${
                stakeholder === value
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
              }`}
            >
              {Icon && <Icon className="h-3.5 w-3.5" />}
              {label}
            </button>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap">
          {RISK_LEVELS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setRiskLevel(value)}
              className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${
                riskLevel === value
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
              }`}
              style={riskLevel === value && value ? { backgroundColor: getRiskColor(value), color: '#fff', borderColor: 'transparent' } : {}}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      ) : (
        <div className="space-y-3">
          {data?.map((rec) => (
            <Card
              key={rec.id}
              className={`cursor-pointer transition-all duration-200 hover:border-primary/30`}
              onClick={() => setExpanded(expanded === rec.id ? null : rec.id)}
            >
              <CardContent className="pt-4 pb-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <Badge className={`${getRiskBgColor(rec.riskLevel)} text-xs border uppercase tracking-wide`}>
                        {rec.riskLevel}
                      </Badge>
                      <Badge className={`${PRIORITY_COLORS[rec.priority] ?? ''} text-xs border uppercase tracking-wide`}>
                        {rec.priority} priority
                      </Badge>
                      <span className="text-xs text-muted-foreground capitalize">{rec.stakeholder}</span>
                    </div>
                    <h3 className="font-semibold text-base">{rec.title}</h3>
                    {expanded === rec.id && (
                      <div className="mt-3 space-y-3 animate-in fade-in duration-200">
                        <p className="text-sm text-muted-foreground leading-relaxed">{rec.description}</p>
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Recommended Actions</p>
                          <ul className="space-y-1.5">
                            {rec.actions.map((action, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm">
                                <span className="h-1.5 w-1.5 rounded-full mt-2 flex-shrink-0" style={{ backgroundColor: getRiskColor(rec.riskLevel) }} />
                                {action}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                  {expanded === rec.id ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-1" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-1" />
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
          {data?.length === 0 && (
            <Card>
              <CardContent className="py-16 text-center text-muted-foreground">
                <p>No recommendations match the selected filters.</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
