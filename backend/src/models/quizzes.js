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
// 1. Quizzes Table
// ============================================================================
const quizzes = pgTable(
  "quizzes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    isVisible: boolean("is_visible").default(true).notNull(),
    openAt: timestamp("open_at", { withTimezone: true }),
    closeAt: timestamp("close_at", { withTimezone: true }),
    duration: integer("duration").default(30).notNull(), // in minutes
    password: varchar("password", { length: 255 }),
    showGrades: boolean("show_grades").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("idx_quizzes_course_id").on(table.courseId)]
);

// ============================================================================
// 2. Quiz Questions (Pivot with order and max points)
// ============================================================================
const quizQuestions = pgTable(
  "quiz_questions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    quizId: uuid("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    order: integer("order").default(1).notNull(),
    maxPoints: decimal("max_points", { precision: 5, scale: 2 }).default("1.00").notNull(),
  },
  (table) => [
    uniqueIndex("idx_quiz_question_unique").on(table.quizId, table.questionId),
    index("idx_quiz_questions_quiz_id").on(table.quizId),
  ]
);

// ============================================================================
// 3. Quiz Student Attempts (QuizStudent)
// ============================================================================
const quizStudents = pgTable(
  "quiz_students",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    quizId: uuid("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    studentId: uuid("student_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }),
    totalGrade: decimal("total_grade", { precision: 7, scale: 2 }),
  },
  (table) => [
    uniqueIndex("idx_quiz_student_unique").on(table.quizId, table.studentId),
    index("idx_quiz_students_quiz_id").on(table.quizId),
    index("idx_quiz_students_student_id").on(table.studentId),
  ]
);

// ============================================================================
// 4. Quiz Answers
// ============================================================================
const quizAnswers = pgTable(
  "quiz_answers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    quizStudentId: uuid("quiz_student_id")
      .notNull()
      .references(() => quizStudents.id, { onDelete: "cascade" }),
    quizId: uuid("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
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
    uniqueIndex("idx_quiz_answer_unique").on(table.quizStudentId, table.questionId),
    index("idx_quiz_answers_student").on(table.studentId),
    index("idx_quiz_answers_quiz").on(table.quizId),
    index("idx_quiz_answers_question").on(table.questionId),
  ]
);

// ============================================================================
// Relations
// ============================================================================
const quizzesRelations = relations(quizzes, ({ one, many }) => ({
  course: one(courses, {
    fields: [quizzes.courseId],
    references: [courses.id],
  }),
  questions: many(quizQuestions),
  studentAttempts: many(quizStudents),
  answers: many(quizAnswers),
}));

const quizQuestionsRelations = relations(quizQuestions, ({ one }) => ({
  quiz: one(quizzes, {
    fields: [quizQuestions.quizId],
    references: [quizzes.id],
  }),
  question: one(questions, {
    fields: [quizQuestions.questionId],
    references: [questions.id],
  }),
}));

const quizStudentsRelations = relations(quizStudents, ({ one, many }) => ({
  quiz: one(quizzes, {
    fields: [quizStudents.quizId],
    references: [quizzes.id],
  }),
  student: one(users, {
    fields: [quizStudents.studentId],
    references: [users.id],
  }),
  answers: many(quizAnswers),
}));

const quizAnswersRelations = relations(quizAnswers, ({ one }) => ({
  quiz: one(quizzes, {
    fields: [quizAnswers.quizId],
    references: [quizzes.id],
  }),
  student: one(users, {
    fields: [quizAnswers.studentId],
    references: [users.id],
  }),
  question: one(questions, {
    fields: [quizAnswers.questionId],
    references: [questions.id],
  }),
  attempt: one(quizStudents, {
    fields: [quizAnswers.quizStudentId],
    references: [quizStudents.id],
  }),
}));

module.exports = {
  quizzes,
  quizQuestions,
  quizStudents,
  quizAnswers,
  quizzesRelations,
  quizQuestionsRelations,
  quizStudentsRelations,
  quizAnswersRelations,
};
