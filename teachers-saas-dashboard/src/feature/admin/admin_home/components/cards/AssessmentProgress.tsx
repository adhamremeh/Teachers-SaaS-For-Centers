"use client";

import Link from "next/link";
import { useInView } from "@/core/hooks";
import { courseColor } from "@/core/utils/courseColor";
import { useTranslations } from "@/i18n/use-translations";
import { PHASE_STAGE, type AssessmentPhase } from "./assessmentPhase";

type Props = {
  phase: AssessmentPhase;
  courseId: string;
  now: number;
  /** start/end (ms) of the open window, for the "now" dot. */
  windowStart: number;
  windowEnd: number | null;
  submitted: number;
  pending: number;
  enrolled?: number;
  href: string;
};

/** Status timeline (4 segments) plus submissions progress for an assessment card. */
export default function AssessmentProgress({ phase, courseId, now, windowStart, windowEnd, submitted, pending, enrolled, href }: Props) {
  const a = useTranslations().admin.assessment;
  const c = courseColor(courseId);
  const [ref, inView] = useInView<HTMLDivElement>();
  const stage = PHASE_STAGE[phase];
  const labels = [phase === "scheduled" ? a.phaseScheduled : a.phaseDraft, a.phaseOpen, a.phaseClosed, a.phaseGraded];
  const nowPos = phase === "open" && windowEnd && windowEnd > windowStart ? Math.min(1, Math.max(0, (now - windowStart) / (windowEnd - windowStart))) : null;

  const pct = enrolled && enrolled > 0 ? Math.min(100, Math.round((submitted / enrolled) * 100)) : null;
  const barTone = pct === null ? "" : pct >= 100 ? "bg-emerald-500" : pct >= 50 ? "bg-blue-500" : "bg-amber-500";

  return (
    <div ref={ref} className="grid gap-4 border-t border-hairline pt-3 dark:border-hairline sm:grid-cols-2">
      <div className="min-w-0" role="img" aria-label={`${a.timelineLabel}: ${labels[stage]}`}>
        <div className="flex items-center gap-3">
          <div className="grid h-2.5 flex-1 grid-cols-4 gap-1">
            {labels.map((_, i) => (
              <div key={i} className="relative">
                <div className={`h-full rounded-full ${i <= stage ? c.bar : "bg-slate-200 dark:bg-slate-700"}`} />
                {i === stage ? (
                  <span aria-hidden="true" className="absolute -top-0.5 end-0 flex h-3.5 w-3.5 translate-x-1/4 items-center justify-center rtl:-translate-x-1/4">
                    <span className={`relative h-2.5 w-2.5 rounded-full border-2 border-white dark:border-slate-900 ${c.bar}`} />
                  </span>
                ) : null}
                {i === 1 && nowPos !== null ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-white bg-slate-900 dark:border-slate-900 dark:bg-white"
                    style={{ insetInlineStart: `calc(${nowPos * 100}% - 6px)` }}
                  />
                ) : null}
              </div>
            ))}
          </div>
          <span className="shrink-0 text-xs font-medium text-slate-700 sm:hidden dark:text-slate-200">{labels[stage]}</span>
        </div>
        <div className="mt-1.5 hidden grid-cols-4 gap-1 sm:grid">
          {labels.map((l, i) => (
            <span key={l + i} className={`truncate text-xs font-semibold ${i === stage ? "text-slate-900 dark:text-white" : "text-slate-400"}`}>{l}</span>
          ))}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span className="bidi-numeric">
              {enrolled !== undefined ? a.submittedOfEnrolled.replace("{submitted}", String(submitted)).replace("{enrolled}", String(enrolled)) : a.submittedOnly.replace("{submitted}", String(submitted))}
            </span>
          </span>
          {pending > 0 ? (
            <Link href={href} className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300">
              {a.toGradeChip.replace("{n}", String(pending))}
            </Link>
          ) : null}
        </div>
        {pct !== null ? (
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className={`h-full rounded-full transition-[width] duration-700 ease-out ${barTone}`} style={{ width: inView ? `${pct}%` : "0%" }} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

