import { Router } from "express";
import { db } from "@workspace/db";
import { alertsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";

const router = Router();

router.get("/alerts", async (req, res) => {
  try {
    const { severity, resolved } = req.query;

    let query = db.select().from(alertsTable).orderBy(desc(alertsTable.createdAt));

    const conditions = [];
    if (severity) conditions.push(eq(alertsTable.severity, severity as string));
    if (resolved !== undefined) conditions.push(eq(alertsTable.resolved, resolved === "true"));

    let alerts;
    if (conditions.length === 1) {
      alerts = await db.select().from(alertsTable).where(conditions[0]).orderBy(desc(alertsTable.createdAt));
    } else if (conditions.length > 1) {
      alerts = await db.select().from(alertsTable).where(and(...conditions)).orderBy(desc(alertsTable.createdAt));
    } else {
      alerts = await db.select().from(alertsTable).orderBy(desc(alertsTable.createdAt));
    }

    res.json(
      alerts.map((a) => ({
        id: a.id,
        title: a.title,
        severity: a.severity,
        region: a.region,
        message: a.message,
        createdAt: a.createdAt.toISOString(),
        resolvedAt: a.resolvedAt ? a.resolvedAt.toISOString() : null,
        resolved: a.resolved,
        reservoirId: a.reservoirId ?? null,
      }))
    );
  } catch (err) {
    req.log.error({ err }, "list alerts error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/alerts/:id/resolve", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    const [existing] = await db.select().from(alertsTable).where(eq(alertsTable.id, id));
    if (!existing) return res.status(404).json({ error: "Alert not found" });

    const [updated] = await db
      .update(alertsTable)
      .set({ resolved: true, resolvedAt: new Date() })
      .where(eq(alertsTable.id, id))
      .returning();

    res.json({
      id: updated.id,
      title: updated.title,
      severity: updated.severity,
      region: updated.region,
      message: updated.message,
      createdAt: updated.createdAt.toISOString(),
      resolvedAt: updated.resolvedAt ? updated.resolvedAt.toISOString() : null,
      resolved: updated.resolved,
      reservoirId: updated.reservoirId ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "resolve alert error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
