import type { Lesson, LessonContentItem, LessonSection } from "@/core/models/types";

type LessonContentCounts = { videos: number; files: number; other: number; materials: number; quiz: number };

function walk(sections: Record<string, LessonSection> | undefined, c: LessonContentCounts) {
  for (const sec of Object.values(sections ?? {})) {
    if (!sec || typeof sec !== "object") continue;
    const content = sec.content;
    const items: (LessonContentItem | string)[] = Array.isArray(content) ? content : content ? [content] : [];
    for (const item of items) {
      const type = typeof item === "string" ? "other" : item?.type;
      if (type === "video") c.videos++;
      else if (type === "file" || type === "material") c.files++;
      else c.other++;
    }
    c.materials += Array.isArray(sec.materials) ? sec.materials.length : 0;
    walk(sec.subsections, c);
  }
}

/** Counts what a teacher put in a lesson, from data the lessons list already returns. */
export function lessonContentCounts(lesson: Lesson): LessonContentCounts {
  const c: LessonContentCounts = { videos: 0, files: 0, other: 0, materials: 0, quiz: lesson.miniQuiz?.length ?? 0 };
  walk(lesson.sections, c);
  return c;
}
