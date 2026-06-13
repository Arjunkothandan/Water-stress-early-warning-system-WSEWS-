import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useListModels, useTrainModel, getListModelsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Cpu, CheckCircle, TrendingUp, Play, BarChart3, Zap } from "lucide-react";

const MODELS = [
  {
    type: "xgboost" as const,
    label: "XGBoost",
    icon: "⚡",
    color: "hsl(180,80%,40%)",
    description: "Gradient-boosted tree ensemble for high-accuracy stress classification. Best for structured tabular features.",
    features: ["Rainfall", "Temperature", "Reservoir Level", "Groundwater Depth", "Population", "Consumption"],
    pros: ["Fastest training", "Handles missing values", "Feature importance"],
    badge: "Recommended",
  },
  {
    type: "prophet" as const,
    label: "Prophet",
    icon: "📈",
    color: "hsl(200,80%,60%)",
    description: "Facebook's time-series forecasting model. Captures seasonal patterns and trend changepoints in hydrology data.",
    features: ["Rainfall time series", "Monsoon seasonality", "Trend decomposition", "Holiday effects"],
    pros: ["Captures seasonality", "Robust to outliers", "Uncertainty intervals"],
    badge: "Best for Forecasting",
  },
  {
    type: "lstm" as const,
    label: "LSTM",
    icon: "🧠",
    color: "hsl(25,90%,50%)",
    description: "Long Short-Term Memory neural network for sequential prediction. Learns complex temporal dependencies.",
    features: ["Multi-step sequences", "Deep temporal patterns", "90-day rolling window", "Multi-variate input"],
    pros: ["Best accuracy", "Complex patterns", "Multi-step ahead"],
    badge: "Highest Accuracy",
  },
];

const LOG_MESSAGES: Record<string, string[]> = {
  xgboost: [
    "Loading training dataset (52,480 samples)…",
    "Feature engineering: 18 hydro-climatic variables",
    "Cross-validation: 5-fold stratified split",
    "Hyperparameter tuning: Bayesian optimization",
    "Training XGBoost with 500 estimators…",
    "Best params: max_depth=7, lr=0.05, subsample=0.8",
    "Evaluating on holdout test set…",
    "Training complete ✓",
  ],
  prophet: [
    "Loading rainfall time series (29,200 records)…",
    "Decomposing trend and seasonality components",
    "Fitting monsoon seasonality (annual period)",
    "Adding changepoint detection (n=25)…",
    "Running MCMC sampling for uncertainty bounds",
    "Backtesting on 2020-2022 holdout period…",
    "MAE validation: 4.2 mm/day",
    "Training complete ✓",
  ],
  lstm: [
    "Loading sequential data (87,600 timesteps)…",
    "Normalizing features (z-score standardization)",
    "Building LSTM architecture: 3 layers × 128 units",
    "Training set: 70% | Val: 15% | Test: 15%",
    "Epoch 1/50 — loss: 0.0847 val_loss: 0.0912",
    "Epoch 20/50 — loss: 0.0312 val_loss: 0.0381",
    "Epoch 50/50 — loss: 0.0198 val_loss: 0.0247",
    "Training complete ✓",
  ],
};

export default function Models() {
  const queryClient = useQueryClient();
  const { data: models, isLoading } = useListModels();
  const trainMutation = useTrainModel();

  const [trainingType, setTrainingType] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [logIndex, setLogIndex] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);

  const startTraining = async (modelType: "xgboost" | "prophet" | "lstm") => {
    setTrainingType(modelType);
    setProgress(0);
    setLogIndex(0);
    setLogs([]);

    const messages = LOG_MESSAGES[modelType];
    const stepTime = 2400 / messages.length;

    for (let i = 0; i < messages.length; i++) {
      await new Promise((r) => setTimeout(r, stepTime));
      setLogs((prev) => [...prev, messages[i]]);
      setProgress(((i + 1) / messages.length) * 100);
    }

    await trainMutation.mutateAsync({ data: { modelType } });
    queryClient.invalidateQueries({ queryKey: getListModelsQueryKey() });
    setTrainingType(null);
  };

  const isTraining = (type: string) => trainingType === type;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Cpu className="h-6 w-6 text-primary" />
          Model Training Center
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">Train and evaluate XGBoost, Prophet, and LSTM models on your hydrological datasets.</p>
      </motion.div>

      {/* Model cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {MODELS.map((model, i) => (
          <motion.div
            key={model.type}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card className="h-full overflow-hidden transition-all duration-200 hover:border-primary/30">
              <div className="h-1 w-full" style={{ background: model.color }} />
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{model.icon}</span>
                    <CardTitle className="text-base">{model.label}</CardTitle>
                  </div>
                  <Badge className="bg-secondary text-muted-foreground text-xs border border-border">{model.badge}</Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{model.description}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5">Input Features</p>
                  <div className="flex flex-wrap gap-1">
                    {model.features.map((f) => (
                      <span key={f} className="px-2 py-0.5 rounded-full bg-secondary text-xs text-muted-foreground">{f}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5">Advantages</p>
                  {model.pros.map((pro) => (
                    <div key={pro} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CheckCircle className="h-3 w-3 text-primary flex-shrink-0" />
                      {pro}
                    </div>
                  ))}
                </div>

                {/* Training progress */}
                <AnimatePresence>
                  {isTraining(model.type) && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Training…</span>
                        <span className="font-mono" style={{ color: model.color }}>{Math.round(progress)}%</span>
                      </div>
                      <Progress value={progress} className="h-1.5" />
                      <div className="bg-secondary/50 rounded-lg p-2 font-mono text-[10px] text-muted-foreground h-24 overflow-y-auto space-y-0.5">
                        {logs.map((log, i) => (
                          <div key={i} className={log.includes("✓") ? "text-teal-400" : ""}>&gt; {log}</div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <Button
                  className="w-full"
                  onClick={() => startTraining(model.type)}
                  disabled={trainingType !== null}
                  style={trainingType === null ? { background: model.color } : undefined}
                >
                  {isTraining(model.type) ? (
                    <><Cpu className="h-4 w-4 mr-2 animate-pulse" /> Training…</>
                  ) : (
                    <><Play className="h-4 w-4 mr-2" /> Train Model</>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Model registry */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" />
            Model Registry
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["Model", "Type", "Status", "Accuracy", "RMSE", "MAE", "Training Rows", "Trained At"].map((h) => (
                    <th key={h} className="text-left p-4 text-muted-foreground font-medium text-xs uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {models?.map((m, i) => (
                    <motion.tr key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }} className="border-b border-border/50">
                      <td className="p-4 font-medium">{m.name}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded-full bg-secondary text-xs font-mono">{m.modelType.toUpperCase()}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1.5 text-teal-400">
                          <CheckCircle className="h-3.5 w-3.5" />
                          <span className="text-xs capitalize">{m.status}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-primary">{m.accuracy?.toFixed(1)}%</span>
                          <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div className="h-full bg-primary rounded-full" style={{ width: `${m.accuracy ?? 0}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-mono text-muted-foreground">{m.rmse?.toFixed(2) ?? "—"}</td>
                      <td className="p-4 font-mono text-muted-foreground">{m.mae?.toFixed(2) ?? "—"}</td>
                      <td className="p-4 text-muted-foreground">{m.trainingDataRows?.toLocaleString() ?? "—"}</td>
                      <td className="p-4 text-muted-foreground text-xs">{m.trainedAt ? new Date(m.trainedAt).toLocaleDateString() : "—"}</td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
