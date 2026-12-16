import { apiFetch } from "@/core/services/api";
import type { LessonSections } from "@/core/models/types";

export interface StudentLesson {
  id: string;
  courseId: string;
  order: number;
  name: string;
  isCompleted: boolean;
  createdAt: string;
  contentTypes: string[];
  hasMiniQuiz: boolean;
  courseName: string;
  courseLevel: string;
}

export interface MiniQuizQuestion {
  id: string;
  type: "mcq" | "trueFalse";
  name: string;
  choices: string[];
  correctAnswer: string;
}

export interface StudentLessonDetail {
  id: string;
  courseId: string;
  order: number;
  name: string;
  isCompleted: boolean;
  sections: LessonSections;
  miniQuiz: MiniQuizQuestion[];
}

// Student sees only enrolled courses; fetch lessons of each.
export async function fetchStudentLessons(): Promise<StudentLesson[]> {
  const courses = await apiFetch<{ id: string; name: string; level: string }[]>("/courses");
  const lists = await Promise.all(
    courses.map(async (c) => {
      const items = await apiFetch<Omit<StudentLesson, "courseName" | "courseLevel">[]>(`/courses/${c.id}/lessons`);
      return items.map((l) => ({ ...l, courseName: c.name, courseLevel: c.level }));
    })
  );
  return lists.flat();
}

export const fetchLesson = (id: string) => apiFetch<StudentLessonDetail>(`/lessons/${id}`);

export const markLessonCompleted = (id: string) =>
  apiFetch<{ lessonId: string; completedLessons: string[] }>(`/lessons/${id}/complete`, { method: "POST" });

/** Resolves a MinIO key to a presigned URL (expires after ~15 min). */
export async function getDownloadUrl(fileKey: string): Promise<string> {
  const res = await apiFetch<{ downloadUrl: string }>(`/files/download-url?fileKey=${encodeURIComponent(fileKey)}`);
  return res.downloadUrl;
}
