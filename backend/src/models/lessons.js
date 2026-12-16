const {
  pgTable,
  uuid,
  varchar,
  boolean,
  integer,
  timestamp,
  jsonb,
  index,
} = require("drizzle-orm/pg-core");
const { relations } = require("drizzle-orm");
const { courses } = require("./courses");

// ============================================================================
// 1. Lessons Table (Exact match with Frontend Lesson model)
// ============================================================================
const lessons = pgTable(
  "lessons",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    order: integer("order").default(1).notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    isVisible: boolean("is_visible").default(true).notNull(),
    sections: jsonb("sections").default({}).notNull(),
    miniQuiz: jsonb("mini_quiz").default([]).notNull(), // self-check questions, max 3 (mcq / trueFalse)
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("idx_lessons_course_id").on(table.courseId),
    index("idx_lessons_order").on(table.order),
  ]
);

// ============================================================================
// Relations
// ============================================================================
const lessonsRelations = relations(lessons, ({ one }) => ({
  course: one(courses, {
    fields: [lessons.courseId],
    references: [courses.id],
  }),
}));

module.exports = {
  lessons,
  lessonsRelations,
};
