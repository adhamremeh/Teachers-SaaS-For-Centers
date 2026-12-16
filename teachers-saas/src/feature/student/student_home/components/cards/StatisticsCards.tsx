"use client";

import { CalendarClock, Trophy, type LucideIcon } from "lucide-react";

import AllCaughtUp from "@/core/components/illustrations/AllCaughtUp";
import type { RecentResult, UpcomingItem } from "../../services/statisticsService";
import { fmt, formatDate, useLocale, useTranslations } from "@/i18n/use-translations";

export function PercentageCard({
    title,
    icon: Icon,
    number,
    fromNumber,
    percentage,
    subtitle,
    iconColor,
    iconBgColor,
}: {
    title: string;
    icon: LucideIcon;
    number?: string;
    fromNumber?: string;
    percentage: string;
    subtitle: string;
    iconColor?: string;
    iconBgColor?: string;
}) {
    const parsedPercentage = Number(percentage);
    const progress = Number.isFinite(parsedPercentage)
        ? Math.min(100, Math.max(0, parsedPercentage))
        : 0;
    const progressTextColor = iconColor ?? "text-primary";

    return (
        <div className="p-6 border-2 flex flex-col w-full border-hairline rounded-card bg-white dark:border-hairline dark:bg-slate-900">
            <div className="flex flex-row items-center justify-between">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{title}</p>
                <span className={`${iconBgColor} px-1.5 py-2.5 rounded-xl`}>
                    <Icon className={`${iconColor} h-4`} />
                </span>
            </div>

            {number && fromNumber &&

                <div className="mt-5 flex flex-row items-end">
                    <p className="font-medium text-3xl text-slate-900 dark:text-white">{number}</p>
                    <p className=" font-medium text-sm text-slate-400 ms-2"> / {fromNumber}</p>
                </div>

            }


            {!number &&
                <p className="mt-5 font-medium text-3xl text-slate-900 dark:text-white">{Number.isFinite(parsedPercentage) ? `${percentage}%` : percentage}</p>
            }

            <p className="mt-1 text-slate-500 dark:text-slate-400 font-medium text-xs">{subtitle}</p>

            <div
                className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                role="progressbar"
                aria-label={title}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
            >
                <div
                    className={`percentage-progress-fill h-full rounded-full bg-current ${progressTextColor}`}
                    style={{ width: `${progress}%` }}
                />
            </div>
        </div>
    );
}

export function RecentResultsCard({ title, items }: { title: string; items: RecentResult[] }) {
    const t = useTranslations().stats;
    const locale = useLocale();
    const kindLabel = (kind: "quiz" | "homework") => (kind === "quiz" ? t.quiz : t.homework);
    return (
        <section className="w-full rounded-panel border border-hairline bg-white px-[18px] py-4 shadow-card sm:min-h-[204px] dark:border-hairline dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2">
                <Trophy aria-hidden="true" className="h-4 w-4 text-stats-success dark:text-emerald-300" />
                <h2 className="text-xs font-medium text-slate-900 dark:text-white">{title}</h2>
            </div>

            {items.length === 0 ? (
                <p className="py-5 text-sm text-slate-500 dark:text-slate-400">{t.noResults}</p>
            ) : (
                <ul>
                    {items.map((item, index) => (
                        <li
                            key={`${item.kind}-${item.id}`}
                            className={`flex min-h-[48px] items-center justify-between gap-3 py-2 text-xs ${index < items.length - 1 ? "border-b border-hairline" : ""}`}
                        >
                            <div className="min-w-0 flex-1">
                                <p className="text-slate-900 dark:text-white">{item.name}</p>
                                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                    {kindLabel(item.kind)} · {item.courseName} · {formatDate(item.submittedAt, locale)}
                                </p>
                            </div>
                            <span
                                className={`shrink-0 rounded-md px-2.5 py-1 font-medium ${item.percent >= 50 ? "bg-stats-success-light text-stats-success dark:bg-emerald-950/40 dark:text-emerald-300" : "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300"}`}
                            >
                                {item.percent}%
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}


export function UpcomingDeadlinesCard({
    title,
    items,
    onOpen,
}: {
    title: string;
    items: UpcomingItem[];
    onOpen: (item: UpcomingItem) => void;
}) {
    const t = useTranslations().stats;
    const locale = useLocale();
    const kindLabel = (kind: "quiz" | "homework") => (kind === "quiz" ? t.quiz : t.homework);
    const dueLabel = (item: UpcomingItem) => {
        if (item.status === "in_progress") return t.inProgress;
        if (item.status === "upcoming" && item.openAt) return fmt(t.opens, { date: formatDate(item.openAt, locale) });
        return item.closeAt ? fmt(t.due, { date: formatDate(item.closeAt, locale) }) : t.noDeadline;
    };
    return (
        <section className="w-full rounded-panel border border-hairline bg-white px-[18px] py-4 shadow-card lg:min-h-[204px] lg:flex-1 dark:border-hairline dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2">
                <CalendarClock aria-hidden="true" className="h-4 w-4 text-primary dark:text-blue-300" />
                <h2 className="text-xs font-medium text-slate-900 dark:text-white">{title}</h2>
            </div>

            {items.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-4 text-center">
                    <AllCaughtUp className="h-20 w-auto" />
                    <p className="text-sm text-slate-500 dark:text-slate-400">{t.nothingDue}</p>
                </div>
            ) : (
                <ul>
                    {items.map((item, index) => (
                        <li key={`${item.kind}-${item.id}`} className={index < items.length - 1 ? "border-b border-hairline" : ""}>
                            <button
                                type="button"
                                onClick={() => onOpen(item)}
                                className="flex min-h-[48px] w-full items-center justify-between gap-3 py-2 text-start text-xs hover:cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
                            >
                                <div className="min-w-0 flex-1">
                                    <p className="text-slate-900 dark:text-white">{item.name}</p>
                                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                        {kindLabel(item.kind)} · {item.courseName}
                                    </p>
                                </div>
                                <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-slate-500 dark:bg-slate-800 dark:text-slate-300">{dueLabel(item)}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
