import { apiFetch } from "@/core/services/api";

export interface RecentResult {
  id: string;
  kind: "quiz" | "homework";
  name: string;
  courseName: string;
  submittedAt: string;
  totalGrade: number;
  maxTotal: number;
  percent: number;
}

export interface UpcomingItem {
  id: string;
  kind: "quiz" | "homework";
  name: string;
  courseName: string;
  openAt: string | null;
  closeAt: string | null;
  status: "upcoming" | "in_progress" | "open";
}

export interface MyStatistics {
  lessons: { completed: number; total: number; percent: number };
  homework: { percent: number | null; gradedCount: number };
  quizzes: { percent: number | null; gradedCount: number };
  recentResults: RecentResult[];
  upcoming: UpcomingItem[];
}

export const fetchMyStatistics = () => apiFetch<MyStatistics>("/statistics/me");
