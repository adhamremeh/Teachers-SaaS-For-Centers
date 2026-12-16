"use client";

import { useCallback, useEffect, useState } from "react";
import { BookOpen, ChartColumn, ClipboardCheck, Hourglass, Users, Video } from "lucide-react";
import SectionBanner from "@/core/components/SectionBanner";
import SecondaryButton from "@/core/components/secondarybutton";
import GradeNextButton from "@/feature/admin/admin_assessment/components/GradeNextButton";
import { SkeletonCardGrid } from "@/core/components/LoadingSkeleton";
import EmptyState from "@/core/components/EmptyState";
import NoStats from "@/core/components/illustrations/NoStats";
import { ApiClientError } from "@/core/services/api";
import { useTranslations } from "@/i18n/use-translations";
import {
  fetchAdminCourses,
  fetchAdminStudents,
  fetchCourseLessonsList,
  fetchPlatformStatistics,
  type PlatformStatistics,
} from "../services/adminHomeService";
import { KpiStatCard, PercentageCard } from "./cards/StatisticsCards";

export default function AdminStatisticsTab() {
  const t = useTranslations();

  const [coursesCount, setCoursesCount] = useState(0);
  const [studentsCount, setStudentsCount] = useState(0);
  const [lessonsCount, setLessonsCount] = useState(0);
  const [platform, setPlatform] = useState<PlatformStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [coursesRes, studentsRes, statsRes] = await Promise.all([
        fetchAdminCourses({ limit: 100 }),
        fetchAdminStudents({ limit: 1 }),
        fetchPlatformStatistics(),
      ]);
      const courseList = coursesRes.data || [];
      setCoursesCount(coursesRes.meta?.total ?? courseList.length);
      setStudentsCount(studentsRes.meta?.total ?? studentsRes.data.length);
      setPlatform(statsRes.data);

      const lessonCounts = await Promise.all(
        courseList.map(async (course) => (await fetchCourseLessonsList(course.id)).data?.filter((l) => l.isVisible !== false).length ?? 0)
      );
      setLessonsCount(lessonCounts.reduce((sum, n) => sum + n, 0));
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load statistics");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const completion = platform?.completion ?? { submitted: 0, expected: 0, percent: 0 };
  const pending = platform?.pendingGrading ?? { total: 0, quizzes: 0, homeworks: 0 };

  return (
    <section className="flex w-full flex-col gap-6">
      <SectionBanner
        icon={ChartColumn}
        title={t.admin.statistics.title}
        subtitle={t.admin.statistics.subtitle}
        action={<GradeNextButton />}
      />

      {error ? (
        <div className="flex items-center justify-between gap-4 rounded-card border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-700">
          <span>{error}</span>
          <SecondaryButton title={t.common.retry} fontsize="text-xs" py="py-2" px="px-3.5" onClick={loadStats} />
        </div>
      ) : null}

      {loading && platform === null ? (
        <SkeletonCardGrid count={3} />
      ) : platform !== null && coursesCount + studentsCount + lessonsCount + completion.expected === 0 ? (
        <EmptyState icon={ChartColumn} illustration={<NoStats />} title={t.admin.statistics.emptyTitle} description={t.admin.statistics.emptyDesc} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <KpiStatCard
              icon={BookOpen}
              iconBgClass="bg-primary"
              value={coursesCount}
              index={0}
              title={t.admin.statistics.totalCourses}
              subtitle={t.admin.statistics.totalCoursesSub}
              fact={t.admin.statistics.totalCoursesFact}
            />
            <KpiStatCard
              icon={Users}
              iconBgClass="bg-stats-purple"
              value={studentsCount}
              index={1}
              metricLabel={t.login.studentRole}
              title={t.admin.statistics.totalStudents}
              subtitle={t.admin.statistics.totalStudentsSub}
              fact={t.admin.statistics.totalStudentsFact}
            />
            <KpiStatCard
              icon={Video}
              iconBgClass="bg-stats-success"
              value={lessonsCount}
              index={2}
              metricLabel={t.admin.courses.lessonsCount}
              title={t.admin.statistics.totalLessons}
              subtitle={t.admin.statistics.totalLessonsSub}
              fact={t.admin.statistics.totalLessonsFact}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <PercentageCard
              icon={<ClipboardCheck className="h-5 w-5" />}
              iconBgClass="bg-stats-success-light text-stats-success"
              title={t.admin.statistics.completionRate}
              description={t.admin.statistics.completionDesc}
              percentage={completion.percent}
              index={3}
              barColorClass="bg-stats-success"
              caption={`${completion.submitted} / ${completion.expected} ${t.admin.statistics.submissionsLabel}`}
            />

            <KpiStatCard
              icon={Hourglass}
              iconBgClass="bg-stats-purple"
              value={pending.total}
              index={4}
              metricLabel={t.admin.statistics.submissionsLabel}
              title={t.admin.statistics.pendingGrading}
              subtitle={t.admin.statistics.pendingGradingSub}
              fact={t.admin.statistics.pendingGradingFact
                .replace("{quizzes}", String(pending.quizzes))
                .replace("{homeworks}", String(pending.homeworks))}
            />
          </div>
        </>
      )}
    </section>
  );
}
