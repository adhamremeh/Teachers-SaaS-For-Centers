"use client";

import { Verified } from "lucide-react";
import { useCountUp, useInView } from "@/core/hooks";

// "12", "98%", "1,500+" -> prefix, number, suffix. Anything else renders untouched.
const NUM = /^(\D*)([\d.,]+)(\D*)$/;

/**
 * Counts up while keeping the final layout: an invisible copy of the final text reserves the width,
 * the animated text overlays it. At the end the original string is shown, so the final state is unchanged.
 */
function CountText({ value, start, duration = 1200, className = "" }: { value: number | string; start: boolean; duration?: number; className?: string }) {
  const raw = String(value);
  const m = NUM.exec(raw);
  const target = m ? Number(m[2].replace(/,/g, "")) : NaN;
  const n = useCountUp(Number.isFinite(target) ? target : 0, { start, duration });
  if (!m || !Number.isFinite(target)) return <span className={className}>{raw}</span>;
  const shown = !start ? `${m[1]}0${m[3]}` : n === target ? raw : `${m[1]}${n}${m[3]}`;
  return (
    <span className={`relative inline-block ${className}`}>
      <span className="invisible">{raw}</span>
      <span aria-hidden="true" className="absolute inset-y-0 start-0">{shown}</span>
      <span className="sr-only">{raw}</span>
    </span>
  );
}

type KpiCardProps = {
  icon: React.ComponentType<{ className?: string }>;
  iconBgClass?: string;
  value: number | string;
  metricLabel?: string;
  title: string;
  subtitle: string;
  fact: string;
  index?: number;
};

export function KpiStatCard({
  icon: Icon,
  iconBgClass = "bg-primary",
  value,
  metricLabel,
  title,
  subtitle,
  fact,
  index = 0,
}: KpiCardProps) {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      style={inView ? { animationDelay: `${Math.min(index, 5) * 80}ms` } : undefined}
      className={`${inView ? "rise-in" : "opacity-0"} flex flex-col items-start justify-center gap-4 rounded-panel border border-hairline bg-white px-6 py-6 text-start shadow-card transition-colors duration-300 hover:border-primary/35 hover:shadow-float dark:border-hairline dark:bg-slate-900`}>
      <div className={`rounded-xl p-2.5 text-white shadow-card ${iconBgClass}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex flex-row items-end gap-2">
        <div className="bidi-numeric text-4xl font-medium text-slate-950 dark:text-white">
          <CountText value={value} start={inView} />
        </div>
        {metricLabel ? (
          <div className="pb-1 text-sm font-medium text-primary dark:text-blue-400">
            {metricLabel}
          </div>
        ) : null}
      </div>
      <div className="mb-1 flex flex-col gap-1">
        <h2 className="font-medium text-slate-900 dark:text-white">{title}</h2>
        <p className="text-xs font-semibold text-slate-400">{subtitle}</p>
      </div>
      <div className="w-full border-t border-hairline" />
      <div className="flex flex-row items-center gap-1.5 text-sm font-semibold text-stats-success">
        <Verified className="h-4 w-4 shrink-0" />
        <p>{fact}</p>
      </div>
    </div>
  );
}

type PercentageCardProps = {
  icon: React.ReactNode;
  iconBgClass?: string;
  title: string;
  description: string;
  percentage: number;
  barColorClass?: string;
  caption?: string;
  index?: number;
};

export function PercentageCard({
  icon,
  iconBgClass = "bg-stats-success-light text-stats-success",
  title,
  description,
  percentage,
  barColorClass = "bg-stats-success",
  caption,
  index = 0,
}: PercentageCardProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const [ref, inView] = useInView<HTMLDivElement>();

  return (
    <div
      ref={ref}
      style={inView ? { animationDelay: `${Math.min(index, 5) * 80}ms` } : undefined}
      className={`${inView ? "rise-in" : "opacity-0"} flex flex-col gap-4 rounded-panel border border-hairline bg-white px-6 py-5 shadow-card dark:border-hairline dark:bg-slate-900`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBgClass}`}>
            {icon}
          </div>
          <div>
            <h3 className="text-base font-medium text-slate-900 dark:text-white">{title}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
          </div>
        </div>
        <span className="bidi-numeric text-2xl font-medium text-slate-900 dark:text-white">
          <CountText value={`${clamped}%`} start={inView} duration={900} />
        </span>
      </div>

      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className={`percentage-progress-fill h-full rounded-full ${barColorClass}`}
          style={{ width: `${clamped}%`, animationPlayState: inView ? "running" : "paused" }}
        />
      </div>

      {caption ? (
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{caption}</p>
      ) : null}
    </div>
  );
}

