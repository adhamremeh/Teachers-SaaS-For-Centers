const bcrypt = require("bcryptjs");
const { eq, and, isNull, count, sql, inArray } = require("drizzle-orm");
const { db } = require("../../config/db");
const { users, courses, courseStudents, levels, auditLogs, appSettings } = require("../../models");
const { AppError } = require("../../errors/AppError");
const { logger } = require("../../utils/logger");
const { sanitizeUser, signAuthToken } = require("../../utils/authHelpers");

/**
 * Registers a new user ('student' or 'teacher') using phone number as primary identifier.
 * Creating a 'teacher' account requires either 0 existing teachers (initial bootstrap)
 * or an authenticated 'teacher' actor.
 */
async function registerUser(payload, actorUser) {
  const isActorTeacher = actorUser?.role === "teacher";

  if (payload.role === "teacher" && !isActorTeacher) {
    const [{ value: teacherCount }] = await db
      .select({ value: count() })
      .from(users)
      .where(and(eq(users.role, "teacher"), isNull(users.deletedAt)));

    if (Number(teacherCount) > 0) {
      throw new AppError(
        "INSUFFICIENT_PERMISSIONS",
        "Only an authenticated teacher (admin) can create another teacher account.",
        403
      );
    }
  }

  const [existingPhone] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.phone, payload.phone))
    .limit(1);

  if (existingPhone) {
    throw new AppError(
      "PHONE_ALREADY_EXISTS",
      "An account with this phone number already exists.",
      409
    );
  }

  if (payload.email) {
    const [existingEmail] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, payload.email))
      .limit(1);

    if (existingEmail) {
      throw new AppError(
        "EMAIL_ALREADY_EXISTS",
        "An account with this email already exists.",
        409
      );
    }
  }

  const passwordHash = await bcrypt.hash(payload.password, 10);

  const { createdUser, autoEnrolledCourses } = await db.transaction(async (tx) => {
    if (payload.role === "student") {
      // Row lock serializes concurrent signups so two requests cannot both pass at cap - 1.
      const [settings] = await tx.select().from(appSettings).where(eq(appSettings.id, 1)).for("update");
      if (settings?.studentsMaxNumber != null) {
        const [{ value: studentCount }] = await tx
          .select({ value: count() })
          .from(users)
          .where(and(eq(users.role, "student"), isNull(users.deletedAt)));
        if (Number(studentCount) >= settings.studentsMaxNumber) {
          throw new AppError("STUDENT_LIMIT_REACHED", "The maximum number of students has been reached.", 403);
        }
      }
    }

    const [inserted] = await tx
      .insert(users)
      .values({
        name: payload.name,
        phone: payload.phone,
        email: payload.email ?? null,
        passwordHash,
        role: payload.role,
        level: payload.role === "teacher" ? null : payload.level?.trim() || null,
      })
      .returning();

    let enrolledCourses = [];
    if (inserted.role === "student" && inserted.level) {
      const normalizedLevel = inserted.level.trim().toLowerCase();
      const levelCandidates = new Set([normalizedLevel]);

      const [matchedLevel] = await tx
        .select()
        .from(levels)
        .where(
          sql`lower(trim(${levels.nameEn})) = ${normalizedLevel} OR lower(trim(${levels.nameAr})) = ${normalizedLevel}`
        )
        .limit(1);

      if (matchedLevel) {
        levelCandidates.add(matchedLevel.nameEn.trim().toLowerCase());
        levelCandidates.add(matchedLevel.nameAr.trim().toLowerCase());
      }

      const candidateList = Array.from(levelCandidates);
      const matchingCourses = await tx
        .select({ id: courses.id, name: courses.name })
        .from(courses)
        .where(
          and(
            isNull(courses.deletedAt),
            inArray(sql`lower(trim(${courses.level}))`, candidateList)
          )
        );

      if (matchingCourses.length > 0) {
        await tx
          .insert(courseStudents)
          .values(
            matchingCourses.map((course) => ({
              courseId: course.id,
              studentId: inserted.id,
              completedLessons: [],
            }))
          )
          .onConflictDoNothing();
        enrolledCourses = matchingCourses;
      }
    }

    if (isActorTeacher) {
      await tx.insert(auditLogs).values({
        entityName: "users",
        entityId: inserted.id,
        action: "TEACHER_CREATE_ACCOUNT",
        actorId: actorUser.id,
        afterData: sanitizeUser(inserted),
        notes: `Account created with role '${inserted.role}' by teacher (auto-enrolled in ${enrolledCourses.length} courses)`,
      });
    }

    return { createdUser: inserted, autoEnrolledCourses: enrolledCourses };
  });

  const isSelfSignup = !isActorTeacher;
  const token = isSelfSignup ? signAuthToken(createdUser) : null;

  logger.info(
    {
      userId: createdUser.id,
      role: createdUser.role,
      autoEnrolledCount: autoEnrolledCourses.length,
      createdBy: actorUser?.id || "self",
    },
    "Account registered"
  );

  return {
    user: sanitizeUser(createdUser),
    autoEnrolledCourses,
    token,
    isSelfSignup,
  };
}

module.exports = { registerUser };
