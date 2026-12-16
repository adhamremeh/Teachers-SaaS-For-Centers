const { z } = require("zod");

const listCoursesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  level: z.string().trim().optional(),
});

const courseIdParamSchema = z.object({
  id: z.string().uuid("Invalid course ID format"),
});

const courseEnrollmentParamsSchema = z.object({
  id: z.string().uuid("Invalid course ID format"),
  studentId: z.string().uuid("Invalid student ID format"),
});

const createCourseSchema = z.object({
  name: z.string().trim().min(2, "Course name must be at least 2 characters").max(255),
  level: z.string().trim().min(1, "Level is required").max(100),
  description: z.string().trim().optional().default(""),
});

const updateCourseSchema = z.object({
  name: z.string().trim().min(2).max(255).optional(),
  level: z.string().trim().min(1).max(100).optional(),
  description: z.string().trim().optional(),
});

const enrollStudentSchema = z.object({
  studentId: z.string().uuid("Invalid student ID format"),
});

module.exports = {
  listCoursesQuerySchema,
  courseIdParamSchema,
  courseEnrollmentParamsSchema,
  createCourseSchema,
  updateCourseSchema,
  enrollStudentSchema,
};
