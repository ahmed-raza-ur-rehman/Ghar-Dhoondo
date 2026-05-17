import {
  pgTable,
  text,
  timestamp,
  smallint,
  varchar,
} from "drizzle-orm/pg-core";
import { propertiesTable } from "./properties";

export const propertyImagesTable = pgTable("property_images", {
  id: text("image_id").primaryKey(),
  propertyId: text("property_id")
    .notNull()
    .references(() => propertiesTable.id, { onDelete: "cascade" }),
  imageUrl: text("image_url").notNull(),
  imageOrder: smallint("image_order").default(0),
  imageType: varchar("image_type", { length: 30 }).default("exterior"),
  caption: varchar("caption", { length: 255 }),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

export type PropertyImage = typeof propertyImagesTable.$inferSelect;
