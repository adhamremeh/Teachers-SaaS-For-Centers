export const adminSections = [
  "courses",
  "students",
  "homeworks",
  "quizzes",
  "questions",
  "statistics",
  "settings",
] as const;

export type AdminSection = (typeof adminSections)[number];
