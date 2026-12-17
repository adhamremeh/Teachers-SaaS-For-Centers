const { z } = require("zod");
const { roleEnum } = require("../../models");
const { phoneSchema, mapNumberAlias } = require("./login.schema");

const signupSchema = z.preprocess(
  mapNumberAlias,
  z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(255),
    phone: phoneSchema,
    email: z
      .string()
      .trim()
      .email("Valid email address is required")
      .toLowerCase()
      .optional()
      .nullable(),
    password: z.string().min(6, "Password must be at least 6 characters"),
    level: z.string().trim().max(100).optional().nullable().default(null),
    // The center account is created by the seed only.
    role: z.enum(roleEnum.filter((r) => r !== "center")).optional().default("student"),
    teacherIds: z.array(z.string().uuid()).max(50).optional(), // center only

  })
);

module.exports = { signupSchema };
