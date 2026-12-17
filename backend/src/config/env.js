const dotenv = require("dotenv");
const { z } = require("zod");

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  CORS_ORIGIN: z
    .string()
    .default("http://localhost:3000,http://localhost:3001,http://localhost:3002,http://localhost:3003"),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
  DATABASE_URL: z
    .string()
    .default("postgresql://postgres:postgres@localhost:5435/teachers_saas_for_centers"),
  JWT_SECRET: z
    .string()
    .min(16, "JWT_SECRET must be at least 16 characters")
    .default("teachers_saas_dev_secret_key_change_in_prod"),
  JWT_EXPIRES_IN: z.string().default("30d"),
  MINIO_ENDPOINT: z.string().default("http://localhost:9004"),
  MINIO_ACCESS_KEY: z.string().default("minioadmin"),
  MINIO_SECRET_KEY: z.string().default("minioadmin"),
  MINIO_BUCKET: z.string().default("teachers-saas-files"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error("Invalid environment variables:", parsed.error.format());
  process.exit(1);
}

module.exports = { env: parsed.data };
