const { pgTable, uuid, varchar, text, timestamp, jsonb, index } = require("drizzle-orm/pg-core");

// ============================================================================
// Immutable Audit Logs Table (Per SRD Golden Standard)
// ============================================================================
const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    entityName: varchar("entity_name", { length: 100 }).notNull(),
    entityId: varchar("entity_id", { length: 100 }).notNull(),
    action: varchar("action", { length: 50 }).notNull(), // CREATE, UPDATE, DELETE, CANCEL, etc.
    actorId: varchar("actor_id", { length: 100 }),
    beforeData: jsonb("before_data"),
    afterData: jsonb("after_data"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("idx_audit_logs_entity").on(table.entityName, table.entityId),
    index("idx_audit_logs_created_at").on(table.createdAt),
  ]
);

module.exports = {
  auditLogs,
};
