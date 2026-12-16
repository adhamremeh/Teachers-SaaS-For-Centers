"use client";

import { AlignLeft, ArrowRight, BookOpen, CircleCheck, CircleHelp, FileText, Headphones, Image as ImageIcon, Link as LinkIcon, Video, type LucideIcon } from "lucide-react";

import type { StudentLesson } from "../../services/lessonService";
import { fmt, useTranslations } from "@/i18n/use-translations";
import { courseColor } from "@/core/utils/courseColor";

type ChipKey = "chipVideo" | "chipFile" | "chipAudio" | "chipImage" | "chipLink" | "chipNotes";

const CHIPS: Record<string, { key: ChipKey; icon: LucideIcon }> = {
    video: { key: "chipVideo", icon: Video },
    file: { key: "chipFile", icon: FileText },
    audio: { key: "chipAudio", icon: Headphones },
    image: { key: "chipImage", icon: ImageIcon },
    link: { key: "chipLink", icon: LinkIcon },
    summary: { key: "chipNotes", icon: AlignLeft },
    richText: { key: "chipNotes", icon: AlignLeft },
};

/** Unique chips (summary + richText collapse into one "Notes"). */
function chipsFor(types: string[]) {
    const seen = new Set<string>();
    return types.flatMap((t) => {
        const chip = CHIPS[t];
        if (!chip || seen.has(chip.key)) return [];
        seen.add(chip.key);
        return [chip];
    });
}

export default function LessonCard({
    lesson,
    onEnter,
    index = 0,
}: {
    lesson: StudentLesson;
    onEnter: (lessonId: string) => void;
    index?: number;
}) {
    const t = useTranslations().lessons;
    const c = courseColor(lesson.courseId);
    const typeKey = lesson.contentTypes.find((x) => CHIPS[x]);
    const TypeIcon = typeKey ? CHIPS[typeKey].icon : BookOpen;

    return (
        <div
            style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
            className={`rise-in group relative flex h-full w-full flex-col overflow-hidden rounded-panel border border-hairline bg-white text-start shadow-card duration-300 ease-in-out hover:shadow-float active:translate-y-0 active:scale-[.99] dark:border-hairline dark:bg-slate-900 ${lesson.isCompleted ? "opacity-90" : ""}`}
        >
            <div aria-hidden="true" className={`relative h-24 shrink-0 overflow-hidden rounded-t-[20px] bg-gradient-to-br ${c.from} ${c.to}`}>
                <TypeIcon className="absolute start-5 top-1/2 h-14 w-14 -translate-y-1/2 text-white/30 transition-transform group-hover:scale-110" />
                <span className="absolute bottom-0 end-4 text-7xl font-medium leading-none text-white/20">{lesson.order}</span>
            </div>
            {lesson.isCompleted ? (
                <span className="absolute end-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-medium text-stats-success shadow-card dark:bg-slate-900/90 dark:text-emerald-300">
                    <CircleCheck aria-hidden="true" className="h-3.5 w-3.5" />
                    {t.completed}
                </span>
            ) : null}

            <div className="flex flex-1 flex-col p-5">
            <div className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${c.chipBg} ${c.chipText} ${c.darkChipBg} ${c.darkChipText}`}>{lesson.courseName}</span>
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{fmt(t.lessonNumber, { n: lesson.order })}</span>
                    </div>
                    <h2 className="min-h-7 text-base font-medium leading-6 text-slate-950 dark:text-white">
                        {lesson.name}
                    </h2>
                </div>
            </div>

            <div className="mb-4 mt-3 flex flex-wrap items-center gap-2">
                {chipsFor(lesson.contentTypes).map(({ key, icon: Icon }) => (
                    <span key={key} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        <Icon aria-hidden="true" className="h-3.5 w-3.5" />
                        {t[key]}
                    </span>
                ))}
                {lesson.hasMiniQuiz ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-raised px-2.5 py-1 text-xs font-medium text-ink-2">
                        <CircleHelp aria-hidden="true" className="h-3.5 w-3.5" />
                        {t.miniQuiz}
                    </span>
                ) : null}
            </div>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3 dark:border-hairline">
                <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                        lesson.isCompleted
                            ? "bg-stats-success-light text-stats-success dark:bg-emerald-950/40 dark:text-emerald-300"
                            : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                >
                    {lesson.isCompleted ? t.completed : t.notStarted}
                </span>
                <div className="flex flex-row gap-4 items-center">

                    <button
                        type="button"
                        onClick={() => onEnter?.(lesson.id)}
                        className="hover:cursor-pointer inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 dark:focus-visible:ring-offset-slate-900"
                    >
                        {lesson.isCompleted ? t.review : t.start}
                        <ArrowRight aria-hidden="true" className="h-4 w-4 rtl:rotate-180" />
                    </button>
                </div>
            </div>
            </div>
        </div>
    );
}
