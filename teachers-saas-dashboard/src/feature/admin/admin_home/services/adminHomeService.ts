import { apiFetch } from "@/core/services/api";
import type { Course, CourseEnrollmentRow, Lesson, Level, Student } from "@/core/models/types";
import type { AuthUser } from "@/feature/login/services/loginService";

export async function fetchAdminCourses(params?: { page?: number; limit?: number; search?: string; level?: string }) {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.search) query.set("search", params.search);
  if (params?.level) query.set("level", params.level);
  const qs = query.toString();
  return apiFetch<Course[]>(`/courses${qs ? `?${qs}` : ""}`);
}

export async function createCourse(payload: { name: string; level: string; description: string }) {
  return apiFetch<Course>("/courses", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateCourse(
  courseId: string,
  payload: { name?: string; level?: string; description?: string }
) {
  return apiFetch<Course>(`/courses/${courseId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function deleteCourse(courseId: string) {
  return apiFetch<{ id: string }>(`/courses/${courseId}`, {
    method: "DELETE",
  });
}

export async function fetchAdminStudents(params?: {
  page?: number;
  limit?: number;
  search?: string;
  level?: string;
  levelId?: string;
  courseId?: string; // course uuid, or "none"
  status?: "active" | "blocked";
}) {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.search) query.set("search", params.search);
  if (params?.level) query.set("level", params.level);
  if (params?.levelId) query.set("levelId", params.levelId);
  if (params?.courseId) query.set("courseId", params.courseId);
  if (params?.status) query.set("status", params.status);
  const qs = query.toString();
  return apiFetch<Student[]>(`/students${qs ? `?${qs}` : ""}`);
}

export async function createStudentAccount(payload: {
  name: string;
  phone: string;
  email?: string | null;
  level?: string | null;
  password: string;
}) {
  return apiFetch<{
    user: Student;
    autoEnrolledCourses?: Array<{ id: string; name: string }>;
  }>("/auth/signup", {
    method: "POST",
    body: JSON.stringify({
      ...payload,
      email: payload.email?.trim() ? payload.email.trim() : null,
      level: payload.level?.trim() ? payload.level.trim() : null,
      role: "student",
    }),
  });
}

export async function resetUserPassword(payload: { userId: string; newPassword: string }) {
  return apiFetch<{ message: string }>("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateStudentAccount(
  studentId: string,
  data: { name: string; phone: string; level: string | null }
) {
  return apiFetch<Student>(`/students/${studentId}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteStudentAccount(studentId: string) {
  return apiFetch<{ id: string }>(`/students/${studentId}`, {
    method: "DELETE",
  });
}


export async function fetchCourseStudentsCount(courseId: string) {
  return apiFetch<CourseEnrollmentRow[]>(`/courses/${courseId}/students`);
}

export async function fetchCourseLessonsList(courseId: string) {
  return apiFetch<Lesson[]>(`/courses/${courseId}/lessons`);
}

export async function blockStudent(id: string) {
  return apiFetch<Student>(`/students/${id}/block`, { method: "POST" });
}

export async function unblockStudent(id: string) {
  return apiFetch<Student>(`/students/${id}/unblock`, { method: "POST" });
}

export async function fetchLevels() {
  return apiFetch<Level[]>("/levels");
}

export async function createLevel(payload: { nameEn: string; nameAr: string; order: number }) {
  return apiFetch<Level>("/levels", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateLevel(
  levelId: string,
  payload: { nameEn?: string; nameAr?: string; order?: number }
) {
  return apiFetch<Level>(`/levels/${levelId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function deleteLevel(levelId: string) {
  return apiFetch<{ id: string }>(`/levels/${levelId}`, {
    method: "DELETE",
  });
}

export async function updateTeacherProfile(payload: {
  name?: string;
  phone?: string;
  email?: string | null;
}) {
  return apiFetch<{ user: AuthUser }>("/auth/profile", {
    method: "PATCH",
    body: JSON.stringify({
      ...payload,
      email: payload.email?.trim() ? payload.email.trim() : null,
    }),
  });
}

export async function changeTeacherPassword(payload: {
  currentPassword: string;
  newPassword: string;
}) {
  return apiFetch<{ message: string }>("/auth/change-password", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function createTeacherAccount(payload: {
  name: string;
  phone: string;
  email?: string | null;
  password: string;
}) {
  return apiFetch<{ user: AuthUser }>("/auth/signup", {
    method: "POST",
    body: JSON.stringify({
      ...payload,
      email: payload.email?.trim() ? payload.email.trim() : null,
      role: "teacher",
    }),
  });
}

export function getLocalizedLevelLabel(
  rawLevel: string | null | undefined,
  levels: Level[],
  locale: string
): string {
  if (!rawLevel) return "";
  const normalized = rawLevel.trim().toLowerCase();
  const match = levels.find(
    (lvl) =>
      lvl.nameEn.trim().toLowerCase() === normalized ||
      lvl.nameAr.trim().toLowerCase() === normalized
  );
  if (!match) return rawLevel;
  return locale === "ar" ? match.nameAr : match.nameEn;
}

export type PlatformStatistics = {
  completion: { submitted: number; expected: number; percent: number };
  pendingGrading: { total: number; quizzes: number; homeworks: number };
};

export async function fetchPlatformStatistics() {
  return apiFetch<PlatformStatistics>("/statistics");
}

export type StaffMember = AuthUser & { isOwner: boolean };

export async function fetchStaff() {
  return apiFetch<StaffMember[]>("/auth/staff");
}

export async function deleteStaff(id: string) {
  return apiFetch<{ id: string }>(`/auth/staff/${id}`, { method: "DELETE" });
}
