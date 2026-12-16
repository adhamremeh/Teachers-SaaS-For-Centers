import { apiFetch } from "@/core/services/api";
import type { QuestionType } from "@/feature/admin/admin_questions/services/questionService";

export type AssessmentKind = "quiz" | "homework";

const base = (kind: AssessmentKind) => (kind === "quiz" ? "/quizzes" : "/homeworks");

export interface AdminAssessment {
  id: string;
  courseId: string;
  name: string;
  isVisible: boolean;
  showGrades: boolean;
  closeAt: string | null;
  // quiz only
  openAt?: string | null;
  duration?: number;
  password?: string | null;
  // homework only
  allowLateSubmission?: boolean;
  createdAt: string;
  updatedAt: string;
  questionCount: number;
  totalPoints: number;
  submittedCount: number;
  pendingGradingCount: number;
}

export interface AssessmentQuestion {
  questionId: string;
  order: number;
  maxPoints: number;
  type: QuestionType;
  name: string;
  choices: string[] | null;
  imageKey?: string | null;
  choiceImages?: (string | null)[] | null;
  correctAnswer: string | null;
}

export type AdminAssessmentDetail = Omit<
  AdminAssessment,
  "questionCount" | "totalPoints" | "submittedCount" | "pendingGradingCount"
> & {
  courseName: string | null;
  questions: AssessmentQuestion[];
  hasAttempts: boolean;
};

export interface AssessmentPayload {
  name?: string;
  isVisible?: boolean;
  showGrades?: boolean;
  closeAt?: string | null;
  openAt?: string | null;
  duration?: number;
  password?: string | null;
  allowLateSubmission?: boolean;
}

export type SubmissionStatus = "in_progress" | "pending_grading" | "graded";

export interface SubmissionRow {
  attemptId: string;
  studentId: string;
  studentName: string;
  studentPhone: string;
  startedAt: string;
  submittedAt: string | null;
  totalGrade: number | null;
  maxTotal: number;
  status: SubmissionStatus;
  isLate: boolean;
}

interface SubmissionAnswer {
  questionId: string;
  order: number;
  type: QuestionType;
  name: string;
  choices: string[] | null;
  imageKey?: string | null;
  choiceImages?: (string | null)[] | null;
  correctAnswer: string | null;
  maxPoints: number;
  answer: string | null;
  grade: number | null;
  feedback: string | null;
  autoGraded: boolean;
}

export interface SubmissionDetail {
  attemptId: string;
  student: { id: string; name: string; phone: string };
  startedAt: string;
  submittedAt: string | null;
  totalGrade: number | null;
  maxTotal: number;
  status: SubmissionStatus;
  isLate: boolean;
  answers: SubmissionAnswer[];
}

export async function fetchCourseAssessments(kind: AssessmentKind, courseId: string) {
  return apiFetch<AdminAssessment[]>(`/courses/${courseId}${base(kind)}`);
}

export async function createAssessment(kind: AssessmentKind, courseId: string, payload: AssessmentPayload) {
  return apiFetch<AdminAssessment>(`/courses/${courseId}${base(kind)}`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateAssessment(kind: AssessmentKind, id: string, payload: AssessmentPayload) {
  return apiFetch<AdminAssessmentDetail>(`${base(kind)}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function deleteAssessment(kind: AssessmentKind, id: string) {
  return apiFetch<{ id: string }>(`${base(kind)}/${id}`, { method: "DELETE" });
}

export async function fetchAssessment(kind: AssessmentKind, id: string) {
  return apiFetch<AdminAssessmentDetail>(`${base(kind)}/${id}`);
}

export async function setAssessmentQuestions(
  kind: AssessmentKind,
  id: string,
  questions: { questionId: string; order: number; maxPoints: number }[]
) {
  return apiFetch<AdminAssessmentDetail>(`${base(kind)}/${id}/questions`, {
    method: "PUT",
    body: JSON.stringify({ questions }),
  });
}

export async function fetchSubmissions(kind: AssessmentKind, id: string) {
  return apiFetch<SubmissionRow[]>(`${base(kind)}/${id}/submissions`);
}

export async function fetchSubmission(kind: AssessmentKind, id: string, attemptId: string) {
  return apiFetch<SubmissionDetail>(`${base(kind)}/${id}/submissions/${attemptId}`);
}

export async function saveGrades(
  kind: AssessmentKind,
  id: string,
  attemptId: string,
  grades: { questionId: string; grade: number; feedback?: string | null }[]
) {
  return apiFetch<SubmissionDetail>(`${base(kind)}/${id}/submissions/${attemptId}/grades`, {
    method: "PATCH",
    body: JSON.stringify({ grades }),
  });
}
