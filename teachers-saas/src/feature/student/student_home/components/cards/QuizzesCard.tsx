"use client";

import { ArrowRight, Clock3, LockKeyhole } from "lucide-react";
import { formatDateTime, type MyStatus, type StudentAssessment } from "../../services/assessmentService";
import { fmt, plural, useLocale, useTranslations } from "@/i18n/use-translations";

const UI: Record<MyStatus, { pill: "available" | "inProgress" | "awaitingGrading" | "submitted" | "graded" | "upcoming" | "closed"; button: "enter" | "continue" | "viewResult" | "opens" | "closed" }> = {
    open: { pill: "available", button: "enter" },
    in_progress: { pill: "inProgress", button: "continue" },
    awaiting_grading: { pill: "awaitingGrading", button: "viewResult" },
    submitted: { pill: "submitted", button: "viewResult" },
    graded: { pill: "graded", button: "viewResult" },
    upcoming: { pill: "upcoming", button: "opens" },
    closed: { pill: "closed", button: "closed" },
};

export default function QuizzesCard({
    quiz,
    onEnter,
}: {
    quiz: StudentAssessment;
    onEnter?: (quizId: string) => void;
}) {
    const t = useTranslations();
    const locale = useLocale();
    const q = t.quizzes;
    const ui = UI[quiz.myStatus];
    const isAvailable = quiz.myStatus !== "upcoming" && quiz.myStatus !== "closed";
    const buttonLabel = quiz.myStatus === "upcoming"
        ? fmt(q.opens, { date: formatDateTime(quiz.openAt, locale, t.common.noDeadline, t.common.deadlineUnavailable) })
        : q[ui.button === "opens" ? "closed" : ui.button];

    return (
        <article className="w-full rounded-[30px] border border-slate-300 bg-white p-5 shadow-card sm:p-6 dark:border-hairline dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {quiz.courseName} • {quiz.courseLevel}
                </p>
                <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${isAvailable
                        ? "bg-primary-fill text-primary-dark dark:bg-primary/20 dark:text-blue-300"
                        : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                        }`}
                >
                    {q[ui.pill]}
                </span>
            </div>

            <h2 className="mt-3 text-lg font-medium leading-snug text-slate-950 sm:text-xl dark:text-white">
                {quiz.name}
            </h2>

            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                <div className="flex h-13 flex-1 items-center gap-2 rounded-card border border-primary-border bg-primary-bg/70 px-3 dark:border-primary/30 dark:bg-primary/10">
                    <Clock3 aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
                    <div>
                        <p className="text-xs font-medium text-primary dark:text-blue-300">{q.timer}</p>
                        <p className="text-xs font-medium text-primary-dark dark:text-blue-200">
                            {fmt(q.minutes, { n: quiz.duration ?? 0 })}
                        </p>
                    </div>
                </div>

                <div className="flex h-13 flex-1 items-center gap-2 rounded-card border border-amber-200 bg-amber-50/70 px-3 dark:border-amber-900/60 dark:bg-amber-950/30">
                    <LockKeyhole aria-hidden="true" className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                    <div>
                        <p className="text-xs font-medium text-amber-600 dark:text-amber-400">{q.access}</p>
                        <p className="text-xs text-amber-900 dark:text-amber-200">
                            {quiz.requiresPassword ? q.required : q.notRequired}
                        </p>
                    </div>
                </div>
            </div>

            <div className="mt-5 border-t border-hairline pt-4 dark:border-hairline">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        {plural(q, "question", quiz.questionCount, locale)}
                    </p>
                    <button
                        type="button"
                        disabled={!isAvailable}
                        onClick={() => onEnter?.(quiz.id)}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 dark:focus-visible:ring-offset-slate-900 dark:disabled:bg-slate-700"
                    >
                        {buttonLabel}
                        <ArrowRight aria-hidden="true" className="h-4 w-4 rtl:rotate-180" />
                    </button>
                </div>
            </div>
        </article>
    );
}
