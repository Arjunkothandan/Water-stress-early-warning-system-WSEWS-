import { Router } from "express";
import { db } from "@workspace/db";
import {
  reservoirsTable,
  alertsTable,
  predictionsTable,
  weatherDataTable,
  waterUsageTable,
} from "@workspace/db";
import { desc, eq, and, gte, sql } from "drizzle-orm";

const router = Router();

router.get("/dashboard", async (req, res) => {
  try {
    const reservoirs = await db.select().from(reservoirsTable);
    const activeAlerts = await db.select().from(alertsTable).where(eq(alertsTable.resolved, false));
    const criticalAlerts = activeAlerts.filter((a) => a.severity === "critical");

    const avgReservoirLevel =
      reservoirs.length > 0
        ? reservoirs.reduce((sum, r) => sum + (r.currentLevel / r.capacity) * 100, 0) / reservoirs.length
        : 0;

    const recentPrediction = await db
      .select()
      .from(predictionsTable)
      .orderBy(desc(predictionsTable.createdAt))
      .limit(1);

    const waterStressScore = recentPrediction.length > 0 ? recentPrediction[0].stressScore : computeStressScore(avgReservoirLevel);
    const riskCategory = categorizeRisk(waterStressScore);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentWeather = await db
      .select()
      .from(weatherDataTable)
      .where(gte(weatherDataTable.date, thirtyDaysAgo))
      .orderBy(desc(weatherDataTable.date))
      .limit(30);

    const rainfallLast30Days = recentWeather.reduce((sum, w) => sum + w.rainfall, 0);

    const recentUsage = await db
      .select()
      .from(waterUsageTable)
      .orderBy(desc(waterUsageTable.date))
      .limit(1);

    const totalConsumption = recentUsage.length > 0 ? recentUsage[0].consumption : 0;

    const predictions = await db
      .select()
      .from(predictionsTable)
      .orderBy(desc(predictionsTable.createdAt))
      .limit(30);

    const stressHistory = predictions.reverse().map((p) => ({
      date: p.createdAt.toISOString().split("T")[0],
      score: p.stressScore,
      riskCategory: p.riskCategory,
    }));

    let trend: "improving" | "stable" | "worsening" = "stable";
    if (stressHistory.length >= 2) {
      const recent = stressHistory.slice(-5).reduce((s, p) => s + p.score, 0) / Math.min(5, stressHistory.length);
      const older = stressHistory.slice(0, 5).reduce((s, p) => s + p.score, 0) / Math.min(5, stressHistory.length);
      if (recent < older - 3) trend = "improving";
      else if (recent > older + 3) trend = "worsening";
    }

    res.json({
      waterStressScore: Math.round(waterStressScore * 10) / 10,
      riskCategory,
      avgReservoirLevel: Math.round(avgReservoirLevel * 10) / 10,
      avgGroundwaterLevel: 12.5,
      totalConsumption,
      rainfallLast30Days: Math.round(rainfallLast30Days * 10) / 10,
      alertCount: activeAlerts.length,
      criticalAlertCount: criticalAlerts.length,
      trend,
      stressHistory,
    });
  } catch (err) {
    req.log.error({ err }, "dashboard error");
    res.status(500).json({ error: "Internal server error" });
  }
});

function computeStressScore(reservoirPercent: number): number {
  return Math.max(0, Math.min(100, 100 - reservoirPercent * 0.8 + 10));
}

function categorizeRisk(score: number): string {
  if (score < 20) return "safe";
  if (score < 40) return "watch";
  if (score < 60) return "moderate";
  if (score < 80) return "high";
  return "critical";
}

export default router;
