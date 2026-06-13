import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const datasetsTable = pgTable("datasets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  rowCount: integer("row_count"),
  columnCount: integer("column_count"),
  qualityScore: real("quality_score"),
  status: text("status").notNull().default("valid"),
  fileSizeBytes: integer("file_size_bytes"),
  missingValues: integer("missing_values"),
  duplicateRows: integer("duplicate_rows"),
  uploadedAt: timestamp("uploaded_at").notNull().defaultNow(),
});

export const insertDatasetSchema = createInsertSchema(datasetsTable).omit({ id: true, uploadedAt: true });
export type InsertDataset = z.infer<typeof insertDatasetSchema>;
export type Dataset = typeof datasetsTable.$inferSelect;
