const { pgTable, integer, timestamp, check } = require("drizzle-orm/pg-core");
const { sql } = require("drizzle-orm");

// Single-row settings table. Edited directly in the DB only; never exposed through the API.
const appSettings = pgTable(
  "app_settings",
  {
    id: integer("id").primaryKey().default(1), // single row, always id = 1
    studentsMaxNumber: integer("students_max_number"), // null = unlimited
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [check("app_settings_single_row", sql`${table.id} = 1`)]
);

module.exports = { appSettings };
