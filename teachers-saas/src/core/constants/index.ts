export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

/** Public contact number shown in the "take a course" popup (override with NEXT_PUBLIC_TEACHER_PHONE). */
export const TEACHER_PHONE = process.env.NEXT_PUBLIC_TEACHER_PHONE || "+201001234567";
