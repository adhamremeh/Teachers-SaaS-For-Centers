"use client";

import StatusBadge from "@/core/components/StatusBadge";
import SecondaryButton from "@/core/components/secondarybutton";
import { useTranslations } from "@/i18n/use-translations";
import type { AdminAssessmentDetail, AssessmentKind } from "../services/assessmentService";
import { formatDateTime } from "../utils";

type Props = {
  kind: AssessmentKind;
  assessment: AdminAssessmentDetail;
  locale: string;
  onEdit: () => void;
};

export default function AssessmentDetailsSection({ kind, assessment, locale, onEdit }: Props) {
  const t = useTranslations();
  const a = t.admin.assessment;
  const rows: [string, React.ReactNode][] = [
    [a.courseLabel, assessment.courseName ?? "—"],
    ...(kind === "quiz"
      ? ([
          [a.openAtLabel, formatDateTime(assessment.openAt, locale)],
          [a.durationLabel, `${assessment.duration} ${a.minutes}`],
          [a.passwordLabel, assessment.password ? assessment.password : "—"],
        ] as [string, React.ReactNode][])
      : ([[a.allowLateLabel, assessment.allowLateSubmission ? "✓" : "—"]] as [string, React.ReactNode][])),
    [a.closeAtLabel, assessment.closeAt ? formatDateTime(assessment.closeAt, locale) : a.noDeadline],
    [a.showGradesLabel, assessment.showGrades ? "✓" : "—"],
  ];

  return (
    <section className="flex flex-col gap-4 rounded-panel border border-hairline bg-white p-5 shadow-card dark:border-hairline dark:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 dir="auto" className="truncate text-xl font-medium text-slate-900 dark:text-white">{assessment.name}</h1>
          <div className="flex items-center gap-2">
            <StatusBadge variant={assessment.isVisible ? "success" : "draft"} label={assessment.isVisible ? t.common.visible : t.common.hidden} />
          </div>
        </div>
        <SecondaryButton title={t.common.edit} fontsize="text-xs" py="py-2" px="px-4" onClick={onEdit} />
      </div>
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-0.5 rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-800/60">
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</dt>
            <dd className="bidi-numeric text-sm font-medium text-slate-900 dark:text-white">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
