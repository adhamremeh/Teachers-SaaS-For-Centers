import { Ban, CircleCheck, KeyRound, Pencil, Mail, Phone, Trash2, UserCog, UserMinus } from "lucide-react";
import type { Level, Student } from "@/core/models/types";
import StatusBadge from "@/core/components/StatusBadge";
import { useTranslations } from "@/i18n/use-translations";
import { getLocalizedLevelLabel } from "../../services/adminHomeService";

type StudentCardProps = {
  student: Student;
  locale?: string;
  levels?: Level[];
  onEdit: (student: Student) => void;
  onResetPassword: (student: Student) => void;
  onRemove: (student: Student) => void;
  /** Teacher/assistant: remove removes from their list only. Center: remove deletes the account. */
  removeMode?: "delete" | "unlink";
  /** Center only. */
  onToggleBlock?: (student: Student) => void;
  /** Center only. */
  onManageTeachers?: (student: Student) => void;
};

export default function StudentCard({
  student,
  locale = "en",
  levels = [],
  onEdit,
  onResetPassword,
  onRemove,
  removeMode = "delete",
  onToggleBlock,
  onManageTeachers,
}: StudentCardProps) {
  const t = useTranslations();
  const initial = (student.name || "S").trim().charAt(0).toUpperCase();
  const displayLevel = getLocalizedLevelLabel(student.level, levels, locale);

  return (
    <article className="flex flex-col justify-between gap-4 rounded-panel border border-hairline bg-white p-5 shadow-card transition-colors duration-300  hover:border-primary/30 hover:shadow-float dark:border-hairline dark:bg-slate-900 sm:flex-row sm:items-center">
      <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-card bg-primary-fill text-base font-medium text-primary shadow-xs dark:from-primary/30 dark:to-primary/20 dark:text-blue-300">
          {initial}
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 dir="auto" className="truncate text-base font-medium text-slate-900 dark:text-white">
              {student.name}
            </h3>
            {displayLevel ? <StatusBadge variant="course" label={displayLevel} /> : null}
            {student.blockedAt ? (
              <StatusBadge variant="danger" icon={Ban} label={t.admin.students.blocked} />
            ) : (
              <StatusBadge variant="active" label={t.admin.students.activeBadge} />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-primary dark:text-blue-400" />
              <span className="bidi-numeric font-semibold text-slate-700 dark:text-slate-200">
                {student.phone}
              </span>
            </span>
            {student.email ? (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                <span className="truncate">{student.email}</span>
              </span>
            ) : null}
            {student.teachers ? (
              <span className="inline-flex items-center gap-1.5">
                <UserCog className="h-3.5 w-3.5 text-slate-400" />
                <span dir="auto" className="truncate">
                  {student.teachers.length ? student.teachers.map((x) => x.name).join(" · ") : t.admin.students.noTeacher}
                </span>
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-hairline pt-3 dark:border-hairline sm:border-t-0 sm:pt-0">
        <button
          type="button"
          onClick={() => onEdit(student)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:cursor-pointer active:scale-95 hover:bg-slate-50 dark:border-hairline dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <Pencil className="h-3.5 w-3.5 text-primary dark:text-blue-400" />
          <span>{t.admin.students.editStudent}</span>
        </button>

        <button
          type="button"
          onClick={() => onResetPassword(student)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:cursor-pointer active:scale-95 hover:bg-slate-50 dark:border-hairline dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <KeyRound className="h-3.5 w-3.5 text-primary dark:text-blue-400" />
          <span>{t.admin.students.resetPassword}</span>
        </button>

        {onManageTeachers ? (
          <button
            type="button"
            onClick={() => onManageTeachers(student)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:cursor-pointer active:scale-95 hover:bg-slate-50 dark:border-hairline dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <UserCog className="h-3.5 w-3.5 text-primary dark:text-blue-400" />
            <span>{t.admin.students.teachersLabel}</span>
          </button>
        ) : null}

        {onToggleBlock ? (
        <button
          type="button"
          onClick={() => onToggleBlock(student)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:cursor-pointer active:scale-95 hover:bg-slate-50 dark:border-hairline dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          {student.blockedAt ? (
            <CircleCheck className="h-3.5 w-3.5 text-primary dark:text-blue-400" />
          ) : (
            <Ban className="h-3.5 w-3.5 text-primary dark:text-blue-400" />
          )}
          <span>{student.blockedAt ? t.admin.students.unblock : t.admin.students.block}</span>
        </button>
        ) : null}

        <button
          type="button"
          onClick={() => onRemove(student)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 transition-colors hover:cursor-pointer active:scale-95 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-400 dark:hover:bg-rose-900/60"
          aria-label={removeMode === "unlink" ? t.admin.students.removeFromList : t.admin.students.removeStudent}
          title={removeMode === "unlink" ? t.admin.students.removeFromList : t.admin.students.removeStudent}
        >
          {removeMode === "unlink" ? <UserMinus className="h-3.5 w-3.5" /> : <Trash2 className="h-3.5 w-3.5" />}
        </button>
      </div>
    </article>
  );
}
