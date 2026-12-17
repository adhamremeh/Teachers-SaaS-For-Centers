const { eq, and, isNull, desc } = require("drizzle-orm");
const { db } = require("../../config/db");
const { courseStudents, users, auditLogs, teacherStudents } = require("../../models");
const { AppError } = require("../../errors/AppError");
const { logger } = require("../../utils/logger");
const { findActiveCourseOrThrow } = require("./course");
const { findActiveStudentOrThrow } = require("../student_service/student");

/**
 * Lists all students enrolled in a course (Teacher/Admin).
 */
async function listCourseStudents(courseId, user) {
  await findActiveCourseOrThrow(courseId, user);

  return db
    .select({
      enrollmentId: courseStudents.id,
      studentId: users.id,
      name: users.name,
      email: users.email,
      phone: users.phone,
      level: users.level,
      completedLessons: courseStudents.completedLessons,
      enrolledAt: courseStudents.enrolledAt,
    })
    .from(courseStudents)
    .innerJoin(users, eq(courseStudents.studentId, users.id))
    .where(and(eq(courseStudents.courseId, courseId), isNull(users.deletedAt)))
    .orderBy(desc(courseStudents.enrolledAt));
}

/**
 * Enrolls a student in a course manually (Teacher/Admin).
 */
async function enrollStudent(courseId, studentId, teacherUser) {
  const course = await findActiveCourseOrThrow(courseId, teacherUser);
  const student = await findActiveStudentOrThrow(studentId);

  // Only students linked to this teacher can join the teacher's courses.
  const [link] = await db
    .select({ id: teacherStudents.id })
    .from(teacherStudents)
    .where(and(eq(teacherStudents.teacherId, course.teacherId), eq(teacherStudents.studentId, studentId)))
    .limit(1);
  if (!link) throw new AppError("STUDENT_NOT_FOUND", "Student not found.", 404);

  const [existing] = await db
    .select()
    .from(courseStudents)
    .where(
      and(eq(courseStudents.courseId, courseId), eq(courseStudents.studentId, studentId))
    )
    .limit(1);

  if (existing) {
    throw new AppError("ALREADY_ENROLLED", "Student is already enrolled in this course.", 409);
  }

  const enrollment = await db.transaction(async (tx) => {
    const [inserted] = await tx
      .insert(courseStudents)
      .values({
        courseId,
        studentId,
        completedLessons: [],
      })
      .returning();

    await tx.insert(auditLogs).values({
      entityName: "course_students",
      entityId: inserted.id,
      action: "ENROLL_STUDENT",
      actorId: teacherUser.id,
      afterData: inserted,
      notes: `Enrolled student ${student.phone} into course '${course.name}'`,
    });

    return inserted;
  });

  logger.info({ courseId, studentId, enrolledBy: teacherUser.id }, "Student enrolled in course");
  return enrollment;
}

/**
 * Unenrolls a student from a course (Teacher/Admin).
 */
async function unenrollStudent(courseId, studentId, teacherUser) {
  await findActiveCourseOrThrow(courseId, teacherUser);

  const [existing] = await db
    .select()
    .from(courseStudents)
    .where(
      and(eq(courseStudents.courseId, courseId), eq(courseStudents.studentId, studentId))
    )
    .limit(1);

  if (!existing) {
    throw new AppError("ENROLLMENT_NOT_FOUND", "Student is not enrolled in this course.", 404);
  }

  await db.transaction(async (tx) => {
    await tx
      .delete(courseStudents)
      .where(
        and(eq(courseStudents.courseId, courseId), eq(courseStudents.studentId, studentId))
      );

    await tx.insert(auditLogs).values({
      entityName: "course_students",
      entityId: existing.id,
      action: "UNENROLL_STUDENT",
      actorId: teacherUser.id,
      beforeData: existing,
      notes: `Removed student ${studentId} from course ${courseId}`,
    });
  });

  logger.info({ courseId, studentId, removedBy: teacherUser.id }, "Student unenrolled from course");
  return { message: "Student unenrolled successfully", courseId, studentId };
}

module.exports = {
  listCourseStudents,
  enrollStudent,
  unenrollStudent,
};
