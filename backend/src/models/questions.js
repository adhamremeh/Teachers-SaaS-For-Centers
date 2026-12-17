const { pgTable, uuid, varchar, text, timestamp, jsonb, index } = require("drizzle-orm/pg-core");
const { relations } = require("drizzle-orm");
const { users } = require("./users");

// ============================================================================
// Question Types matching Frontend
// ============================================================================
const questionTypes = ["trueFalse", "mcq", "essay", "complete"];

// ============================================================================
// Questions Table
// ============================================================================
const questions = pgTable(
  "questions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    teacherId: uuid("teacher_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }), // each teacher has a private bank
    type: varchar("type", { length: 50 }).notNull(),
    name: text("name").notNull(), // Question text / prompt
    choices: jsonb("choices"), // Array of choices for MCQ
    correctAnswer: text("correct_answer"),
    imageKey: text("image_key"), // MinIO key of the stem image, null = none
    choiceImages: jsonb("choice_images"), // array parallel to `choices`: (string|null)[], null = none
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("idx_questions_type").on(table.type), index("idx_questions_teacher_id").on(table.teacherId)]
);

// ============================================================================
// Relations
// ============================================================================
const questionsRelations = relations(questions, ({ many }) => {
  const { quizQuestions } = require("./quizzes");
  const { homeworkQuestions } = require("./homeworks");

  return {
    quizQuestions: many(quizQuestions),
    homeworkQuestions: many(homeworkQuestions),
  };
});

module.exports = {
  questionTypes,
  questions,
  questionsRelations,
};
