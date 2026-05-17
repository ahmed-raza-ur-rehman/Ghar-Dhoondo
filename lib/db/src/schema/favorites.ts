import { pgTable, text, timestamp, primaryKey } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { propertiesTable } from "./properties";

export const favoritesTable = pgTable(
  "favorites",
  {
    userId: text("user_id")
      .notNull()
      .references(() => usersTable.id),
    propertyId: text("property_id")
      .notNull()
      .references(() => propertiesTable.id),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.userId, table.propertyId] }),
  }),
);

export type Favorite = typeof favoritesTable.$inferSelect;
