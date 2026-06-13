import { Router } from "express";
import { db } from "@workspace/db";
import { reservoirsTable, reservoirHistoryTable, weatherDataTable } from "@workspace/db";
import { eq, desc, gte } from "drizzle-orm";

const router = Router();

router.get("/forecast", async (req, res) => {
  try {
    const reservoirId = req.query.reservoirId ? parseInt(req.query.reservoirId as string, 10) : null;

    let reservoir;
    if (reservoirId) {
      const [r] = await db.select().from(reservoirsTable).where(eq(reservoirsTable.id, reservoirId));
      reservoir = r;
    } else {
      const reservoirs = await db.select().from(reservoirsTable).limit(1);
      reservoir = reservoirs[0];
    }

    if (!reservoir) {
      return res.status(404).json({ error: "No reservoirs found" });
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentWeather = await db
      .select()
      .from(weatherDataTable)
      .where(gte(weatherDataTable.date, thirtyDaysAgo))
      .orderBy(desc(weatherDataTable.date))
      .limit(30);

    const currentPct = (reservoir.currentLevel / reservoir.capacity) * 100;
    const avgRainfall = recentWeather.length > 0
      ? recentWeather.reduce((s, w) => s + w.rainfall, 0) / recentWeather.length
      : 3.5;
    const avgTemp = recentWeather.length > 0
      ? recentWeather.reduce((s, w) => s + w.temperature, 0) / recentWeather.length
      : 28;

    const dailyDrift = avgTemp > 35 ? -0.4 : avgTemp > 30 ? -0.25 : avgRainfall > 5 ? 0.15 : -0.1;
    const noise = 0.08;

    function forecastAt(days: number) {
      const basePct = Math.max(5, Math.min(100, currentPct + dailyDrift * days));
      return {
        level: Math.round((basePct / 100) * reservoir.capacity * 10) / 10,
        percentFull: Math.round(basePct * 10) / 10,
        riskCategory: categorizeRisk(basePct),
        confidence: Math.max(0.5, 0.95 - days * 0.003),
      };
    }

    const timeline = [];
    for (let d = 1; d <= 90; d++) {
      const pct = Math.max(5, Math.min(100, currentPct + dailyDrift * d));
      const jitter = (Math.random() - 0.5) * noise * d;
      const predicted = Math.round((pct + jitter) * 10) / 10;
      const spread = noise * d * 2;
      timeline.push({
        date: new Date(Date.now() + d * 86400000).toISOString().split("T")[0],
        predicted,
        lower: Math.max(0, Math.round((predicted - spread) * 10) / 10),
        upper: Math.min(100, Math.round((predicted + spread) * 10) / 10),
      });
    }

    res.json({
      reservoirId: reservoir.id,
      reservoirName: reservoir.name,
      currentLevel: Math.round(currentPct * 10) / 10,
      day30: forecastAt(30),
      day60: forecastAt(60),
      day90: forecastAt(90),
      timeline,
    });
  } catch (err) {
    req.log.error({ err }, "forecast error");
    res.status(500).json({ error: "Internal server error" });
  }
});

function categorizeRisk(pct: number): string {
  if (pct >= 70) return "safe";
  if (pct >= 50) return "watch";
  if (pct >= 30) return "moderate";
  if (pct >= 15) return "high";
  return "critical";
}

export default router;
