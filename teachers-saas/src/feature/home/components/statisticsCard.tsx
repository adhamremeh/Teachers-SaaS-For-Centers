"use client";

import { Verified } from "lucide-react";
import { useCountUp, useInView } from "@/core/hooks";
import { useLocale } from "@/i18n/use-translations";

type StatisticsCardProps = {
    icon: React.ReactNode;
    number: string;
    metric: string;
    title: string;
    subtitle: string;
    goodfact: string;
    index?: number;
};

// "12+", "2500+", "98%" -> prefix, numeric part, suffix. Anything else renders as given.
const NUM = /^(\D*)([\d.,]+)(\D*)$/;

export default function StatisticsCard({ icon, number, metric, title, subtitle, goodfact, index = 0 }: StatisticsCardProps) {
    const locale = useLocale();
    const [ref, inView] = useInView<HTMLDivElement>();
    const m = NUM.exec(number);
    const target = m ? Number(m[2].replace(/,/g, "")) : NaN;
    const value = useCountUp(Number.isFinite(target) ? target : 0, { start: inView });
    const shown = m && Number.isFinite(target)
        ? `${m[1]}${new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US").format(value)}${m[3]}`
        : number;

    return (
        <div
            ref={ref}
            style={inView ? { animationDelay: `${index * 100}ms` } : undefined}
            className={`w-82 flex flex-col text-start justify-center items-start
        bg-white border border-hairline py-6 px-6 gap-4 rounded-card dark:bg-slate-900 dark:border-hairline
        hover:border-slate-400 dark:hover:border-slate-500 ease-in-out duration-200 ${inView ? "rise-in" : "opacity-0"}`}
        >
            <div className="text-white bg-primary p-2 rounded-xl">{icon}</div>
            <div className="flex flex-row gap-2 justify-center items-end">
                <div className="text-black text-4xl font-semibold dark:text-white">{shown}</div>
                <div className="text-primary font-medium pb-1 dark:text-blue-300">{metric}</div>
            </div>
            <div className="flex flex-col gap-1 mb-2.5">
                <h2 className="text-black font-medium dark:text-white">{title}</h2>
                <p className="text-slate-400 font-semibold text-xs dark:text-slate-400">{subtitle}</p>
            </div>
            <div className="w-full border-t-2 border-hairline"></div>
            <div className="flex flex-row gap-1 text-stats-success text-sm justify-center items-center dark:text-emerald-300">
                <Verified height={17} />
                <p>{goodfact}</p>
            </div>
        </div>
    );
}
