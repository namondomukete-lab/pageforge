import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const activityLog = pgTable("activity_log", {
  id: text("id").primaryKey(),
  type: text("type", { enum: ["signup", "generate", "publish"] }).notNull(),
  userId: text("user_id").notNull(),
  userEmail: text("user_email").notNull(),
  userName: text("user_name"),
  metadata: text("metadata"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ActivityLog = typeof activityLog.$inferSelect;
export type ActivityLogType = "signup" | "generate" | "publish";
