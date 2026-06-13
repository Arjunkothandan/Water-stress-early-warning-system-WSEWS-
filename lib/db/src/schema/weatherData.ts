import { pgTable, serial, text, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const weatherDataTable = pgTable("weather_data", {
  id: serial("id").primaryKey(),
  region: text("region").notNull(),
  date: timestamp("date").notNull(),
  rainfall: real("rainfall").notNull(),
  temperature: real("temperature").notNull(),
  humidity: real("humidity"),
  evaporation: real("evaporation"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertWeatherDataSchema = createInsertSchema(weatherDataTable).omit({ id: true, createdAt: true });
export type InsertWeatherData = z.infer<typeof insertWeatherDataSchema>;
export type WeatherData = typeof weatherDataTable.$inferSelect;
