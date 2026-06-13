import { Router } from "express";
import { db } from "@workspace/db";
import { datasetsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const DEMO_DATASETS = [
  {
    name: "India Rainfall Historical 2020–2023",
    type: "rainfall",
    rowCount: 14600,
    columnCount: 8,
    qualityScore: 94.2,
    status: "valid",
    fileSizeBytes: 3_847_200,
    missingValues: 47,
    duplicateRows: 3,
  },
  {
    name: "National Reservoir Database 2023",
    type: "reservoir",
    rowCount: 2920,
    columnCount: 12,
    qualityScore: 98.7,
    status: "valid",
    fileSizeBytes: 1_204_800,
    missingValues: 12,
    duplicateRows: 0,
  },
  {
    name: "Groundwater Survey Gujarat 2022",
    type: "groundwater",
    rowCount: 5480,
    columnCount: 10,
    qualityScore: 87.3,
    status: "valid",
    fileSizeBytes: 2_103_500,
    missingValues: 218,
    duplicateRows: 14,
  },
  {
    name: "Maharashtra Population Census 2021",
    type: "population",
    rowCount: 36288,
    columnCount: 6,
    qualityScore: 99.1,
    status: "valid",
    fileSizeBytes: 8_421_000,
    missingValues: 2,
    duplicateRows: 0,
  },
  {
    name: "Agricultural Water Consumption 2023",
    type: "water_consumption",
    rowCount: 8760,
    columnCount: 9,
    qualityScore: 91.5,
    status: "valid",
    fileSizeBytes: 4_102_400,
    missingValues: 83,
    duplicateRows: 7,
  },
];

async function seedIfEmpty() {
  const existing = await db.select().from(datasetsTable).limit(1);
  if (existing.length === 0) {
    await db.insert(datasetsTable).values(DEMO_DATASETS);
  }
}

function generatePreview(dataset: typeof datasetsTable.$inferSelect) {
  const PREVIEW_DATA: Record<string, { columns: string[]; rows: string[][]; stats: object[] }> = {
    rainfall: {
      columns: ["date", "region", "rainfall_mm", "anomaly_pct", "station_id", "lat", "lng", "quality_flag"],
      rows: [
        ["2023-01-01", "Maharashtra", "12.4", "+8.2", "MH001", "19.07", "72.87", "valid"],
        ["2023-01-02", "Maharashtra", "0.0", "-100.0", "MH001", "19.07", "72.87", "valid"],
        ["2023-01-03", "Gujarat", "3.1", "-45.2", "GJ002", "23.02", "72.57", "valid"],
        ["2023-01-04", "Rajasthan", "0.0", "-100.0", "RJ003", "26.91", "75.78", "valid"],
        ["2023-01-05", "Karnataka", "18.7", "+34.1", "KA004", "12.97", "77.59", "valid"],
      ],
      stats: [
        { column: "date", type: "date", missing: 0, unique: 14600, min: null, max: null, mean: null },
        { column: "region", type: "string", missing: 0, unique: 28, min: null, max: null, mean: null },
        { column: "rainfall_mm", type: "number", missing: 47, unique: 3847, min: 0, max: 312.4, mean: 4.8 },
        { column: "anomaly_pct", type: "number", missing: 47, unique: 2140, min: -100, max: 89.3, mean: -12.7 },
      ],
    },
    reservoir: {
      columns: ["date", "reservoir_id", "name", "current_level_ml", "capacity_ml", "pct_full", "inflow_ml", "outflow_ml", "status", "region", "lat", "lng"],
      rows: [
        ["2023-01-01", "R001", "Koyna Dam", "2847500", "3580000", "79.5", "450", "380", "safe", "Maharashtra", "17.40", "73.75"],
        ["2023-01-01", "R002", "Jayakwadi", "1204000", "2170000", "55.5", "120", "210", "watch", "Maharashtra", "19.48", "75.37"],
        ["2023-01-01", "R003", "Ukai Dam", "6840000", "8510000", "80.4", "890", "720", "safe", "Gujarat", "21.25", "73.60"],
        ["2023-01-01", "R004", "Bisalpur", "832000", "1651000", "50.4", "45", "180", "watch", "Rajasthan", "25.88", "75.36"],
        ["2023-01-01", "R005", "KRS Dam", "770000", "1270000", "60.6", "210", "195", "safe", "Karnataka", "12.42", "76.57"],
      ],
      stats: [
        { column: "current_level_ml", type: "number", missing: 12, unique: 2908, min: 42300, max: 38200000, mean: 4180000 },
        { column: "pct_full", type: "number", missing: 12, unique: 2146, min: 8.2, max: 100.0, mean: 62.4 },
        { column: "inflow_ml", type: "number", missing: 0, unique: 1842, min: 0, max: 12400, mean: 387 },
      ],
    },
    groundwater: {
      columns: ["date", "well_id", "district", "depth_m", "recharge_mm", "quality_score", "aquifer_type", "trend", "lat", "lng"],
      rows: [
        ["2022-03-01", "GW001", "Ahmedabad", "34.2", "12.4", "87", "alluvial", "declining", "23.02", "72.57"],
        ["2022-03-01", "GW002", "Surat", "18.7", "28.1", "92", "alluvial", "stable", "21.17", "72.83"],
        ["2022-03-01", "GW003", "Rajkot", "42.1", "8.3", "74", "fractured", "declining", "22.30", "70.80"],
        ["2022-03-01", "GW004", "Vadodara", "22.4", "19.7", "89", "alluvial", "improving", "22.30", "73.19"],
        ["2022-03-01", "GW005", "Mehsana", "58.3", "4.2", "68", "alluvial", "critical", "23.60", "72.37"],
      ],
      stats: [
        { column: "depth_m", type: "number", missing: 218, unique: 1247, min: 5.1, max: 124.8, mean: 38.7 },
        { column: "recharge_mm", type: "number", missing: 218, unique: 892, min: 0.0, max: 48.3, mean: 14.2 },
        { column: "quality_score", type: "number", missing: 0, unique: 89, min: 42, max: 100, mean: 82.1 },
      ],
    },
    population: {
      columns: ["district", "state", "population_2021", "urban_pct", "water_demand_lpcd", "growth_rate"],
      rows: [
        ["Mumbai", "Maharashtra", "12478447", "98.2", "135", "0.8"],
        ["Pune", "Maharashtra", "5057709", "87.4", "120", "1.2"],
        ["Ahmedabad", "Gujarat", "5633927", "82.1", "110", "1.4"],
        ["Surat", "Gujarat", "4467797", "88.3", "105", "1.8"],
        ["Jaipur", "Rajasthan", "3073350", "76.2", "95", "1.6"],
      ],
      stats: [
        { column: "population_2021", type: "number", missing: 2, unique: 36286, min: 4820, max: 12478447, mean: 847200 },
        { column: "urban_pct", type: "number", missing: 0, unique: 824, min: 12.4, max: 100.0, mean: 48.7 },
        { column: "water_demand_lpcd", type: "number", missing: 0, unique: 47, min: 55, max: 185, mean: 98.3 },
      ],
    },
    water_consumption: {
      columns: ["date", "region", "agricultural_ml", "industrial_ml", "domestic_ml", "total_ml", "per_capita_lpd", "efficiency_score", "sector", "year"],
      rows: [
        ["2023-01-01", "Maharashtra", "4820", "1240", "892", "6952", "185", "72.4", "mixed", "2023"],
        ["2023-01-01", "Gujarat", "3940", "2180", "647", "6767", "164", "78.2", "industrial", "2023"],
        ["2023-01-01", "Rajasthan", "6120", "480", "394", "6994", "78", "61.8", "agricultural", "2023"],
        ["2023-01-01", "Karnataka", "3280", "920", "714", "4914", "148", "81.4", "mixed", "2023"],
        ["2023-01-01", "Tamil Nadu", "4100", "1380", "892", "6372", "162", "76.9", "mixed", "2023"],
      ],
      stats: [
        { column: "agricultural_ml", type: "number", missing: 83, unique: 4120, min: 120, max: 18400, mean: 3847 },
        { column: "industrial_ml", type: "number", missing: 83, unique: 2840, min: 48, max: 8420, mean: 1204 },
        { column: "efficiency_score", type: "number", missing: 0, unique: 1248, min: 42.1, max: 98.7, mean: 71.3 },
      ],
    },
  };

  return PREVIEW_DATA[dataset.type] ?? {
    columns: ["column_1", "column_2", "column_3"],
    rows: [["value1", "value2", "value3"]],
    stats: [],
  };
}

router.get("/datasets", async (req, res) => {
  await seedIfEmpty();
  const datasets = await db.select().from(datasetsTable).orderBy(datasetsTable.uploadedAt);
  res.json(datasets.map((d) => ({ ...d, uploadedAt: d.uploadedAt.toISOString() })));
});

router.post("/datasets", async (req, res) => {
  const body = req.body;
  const [created] = await db.insert(datasetsTable).values({
    name: body.name,
    type: body.type,
    rowCount: body.rowCount ?? null,
    columnCount: body.columnCount ?? null,
    qualityScore: body.qualityScore ?? null,
    fileSizeBytes: body.fileSizeBytes ?? null,
    missingValues: body.missingValues ?? null,
    duplicateRows: body.duplicateRows ?? null,
    status: "processing",
  }).returning();

  const preview = generatePreview(created);

  // Simulate processing: update to valid after insert
  const [updated] = await db.update(datasetsTable)
    .set({ status: "valid", qualityScore: body.qualityScore ?? 90 + Math.random() * 9 })
    .where(eq(datasetsTable.id, created.id))
    .returning();

  res.status(201).json({ ...updated, uploadedAt: updated.uploadedAt.toISOString(), preview });
});

router.get("/datasets/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const [dataset] = await db.select().from(datasetsTable).where(eq(datasetsTable.id, id));
  if (!dataset) return res.status(404).json({ error: "Not found" });
  const preview = generatePreview(dataset);
  res.json({ ...dataset, uploadedAt: dataset.uploadedAt.toISOString(), preview });
});

router.delete("/datasets/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  await db.delete(datasetsTable).where(eq(datasetsTable.id, id));
  res.json({ success: true });
});

export default router;
