// ==========================================
// Lesson & Section Models
// ==========================================

type LessonContentType =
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
interface LessonSection {
  title: string;
  content?: LessonContentItem | LessonContentItem[] | string;
  materials?: LessonMaterial[];
  subsections?: Record<string, LessonSection>;
  [key: string]: unknown;
}

export type LessonSections = Record<string, LessonSection>;
