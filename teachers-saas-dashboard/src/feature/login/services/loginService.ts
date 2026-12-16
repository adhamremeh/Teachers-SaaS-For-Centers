import { apiFetch } from "@/core/services/api";

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  role: "student" | "teacher";
  level: string | null;
}

export async function loginTeacher(phone: string, password: string) {
  return apiFetch<{ user: AuthUser }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ phone, password }),
  });
}

export async function logoutTeacher() {
  return apiFetch<{ message: string }>("/auth/logout", {
    method: "POST",
  });
}

export async function getCurrentTeacher() {
  return apiFetch<{ user: AuthUser }>("/auth/me");
}
