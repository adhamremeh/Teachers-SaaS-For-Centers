const bcrypt = require("bcryptjs");
const { eq, and, isNull, count, inArray } = require("drizzle-orm");
const { db } = require("../../config/db");
const { users, auditLogs, appSettings, teacherAssistants } = require("../../models");
const { AppError } = require("../../errors/AppError");
const { logger } = require("../../utils/logger");
const { sanitizeUser } = require("../../utils/authHelpers");
const { linkStudentToTeacher } = require("../student_service/student");

/** Throws unless every id is an active teacher. */
async function assertTeachers(exec, teacherIds) {
  if (!teacherIds.length) return;
  const found = await exec
    .select({ id: users.id })
    .from(users)
    .where(and(inArray(users.id, teacherIds), eq(users.role, "teacher"), isNull(users.deletedAt)));
  if (found.length !== teacherIds.length) throw new AppError("TEACHER_NOT_FOUND", "Some teachers do not exist.", 400);
}

/**
 * Creates an account (phone is the login). There is no public self-signup.
 * - Center: may create teachers, assistants (linked to payload.teacherIds) and students (linked to payload.teacherIds).
 * - Teacher/assistant: may create students only, linked to their teacher. If the phone already
 *   belongs to a center student, that student is linked instead of creating a duplicate.
 */
async function registerUser(payload, actorUser) {
  const isCenter = actorUser.role === "center";
  if (!isCenter && payload.role !== "student") {
    throw new AppError("INSUFFICIENT_PERMISSIONS", "Only the center admin can create teacher or assistant accounts.", 403);
  }
  // Staff always link to their own teacher; the center picks the teachers.
  const teacherIds = isCenter ? [...new Set(payload.teacherIds || [])] : [actorUser.teacherId];
  if (payload.role === "teacher" && isCenter && teacherIds.length) {
    throw new AppError("VALIDATION_ERROR", "A teacher cannot be linked to teachers.", 400);
  }

  const [existingPhone] = await db.select().from(users).where(eq(users.phone, payload.phone)).limit(1);

  if (existingPhone) {
    const canLink = payload.role === "student" && existingPhone.role === "student" && !existingPhone.deletedAt;
    if (!canLink) {
      throw new AppError("PHONE_ALREADY_EXISTS", "An account with this phone number already exists.", 409);
    }
    await assertTeachers(db, teacherIds);
    const autoEnrolledCourses = await db.transaction(async (tx) => {
      const enrolled = [];
      for (const teacherId of teacherIds) enrolled.push(...(await linkStudentToTeacher(tx, existingPhone, teacherId)));
      await tx.insert(auditLogs).values({
        entityName: "teacher_students",
        entityId: existingPhone.id,
        action: "LINK_EXISTING_STUDENT",
        actorId: actorUser.id,
        afterData: { teacherIds },
        notes: `Existing student ${existingPhone.phone} linked by ${actorUser.role}`,
      });
      return enrolled;
    });
    logger.info({ userId: existingPhone.id, teacherIds, by: actorUser.id }, "Existing student linked");
    return { user: sanitizeUser(existingPhone), autoEnrolledCourses, linkedExisting: true };
  }

  if (payload.email) {
    const [existingEmail] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, payload.email))
      .limit(1);

    if (existingEmail) {
      throw new AppError("EMAIL_ALREADY_EXISTS", "An account with this email already exists.", 409);
    }
  }

  await assertTeachers(db, teacherIds);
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
        level: payload.role === "student" ? payload.level?.trim() || null : null,
      })
      .returning();

    const enrolled = [];
    if (inserted.role === "student") {
      for (const teacherId of teacherIds) enrolled.push(...(await linkStudentToTeacher(tx, inserted, teacherId)));
    } else if (inserted.role === "assistant" && teacherIds.length) {
      await tx.insert(teacherAssistants).values(teacherIds.map((teacherId) => ({ teacherId, assistantId: inserted.id })));
    }

    await tx.insert(auditLogs).values({
      entityName: "users",
      entityId: inserted.id,
      action: "CREATE_ACCOUNT",
      actorId: actorUser.id,
      afterData: { ...sanitizeUser(inserted), teacherIds },
      notes: `Account created with role '${inserted.role}' by ${actorUser.role} (auto-enrolled in ${enrolled.length} courses)`,
    });

    return { createdUser: inserted, autoEnrolledCourses: enrolled };
  });

  logger.info(
    { userId: createdUser.id, role: createdUser.role, autoEnrolledCount: autoEnrolledCourses.length, createdBy: actorUser.id },
    "Account registered"
  );

  return { user: sanitizeUser(createdUser), autoEnrolledCourses, linkedExisting: false };
}

module.exports = { registerUser };
