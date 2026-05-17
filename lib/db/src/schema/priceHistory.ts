import {
  pgTable,
  text,
  timestamp,
  bigint,
  varchar,
  date,
  pgEnum,
} from "drizzle-orm/pg-core";
import { propertiesTable } from "./properties";

export const priceEventEnum = pgEnum("price_event_type", [
  "listed",
  "price_cut",
  "price_increase",
  "relisted",
  "sold",
  "rented",
]);

export const priceHistoryTable = pgTable("price_history", {
  id: text("history_id").primaryKey(),
  propertyId: text("property_id")
    .notNull()
    .references(() => propertiesTable.id, { onDelete: "cascade" }),
  eventType: priceEventEnum("event_type").notNull(),
  pricePkr: bigint("price_pkr", { mode: "number" }).notNull(),
  source: varchar("source", { length: 100 }),
  eventDate: date("event_date").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PriceHistory = typeof priceHistoryTable.$inferSelect;
