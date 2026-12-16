const { pgTable, uuid, varchar, text, timestamp, jsonb, index, uniqueIndex } = require("drizzle-orm/pg-core");
const { relations } = require("drizzle-orm");
const { users } = require("./users");

// ============================================================================
// Courses Table
// ============================================================================
const courses = pgTable(
  "courses",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    level: varchar("level", { length: 100 }).notNull(),
    description: text("description").default("").notNull(),
    teacherId: uuid("teacher_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    index("idx_courses_teacher_id").on(table.teacherId),
    index("idx_courses_created_at").on(table.createdAt),
  ]
);

// ============================================================================
// Course Enrollments (CourseStudent)
// ============================================================================
const courseStudents = pgTable(
  "course_students",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    studentId: uuid("student_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    completedLessons: jsonb("completed_lessons").default([]).notNull(),
    enrolledAt: timestamp("enrolled_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("idx_course_student_unique").on(table.courseId, table.studentId),
    index("idx_course_students_student_id").on(table.studentId),
  ]
);

// ============================================================================
// Relations
// ============================================================================
const coursesRelations = relations(courses, ({ one, many }) => {
  const { lessons } = require("./lessons");
  const { quizzes } = require("./quizzes");
  const { homeworks } = require("./homeworks");

  return {
    teacher: one(users, {
      fields: [courses.teacherId],
      references: [users.id],
    }),
    enrollments: many(courseStudents),
    lessons: many(lessons),
    quizzes: many(quizzes),
    homeworks: many(homeworks),
  };
});

const courseStudentsRelations = relations(courseStudents, ({ one }) => ({
  course: one(courses, {
    fields: [courseStudents.courseId],
    references: [courses.id],
  }),
  student: one(users, {
    fields: [courseStudents.studentId],
    references: [users.id],
  }),
}));

module.exports = {
  courses,
  courseStudents,
  coursesRelations,
  courseStudentsRelations,
};
