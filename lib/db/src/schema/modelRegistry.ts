import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const modelRegistryTable = pgTable("model_registry", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  modelType: text("model_type").notNull(),
  status: text("status").notNull().default("ready"),
  accuracy: real("accuracy"),
  rmse: real("rmse"),
  mae: real("mae"),
  trainingDataRows: integer("training_data_rows"),
  trainedAt: timestamp("trained_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertModelSchema = createInsertSchema(modelRegistryTable).omit({ id: true, createdAt: true });
export type InsertModel = z.infer<typeof insertModelSchema>;
export type ModelRecord = typeof modelRegistryTable.$inferSelect;
