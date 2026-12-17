// ==========================================
// User & Role Models
// ==========================================

export interface Level {
  id: string;
  nameEn: string;
  nameAr: string;
  order: number;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface Student {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  role?: "student" | "teacher" | "assistant" | "center";
  level: string | null;
  blockedAt?: string | null;
  /** Center view only: teachers the student is linked to. */
  teachers?: { id: string; name: string }[];
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

// ==========================================
// Course & Enrollment Models
// ==========================================

export interface Course {
  id: string;
  name: string;
  level: string;
  description: string;
  teacherId?: string;
  teacherName?: string | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface CourseEnrollmentRow {
  enrollmentId: string;
  studentId: string;
  name: string;
  email: string | null;
  phone: string;
  level: string | null;
  completedLessons: string[];
  enrolledAt: string | Date;
}

// ==========================================
// Lesson & Section Models
// ==========================================

export type LessonContentType =
  | "summary"
  | "video"
  | "file"
  | "image"
  | "audio"
  | "link"
  | "richText"
  | "material";

interface LessonMaterial {
  id: string;
  name: string;
  url: string;
  size_bytes?: number;
  mime_type?: string;
  uploaded_at?: string | Date;
}

export interface LessonContentItem {
  id?: string;
  type: LessonContentType;
  title?: string;
  url?: string;
  text?: string;
  material_id?: string;
  material?: LessonMaterial;
  metadata?: Record<string, unknown>;
}

/**
 * Recursive section structure for JSONB storage.
 * Supports arbitrary nested maps with titles, content, materials, and subsections.
 */
export interface LessonSection {
  title: string;
  content?: LessonContentItem | LessonContentItem[] | string;
  materials?: LessonMaterial[];
  subsections?: Record<string, LessonSection>;
  [key: string]: unknown;
}

export type LessonSections = Record<string, LessonSection>;

export interface LessonMiniQuizQuestion {
  id: string;
  type: "mcq" | "trueFalse";
  name: string;
  choices: string[];
  correctAnswer: string;
}

export interface Lesson {
  id: string;
  courseId?: string;
  course_id?: string;
  order: number;
  name: string;
  isVisible?: boolean;
  is_visible?: boolean;
  sections: LessonSections;
  miniQuiz?: LessonMiniQuizQuestion[];
  createdAt?: string | Date;
  updatedAt?: string | Date;
}
