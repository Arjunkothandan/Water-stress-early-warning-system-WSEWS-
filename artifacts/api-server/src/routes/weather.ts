import { Router } from "express";
import { db } from "@workspace/db";
import { weatherDataTable, waterUsageTable } from "@workspace/db";
import { desc, gte } from "drizzle-orm";

const router = Router();

router.get("/weather", async (req, res) => {
  try {
    const days = Math.min(90, Math.max(7, parseInt(req.query.days as string, 10) || 30));
    const since = new Date();
    since.setDate(since.getDate() - days);

    const weather = await db
      .select()
      .from(weatherDataTable)
      .where(gte(weatherDataTable.date, since))
      .orderBy(weatherDataTable.date)
      .limit(days);

    const usage = await db
      .select()
      .from(waterUsageTable)
      .where(gte(waterUsageTable.date, since))
      .orderBy(waterUsageTable.date)
      .limit(days);

    const usageByDate = new Map(usage.map((u) => [u.date.toISOString().split("T")[0], u.consumption]));

    const data = weather.map((w) => ({
      date: w.date.toISOString().split("T")[0],
      rainfall: Math.round(w.rainfall * 10) / 10,
      temperature: Math.round(w.temperature * 10) / 10,
      consumption: usageByDate.get(w.date.toISOString().split("T")[0]) ?? 0,
    }));

    const avgRainfall = data.length > 0 ? data.reduce((s, d) => s + d.rainfall, 0) / data.length : 0;
    const avgTemperature = data.length > 0 ? data.reduce((s, d) => s + d.temperature, 0) / data.length : 0;
    const historicalNorm = 5.2;
    const rainfallAnomaly = Math.round(((avgRainfall - historicalNorm) / historicalNorm) * 1000) / 10;

    res.json({
      data,
      avgRainfall: Math.round(avgRainfall * 10) / 10,
      avgTemperature: Math.round(avgTemperature * 10) / 10,
      rainfallAnomaly,
    });
  } catch (err) {
    req.log.error({ err }, "weather error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
