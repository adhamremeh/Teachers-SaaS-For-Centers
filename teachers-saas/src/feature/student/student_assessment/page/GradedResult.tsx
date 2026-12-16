"use client";

import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import { fireConfetti } from "@/core/components/Confetti";
import { useCountUp, useReducedMotion } from "@/core/hooks";
import { claimCelebration } from "@/core/services/celebrate";
import { useLocale, useTranslations } from "@/i18n/use-translations";
import { fetchMyStatistics } from "@/feature/student/student_home/services/statisticsService";
import type { AssessmentKind, ResultAnswer } from "@/feature/student/student_home/services/assessmentService";

const DURATION = 1200;
const R = 52;
const LEN = 2 * Math.PI * R;

const ringTone = (p: number) =>
  p >= 90 ? "stroke-emerald-500" : p >= 60 ? "stroke-blue-500" : p >= 40 ? "stroke-amber-500" : "stroke-rose-500";

type Props = {
  kind: AssessmentKind;
  id: string;
  totalGrade: number;
  maxTotal: number;
  counts: { correct: number; partial: number; wrong: number };
  answers: ResultAnswer[];
  renderCard: (a: ResultAnswer, index: number, style: React.CSSProperties) => React.ReactNode;
};

export default function GradedResult({ kind, id, totalGrade, maxTotal, counts, answers, renderCard }: Props) {
  const t = useTranslations().assessment;
  const locale = useLocale();
  const reduced = useReducedMotion();
  const percent = maxTotal > 0 ? Math.round((totalGrade / maxTotal) * 100) : 0;

  const [armed, setArmed] = useState(false);
  const [timerDone, setTimerDone] = useState(false);
  const [best, setBest] = useState(false);
  const revealed = reduced || timerDone;

  // Ring starts empty, then fills (next frame so the transition runs); count-up and cascade follow the same clock.
  useEffect(() => {
    const raf = requestAnimationFrame(() => setArmed(true));
    const timer = window.setTimeout(() => setTimerDone(true), DURATION);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    let alive = true;
    fetchMyStatistics()
      .then((s) => {
        const others = s.recentResults.filter((r) => r.kind === kind && r.id !== id);
        if (alive && others.length > 0) setBest(percent > Math.max(...others.map((r) => r.percent)));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [kind, id, percent]);

  useEffect(() => {
    if (revealed && percent >= 90 && claimCelebration(`${kind}:${id}`)) fireConfetti({ particleCount: 140 });
  }, [revealed, percent, kind, id]);

  const score = useCountUp(totalGrade, { duration: DURATION });
  const nf = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US", { maximumFractionDigits: 2 });
  const filled = reduced || armed ? (LEN * percent) / 100 : 0;
  const pill = percent >= 100 ? t.perfect : best ? t.newBest : null;

  const stats = [
    { label: t.summaryCorrect, value: counts.correct, tone: "text-stats-success dark:text-emerald-300" },
    { label: t.summaryPartial, value: counts.partial, tone: "text-amber-600 dark:text-amber-300" },
    { label: t.summaryWrong, value: counts.wrong, tone: "text-rose-600 dark:text-rose-300" },
  ];

  return (
    <>
      <section aria-label={t.resultsSummary} className="flex flex-col items-center gap-6 rounded-card border border-hairline bg-white p-6 shadow-card sm:flex-row dark:border-hairline dark:bg-slate-900">
        <div className="relative h-36 w-36 shrink-0">
          <svg viewBox="0 0 120 120" aria-hidden="true" className="h-full w-full -rotate-90">
            <circle cx="60" cy="60" r={R} fill="none" strokeWidth="10" className="stroke-slate-100 dark:stroke-slate-800" />
            <circle
              cx="60" cy="60" r={R} fill="none" strokeWidth="10" strokeLinecap="round"
              className={ringTone(percent)}
              style={{ strokeDasharray: `${filled} ${LEN}`, transition: `stroke-dasharray ${DURATION}ms ease-out` }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-medium text-slate-900 dark:text-white">{nf.format(score)}</span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">/ {nf.format(maxTotal)}</span>
          </div>
        </div>
        <div className="flex flex-1 flex-col items-center gap-3 sm:items-start">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-2xl font-medium text-slate-900 dark:text-white">{new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US").format(percent)}%</span>
            {pill && revealed ? (
              <span className="pop inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                <Trophy aria-hidden="true" className="h-4 w-4" />
                {pill}
              </span>
            ) : null}
          </div>
          <div className="grid w-full grid-cols-3 gap-3">
            {stats.map((c, i) => (
              <div
                key={c.label}
                style={{ animationDelay: `${i * 80}ms` }}
                className={`flex flex-col gap-0.5 ${revealed ? "pop" : "opacity-0"}`}
              >
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{c.label}</span>
                <span className={`text-xl font-medium ${c.tone}`}>{c.value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      {revealed ? answers.map((a, i) => renderCard(a, i, { animationDelay: `${Math.min(i, 10) * 70}ms` })) : null}
    </>
  );
}
