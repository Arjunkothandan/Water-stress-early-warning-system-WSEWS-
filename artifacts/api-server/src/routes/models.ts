import { Router } from "express";
import { db } from "@workspace/db";
import { modelRegistryTable } from "@workspace/db";

const router = Router();

const DEMO_MODELS = [
  {
    name: "XGBoost Stress Classifier v2.1",
    modelType: "xgboost",
    status: "ready",
    accuracy: 94.7,
    rmse: 3.2,
    mae: 2.1,
    trainingDataRows: 52480,
    trainedAt: new Date("2024-11-15T08:30:00Z"),
  },
  {
    name: "Prophet Rainfall Forecaster",
    modelType: "prophet",
    status: "ready",
    accuracy: 88.3,
    rmse: 5.8,
    mae: 4.2,
    trainingDataRows: 29200,
    trainedAt: new Date("2024-10-22T14:15:00Z"),
  },
  {
    name: "LSTM Sequential Predictor v1.3",
    modelType: "lstm",
    status: "ready",
    accuracy: 91.8,
    rmse: 4.1,
    mae: 2.9,
    trainingDataRows: 87600,
    trainedAt: new Date("2024-12-01T10:00:00Z"),
  },
];

async function seedIfEmpty() {
  const existing = await db.select().from(modelRegistryTable).limit(1);
  if (existing.length === 0) {
    await db.insert(modelRegistryTable).values(DEMO_MODELS);
  }
}

function generateMetrics(modelType: string) {
  const base: Record<string, { accuracy: number; rmse: number; mae: number }> = {
    xgboost: { accuracy: 92 + Math.random() * 6, rmse: 2.5 + Math.random() * 2, mae: 1.8 + Math.random() * 1.5 },
    prophet: { accuracy: 85 + Math.random() * 8, rmse: 4.8 + Math.random() * 3, mae: 3.4 + Math.random() * 2 },
    lstm: { accuracy: 89 + Math.random() * 7, rmse: 3.5 + Math.random() * 2.5, mae: 2.4 + Math.random() * 2 },
  };
  return base[modelType] ?? { accuracy: 88 + Math.random() * 8, rmse: 4 + Math.random() * 3, mae: 2.8 + Math.random() * 2 };
}

router.get("/models", async (req, res) => {
  await seedIfEmpty();
  const models = await db.select().from(modelRegistryTable).orderBy(modelRegistryTable.createdAt);
  res.json(models.map((m) => ({
    ...m,
    trainedAt: m.trainedAt ? m.trainedAt.toISOString() : null,
    createdAt: m.createdAt.toISOString(),
  })));
});

router.post("/models/train", async (req, res) => {
  const { modelType } = req.body;
  const names: Record<string, string> = {
    xgboost: "XGBoost Stress Classifier",
    prophet: "Prophet Rainfall Forecaster",
    lstm: "LSTM Sequential Predictor",
  };

  const metrics = generateMetrics(modelType);
  const trainingRows = modelType === "lstm" ? 87600 : modelType === "xgboost" ? 52480 : 29200;
  const version = `v${(Math.random() * 3 + 1).toFixed(1)}`;

  const [model] = await db.insert(modelRegistryTable).values({
    name: `${names[modelType] ?? modelType} ${version}`,
    modelType,
    status: "ready",
    accuracy: parseFloat(metrics.accuracy.toFixed(1)),
    rmse: parseFloat(metrics.rmse.toFixed(2)),
    mae: parseFloat(metrics.mae.toFixed(2)),
    trainingDataRows: trainingRows,
    trainedAt: new Date(),
  }).returning();

  res.json({
    ...model,
    trainedAt: model.trainedAt ? model.trainedAt.toISOString() : null,
    createdAt: model.createdAt.toISOString(),
  });
});

export default router;
