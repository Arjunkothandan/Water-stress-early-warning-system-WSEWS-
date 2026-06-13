import { Router } from "express";
import { db } from "@workspace/db";
import { reservoirsTable, reservoirHistoryTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router = Router();

router.get("/reservoirs", async (req, res) => {
  try {
    const reservoirs = await db.select().from(reservoirsTable).orderBy(reservoirsTable.region);
    res.json(
      reservoirs.map((r) => ({
        id: r.id,
        name: r.name,
        region: r.region,
        currentLevel: r.currentLevel,
        capacity: r.capacity,
        percentFull: Math.round((r.currentLevel / r.capacity) * 1000) / 10,
        status: r.status,
        lastUpdated: r.lastUpdated.toISOString(),
        lat: r.lat ?? null,
        lng: r.lng ?? null,
      }))
    );
  } catch (err) {
    req.log.error({ err }, "list reservoirs error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/reservoirs/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    const [reservoir] = await db.select().from(reservoirsTable).where(eq(reservoirsTable.id, id));
    if (!reservoir) return res.status(404).json({ error: "Reservoir not found" });

    const history = await db
      .select()
      .from(reservoirHistoryTable)
      .where(eq(reservoirHistoryTable.reservoirId, id))
      .orderBy(desc(reservoirHistoryTable.date))
      .limit(90);

    res.json({
      id: reservoir.id,
      name: reservoir.name,
      region: reservoir.region,
      currentLevel: reservoir.currentLevel,
      capacity: reservoir.capacity,
      percentFull: Math.round((reservoir.currentLevel / reservoir.capacity) * 1000) / 10,
      status: reservoir.status,
      lastUpdated: reservoir.lastUpdated.toISOString(),
      lat: reservoir.lat ?? null,
      lng: reservoir.lng ?? null,
      history: history.reverse().map((h) => ({
        date: h.date.toISOString().split("T")[0],
        level: h.level,
        percentFull: h.percentFull,
      })),
    });
  } catch (err) {
    req.log.error({ err }, "get reservoir error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
