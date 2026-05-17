import {
  pgTable,
  text,
  timestamp,
  boolean,
  smallint,
  bigint,
  numeric,
  varchar,
  jsonb,
} from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const savedSearchesTable = pgTable("saved_searches", {
  id: text("search_id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  searchName: varchar("search_name", { length: 100 }),
  locationText: varchar("location_text", { length: 255 }).notNull(),
  listingType: varchar("listing_type", { length: 30 }),
  minPrice: bigint("min_price_pkr", { mode: "number" }),
  maxPrice: bigint("max_price_pkr", { mode: "number" }),
  minBeds: smallint("min_beds"),
  minBaths: numeric("min_baths", { precision: 3, scale: 1 }),
  propertyTypes: text("property_types").array(),
  otherFilters: jsonb("other_filters"),
  alertFrequency: varchar("alert_frequency", { length: 20 }).default("instant"),
  isActive: boolean("is_active").default(true),
  lastAlertSentAt: timestamp("last_alert_sent_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type SavedSearch = typeof savedSearchesTable.$inferSelect;
