"use client";

import EmptyState from "@/core/components/EmptyState";
import NoStats from "@/core/components/illustrations/NoStats";
import ErrorBox from "@/core/components/ErrorBox";
import LessonSkeleton from "@/core/components/LessonSkeleton";
import SectionBanner from "@/core/components/SectionBanner";
import { fmt, useTranslations } from "@/i18n/use-translations";
import { BadgeQuestionMark, ChartColumn, File, VideoIcon } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { PercentageCard, RecentResultsCard, UpcomingDeadlinesCard } from "./cards/StatisticsCards";
import { fetchMyStatistics, type MyStatistics } from "../services/statisticsService";
import { useGoTo } from "../services/studentNav";

export default function StudentStatisticsTab() {
    const t = useTranslations();
    const goTo = useGoTo();
    const [stats, setStats] = useState<MyStatistics | null>(null);
    const [error, setError] = useState("");

    const load = useCallback(() => {
        fetchMyStatistics().then(setStats).catch((e) => setError(e.message));
    }, []);

    useEffect(() => { load(); }, [load]);
    const retry = () => { setError(""); load(); };

    const s = t.stats;
    const hasData = !!stats && (stats.lessons.total > 0 || stats.recentResults.length > 0 || stats.upcoming.length > 0
        || stats.homework.percent !== null || stats.quizzes.percent !== null);

    return (
        <div className="w-full text-black flex flex-col gap-5 dark:text-white">
            <SectionBanner icon={ChartColumn} title={s.bannerTitle} subtitle={s.bannerSubtitle} />

            {error ? <ErrorBox message={error} onRetry={retry} /> : null}
            {!stats && !error ? <LessonSkeleton /> : null}
            {stats && !hasData ? <EmptyState icon={ChartColumn} illustration={<NoStats />} title={s.emptyTitle} description={s.emptyDesc} /> : null}

            {stats && hasData ? (
                <>
                    <div className="flex flex-col sm:flex-row justify-between gap-6">
                        <PercentageCard title={s.lessonsCompleted}
                            icon={VideoIcon} percentage={String(stats.lessons.percent)}
                            subtitle={fmt(s.lessonsPercent, { n: stats.lessons.percent })}
                            iconBgColor="bg-primary-fill dark:bg-primary/20" iconColor="text-primary dark:text-blue-300"
                            number={String(stats.lessons.completed)} fromNumber={fmt(s.lessonsCount, { n: stats.lessons.total })}
                        />
                        <PercentageCard title={s.homeworkRight}
                            icon={File} percentage={stats.homework.percent === null ? "—" : String(stats.homework.percent)}
                            subtitle={stats.homework.percent === null ? s.noGradedHomework : s.avgHomework}
                            iconBgColor="bg-stats-success-light dark:bg-emerald-950/40" iconColor="text-stats-success dark:text-emerald-300"
                        />
                        <PercentageCard title={s.quizzesRight}
                            icon={BadgeQuestionMark} percentage={stats.quizzes.percent === null ? "—" : String(stats.quizzes.percent)}
                            subtitle={stats.quizzes.percent === null ? s.noGradedQuizzes : s.avgQuizzes}
                            iconBgColor="bg-stats-purple-light dark:bg-purple-950/40" iconColor="text-stats-purple dark:text-purple-300"
                        />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 w-full gap-5">
                        <RecentResultsCard title={s.recentResults} items={stats.recentResults} />
                        <UpcomingDeadlinesCard
                            title={s.upcomingDeadlines}
                            items={stats.upcoming}
                            onOpen={(item) => goTo(item.kind === "quiz" ? "quiz" : "homework", item.id)}
                        />
                    </div>
                </>
            ) : null}
        </div>
    );
}
