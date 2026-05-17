import {
  pgTable,
  text,
  timestamp,
  pgEnum,
  boolean,
  varchar,
  jsonb,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const roleEnum = pgEnum("role", [
  "buyer",
  "renter",
  "seller",
  "landlord",
  "agent",
  "property_manager",
  "admin",
]);

export const authProviderEnum = pgEnum("auth_provider", [
  "email",
  "google",
  "facebook",
]);

export const usersTable = pgTable("users", {
  id: text("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  emailVerified: boolean("email_verified").default(false),
  phone: varchar("phone", { length: 15 }),
  phoneVerified: boolean("phone_verified").default(false),
  passwordHash: text("password_hash").notNull(),
  name: varchar("full_name", { length: 100 }).notNull(),
  displayName: varchar("display_name", { length: 50 }),
  avatar: text("profile_photo_url"),
  role: roleEnum("role").default("buyer").notNull(),
  authProvider: authProviderEnum("auth_provider").default("email"),
  oauthId: text("oauth_id"),
  city: varchar("city", { length: 100 }),
  isActive: boolean("is_active").default(true),
  isBanned: boolean("is_banned").default(false),
  passwordResetToken: text("password_reset_token"),
  passwordResetExpires: timestamp("password_reset_expires"),
  notificationPrefs: jsonb("notification_prefs"),
  languagePref: varchar("language_pref", { length: 5 }).default("en"),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({
  passwordHash: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
