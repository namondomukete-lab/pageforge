import { pgTable, text, timestamp, integer, date, unique } from "drizzle-orm/pg-core";
import { projects } from "./projects";

export const pageViews = pgTable(
  "page_views",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    viewedOn: date("viewed_on").notNull(),
    count: integer("count").notNull().default(1),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("page_views_project_date_unique").on(table.projectId, table.viewedOn)]
);

export type PageView = typeof pageViews.$inferSelect;
