import {
  pgTable,
  text,
  timestamp,
  boolean,
  smallint,
  integer,
  numeric,
} from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const agentsTable = pgTable("agents", {
  id: text("agent_id").primaryKey(),
  userId: text("user_id")
    .unique()
    .notNull()
    .references(() => usersTable.id),
  agencyName: text("agency_name"),
  licenseNumber: text("license_number"),
  isVerifiedAgent: boolean("is_verified_agent").default(false),
  yearsExperience: smallint("years_experience"),
  avgRating: numeric("avg_rating", { precision: 3, scale: 2 }).default("0.00"),
  totalReviews: integer("total_reviews").default(0),
  totalListings: integer("total_listings").default(0),
  bio: text("bio"),
  commissionRate: numeric("commission_rate", { precision: 5, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Agent = typeof agentsTable.$inferSelect;
