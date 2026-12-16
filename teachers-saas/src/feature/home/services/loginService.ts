import { apiFetch } from "@/core/services/api";

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  role: "student" | "teacher";
  level: string | null;
}

const CACHE_KEY = "student_profile";

export function cacheUser(u: Pick<AuthUser, "name" | "level">) {
  localStorage.setItem(CACHE_KEY, JSON.stringify({ name: u.name, level: u.level }));
}

export function readCachedUser(): Pick<AuthUser, "name" | "level"> | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null");
  } catch {
    return null;
  }
}

export function clearCachedUser() {
  localStorage.removeItem(CACHE_KEY);
}

export async function loginStudent(phone: string, password: string): Promise<AuthUser> {
  const { user } = await apiFetch<{ user: AuthUser }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ phone, password }),
  });
  if (user.role !== "student") {
    await apiFetch("/auth/logout", { method: "POST" }).catch(() => {});
    throw new Error("This login is for students only.");
  }
  cacheUser(user);
  return user;
}

export async function logoutStudent(): Promise<void> {
  await apiFetch("/auth/logout", { method: "POST" });
}

export async function getCurrentUser(): Promise<AuthUser> {
  const { user } = await apiFetch<{ user: AuthUser }>("/auth/me");
  return user;
}
