"use client";

import { useCallback, useEffect, useState } from "react";
import { Ban, BookOpen, ClipboardCheck, Hourglass, LayoutDashboard, TriangleAlert, UserCog, UserPlus, Users } from "lucide-react";
import SectionBanner from "@/core/components/SectionBanner";
import SecondaryButton from "@/core/components/secondarybutton";
import StatusBadge from "@/core/components/StatusBadge";
import { SkeletonCardGrid } from "@/core/components/LoadingSkeleton";
import { ApiClientError } from "@/core/services/api";
import { useLocale, useTranslations } from "@/i18n/use-translations";
import { fetchCenterOverview, type CenterOverview } from "../services/adminHomeService";
import { KpiStatCard, PercentageCard } from "./cards/StatisticsCards";

/** Center admin landing tab: center-wide KPIs plus one row per teacher. */
export default function CenterOverviewTab() {
  const t = useTranslations();
  const locale = useLocale();
  const c = t.admin.center;
  const [data, setData] = useState<CenterOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setData((await fetchCenterOverview()).data);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load overview");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const dateFmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", { dateStyle: "medium" });

  return (
    <section className="flex w-full flex-col gap-6">
      <SectionBanner icon={LayoutDashboard} title={c.overviewTitle} subtitle={c.overviewSubtitle} />

      {error ? (
        <div className="flex items-center justify-between gap-4 rounded-card border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-700">
          <span>{error}</span>
          <SecondaryButton title={t.common.retry} fontsize="text-xs" py="py-2" px="px-3.5" onClick={load} />
        </div>
      ) : null}

      {!data ? (
        error ? null : <SkeletonCardGrid count={3} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <KpiStatCard
              icon={UserCog}
              iconBgClass="bg-primary"
              value={data.totals.teachers}
              index={0}
              title={c.teachersKpi}
              subtitle={c.teachersKpiSub}
              fact={c.teachersKpiFact.replace("{n}", String(data.totals.assistants))}
            />
            <KpiStatCard
              icon={Users}
              iconBgClass="bg-stats-purple"
              value={
                data.totals.studentsMax != null
                  ? `${data.totals.students} / ${data.totals.studentsMax}`
                  : data.totals.students
              }
              index={1}
              title={c.studentsKpi}
              subtitle={c.studentsKpiSub}
              fact={c.studentsKpiFact
                .replace("{blocked}", String(data.totals.blockedStudents))
                .replace("{unassigned}", String(data.totals.unassignedStudents))}
            />
            <KpiStatCard
              icon={BookOpen}
              iconBgClass="bg-stats-success"
              value={data.totals.courses}
              index={2}
              title={c.coursesKpi}
              subtitle={c.coursesKpiSub}
              fact={c.coursesKpiFact.replace("{n}", String(data.totals.lessons))}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <PercentageCard
              icon={<ClipboardCheck className="h-5 w-5" />}
              iconBgClass="bg-stats-success-light text-stats-success"
              title={t.admin.statistics.completionRate}
              description={t.admin.statistics.completionDesc}
              percentage={data.completion.percent}
              index={3}
              barColorClass="bg-stats-success"
              caption={`${data.completion.submitted} / ${data.completion.expected} ${t.admin.statistics.submissionsLabel}`}
            />
            <KpiStatCard
              icon={Hourglass}
              iconBgClass="bg-stats-purple"
              value={data.pendingGrading.total}
              index={4}
              metricLabel={t.admin.statistics.submissionsLabel}
              title={t.admin.statistics.pendingGrading}
              subtitle={t.admin.statistics.pendingGradingSub}
              fact={t.admin.statistics.pendingGradingFact
                .replace("{quizzes}", String(data.pendingGrading.quizzes))
                .replace("{homeworks}", String(data.pendingGrading.homeworks))}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <KpiStatCard
              icon={UserPlus}
              iconBgClass="bg-primary"
              value={data.newStudents.thisMonth}
              index={5}
              title={c.newStudentsKpi}
              subtitle={c.newStudentsKpiSub}
              fact={c.newStudentsKpiFact.replace("{n}", String(data.newStudents.lastMonth))}
            />
            <KpiStatCard
              icon={TriangleAlert}
              iconBgClass="bg-rose-500"
              value={data.atRisk.total}
              index={6}
              title={c.atRiskKpi}
              subtitle={c.atRiskKpiSub
                .replace("{avg}", String(data.atRisk.avgBelow))
                .replace("{missed}", String(data.atRisk.missedAtLeast))}
              fact={c.atRiskKpiFact}
            />
          </div>

          <div className="overflow-hidden rounded-panel border border-hairline bg-white shadow-card dark:border-hairline dark:bg-slate-900">
            <h2 className="border-b border-hairline px-5 py-4 text-sm font-medium text-slate-900 dark:border-hairline dark:text-white">
              {c.perTeacherTitle}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-start text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                  <tr>
                    {[c.colTeacher, c.colStudents, c.colCourses, c.colAssistants, c.colCompletion, c.colPending, c.colLastLogin].map(
                      (h) => (
                        <th key={h} scope="col" className="px-5 py-3 text-start font-medium">
                          {h}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {data.teachers.map((row) => (
                    <tr key={row.id} className="border-t border-hairline dark:border-hairline">
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span dir="auto" className="font-medium text-slate-900 dark:text-white">{row.name}</span>
                          {row.blockedAt ? <StatusBadge variant="danger" icon={Ban} label={c.blocked} /> : null}
                        </div>
                        <span className="bidi-numeric text-xs text-slate-500">{row.phone}</span>
                      </td>
                      <td className="px-5 py-3"><span className="bidi-numeric">{row.studentsCount}</span></td>
                      <td className="px-5 py-3"><span className="bidi-numeric">{row.coursesCount}</span></td>
                      <td className="px-5 py-3"><span className="bidi-numeric">{row.assistantsCount}</span></td>
                      <td className="px-5 py-3"><span className="bidi-numeric">
                        {row.completion.expected > 0 ? `${row.completion.percent}%` : "—"}
                      </span></td>
                      <td className="px-5 py-3"><span className="bidi-numeric">{row.pendingGrading.total}</span></td>
                      <td className="px-5 py-3 text-xs text-slate-500">
                        {row.lastLoginAt ? dateFmt.format(new Date(row.lastLoginAt)) : c.never}
                      </td>
                    </tr>
                  ))}
                  {data.teachers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-6 text-center text-sm text-slate-500">
                        {c.emptyStaffTitle}
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
          <div className="overflow-hidden rounded-panel border border-hairline bg-white shadow-card dark:border-hairline dark:bg-slate-900">
            <h2 className="border-b border-hairline px-5 py-4 text-sm font-medium text-slate-900 dark:border-hairline dark:text-white">
              {c.atRiskKpi}
              {data.atRisk.total > data.atRisk.students.length ? (
                <span className="ms-2 text-xs font-normal text-slate-500">
                  {c.atRiskShowing
                    .replace("{shown}", String(data.atRisk.students.length))
                    .replace("{total}", String(data.atRisk.total))}
                </span>
              ) : null}
            </h2>
            {data.atRisk.students.length === 0 ? (
              <p className="px-5 py-6 text-center text-sm text-slate-500">{c.noAtRisk}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-start text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                    <tr>
                      {[c.colStudent, c.colAverage, c.colMissed, c.colTeachers].map((h) => (
                        <th key={h} scope="col" className="px-5 py-3 text-start font-medium">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.atRisk.students.map((s) => (
                      <tr key={s.id} className="border-t border-hairline dark:border-hairline">
                        <td className="px-5 py-3">
                          <span dir="auto" className="block font-medium text-slate-900 dark:text-white">{s.name}</span>
                          <span className="bidi-numeric text-xs text-slate-500">{s.phone}</span>
                        </td>
                        <td className={`px-5 py-3 ${s.average !== null && s.average < data.atRisk.avgBelow ? "font-medium text-rose-600 dark:text-rose-400" : ""}`}>
                          <span className="bidi-numeric">{s.average === null ? "—" : `${s.average}%`}</span>
                        </td>
                        <td className={`px-5 py-3 ${s.missed >= data.atRisk.missedAtLeast ? "font-medium text-rose-600 dark:text-rose-400" : ""}`}>
                          <span className="bidi-numeric">{s.missed}</span>
                        </td>
                        <td dir="auto" className="px-5 py-3 text-xs text-slate-600 dark:text-slate-300">
                          {s.teachers.length ? s.teachers.map((x) => x.name).join(" · ") : t.admin.students.noTeacher}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
