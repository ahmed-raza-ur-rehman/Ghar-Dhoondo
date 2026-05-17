import {
  pgTable,
  text,
  timestamp,
  boolean,
  varchar,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const notificationsTable = pgTable(
  "notifications",
  {
    id: text("notification_id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 50 }).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    body: text("body").notNull(),
    data: jsonb("data"),
    isRead: boolean("is_read").default(false),
    channel: varchar("channel", { length: 20 }).default("in_app"),
    sentAt: timestamp("sent_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    userReadIdx: index("idx_notifications_user").on(table.userId, table.isRead),
  }),
);

export type Notification = typeof notificationsTable.$inferSelect;
