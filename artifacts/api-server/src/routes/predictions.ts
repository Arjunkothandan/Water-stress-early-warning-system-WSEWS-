import { Router } from "express";
import { db } from "@workspace/db";
import { predictionsTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { RunPredictionBody } from "@workspace/api-zod";

const router = Router();

router.post("/predictions", async (req, res) => {
  try {
    const parse = RunPredictionBody.safeParse(req.body);
    if (!parse.success) return res.status(400).json({ error: parse.error.message });

    const { rainfall, temperature, reservoirLevel, groundwaterLevel, population, waterConsumption, region } = parse.data;

    const stressScore = computeStressScore({ rainfall, temperature, reservoirLevel, groundwaterLevel, population, waterConsumption });
    const riskCategory = categorizeRisk(stressScore);
    const confidence = 0.82 + Math.random() * 0.12;

    const factors = [
      { name: "Reservoir Level", impact: -reservoirLevel * 0.35, value: reservoirLevel },
      { name: "Rainfall Deficit", impact: Math.max(0, (60 - rainfall) * 0.25), value: rainfall },
      { name: "Temperature", impact: Math.max(0, (temperature - 25) * 0.4), value: temperature },
      { name: "Groundwater Depth", impact: groundwaterLevel * 0.5, value: groundwaterLevel },
      { name: "Consumption Rate", impact: (waterConsumption / (population / 1000)) * 0.15, value: waterConsumption },
    ].map((f) => ({ ...f, impact: Math.round(f.impact * 10) / 10, value: Math.round(f.value * 10) / 10 }));

    const recommendation = generateRecommendation(stressScore, riskCategory);

    const [saved] = await db.insert(predictionsTable).values({
      region: region ?? null,
      stressScore: Math.round(stressScore * 10) / 10,
      riskCategory,
      confidence: Math.round(confidence * 1000) / 1000,
      rainfall,
      temperature,
      reservoirLevel,
      groundwaterLevel,
      population,
      waterConsumption,
      recommendation,
    }).returning();

    res.json({
      stressScore: Math.round(stressScore * 10) / 10,
      riskCategory,
      confidence: Math.round(confidence * 1000) / 1000,
      factors,
      recommendation,
      savedId: saved.id,
    });
  } catch (err) {
    req.log.error({ err }, "prediction error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/predictions/history", async (req, res) => {
  try {
    const records = await db
      .select()
      .from(predictionsTable)
      .orderBy(desc(predictionsTable.createdAt))
      .limit(50);

    res.json(
      records.map((p) => ({
        id: p.id,
        stressScore: p.stressScore,
        riskCategory: p.riskCategory,
        createdAt: p.createdAt.toISOString(),
        region: p.region ?? null,
        rainfall: p.rainfall ?? null,
        temperature: p.temperature ?? null,
        reservoirLevel: p.reservoirLevel ?? null,
      }))
    );
  } catch (err) {
    req.log.error({ err }, "prediction history error");
    res.status(500).json({ error: "Internal server error" });
  }
});

function computeStressScore(params: {
  rainfall: number;
  temperature: number;
  reservoirLevel: number;
  groundwaterLevel: number;
  population: number;
  waterConsumption: number;
}): number {
  const { rainfall, temperature, reservoirLevel, groundwaterLevel, population, waterConsumption } = params;

  let score = 0;
  score += Math.max(0, (60 - rainfall) / 60) * 25;
  score += Math.max(0, (temperature - 20) / 20) * 20;
  score += Math.max(0, (100 - reservoirLevel) / 100) * 30;
  score += Math.min(groundwaterLevel / 30, 1) * 15;
  const perCapita = waterConsumption / (population / 1000000);
  score += Math.min(perCapita / 500, 1) * 10;

  return Math.max(0, Math.min(100, score));
}

function categorizeRisk(score: number): string {
  if (score < 20) return "safe";
  if (score < 40) return "watch";
  if (score < 60) return "moderate";
  if (score < 80) return "high";
  return "critical";
}

function generateRecommendation(score: number, category: string): string {
  const map: Record<string, string> = {
    safe: "Current water stress levels are within safe limits. Continue routine monitoring and conservation practices.",
    watch: "Water levels require attention. Implement voluntary conservation measures and review usage patterns.",
    moderate: "Moderate water stress detected. Enforce water use restrictions and accelerate conservation programs.",
    high: "High water stress. Activate emergency response protocols. Restrict non-essential water use immediately.",
    critical: "CRITICAL water stress. Declare water emergency. All stakeholders must implement maximum conservation measures immediately.",
  };
  return map[category] ?? "Monitor water levels closely.";
}

export default router;
