import { Router } from "express";
import { db } from "@workspace/db";
import { reservoirsTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const router = Router();

const REGIONS = [
  { name: "Northern Highland", lat: 14.2, lng: 38.7, population: 4200000 },
  { name: "Rift Valley Basin", lat: 10.5, lng: 37.3, population: 6800000 },
  { name: "Western Plateau", lat: 11.8, lng: 35.6, population: 3100000 },
  { name: "Eastern Lowlands", lat: 9.2, lng: 40.1, population: 2400000 },
  { name: "Southern Delta", lat: 7.9, lng: 38.5, population: 5500000 },
  { name: "Central Savanna", lat: 12.3, lng: 37.8, population: 4900000 },
  { name: "Coastal Zone", lat: 8.4, lng: 41.2, population: 3700000 },
  { name: "Mountain Catchment", lat: 13.6, lng: 36.9, population: 1800000 },
  { name: "Arid Frontier", lat: 6.5, lng: 42.4, population: 900000 },
  { name: "Lake District", lat: 15.1, lng: 36.2, population: 7200000 },
  { name: "Interior Plains", lat: 11.0, lng: 39.5, population: 5100000 },
  { name: "Border Highlands", lat: 13.9, lng: 34.8, population: 2200000 },
];

router.get("/heatmap", async (req, res) => {
  try {
    const reservoirRows = await db.select().from(reservoirsTable);

    const regionMap = new Map<string, typeof reservoirRows>();
    for (const r of reservoirRows) {
      if (!regionMap.has(r.region)) regionMap.set(r.region, []);
      regionMap.get(r.region)!.push(r);
    }

    const result = REGIONS.map((region, i) => {
      const regionReservoirs = regionMap.get(region.name) ?? [];
      const avgPct =
        regionReservoirs.length > 0
          ? regionReservoirs.reduce((s, r) => s + (r.currentLevel / r.capacity) * 100, 0) / regionReservoirs.length
          : 55 - i * 3.5 + Math.sin(i) * 10;

      const stressScore = computeStress(avgPct, i);
      const riskCategory = categorizeRisk(stressScore);

      return {
        id: i + 1,
        name: region.name,
        stressScore: Math.round(stressScore * 10) / 10,
        riskCategory,
        reservoirCount: regionReservoirs.length || (i % 3) + 1,
        population: region.population,
        lat: region.lat,
        lng: region.lng,
        rainfallAnomaly: Math.round((Math.sin(i * 1.3) * 25) * 10) / 10,
        groundwaterDepth: Math.round((10 + i * 2.5 + Math.cos(i) * 5) * 10) / 10,
      };
    });

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "heatmap error");
    res.status(500).json({ error: "Internal server error" });
  }
});

function computeStress(reservoirPct: number, seed: number): number {
  const base = 100 - reservoirPct * 0.75;
  const seasonal = Math.sin(seed * 0.7) * 8;
  return Math.max(5, Math.min(95, base + seasonal));
}

function categorizeRisk(score: number): string {
  if (score < 20) return "safe";
  if (score < 40) return "watch";
  if (score < 60) return "moderate";
  if (score < 80) return "high";
  return "critical";
}

export default router;
