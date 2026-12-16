const { pgTable, uuid, varchar, timestamp, integer, index } = require("drizzle-orm/pg-core");
const { relations } = require("drizzle-orm");

// ============================================================================
// Roles Enum ('student' | 'teacher' where 'teacher' has admin privileges)
// ============================================================================
const roleEnum = ["student", "teacher"];

// ============================================================================
// Users Table (Teachers & Students — Phone-based Login)
// ============================================================================
const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    phone: varchar("phone", { length: 50 }).notNull().unique(),
    email: varchar("email", { length: 255 }).unique(), // Optional
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    role: varchar("role", { length: 50 }).default("student").notNull(),
    level: varchar("level", { length: 100 }), // null for teachers, e.g. "Grade 12" for students
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    blockedAt: timestamp("blocked_at", { withTimezone: true }), // null = active
    tokenVersion: integer("token_version").default(0).notNull(), // bump to revoke all issued JWTs
  },
  (table) => [
    index("idx_users_phone").on(table.phone),
    index("idx_users_email").on(table.email),
    index("idx_users_role").on(table.role),
  ]
);

// ============================================================================
// Relations
// ============================================================================
const usersRelations = relations(users, ({ many }) => {
  const { courses, courseStudents } = require("./courses");
  const { quizStudents, quizAnswers } = require("./quizzes");
  const { homeworkStudents, homeworkAnswers } = require("./homeworks");

  return {
    taughtCourses: many(courses),
    enrolledCourses: many(courseStudents),
    quizAttempts: many(quizStudents),
    quizAnswers: many(quizAnswers),
    homeworkSubmissions: many(homeworkStudents),
    homeworkAnswers: many(homeworkAnswers),
  };
});

module.exports = {
  roleEnum,
  users,
  usersRelations,
};
