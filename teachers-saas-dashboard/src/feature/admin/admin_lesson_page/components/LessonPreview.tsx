"use client";

import { CircleCheck } from "lucide-react";
import EmptyState from "@/core/components/EmptyState";
import NoLessons from "@/core/components/illustrations/NoLessons";
import { courseColor } from "@/core/utils/courseColor";
import type { LessonMiniQuizQuestion, LessonSections } from "@/core/models/types";
import { useTranslations } from "@/i18n/use-translations";
import LessonSectionsPreview, { hasPreviewSections } from "./LessonSectionsPreview";

function MiniQuizPreview({ questions }: { questions: LessonMiniQuizQuestion[] }) {
  const t = useTranslations().admin.lessonEditor.preview;
  if (questions.length === 0) return null;
  return (
    <section className="mt-6 rounded-card border border-hairline bg-slate-50/80 p-4 sm:p-5 dark:border-hairline dark:bg-slate-800/60">
      <h2 className="flex items-center gap-2 border-b border-hairline pb-3 text-sm font-medium text-primary-darkest dark:border-hairline dark:text-blue-200">
        <CircleCheck aria-hidden="true" className="h-4 w-4 text-stats-success dark:text-emerald-300" />
        {t.quizTitle}
      </h2>
      {questions.map((q, qi) => (
        <div key={q.id} className="mt-4 rounded-xl border border-hairline bg-white p-4 dark:border-hairline dark:bg-slate-900">
          <p dir="auto" className="text-sm font-semibold leading-5 text-primary-darkest dark:text-blue-200">
            {qi + 1}. {q.name || "…"}
          </p>
          <ul className="mt-2 flex flex-col gap-2">
            {q.choices.map((choice, i) => {
              const right = !!choice && choice === q.correctAnswer;
              return (
                <li
                  key={`${i}-${choice}`}
                  className={`flex min-h-[38px] items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                    right
                      ? "border-stats-success bg-stats-success-light text-stats-success dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                      : "border-hairline bg-white text-primary-darkest dark:border-hairline dark:bg-slate-900 dark:text-slate-100"
                  }`}
                >
                  <span dir="auto" className="min-w-0 flex-1 break-words">{choice || "…"}</span>
                  {right ? <span className="shrink-0 rounded-full bg-white/70 px-2 py-0.5 text-xs font-medium dark:bg-slate-900/60">{t.correct}</span> : null}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}

/** Student-facing rendering of the editor's unsaved state. */
export default function LessonPreview({
  name,
  order,
  courseId,
  sections,
  miniQuiz,
}: {
  name: string;
  order: number;
  courseId: string;
  sections: LessonSections;
  miniQuiz: LessonMiniQuizQuestion[];
}) {
  const t = useTranslations().admin.lessonEditor.preview;
  const c = courseColor(courseId);
  const has = hasPreviewSections(sections);

  return (
    <article className="rounded-panel border border-hairline bg-white p-4 shadow-card sm:p-5 dark:border-hairline dark:bg-slate-900">
      <header className={`rounded-card bg-gradient-to-br ${c.from} ${c.to} p-4 text-white`}>
        <span className="text-xs font-semibold text-white/80">{t.lessonNumber.replace("{n}", String(order))}</span>
        <h1 dir="auto" className="mt-1 break-words text-lg font-medium leading-6">{name || "…"}</h1>
      </header>
      <div className="pt-5">
        {has ? (
          <LessonSectionsPreview sections={sections} />
        ) : (
          <EmptyState icon={CircleCheck} illustration={<NoLessons />} title={t.empty} />
        )}
        <MiniQuizPreview questions={miniQuiz} />
      </div>
    </article>
  );
}
