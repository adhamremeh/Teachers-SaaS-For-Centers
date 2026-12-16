"use client";

import { useInView } from "@/core/hooks";
import { courseColor } from "@/core/utils/courseColor";
import { fmt, useTranslations } from "@/i18n/use-translations";
import type { StudentLesson } from "../services/lessonService";

function Row({ id, name, done, total }: { id: string; name: string; done: number; total: number }) {
    const t = useTranslations().lessons;
    const [ref, inView] = useInView<HTMLDivElement>();
    const c = courseColor(id);
    return (
        <div ref={ref} className="flex items-center gap-3">
            <span className={`inline-flex max-w-[45%] shrink-0 truncate rounded-full px-3 py-1 text-xs font-semibold ${c.chipBg} ${c.chipText} ${c.darkChipBg} ${c.darkChipText}`}>{name}</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
                <div
                    className={`h-full w-full origin-left rounded-full transition-transform duration-700 ease-out rtl:origin-right ${c.bar}`}
                    style={{ transform: `scaleX(${inView && total ? done / total : 0})` }}
                />
            </div>
            <span className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">{fmt(t.courseProgress, { done, total })}</span>
        </div>
    );
}

export default function CourseProgress({ lessons }: { lessons: StudentLesson[] }) {
    const byCourse = new Map<string, { name: string; done: number; total: number }>();
    for (const l of lessons) {
        const e = byCourse.get(l.courseId) ?? { name: l.courseName, done: 0, total: 0 };
        e.total += 1;
        if (l.isCompleted) e.done += 1;
        byCourse.set(l.courseId, e);
    }
    if (byCourse.size === 0) return null;
    return (
        <div className="flex flex-col gap-3 rounded-panel border border-hairline bg-white p-4 shadow-card dark:border-hairline dark:bg-slate-900">
            {[...byCourse].map(([id, e]) => (
                <Row key={id} id={id} {...e} />
            ))}
        </div>
    );
}
