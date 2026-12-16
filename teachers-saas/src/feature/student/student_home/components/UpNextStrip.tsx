"use client";

import { useEffect, useMemo, useState } from "react";
import { Medal, Paperclip } from "lucide-react";
import { useNow } from "@/core/hooks";
import { fmt, useLocale, useTranslations, type Locale } from "@/i18n/use-translations";
import { fetchMyStatistics, type UpcomingItem } from "../services/statisticsService";
import { formatDateTime } from "../services/assessmentService";
import { useGoTo } from "../services/studentNav";

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

const ms = (iso: string | null) => (iso ? new Date(iso).getTime() : NaN);

function targetOf(i: UpcomingItem) {
    return i.status === "upcoming" ? ms(i.openAt) : ms(i.closeAt);
}

function duration(left: number, locale: Locale, u: Record<"d" | "h" | "m" | "s", string>) {
    const nf = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US");
    const n = (v: number) => nf.format(v);
    const d = Math.floor(left / DAY);
    const h = Math.floor((left % DAY) / HOUR);
    const m = Math.floor((left % HOUR) / MIN);
    const s = Math.floor((left % MIN) / 1000);
    if (d > 0) return `${n(d)}${u.d} ${n(h)}${u.h}`;
    if (h > 0) return `${n(h)}${u.h} ${n(m)}${u.m}`;
    if (m > 0 && left >= 10 * MIN) return `${n(m)}${u.m}`;
    return `${n(m)}${u.m} ${n(s)}${u.s}`;
}

export default function UpNextStrip() {
    const t = useTranslations();
    const u = t.upNext;
    const locale = useLocale();
    const goTo = useGoTo();
    const [items, setItems] = useState<UpcomingItem[] | null>(null);

    useEffect(() => {
        let alive = true;
        fetchMyStatistics()
            .then((s) => alive && setItems(s.upcoming ?? []))
            .catch(() => alive && setItems([]));
        return () => {
            alive = false;
        };
    }, []);

    const sorted = useMemo(
        () =>
            [...(items ?? [])].sort((a, b) => {
                const x = targetOf(a);
                const y = targetOf(b);
                return (Number.isNaN(x) ? Infinity : x) - (Number.isNaN(y) ? Infinity : y);
            }),
        [items],
    );

    // Coarse 30s clock always; a 1s clock joins in while something opens/closes within the hour.
    const coarse = useNow(30_000);
    const fast = sorted.some((i) => {
        const left = targetOf(i) - coarse;
        return left > 0 && left < HOUR;
    });
    const fine = useNow(fast ? 1000 : 0);
    const now = Math.max(coarse, fine);

    const visible = sorted.filter((i) => {
        const close = ms(i.closeAt);
        return i.status === "upcoming" || Number.isNaN(close) || close > now;
    });
    if (visible.length === 0) return null;

    return (
        <section aria-label={u.title} className="mb-5 flex flex-col gap-3">
            <div className="flex items-center gap-2">
                <h2 className="text-sm font-medium text-slate-900 dark:text-white">{u.title}</h2>
                <span className="rounded-full bg-primary-bg px-2 py-0.5 text-xs font-medium text-primary-dark dark:bg-slate-800 dark:text-blue-300">
                    {new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US").format(visible.length)}
                </span>
            </div>
            <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
                {visible.map((i, idx) => {
                    const opensAt = ms(i.openAt);
                    const closeAt = ms(i.closeAt);
                    const isOpen = i.status !== "upcoming" || (!Number.isNaN(opensAt) && opensAt <= now);
                    const target = isOpen ? closeAt : opensAt;
                    const left = target - now;
                    const hasCount = !Number.isNaN(target) && left > 0;
                    const closing = isOpen && hasCount;
                    const tone = closing && left < 2 * HOUR ? "rose" : closing && left < DAY ? "amber" : "none";
                    const Icon = i.kind === "quiz" ? Medal : Paperclip;
                    const full = formatDateTime(isOpen ? i.closeAt : i.openAt, locale, "", "");
                    return (
                        <button
                            key={`${i.kind}-${i.id}`}
                            type="button"
                            onClick={() => goTo(i.kind, i.id)}
                            title={full}
                            style={{ animationDelay: `${idx * 60}ms` }}
                            className={`rise-in flex w-64 shrink-0 snap-start flex-col gap-2 rounded-card border bg-white p-4 text-start shadow-card transition-transform  hover:cursor-pointer hover:shadow-float active:scale-[.99] sm:w-72 dark:bg-slate-900 ${
                                tone === "rose"
                                    ? "border-rose-300 dark:border-rose-800"
                                    : tone === "amber"
                                      ? "border-amber-300 dark:border-amber-800"
                                      : "border-hairline"
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-bg text-primary dark:bg-slate-800 dark:text-blue-300">
                                    <Icon aria-hidden="true" className="h-4 w-4" />
                                </span>
                                {isOpen ? (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-stats-success-light px-2.5 py-1 text-xs font-medium text-stats-success dark:bg-emerald-950/40 dark:text-emerald-300">
                                        <span className="relative flex h-2 w-2">
                                            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                                        </span>
                                        {u.openNow}
                                    </span>
                                ) : (
                                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">{u.opensSoon}</span>
                                )}
                            </div>
                            <h3 dir="auto" className="line-clamp-2 min-h-10 text-sm font-medium leading-5 text-slate-950 dark:text-white">{i.name}</h3>
                            <span className="w-fit max-w-full truncate rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-primary-dark dark:bg-slate-800 dark:text-blue-300">{i.courseName}</span>
                            {hasCount ? (
                                <p
                                    className={`text-xs font-medium ${
                                        tone === "rose" ? "text-rose-600 dark:text-rose-300" : tone === "amber" ? "text-amber-600 dark:text-amber-300" : "text-slate-500 dark:text-slate-400"
                                    }`}
                                >
                                    {fmt(closing ? u.closesIn : u.opensIn, { time: duration(left, locale, u.units) })}
                                </p>
                            ) : null}
                            {full ? <span className="sr-only">{full}</span> : null}
                        </button>
                    );
                })}
            </div>
        </section>
    );
}
