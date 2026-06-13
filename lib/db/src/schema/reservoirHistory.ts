import { pgTable, serial, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const reservoirHistoryTable = pgTable("reservoir_history", {
  id: serial("id").primaryKey(),
  reservoirId: integer("reservoir_id").notNull(),
  date: timestamp("date").notNull(),
  level: real("level").notNull(),
  percentFull: real("percent_full").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertReservoirHistorySchema = createInsertSchema(reservoirHistoryTable).omit({ id: true, createdAt: true });
export type InsertReservoirHistory = z.infer<typeof insertReservoirHistorySchema>;
export type ReservoirHistory = typeof reservoirHistoryTable.$inferSelect;
