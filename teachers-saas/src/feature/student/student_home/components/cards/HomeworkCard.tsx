"use client";

import { ArrowRight, CalendarDays, CircleHelp } from "lucide-react";

import { formatDateTime, type MyStatus, type StudentAssessment } from "../../services/assessmentService";
import { useLocale, useTranslations } from "@/i18n/use-translations";

const BUTTON: Record<MyStatus, "start" | "continue" | "viewResult" | "closed"> = {
    open: "start",
    in_progress: "continue",
    awaiting_grading: "viewResult",
    submitted: "viewResult",
    graded: "viewResult",
    upcoming: "closed",
    closed: "closed",
};

export default function HomeworkCard({
    homework,
    onStartSolving,
}: {
    homework: StudentAssessment;
    onStartSolving?: (homeworkId: string) => void;
}) {
    const t = useTranslations();
    const locale = useLocale();
    const formattedDueDate = formatDateTime(homework.closeAt, locale, t.common.noDeadline, t.common.deadlineUnavailable);
    const closed = homework.myStatus === "closed" || homework.myStatus === "upcoming";

    return (
        <article className="w-full rounded-panel border border-hairline bg-white p-5 shadow-card sm:p-6 dark:border-hairline dark:bg-slate-900">
            <h2 className="text-lg font-medium leading-snug text-slate-950 sm:text-xl dark:text-white">
                {homework.name}
            </h2>

            <div className="mt-5 grid gap-3 rounded-panel border border-hairline bg-slate-50 p-4 sm:grid-cols-2 dark:border-hairline dark:bg-slate-800/60">
                <div className="flex min-w-0 items-center gap-3">
                    <CalendarDays aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
                    <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.homework.dueDate}</p>
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{formattedDueDate}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <CircleHelp aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
                    <div>
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.homework.lateSubmission}</p>
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {homework.allowLateSubmission ? t.homework.allowed : t.homework.notAllowed}
                        </p>
                    </div>
                </div>
            </div>

            {onStartSolving ? (
                <div className="mt-5 flex justify-end border-t border-hairline pt-4 dark:border-hairline">
                    <button
                        type="button"
                        disabled={closed}
                        onClick={() => onStartSolving(homework.id)}
                        className="cursor-pointer disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-700 inline-flex items-center gap-2 rounded-card bg-primary px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
                    >
                        {t.homework[BUTTON[homework.myStatus]]}
                        <ArrowRight aria-hidden="true" className="h-4 w-4 rtl:rotate-180" />
                    </button>
                </div>
            ) : null}
        </article>
    );
}
