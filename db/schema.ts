import {
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const sentryDataLogs = pgTable("sentry_data_logs", {
  id: serial("id").primaryKey(),
  recordedAt: timestamp("recorded_at", { mode: "string" }).notNull(),
  user: text("user").notNull(),
  state: integer("state").notNull(),
  bpm: integer("bpm").notNull(),
  temp: doublePrecision("temp").notNull(),
  h2s: doublePrecision("h2s").notNull(),
  co: doublePrecision("co").notNull(),
  ch4: doublePrecision("ch4").notNull(),
  o2: doublePrecision("o2").notNull(),
  lat: doublePrecision("lat").notNull(),
  lon: doublePrecision("lon").notNull(),
  amb_temp: doublePrecision("amb_temp").notNull(),
  aiStatus: text("ai_status").notNull(),
  ingestedAt: timestamp("ingested_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export type SentryDataLog = typeof sentryDataLogs.$inferSelect;
export type NewSentryDataLog = typeof sentryDataLogs.$inferInsert;
