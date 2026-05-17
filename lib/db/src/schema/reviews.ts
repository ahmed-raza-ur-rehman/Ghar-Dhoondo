import {
  pgTable,
  text,
  timestamp,
  boolean,
  smallint,
} from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { agentsTable } from "./agents";
import { propertiesTable } from "./properties";

export const reviewsTable = pgTable("reviews", {
  id: text("review_id").primaryKey(),
  reviewerUserId: text("reviewer_user_id")
    .notNull()
    .references(() => usersTable.id),
  agentId: text("agent_id").references(() => agentsTable.id),
  propertyId: text("property_id").references(() => propertiesTable.id),
  rating: smallint("rating").notNull(),
  reviewText: text("review_text"),
  isVerified: boolean("is_verified").default(false),
  isPublished: boolean("is_published").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Review = typeof reviewsTable.$inferSelect;
