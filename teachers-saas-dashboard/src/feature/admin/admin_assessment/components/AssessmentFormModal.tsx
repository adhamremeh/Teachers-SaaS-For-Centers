"use client";

import { useState, type FormEvent } from "react";
import AdminModal, { useModalDirty } from "@/core/components/AdminModal";
import PrimaryButton from "@/core/components/primarybutton";
import SecondaryButton from "@/core/components/secondarybutton";
import type { Course } from "@/core/models/types";
import { useToast } from "@/core/components/Toast";
import { useTranslations } from "@/i18n/use-translations";
import {
  createAssessment,
  updateAssessment,
  type AdminAssessment,
  type AdminAssessmentDetail,
  type AssessmentKind,
  type AssessmentPayload,
} from "../services/assessmentService";
import { errorMessage, fromLocalInput, toLocalInput } from "../utils";

type Props = {
  kind: AssessmentKind;
  open: boolean;
  /** Edit when set, create otherwise. */
  assessment?: AdminAssessment | AdminAssessmentDetail | null;
  courses?: Course[];
  defaultCourseId?: string;
  onClose: () => void;
  onSaved: () => void;
};

const inputClass =
  "rounded-xl border border-hairline bg-slate-50/60 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white";
const checkClass =
  "flex items-center gap-2.5 rounded-xl border border-hairline bg-slate-50 dark:bg-slate-800/60 px-3.5 py-3 text-xs font-medium text-slate-700 dark:text-slate-300 hover:cursor-pointer";

function AssessmentForm({ kind, assessment, courses = [], defaultCourseId = "", onClose, onSaved }: Omit<Props, "open">) {
  const t = useTranslations();
  const toast = useToast();
  const [courseId, setCourseId] = useState(defaultCourseId);
  const [name, setName] = useState(assessment?.name ?? "");
  const [isVisible, setIsVisible] = useState(assessment?.isVisible ?? true);
  const [showGrades, setShowGrades] = useState(assessment?.showGrades ?? true);
  const [closeAt, setCloseAt] = useState(toLocalInput(assessment?.closeAt));
  const [openAt, setOpenAt] = useState(toLocalInput(assessment?.openAt));
  const [duration, setDuration] = useState(assessment?.duration ?? 30);
  const [password, setPassword] = useState(assessment?.password ?? "");
  const [allowLate, setAllowLate] = useState(assessment?.allowLateSubmission ?? false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const snapshot = JSON.stringify({ courseId, name, isVisible, showGrades, closeAt, openAt, duration, password, allowLate });
  const [initialSnapshot] = useState(snapshot);
  useModalDirty(snapshot !== initialSnapshot);


  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!assessment && !courseId) return;
    setSubmitting(true);
    setError(null);
    const payload: AssessmentPayload = {
      name: name.trim(),
      isVisible,
      showGrades,
      closeAt: fromLocalInput(closeAt),
      ...(kind === "quiz"
        ? { openAt: fromLocalInput(openAt), duration: Number(duration) || 30, password: password.trim() || null }
        : { allowLateSubmission: allowLate }),
    };
    try {
      if (assessment) await updateAssessment(kind, assessment.id, payload);
      else await createAssessment(kind, courseId, payload);
      toast.success(assessment ? t.common.toastUpdated : t.common.toastCreated);
      onSaved();
      onClose();
    } catch (err) {
      setError(errorMessage(err, t.admin.assessment.saveFailed));
    } finally {
      setSubmitting(false);
    }
  }

  return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {!assessment ? (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.assessment.courseLabel}</label>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="rounded-xl border border-hairline bg-white dark:bg-slate-800 dark:border-hairline dark:text-slate-100 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.assessment.nameLabel}</label>
          <input
            type="text"
            required
            maxLength={255}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.admin.assessment.namePlaceholder}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {kind === "quiz" ? (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.assessment.openAtLabel}</label>
              <input type="datetime-local" value={openAt} onChange={(e) => setOpenAt(e.target.value)} className={`${inputClass} bidi-numeric`} />
            </div>
          ) : null}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.assessment.closeAtLabel}</label>
            <input type="datetime-local" value={closeAt} onChange={(e) => setCloseAt(e.target.value)} className={`${inputClass} bidi-numeric`} />
          </div>
        </div>

        {kind === "quiz" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.assessment.durationLabel}</label>
              <input
                type="number"
                min={1}
                max={600}
                required
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className={`${inputClass} bidi-numeric`}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.assessment.passwordLabel}</label>
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.admin.assessment.passwordPlaceholder}
                className={inputClass}
              />
            </div>
          </div>
        ) : (
          <label className={checkClass}>
            <input type="checkbox" checked={allowLate} onChange={(e) => setAllowLate(e.target.checked)} className="h-4 w-4 accent-primary" />
            <span>{t.admin.assessment.allowLateLabel}</span>
          </label>
        )}

        <label className={checkClass}>
          <input type="checkbox" checked={isVisible} onChange={(e) => setIsVisible(e.target.checked)} className="h-4 w-4 accent-primary" />
          <span>{t.admin.assessment.visibleLabel}</span>
        </label>
        <label className={checkClass}>
          <input type="checkbox" checked={showGrades} onChange={(e) => setShowGrades(e.target.checked)} className="h-4 w-4 accent-primary" />
          <span>{t.admin.assessment.showGradesLabel}</span>
        </label>

        {error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">{error}</div>
        ) : null}

        <div className="mt-2 flex justify-end gap-2 border-t border-hairline pt-4">
          <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2.5" px="px-4" onClick={onClose} />
          <PrimaryButton
            type="submit"
            disabled={submitting}
            title={submitting ? t.common.saving : assessment ? t.common.save : t.common.create}
            fontsize="text-xs"
            py="py-2.5"
            px="px-5"
          />
        </div>
      </form>
  );
}

export default function AssessmentFormModal(props: Props) {
  const t = useTranslations();
  const copy = props.kind === "quiz" ? t.admin.quizzes : t.admin.homeworks;
  const { open, ...rest } = props;
  return (
    <AdminModal open={open} onClose={props.onClose} title={props.assessment ? copy.edit : copy.add}>
      <AssessmentForm {...rest} />
    </AdminModal>
  );
}
