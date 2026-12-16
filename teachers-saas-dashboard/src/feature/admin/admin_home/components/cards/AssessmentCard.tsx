import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Clock, Copy, KeyRound, ListChecks, LoaderCircle, Medal, Paperclip, Pencil, Trash2 } from "lucide-react";
import VisibilitySwitch from "@/core/components/VisibilitySwitch";
import StatusBadge from "@/core/components/StatusBadge";
import { useTranslations } from "@/i18n/use-translations";
import type { AdminAssessment, AssessmentKind } from "../../../admin_assessment/services/assessmentService";
import { formatDateTime } from "../../../admin_assessment/utils";
import AssessmentProgress from "./AssessmentProgress";
import { assessmentPhase } from "./assessmentPhase";

type AssessmentCardProps = {
  kind: AssessmentKind;
  assessment: AdminAssessment;
  courseName?: string;
  locale: string;
  now: number;
  enrolledCount?: number;
  onEdit: (assessment: AdminAssessment) => void;
  onDelete: (assessment: AdminAssessment) => void;
  onToggleVisible: (assessment: AdminAssessment) => Promise<void>;
  onDuplicate: (assessment: AdminAssessment) => Promise<void>;
  isNew?: boolean;
};

const iconBtn =
  "inline-flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-slate-50 md:h-auto md:w-auto md:p-2.5 text-slate-500 transition-colors hover:cursor-pointer active:scale-95 dark:border-hairline dark:bg-slate-800 dark:text-slate-400";

export default function AssessmentCard({ kind, assessment, courseName, locale, now, enrolledCount, onEdit, onDelete, onToggleVisible, onDuplicate, isNew }: AssessmentCardProps) {
  const [toggling, setToggling] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const t = useTranslations();
  const a = t.admin.assessment;
  const Icon = kind === "quiz" ? Medal : Paperclip;
  const phase = assessmentPhase(assessment, now);
  const windowStart = Date.parse((assessment.openAt ?? assessment.createdAt) as string);
  const windowEnd = assessment.closeAt ? Date.parse(assessment.closeAt) : null;

  return (
    <article className={`group flex flex-col gap-4 rounded-panel border border-hairline bg-white p-5 shadow-card transition-colors duration-300  hover:border-primary/35 hover:shadow-float dark:border-hairline dark:bg-slate-900 ${isNew ? "pop" : ""}`}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
          <Icon className="h-5 w-5" />
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 dir="auto" className="truncate text-base font-medium text-slate-900 dark:text-white">{assessment.name}</h3>
            <VisibilitySwitch
              checked={assessment.isVisible}
              busy={toggling}
              onToggle={async () => {
                setToggling(true);
                try {
                  await onToggleVisible(assessment);
                } finally {
                  setToggling(false);
                }
              }}
            />
            {kind === "quiz" && assessment.password ? (
              <StatusBadge variant="warning" icon={KeyRound} label={a.passwordBadge} />
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500 dark:text-slate-400">
            {courseName ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-fill px-2.5 py-0.5 font-medium text-primary-dark dark:bg-primary/20 dark:text-blue-300">
                {courseName}
              </span>
            ) : null}
            {kind === "quiz" && assessment.openAt ? (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-primary dark:text-blue-400" />
                {a.opens} {formatDateTime(assessment.openAt, locale)}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-primary dark:text-blue-400" />
              {a.closes} {assessment.closeAt ? formatDateTime(assessment.closeAt, locale) : a.noDeadline}
            </span>
            {kind === "quiz" ? (
              <span className="bidi-numeric">
                {assessment.duration} {a.minutes}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1">
              <ListChecks className="h-3.5 w-3.5 text-primary dark:text-blue-400" />
              <span className="bidi-numeric font-medium text-slate-700 dark:text-slate-200">{assessment.questionCount}</span> {a.questionsCount}
              {" · "}
              <span className="bidi-numeric font-medium text-slate-700 dark:text-slate-200">{assessment.totalPoints}</span> {a.totalPoints}
              {" · "}
              <span className="bidi-numeric font-medium text-slate-700 dark:text-slate-200">{assessment.submittedCount}</span> {a.submittedCount}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-hairline pt-3 dark:border-hairline sm:border-t-0 sm:pt-0">
        <button type="button" onClick={() => onEdit(assessment)} aria-label={t.common.edit} className={`${iconBtn} hover:border-primary/40 hover:text-primary`}>
          <Pencil className="h-4 w-4" />
        </button>
        <button
          type="button"
          disabled={duplicating}
          onClick={async () => {
            setDuplicating(true);
            try {
              await onDuplicate(assessment);
            } finally {
              setDuplicating(false);
            }
          }}
          aria-label={a.duplicate}
          title={a.duplicate}
          className={`${iconBtn} hover:border-primary/40 hover:text-primary disabled:cursor-wait disabled:opacity-60`}
        >
          {duplicating ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Copy className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => onDelete(assessment)}
          aria-label={t.common.delete}
          className={`${iconBtn} hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:hover:border-rose-900 dark:hover:bg-rose-950/60 dark:hover:text-rose-400`}
        >
          <Trash2 className="h-4 w-4" />
        </button>

        <Link
          href={`/${locale}/admin/${kind}/${assessment.id}`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-medium text-white transition-colors duration-300 "
        >
          <span>{a.show}</span>
          <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
        </Link>
      </div>
      </div>
      <AssessmentProgress
        phase={phase}
        courseId={assessment.courseId}
        now={now}
        windowStart={windowStart}
        windowEnd={windowEnd}
        submitted={assessment.submittedCount}
        pending={assessment.pendingGradingCount}
        enrolled={enrolledCount}
        href={`/${locale}/admin/${kind}/${assessment.id}`}
      />
    </article>
  );
}
