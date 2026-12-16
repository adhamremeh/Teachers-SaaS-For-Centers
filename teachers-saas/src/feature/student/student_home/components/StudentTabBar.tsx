export const studentSections = ["lessons", "homework", "quizzes", "statistics"] as const;
export type StudentSection = (typeof studentSections)[number];
