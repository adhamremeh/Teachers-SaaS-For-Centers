// Teacher / assistant workspace tabs.
export const teacherSections = [
  "courses",
  "students",
  "homeworks",
  "quizzes",
  "questions",
  "statistics",
  "settings",
] as const;

// Center admin tabs: management only, no teaching content.
export const centerSections = ["overview", "teachers", "students", "settings"] as const;

export const adminSections = [...teacherSections, "overview", "teachers"] as const;

export type AdminSection = (typeof adminSections)[number];

export function sectionsFor(role: string | undefined): readonly AdminSection[] {
  return role === "center" ? centerSections : teacherSections;
}
