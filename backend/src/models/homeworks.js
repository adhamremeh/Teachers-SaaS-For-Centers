const {
  pgTable,
  uuid,
  varchar,
  boolean,
  integer,
  decimal,
  text,
  timestamp,
  index,
  uniqueIndex,
} = require("drizzle-orm/pg-core");
const { relations } = require("drizzle-orm");
const { courses } = require("./courses");
const { users } = require("./users");
const { questions } = require("./questions");

// ============================================================================
// 1. Homeworks Table
// ============================================================================
const homeworks = pgTable(
  "homeworks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    isVisible: boolean("is_visible").default(true).notNull(),
    allowLateSubmission: boolean("allow_late_submission").default(false).notNull(),
    closeAt: timestamp("close_at", { withTimezone: true }),
    showGrades: boolean("show_grades").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("idx_homeworks_course_id").on(table.courseId)]
);

// ============================================================================
// 2. Homework Questions (Pivot with order and max points)
// ============================================================================
const homeworkQuestions = pgTable(
  "homework_questions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    homeworkId: uuid("homework_id")
      .notNull()
      .references(() => homeworks.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    order: integer("order").default(1).notNull(),
    maxPoints: decimal("max_points", { precision: 5, scale: 2 }).default("1.00").notNull(),
  },
  (table) => [
    uniqueIndex("idx_homework_question_unique").on(table.homeworkId, table.questionId),
    index("idx_homework_questions_homework_id").on(table.homeworkId),
  ]
);

// ============================================================================
// 3. Homework Student Submissions (HomeworkStudent)
// ============================================================================
const homeworkStudents = pgTable(
  "homework_students",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    homeworkId: uuid("homework_id")
      .notNull()
      .references(() => homeworks.id, { onDelete: "cascade" }),
    studentId: uuid("student_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }),
    totalGrade: decimal("total_grade", { precision: 7, scale: 2 }),
  },
  (table) => [
    uniqueIndex("idx_homework_student_unique").on(table.homeworkId, table.studentId),
    index("idx_homework_students_homework_id").on(table.homeworkId),
    index("idx_homework_students_student_id").on(table.studentId),
  ]
);

// ============================================================================
// 4. Homework Answers
// ============================================================================
const homeworkAnswers = pgTable(
  "homework_answers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    homeworkStudentId: uuid("homework_student_id")
      .notNull()
      .references(() => homeworkStudents.id, { onDelete: "cascade" }),
    homeworkId: uuid("homework_id")
      .notNull()
      .references(() => homeworks.id, { onDelete: "cascade" }),
    studentId: uuid("student_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    answer: text("answer"),
    grade: decimal("grade", { precision: 5, scale: 2 }),
    feedback: text("feedback"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("idx_homework_answer_unique").on(table.homeworkStudentId, table.questionId),
    index("idx_homework_answers_student").on(table.studentId),
    index("idx_homework_answers_homework").on(table.homeworkId),
    index("idx_homework_answers_question").on(table.questionId),
  ]
);

// ============================================================================
// Relations
// ============================================================================
const homeworksRelations = relations(homeworks, ({ one, many }) => ({
  course: one(courses, {
    fields: [homeworks.courseId],
    references: [courses.id],
  }),
  questions: many(homeworkQuestions),
  studentSubmissions: many(homeworkStudents),
  answers: many(homeworkAnswers),
}));

const homeworkQuestionsRelations = relations(homeworkQuestions, ({ one }) => ({
  homework: one(homeworks, {
    fields: [homeworkQuestions.homeworkId],
    references: [homeworks.id],
  }),
  question: one(questions, {
    fields: [homeworkQuestions.questionId],
    references: [questions.id],
  }),
}));

const homeworkStudentsRelations = relations(homeworkStudents, ({ one, many }) => ({
  homework: one(homeworks, {
    fields: [homeworkStudents.homeworkId],
    references: [homeworks.id],
  }),
  student: one(users, {
    fields: [homeworkStudents.studentId],
    references: [users.id],
  }),
  answers: many(homeworkAnswers),
}));

const homeworkAnswersRelations = relations(homeworkAnswers, ({ one }) => ({
  homework: one(homeworks, {
    fields: [homeworkAnswers.homeworkId],
    references: [homeworks.id],
  }),
  student: one(users, {
    fields: [homeworkAnswers.studentId],
    references: [users.id],
  }),
  question: one(questions, {
    fields: [homeworkAnswers.questionId],
    references: [questions.id],
  }),
  submission: one(homeworkStudents, {
    fields: [homeworkAnswers.homeworkStudentId],
    references: [homeworkStudents.id],
  }),
}));

module.exports = {
  homeworks,
  homeworkQuestions,
  homeworkStudents,
  homeworkAnswers,
  homeworksRelations,
  homeworkQuestionsRelations,
  homeworkStudentsRelations,
  homeworkAnswersRelations,
};
