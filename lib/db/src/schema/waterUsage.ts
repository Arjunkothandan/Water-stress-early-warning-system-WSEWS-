import { pgTable, serial, text, real, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const waterUsageTable = pgTable("water_usage", {
  id: serial("id").primaryKey(),
  region: text("region").notNull(),
  date: timestamp("date").notNull(),
  consumption: real("consumption").notNull(),
  population: integer("population").notNull(),
  industrial: real("industrial").notNull().default(0),
  agricultural: real("agricultural").notNull().default(0),
  domestic: real("domestic").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertWaterUsageSchema = createInsertSchema(waterUsageTable).omit({ id: true, createdAt: true });
export type InsertWaterUsage = z.infer<typeof insertWaterUsageSchema>;
export type WaterUsage = typeof waterUsageTable.$inferSelect;
