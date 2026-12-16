const { z } = require("zod");
const { normalizePhone } = require("../../utils/authHelpers");

function mapNumberAlias(val) {
  if (val && typeof val === "object" && !val.phone && val.number) {
    return { ...val, phone: val.number };
  }
  return val;
}

const phoneSchema = z
  .string({ required_error: "Phone number is required" })
  .trim()
  .transform(normalizePhone)
  .pipe(z.string().min(6, "Valid phone number is required").max(50));

const loginSchema = z.preprocess(
  mapNumberAlias,
  z.object({
    phone: phoneSchema,
    password: z.string().min(1, "Password is required"),
  })
);

module.exports = { loginSchema, phoneSchema, mapNumberAlias };
