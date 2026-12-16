import { apiFetch } from "@/core/services/api";

export type QuestionType = "mcq" | "trueFalse" | "complete" | "essay";

export interface BankQuestion {
  id: string;
  type: QuestionType;
  name: string;
  choices: string[] | null;
  correctAnswer: string | null;
  imageKey?: string | null;
  choiceImages?: (string | null)[] | null;
  usageCount?: number;
  createdAt: string;
  updatedAt: string;
}

interface QuestionPayload {
  type: QuestionType;
  name: string;
  choices?: string[] | null;
  correctAnswer?: string | null;
  imageKey?: string | null;
  choiceImages?: (string | null)[] | null;
}

export async function fetchQuestions(params?: {
  search?: string;
  type?: QuestionType | "";
  page?: number;
  limit?: number;
}) {
  const query = new URLSearchParams();
  if (params?.search) query.set("search", params.search);
  if (params?.type) query.set("type", params.type);
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  const qs = query.toString();
  return apiFetch<BankQuestion[]>(`/questions${qs ? `?${qs}` : ""}`);
}

export async function createQuestion(payload: QuestionPayload) {
  return apiFetch<BankQuestion>("/questions", { method: "POST", body: JSON.stringify(payload) });
}

export async function updateQuestion(id: string, payload: Partial<QuestionPayload>) {
  return apiFetch<BankQuestion>(`/questions/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
}

export async function deleteQuestion(id: string) {
  return apiFetch<{ id: string }>(`/questions/${id}`, { method: "DELETE" });
}
