"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import AllCaughtUp from "@/core/components/illustrations/AllCaughtUp";
import StatusBadge from "@/core/components/StatusBadge";
import { useTranslations } from "@/i18n/use-translations";
import type { AssessmentKind, SubmissionRow, SubmissionStatus } from "../services/assessmentService";
import { formatDateTime } from "../utils";

type Filter = "all" | SubmissionStatus;

type Props = {
  kind: AssessmentKind;
  assessmentId: string;
  rows: SubmissionRow[];
  locale: string;
};

export default function AssessmentSubmissionsSection({ kind, assessmentId, rows, locale }: Props) {
  const t = useTranslations();
  const a = t.admin.assessment;
  const [filter, setFilter] = useState<Filter>("all");

  const chips: { key: Filter; label: string }[] = [
    { key: "all", label: a.filterAll },
    { key: "pending_grading", label: a.filterPending },
    { key: "graded", label: a.filterGraded },
    { key: "in_progress", label: a.filterInProgress },
  ];
  const shown = useMemo(() => rows.filter((r) => filter === "all" || r.status === filter), [rows, filter]);
  const statusBadge = (s: SubmissionStatus) =>
    s === "graded" ? (
      <StatusBadge variant="success" label={a.statusGraded} />
    ) : s === "pending_grading" ? (
      <StatusBadge variant="warning" label={a.statusPending} />
    ) : (
      <StatusBadge variant="draft" label={a.statusInProgress} />
    );

  return (
    <section className="flex flex-col gap-4 rounded-panel border border-hairline bg-white p-5 shadow-card dark:border-hairline dark:bg-slate-900">
      <div>
        <h2 className="text-base font-medium text-slate-900 dark:text-white">{a.submissionsTitle}</h2>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{a.submissionsSubtitle}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {chips.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setFilter(c.key)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors hover:cursor-pointer ${
              filter === c.key ? "bg-primary text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-4 text-center">
          {filter === "pending_grading" && rows.length > 0 ? <AllCaughtUp className="pop h-24 w-auto" /> : null}
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{a.noSubmissions}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {shown.map((r) => (
            <div
              key={r.attemptId}
              className="flex flex-col gap-3 rounded-xl border border-hairline px-3.5 py-3 dark:border-hairline sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-sm font-medium text-slate-900 dark:text-white">{r.studentName}</span>
                <span className="bidi-numeric text-xs text-slate-500 dark:text-slate-400">
                  {r.studentPhone} · {formatDateTime(r.submittedAt, locale)}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {r.isLate ? <StatusBadge variant="danger" label={a.late} /> : null}
                {statusBadge(r.status)}
                <span className="bidi-numeric min-w-14 text-sm font-medium text-slate-800 dark:text-slate-100">
                  {r.totalGrade === null ? "—" : `${r.totalGrade} / ${r.maxTotal}`}
                </span>
                {r.submittedAt ? (
                  <Link
                    href={`/${locale}/admin/${kind}/${assessmentId}/submission/${r.attemptId}`}
                    className="rounded-xl bg-primary px-3.5 py-2 text-xs font-medium text-white shadow-card"
                  >
                    {r.status === "pending_grading" ? a.grade : a.view}
                  </Link>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
