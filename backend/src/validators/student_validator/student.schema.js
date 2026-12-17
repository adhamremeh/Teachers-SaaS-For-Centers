const { z } = require("zod");
const { phoneSchema } = require("../auth_validator/login.schema");

const listStudentsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  level: z.string().trim().optional(),
  levelId: z.string().uuid().optional(),
  courseId: z.union([z.string().uuid(), z.literal("none")]).optional(),
  status: z.enum(["active", "blocked"]).optional(),
  teacherId: z.union([z.string().uuid(), z.literal("none")]).optional(), // center only; "none" = no teacher
});

const studentTeachersSchema = z.object({
  teacherIds: z.array(z.string().uuid()).max(50),
});

const studentIdParamSchema = z.object({
  id: z.string().uuid("Invalid student ID format"),
});

const updateStudentSchema = z.object({
  name: z.string().trim().min(2).max(255).optional(),
  phone: phoneSchema.optional(),
  level: z.string().trim().max(100).nullable().optional(),
});

module.exports = {
  studentTeachersSchema,
  updateStudentSchema,
  listStudentsQuerySchema,
  studentIdParamSchema,
};
