const { z } = require("zod");

const levelIdParamSchema = z.object({
  id: z.string().uuid("Invalid level ID format"),
});

const createLevelSchema = z.object({
  nameEn: z.string().trim().min(1, "English level name is required").max(100),
  nameAr: z.string().trim().min(1, "Arabic level name is required").max(100),
  order: z.coerce.number().int().min(1).optional().default(1),
});

const updateLevelSchema = z.object({
  nameEn: z.string().trim().min(1).max(100).optional(),
  nameAr: z.string().trim().min(1).max(100).optional(),
  order: z.coerce.number().int().min(1).optional(),
});

module.exports = {
  levelIdParamSchema,
  createLevelSchema,
  updateLevelSchema,
};
