import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CircleHelp, EyeOff, FileText, Layers, PlayCircle, Trash2 } from "lucide-react";
import VisibilitySwitch from "@/core/components/VisibilitySwitch";
import type { Lesson } from "@/core/models/types";
import { lessonContentCounts } from "@/feature/admin/admin_course_page/utils/lessonContent";
import { useTranslations } from "@/i18n/use-translations";

type LessonCardProps = {
  lesson: Lesson;
  courseId?: string; // kept for callers; tile uses the primary gradient
  courseName?: string;
  locale: string;
  onDelete?: (lesson: Lesson) => void;
  onToggleVisible?: (lesson: Lesson) => Promise<void>;
};

export default function LessonCard({
  lesson,
  courseName,
  locale,
  onDelete,
  onToggleVisible,
}: LessonCardProps) {
  const t = useTranslations();
  const l = t.admin.lessons;
  const [toggling, setToggling] = useState(false);
  const visible = lesson.isVisible ?? lesson.is_visible ?? true;
  const sectionsCount = lesson.sections ? Object.keys(lesson.sections).length : 0;
  const counts = lessonContentCounts(lesson);
  const files = counts.files + counts.materials;
  const empty = sectionsCount === 0 && counts.videos + files + counts.other + counts.quiz === 0;
  const href = `/${locale}/admin/lesson/${lesson.id}`;
  const updated = lesson.updatedAt ? new Date(lesson.updatedAt) : null;
  const metas = [
    { n: counts.videos, icon: PlayCircle, text: l.countVideos },
    { n: files, icon: FileText, text: l.countFiles },
    { n: counts.quiz, icon: CircleHelp, text: l.countQuestions },
    { n: sectionsCount, icon: Layers, text: l.countSections },
  ].filter((m) => m.n > 0);

  return (
    <article className="group flex flex-col gap-3 rounded-panel border border-hairline bg-white p-4 shadow-card transition-[border-color,box-shadow] duration-300 hover:border-primary/35 hover:shadow-float dark:border-hairline dark:bg-slate-900 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
      <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-medium text-white shadow-card`}>
          <span className="bidi-numeric">#{lesson.order}</span>
        </div>

        <div className={`flex min-w-0 flex-1 flex-col gap-1.5 ${visible ? "" : "opacity-70"}`}>
          <div className="flex min-w-0 items-center gap-2">
            <h3 className="min-w-0 truncate text-base font-medium text-slate-900 dark:text-white">
              <Link dir="auto" href={href} className="hover:underline focus-visible:underline">
                {lesson.name}
              </Link>
            </h3>
            {!visible ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <EyeOff aria-hidden="true" className="h-3 w-3" />
                {l.hiddenChip}
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            {courseName ? (
              <span className="max-w-full truncate rounded-full bg-primary-fill px-2.5 py-0.5 font-medium text-primary-dark dark:bg-primary/20 dark:text-blue-300">
                {courseName}
              </span>
            ) : null}
            {empty ? (
              <span className="font-semibold text-amber-700 dark:text-amber-300">{l.emptyLessonHint}</span>
            ) : (
              metas.map((m) => (
                <span key={m.text} className="inline-flex items-center gap-1">
                  <m.icon aria-hidden="true" className="h-3.5 w-3.5 text-primary dark:text-blue-400" />
                  <span className="bidi-numeric">{m.text.replace("{n}", String(m.n))}</span>
                </span>
              ))
            )}
            {updated && !Number.isNaN(updated.getTime()) ? (
              <span>{l.updatedOn.replace("{date}", updated.toLocaleDateString(locale))}</span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-hairline pt-3 dark:border-hairline sm:shrink-0 sm:border-t-0 sm:pt-0">
        {onToggleVisible ? (
          <VisibilitySwitch
            checked={visible}
            busy={toggling}
            onToggle={async () => {
              setToggling(true);
              try {
                await onToggleVisible(lesson);
              } finally {
                setToggling(false);
              }
            }}
          />
        ) : null}
        <span className="flex-1 sm:hidden" />
        {onDelete ? (
          <button
            type="button"
            onClick={() => onDelete(lesson)}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-hairline bg-slate-50 text-slate-500 transition-colors hover:cursor-pointer active:scale-95 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 md:h-auto md:w-auto md:p-2.5 dark:border-hairline dark:bg-slate-800 dark:text-slate-400 dark:hover:border-rose-900 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
            aria-label={t.common.delete}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        ) : null}
        <Link
          href={href}
          className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-medium text-white transition-shadow duration-300 sm:flex-none"
        >
          <span>{l.manageLesson}</span>
          <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
