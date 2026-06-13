import { pgTable, serial, text, real, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const predictionsTable = pgTable("predictions", {
  id: serial("id").primaryKey(),
  region: text("region"),
  stressScore: real("stress_score").notNull(),
  riskCategory: text("risk_category").notNull(),
  confidence: real("confidence").notNull(),
  rainfall: real("rainfall"),
  temperature: real("temperature"),
  reservoirLevel: real("reservoir_level"),
  groundwaterLevel: real("groundwater_level"),
  population: integer("population"),
  waterConsumption: real("water_consumption"),
  recommendation: text("recommendation"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertPredictionSchema = createInsertSchema(predictionsTable).omit({ id: true, createdAt: true });
export type InsertPrediction = z.infer<typeof insertPredictionSchema>;
export type Prediction = typeof predictionsTable.$inferSelect;
