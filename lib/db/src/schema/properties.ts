import {
  pgTable,
  text,
  timestamp,
  integer,
  smallint,
  bigint,
  numeric,
  pgEnum,
  boolean,
  varchar,
  index,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const listingTypeEnum = pgEnum("listing_type", [
  "for_sale",
  "for_rent",
  "sold",
  "coming_soon",
  "for_sale_by_owner",
]);

export const propertyTypeEnum = pgEnum("property_type", [
  "house",
  "apartment",
  "plot",
  "commercial",
  "room",
  "farmhouse",
  "penthouse",
]);

export const furnishingStatusEnum = pgEnum("furnishing_status", [
  "furnished",
  "semi_furnished",
  "unfurnished",
]);

export const propertyStatusEnum = pgEnum("property_status", [
  "active",
  "inactive",
  "sold",
  "rented",
  "pending",
]);

export const propertiesTable = pgTable(
  "properties",
  {
    id: text("id").primaryKey(),
    listingType: listingTypeEnum("listing_type").notNull().default("for_sale"),
    type: propertyTypeEnum("property_type").notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    price: bigint("price_pkr", { mode: "number" }).notNull(),
    priceDisplay: varchar("price_display", { length: 50 }),
    rentPerMonth: bigint("rent_per_month_pkr", { mode: "number" }),
    city: varchar("address_city", { length: 100 }).notNull(),
    area: varchar("address_area", { length: 100 }),
    street: varchar("address_street", { length: 255 }),
    province: varchar("address_province", { length: 30 }).default("Punjab"),
    postalCode: varchar("address_postal_code", { length: 10 }),
    latitude: numeric("latitude", { precision: 10, scale: 8 }),
    longitude: numeric("longitude", { precision: 11, scale: 8 }),
    bedrooms: smallint("bedrooms").default(0),
    bathrooms: numeric("bathrooms", { precision: 3, scale: 1 }).default("0"),
    areaSqft: integer("area_sqft"),
    areaMarla: numeric("area_marla", { precision: 8, scale: 2 }),
    areaKanal: numeric("area_kanal", { precision: 8, scale: 2 }),
    yearBuilt: smallint("year_built"),
    floors: smallint("floors"),
    hasBasement: boolean("has_basement").default(false),
    hasGarage: boolean("has_garage").default(false),
    parkingSpots: smallint("parking_spots").default(0),
    isPetFriendly: boolean("is_pet_friendly").default(false),
    hasAc: boolean("has_ac").default(false),
    hasGenerator: boolean("has_generator").default(false),
    hasSolar: boolean("has_solar").default(false),
    hasWaterTank: boolean("has_water_tank").default(false),
    hasBorehole: boolean("has_borehole").default(false),
    isCornerPlot: boolean("is_corner_plot").default(false),
    facingDirection: varchar("facing_direction", { length: 20 }),
    furnishingStatus: furnishingStatusEnum("furnishing_status"),
    agentId: text("agent_user_id").references(() => usersTable.id),
    ownerId: text("owner_user_id").references(() => usersTable.id),
    status: propertyStatusEnum("status").default("active"),
    isVerified: boolean("is_verified").default(false),
    isFeatured: boolean("is_featured").default(false),
    viewCount: integer("view_count").default(0),
    contactCallCount: integer("contact_call_count").default(0),
    contactWhatsappCount: integer("contact_whatsapp_count").default(0),
    contactPhone: varchar("contact_phone", { length: 20 }),
    contactEmail: varchar("contact_email", { length: 255 }),
    contactWhatsapp: varchar("contact_whatsapp", { length: 20 }),
    mainImageUrl: text("main_image_url"),
    images: text("images").array(),
    amenities: text("amenities").array(),
    fraudScore: integer("fraud_score").default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
    listedAt: timestamp("listed_at"),
    soldAt: timestamp("sold_at"),
  },
  (table) => ({
    cityIdx: index("idx_properties_city").on(table.city),
    listingTypeIdx: index("idx_properties_listing_type").on(table.listingType),
    statusIdx: index("idx_properties_status").on(table.status),
  }),
);

export const insertPropertySchema = createInsertSchema(propertiesTable).omit({
  createdAt: true,
  updatedAt: true,
});

export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof propertiesTable.$inferSelect;
