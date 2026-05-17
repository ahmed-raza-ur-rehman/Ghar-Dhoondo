import {
  pgTable,
  text,
  timestamp,
  primaryKey,
  boolean,
  index,
} from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { propertiesTable } from "./properties";

export const favoritesTable = pgTable(
  "favorites",
  {
    userId: text("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    propertyId: text("property_id")
      .notNull()
      .references(() => propertiesTable.id, { onDelete: "cascade" }),
    isHidden: boolean("is_hidden").default(false),
    notes: text("notes"),
    savedAt: timestamp("saved_at").defaultNow().notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.userId, table.propertyId] }),
    userIdx: index("idx_favorites_user").on(table.userId),
  }),
);

export type Favorite = typeof favoritesTable.$inferSelect;
