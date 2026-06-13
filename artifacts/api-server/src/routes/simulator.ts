import { Router } from "express";
import { db } from "@workspace/db";
import { reservoirsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { RunSimulationBody } from "@workspace/api-zod";

const router = Router();

router.post("/simulate", async (req, res) => {
  try {
    const parse = RunSimulationBody.safeParse(req.body);
    if (!parse.success) return res.status(400).json({ error: parse.error.message });

    const {
      baselineReservoirId,
      rainfallChange = 0,
      populationChange = 0,
      reservoirCapacityChange = 0,
      conservationEffort = 0,
      industryReduction = 0,
    } = parse.data;

    const [reservoir] = await db.select().from(reservoirsTable).where(eq(reservoirsTable.id, baselineReservoirId));
    if (!reservoir) return res.status(404).json({ error: "Reservoir not found" });

    const baselinePct = (reservoir.currentLevel / reservoir.capacity) * 100;
    const baselineScore = computeStress(baselinePct, 0, 0, 0, 0, 0);

    const simulatedPct = Math.max(5, Math.min(100,
      baselinePct
      + (rainfallChange / 100) * baselinePct * 0.4
      + (reservoirCapacityChange / 100) * 15
      - (populationChange / 100) * baselinePct * 0.3
      + (conservationEffort / 100) * 20
      + (industryReduction / 100) * 10
    ));

    const simulatedScore = computeStress(simulatedPct, rainfallChange, populationChange, reservoirCapacityChange, conservationEffort, industryReduction);

    const baselineCategory = categorizeRisk(baselineScore);
    const simulatedCategory = categorizeRisk(simulatedScore);

    const timelineComparison = [];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const now = new Date();
    for (let m = 0; m < 12; m++) {
      const month = months[(now.getMonth() + m) % 12];
      const seasonalFactor = Math.sin((m / 12) * Math.PI * 2) * 8;
      const basePct = Math.max(5, Math.min(100, baselinePct - m * 0.8 + seasonalFactor));
      const simPct = Math.max(5, Math.min(100, simulatedPct - m * 0.8 + seasonalFactor * 0.9));
      timelineComparison.push({
        month,
        baseline: Math.round(computeStress(basePct, 0, 0, 0, 0, 0) * 10) / 10,
        simulated: Math.round(computeStress(simPct, rainfallChange, populationChange, reservoirCapacityChange, conservationEffort, industryReduction) * 10) / 10,
      });
    }

    const baselineConsumption = 1200;
    const simulatedConsumption = baselineConsumption * (1 + populationChange / 100) * (1 - conservationEffort / 200) * (1 - industryReduction / 200);

    const impacts = [
      {
        factor: "Reservoir Level",
        baselineValue: Math.round(baselinePct * 10) / 10,
        simulatedValue: Math.round(simulatedPct * 10) / 10,
        change: Math.round((simulatedPct - baselinePct) * 10) / 10,
        unit: "%",
      },
      {
        factor: "Water Stress Score",
        baselineValue: Math.round(baselineScore * 10) / 10,
        simulatedValue: Math.round(simulatedScore * 10) / 10,
        change: Math.round((simulatedScore - baselineScore) * 10) / 10,
        unit: "pts",
      },
      {
        factor: "Daily Consumption",
        baselineValue: Math.round(baselineConsumption),
        simulatedValue: Math.round(simulatedConsumption),
        change: Math.round(simulatedConsumption - baselineConsumption),
        unit: "ML/day",
      },
      {
        factor: "Rainfall Supply",
        baselineValue: 45,
        simulatedValue: Math.round(45 * (1 + rainfallChange / 100) * 10) / 10,
        change: Math.round(45 * (rainfallChange / 100) * 10) / 10,
        unit: "mm/month",
      },
    ];

    const delta = Math.round((simulatedScore - baselineScore) * 10) / 10;
    const recommendation = delta < -10
      ? "The simulated scenario significantly reduces water stress. These interventions are strongly recommended."
      : delta < 0
      ? "The simulated scenario shows modest improvement in water stress levels. Consider implementing these changes."
      : delta < 5
      ? "Minimal impact on water stress under current assumptions. Explore more aggressive conservation measures."
      : "Warning: Simulated scenario worsens water stress. This trajectory requires immediate intervention.";

    res.json({
      baselineScore: Math.round(baselineScore * 10) / 10,
      simulatedScore: Math.round(simulatedScore * 10) / 10,
      baselineCategory,
      simulatedCategory,
      delta,
      timelineComparison,
      impacts,
      recommendation,
    });
  } catch (err) {
    req.log.error({ err }, "simulate error");
    res.status(500).json({ error: "Internal server error" });
  }
});

function computeStress(
  reservoirPct: number,
  rainfallChange: number,
  populationChange: number,
  reservoirCapacityChange: number,
  conservationEffort: number,
  industryReduction: number
): number {
  let score = (100 - reservoirPct) * 0.6;
  score += Math.max(0, -rainfallChange) * 0.15;
  score += Math.max(0, populationChange) * 0.1;
  score -= conservationEffort * 0.12;
  score -= industryReduction * 0.08;
  return Math.max(0, Math.min(100, score));
}

function categorizeRisk(score: number): string {
  if (score < 20) return "safe";
  if (score < 40) return "watch";
  if (score < 60) return "moderate";
  if (score < 80) return "high";
  return "critical";
}

export default router;
