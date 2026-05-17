import {
  pgTable,
  text,
  timestamp,
  integer,
  numeric,
  pgEnum,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const propertyTypeEnum = pgEnum("property_type", [
  "house",
  "apartment",
  "plot",
  "commercial",
  "farmhouse",
]);

export const purposeEnum = pgEnum("purpose", ["sale", "rent"]);

export const sizeUnitEnum = pgEnum("size_unit", ["marla", "kanal", "sqft"]);

export const propertiesTable = pgTable("properties", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  price: numeric("price", { precision: 15, scale: 2 }).notNull(),
  type: propertyTypeEnum("type").notNull(),
  purpose: purposeEnum("purpose").notNull(),
  city: text("city").notNull(),
  area: text("area"),
  bedrooms: integer("bedrooms"),
  bathrooms: integer("bathrooms"),
  size: numeric("size", { precision: 10, scale: 2 }),
  sizeUnit: sizeUnitEnum("size_unit").default("marla"),
  images: text("images").array(),
  amenities: text("amenities").array(),
  latitude: numeric("latitude", { precision: 10, scale: 7 }),
  longitude: numeric("longitude", { precision: 10, scale: 7 }),
  isFeatured: boolean("is_featured").default(false),
  agentId: text("agent_id").references(() => usersTable.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPropertySchema = createInsertSchema(propertiesTable).omit({
  createdAt: true,
});

export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof propertiesTable.$inferSelect;
