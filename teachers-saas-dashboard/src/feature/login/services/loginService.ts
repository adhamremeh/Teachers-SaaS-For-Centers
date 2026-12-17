import { apiFetch } from "@/core/services/api";

export type UserRole = "student" | "teacher" | "assistant" | "center";
export const DASHBOARD_ROLES: UserRole[] = ["teacher", "assistant", "center"];

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  role: UserRole;
  level: string | null;
  blockedAt?: string | null;
  /** Teacher whose space a teacher/assistant is working in. */
  teacherId?: string | null;
  /** Assistant only: the teachers they work for. */
  teachers?: { id: string; name: string }[];
}

/** First page of each role. */
export function homeTabFor(role: UserRole | undefined) {
  return role === "center" ? "overview" : "courses";
}

export async function loginTeacher(phone: string, password: string) {
  clearCurrentUser();
  return apiFetch<{ user: AuthUser }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ phone, password }),
  });
}

export async function logoutTeacher() {
  clearCurrentUser();
  return apiFetch<{ message: string }>("/auth/logout", {
    method: "POST",
  });
}

export async function getCurrentTeacher() {
  return apiFetch<{ user: AuthUser }>("/auth/me");
}

// One /auth/me per page load, shared by the header and the page.
let currentUser: Promise<AuthUser | null> | null = null;

export function loadCurrentUser() {
  currentUser ??= getCurrentTeacher()
    .then((r) => r.data.user)
    .catch(() => {
      currentUser = null;
      return null;
    });
  return currentUser;
}

export function clearCurrentUser() {
  currentUser = null;
}
