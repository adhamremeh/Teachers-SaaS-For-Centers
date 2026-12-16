import { apiFetch } from "@/core/services/api";
import type { Course, CourseEnrollmentRow, Lesson, Student } from "@/core/models/types";

export async function fetchCourseDetails(courseId: string) {
  return apiFetch<Course>(`/courses/${courseId}`);
}

export async function updateCourseDetails(
  courseId: string,
  payload: { name?: string; level?: string; description?: string }
) {
  return apiFetch<Course>(`/courses/${courseId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function fetchCourseLessons(courseId: string) {
  return apiFetch<Lesson[]>(`/courses/${courseId}/lessons`);
}

export async function createLessonInCourse(
  courseId: string,
  payload: { name: string; order: number; isVisible: boolean }
) {
  return apiFetch<Lesson>(`/courses/${courseId}/lessons`, {
    method: "POST",
    body: JSON.stringify({ ...payload, sections: {} }),
  });
}

export async function deleteLessonFromCourse(lessonId: string) {
  return apiFetch<{ id: string }>(`/lessons/${lessonId}`, {
    method: "DELETE",
  });
}

export async function fetchCourseEnrolledStudents(courseId: string) {
  return apiFetch<CourseEnrollmentRow[]>(`/courses/${courseId}/students`);
}

/** One page of students matching `search` (name, email or phone). */
export async function searchStudentsForEnroll({ search, page }: { search: string; page: number }) {
  return apiFetch<Student[]>(`/students?limit=20&page=${page}${search ? `&search=${encodeURIComponent(search)}` : ""}`);
}

export async function enrollStudentToCourse(courseId: string, studentId: string) {
  return apiFetch(`/courses/${courseId}/enroll`, {
    method: "POST",
    body: JSON.stringify({ studentId }),
  });
}

export async function unenrollStudentFromCourse(courseId: string, studentId: string) {
  return apiFetch(`/courses/${courseId}/enroll/${studentId}`, {
    method: "DELETE",
  });
}
