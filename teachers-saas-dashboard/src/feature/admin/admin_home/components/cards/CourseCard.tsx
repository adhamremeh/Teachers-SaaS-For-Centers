import Link from "next/link";
import { ArrowRight, BookOpen, Pencil, Trash2, Users } from "lucide-react";
import type { Course, Level } from "@/core/models/types";
import StatusBadge from "@/core/components/StatusBadge";
import { useTranslations } from "@/i18n/use-translations";
import { getLocalizedLevelLabel } from "../../services/adminHomeService";

type CourseCardProps = {
  course: Course;
  locale: string;
  levels?: Level[];
  lessonsCount?: number;
  studentsCount?: number;
  onEdit: (course: Course) => void;
  onDelete: (course: Course) => void;
};

export default function CourseCard({
  course,
  locale,
  levels = [],
  lessonsCount = 0,
  studentsCount = 0,
  onEdit,
  onDelete,
}: CourseCardProps) {
  const t = useTranslations();
  const displayLevel = getLocalizedLevelLabel(course.level, levels, locale);

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-panel border border-hairline bg-white shadow-card transition-colors duration-300 hover:border-primary/40 hover:shadow-[0_18px_40px_-15px_rgba(21,93,252,0.18)] dark:border-hairline dark:bg-slate-900 dark:hover:border-primary/50 dark:hover:shadow-[0_18px_40px_-15px_rgba(21,93,252,0.28)]">
      {/* Subtle top brand accent bar */}
      <div className="h-1.5 w-full bg-primary" />

      <div className="flex flex-1 flex-col justify-between gap-5 p-5 sm:p-6">
        <div className="flex flex-col gap-3.5">
          <div className="flex items-start justify-between gap-2">
            <StatusBadge variant="course" label={displayLevel} />
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onEdit(course)}
                className="rounded-xl border border-hairline bg-slate-50/80 p-2 text-slate-500 transition-colors hover:cursor-pointer active:scale-95 hover:border-primary-border hover:bg-primary-light hover:text-primary dark:border-hairline dark:bg-slate-800 dark:text-slate-400 dark:hover:border-primary/40 dark:hover:bg-primary/20 dark:hover:text-blue-400"
                aria-label={t.common.edit}
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(course)}
                className="rounded-xl border border-hairline bg-slate-50/80 p-2 text-slate-500 transition-colors hover:cursor-pointer active:scale-95 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-hairline dark:bg-slate-800 dark:text-slate-400 dark:hover:border-rose-900 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                aria-label={t.common.delete}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <h2 dir="auto" className="text-lg font-medium leading-snug text-slate-900 transition-colors group-hover:text-primary dark:text-white dark:group-hover:text-blue-400">
              {course.name}
            </h2>
            <p dir="auto" className="line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {course.description || "—"}
            </p>
          </div>

          <div className="mt-1 grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2.5 rounded-card border border-primary-border/80 bg-primary-bg/70 p-3 dark:border-primary/25 dark:bg-primary/10">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-xs dark:bg-slate-800 dark:text-blue-400">
                <BookOpen className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.admin.courses.lessonsCount}
                </p>
                <p className="bidi-numeric text-sm font-medium text-primary-dark dark:text-blue-300">
                  {lessonsCount}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-card border border-hairline bg-slate-50/80 p-3 dark:border-hairline dark:bg-slate-800/60">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-raised text-ink-2">
                <Users className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.admin.courses.studentsCount}
                </p>
                <p className="bidi-numeric text-sm font-medium text-slate-800 dark:text-slate-200">
                  {studentsCount}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-hairline pt-4 dark:border-hairline">
          <Link
            href={`/${locale}/admin/course/${course.id}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-medium text-white transition-colors duration-300 "
          >
            <span>{t.admin.courses.manageCourse}</span>
            <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}
