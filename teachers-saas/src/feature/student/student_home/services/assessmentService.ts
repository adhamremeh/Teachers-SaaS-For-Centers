import { apiFetch } from "@/core/services/api";
import type { Locale } from "@/i18n/use-translations";

export type AssessmentKind = "quiz" | "homework";

export type MyStatus =
  | "upcoming"
  | "open"
  | "closed"
  | "in_progress"
  | "awaiting_grading"
  | "submitted"
  | "graded";

export interface StudentAssessment {
  id: string;
  courseId: string;
  courseName: string;
  courseLevel: string;
  name: string;
  openAt: string | null;
  closeAt: string | null;
  duration: number | null;
  requiresPassword: boolean;
  allowLateSubmission: boolean;
  questionCount: number;
  totalPoints: number;
  myStatus: MyStatus;
}

type QuestionType = "mcq" | "trueFalse" | "complete" | "essay";

export interface AttemptQuestion {
  questionId: string;
  order: number;
  type: QuestionType;
  name: string;
  choices: string[] | null;
  imageKey?: string | null;
  choiceImages?: (string | null)[] | null;
  maxPoints: number;
}

export interface StartResponse {
  attemptId: string;
  startedAt: string;
  deadline: string | null;
  serverNow: string;
  questions: AttemptQuestion[];
  answers: Record<string, string>;
}

export interface ResultAnswer extends AttemptQuestion {
  answer: string | null;
  grade: number | null;
  feedback: string | null;
  correctAnswer: string | null;
}

export type AssessmentResult =
  | { status: "in_progress" }
  | { status: "submitted" | "awaiting_grading"; submittedAt: string }
  | { status: "graded"; submittedAt: string; totalGrade: number; maxTotal: number; answers: ResultAnswer[] };

const base = (kind: AssessmentKind) => (kind === "quiz" ? "/quizzes" : "/homeworks");

/** Error code attached by apiFetch (e.g. "ALREADY_SUBMITTED"). */
export const errorCode = (e: unknown) => (e as { code?: string })?.code;

// Student sees only enrolled courses; fetch the assessments of each.
export async function fetchStudentAssessments(kind: AssessmentKind): Promise<StudentAssessment[]> {
  const courses = await apiFetch<{ id: string; name: string; level: string }[]>("/courses");
  const lists = await Promise.all(
    courses.map(async (c) => {
      const items = await apiFetch<Omit<StudentAssessment, "courseName" | "courseLevel">[]>(
        `/courses/${c.id}${base(kind)}`
      );
      return items.map((a) => ({ ...a, courseName: c.name, courseLevel: c.level }));
    })
  );
  return lists.flat();
}

export const fetchAssessment = (kind: AssessmentKind, id: string) =>
  apiFetch<Omit<StudentAssessment, "courseName" | "courseLevel">>(`${base(kind)}/${id}`);

export const startAssessment = (kind: AssessmentKind, id: string, password?: string) =>
  apiFetch<StartResponse>(`${base(kind)}/${id}/start`, { method: "POST", body: JSON.stringify({ password }) });

export const saveDraft = (kind: AssessmentKind, id: string, answers: Record<string, string>) =>
  apiFetch<{ saved: boolean }>(`${base(kind)}/${id}/answers`, { method: "PUT", body: JSON.stringify({ answers }) });

export const submitAssessment = (kind: AssessmentKind, id: string, answers: Record<string, string>) =>
  apiFetch<AssessmentResult>(`${base(kind)}/${id}/submit`, { method: "POST", body: JSON.stringify({ answers }) });

export const fetchResult = (kind: AssessmentKind, id: string) =>
  apiFetch<AssessmentResult>(`${base(kind)}/${id}/result`);

/** Date + time in the page locale (ar-EG / en-US). */
export function formatDateTime(iso: string | null, locale: Locale, none = "", invalid = ""): string {
  if (!iso) return none;
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? invalid
    : new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", { dateStyle: "medium", timeStyle: "short" }).format(d);
}
