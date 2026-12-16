const { z } = require("zod");

const uploadUrlSchema = z.object({
  filename: z.string().trim().min(1, "Filename is required").max(255),
  contentType: z.string().trim().min(1, "Content-Type is required").max(150),
  fileSize: z.number().int().positive(),
  folder: z.enum(["lessons", "materials", "homework", "questions"]).optional().default("lessons"),
});

const downloadUrlQuerySchema = z.object({
  fileKey: z.string().trim().min(1, "fileKey is required").max(500),
});

module.exports = {
  uploadUrlSchema,
  downloadUrlQuerySchema,
};
