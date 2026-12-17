const { pgTable, uuid, varchar, timestamp, integer, index, uniqueIndex } = require("drizzle-orm/pg-core");
const { relations } = require("drizzle-orm");

// ============================================================================
// Roles: 'center' manages the center; 'teacher' owns courses/questions;
// 'assistant' works inside one or more teachers' spaces; 'student' learns.
// ============================================================================
const roleEnum = ["student", "teacher", "assistant", "center"];
const staffRoles = ["teacher", "assistant"];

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
// Links: assistant <-> teacher and student <-> teacher (many-to-many)
// ============================================================================
const teacherAssistants = pgTable(
  "teacher_assistants",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    teacherId: uuid("teacher_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    assistantId: uuid("assistant_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("idx_teacher_assistant_unique").on(table.teacherId, table.assistantId),
    index("idx_teacher_assistants_assistant").on(table.assistantId),
  ]
);

const teacherStudents = pgTable(
  "teacher_students",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    teacherId: uuid("teacher_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    studentId: uuid("student_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("idx_teacher_student_unique").on(table.teacherId, table.studentId),
    index("idx_teacher_students_student").on(table.studentId),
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
  staffRoles,
  teacherAssistants,
  teacherStudents,
  users,
  usersRelations,
};
