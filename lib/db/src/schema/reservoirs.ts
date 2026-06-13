import { pgTable, serial, text, numeric, integer, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const reservoirsTable = pgTable("reservoirs", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  region: text("region").notNull(),
  currentLevel: real("current_level").notNull(),
  capacity: real("capacity").notNull(),
  lat: real("lat"),
  lng: real("lng"),
  status: text("status").notNull().default("safe"),
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertReservoirSchema = createInsertSchema(reservoirsTable).omit({ id: true, createdAt: true });
export type InsertReservoir = z.infer<typeof insertReservoirSchema>;
export type Reservoir = typeof reservoirsTable.$inferSelect;
