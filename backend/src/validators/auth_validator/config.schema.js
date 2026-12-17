const { z } = require("zod");
const { phoneSchema, mapNumberAlias } = require("./login.schema");

const adminResetPasswordSchema = z.preprocess(
  mapNumberAlias,
  z
    .object({
      userId: z.string().uuid("Invalid user ID format").optional(),
      phone: phoneSchema.optional(),
      email: z.string().trim().email("Valid email address is required").toLowerCase().optional(),
      newPassword: z.string().min(6, "New password must be at least 6 characters"),
    })
    .refine((data) => Boolean(data.userId || data.phone || data.email), {
      message: "Either userId, phone, or email must be provided",
    })
);

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
});

const updateProfileSchema = z.preprocess(
  mapNumberAlias,
  z.object({
    name: z.string().trim().min(2).max(255).optional(),
    phone: phoneSchema.optional(),
    email: z.string().trim().email().toLowerCase().nullable().optional(),
    level: z.string().trim().max(100).nullable().optional(),
  })
);

const staffIdParamSchema = z.object({ id: z.string().uuid("Invalid user ID format") });

const updateStaffSchema = z.preprocess(
  mapNumberAlias,
  z.object({
    name: z.string().trim().min(2).max(255).optional(),
    phone: phoneSchema.optional(),
    email: z.string().trim().email().toLowerCase().nullable().optional(),
  })
);

const teacherIdsSchema = z.object({ teacherIds: z.array(z.string().uuid()).max(50) });

module.exports = {
  staffIdParamSchema,
  updateStaffSchema,
  teacherIdsSchema,
  adminResetPasswordSchema,
  changePasswordSchema,
  updateProfileSchema,
};
