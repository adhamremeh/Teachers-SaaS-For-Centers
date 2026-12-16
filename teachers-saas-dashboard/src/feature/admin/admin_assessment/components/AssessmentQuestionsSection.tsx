"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import QuestionImage from "@/core/components/QuestionImage";
import PrimaryButton from "@/core/components/primarybutton";
import SecondaryButton from "@/core/components/secondarybutton";
import { useToast } from "@/core/components/Toast";
import { useTranslations } from "@/i18n/use-translations";
import QuestionTypeBadge from "../../admin_questions/components/QuestionTypeBadge";
import type { BankQuestion } from "../../admin_questions/services/questionService";
import {
  setAssessmentQuestions,
  type AdminAssessmentDetail,
  type AssessmentKind,
  type AssessmentQuestion,
} from "../services/assessmentService";
import { errorMessage } from "../utils";
import QuestionPickerModal from "./QuestionPickerModal";

type Props = {
  kind: AssessmentKind;
  assessment: AdminAssessmentDetail;
  onSaved: (detail: AdminAssessmentDetail) => void;
};

const iconBtn =
  "rounded-lg p-1.5 text-slate-500 dark:text-slate-400 hover:cursor-pointer active:scale-95 transition-transform hover:bg-slate-100 disabled:opacity-30 disabled:hover:cursor-not-allowed";

export default function AssessmentQuestionsSection({ kind, assessment, onSaved }: Props) {
  const t = useTranslations();
  const toast = useToast();
  const a = t.admin.assessment;
  const [list, setList] = useState<AssessmentQuestion[]>(assessment.questions);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const locked = assessment.hasAttempts;

  function move(i: number, dir: -1 | 1) {
    setList((cur) => {
      const j = i + dir;
      if (j < 0 || j >= cur.length) return cur;
      const next = [...cur];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  function addFromBank(questions: BankQuestion[]) {
    setList((cur) => [
      ...cur,
      ...questions.map((q) => ({
        questionId: q.id,
        order: 0,
        maxPoints: 1,
        type: q.type,
        name: q.name,
        choices: q.choices,
        correctAnswer: q.correctAnswer,
        imageKey: q.imageKey,
        choiceImages: q.choiceImages,
      })),
    ]);
  }

  async function handleSave() {
    setSaving(true);
    setMessage(null);
    try {
      const res = await setAssessmentQuestions(
        kind,
        assessment.id,
        list.map((q, i) => ({ questionId: q.questionId, order: i + 1, maxPoints: q.maxPoints }))
      );
      onSaved(res.data);
      toast.success(a.questionsSaved);
    } catch (err) {
      setMessage({ ok: false, text: errorMessage(err, a.saveFailed) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="flex flex-col gap-4 rounded-panel border border-hairline bg-white p-5 shadow-card dark:border-hairline dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-medium text-slate-900 dark:text-white">{a.questionsTitle}</h2>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{a.questionsSubtitle}</p>
        </div>
        <div className="flex gap-2">
          <SecondaryButton
            preicon={Plus}
            title={a.addFromBank}
            fontsize="text-xs"
            py="py-2"
            px="px-3.5"
            disabled={locked}
            onClick={() => setPickerOpen(true)}
          />
          <PrimaryButton
            title={saving ? t.common.saving : a.saveQuestions}
            fontsize="text-xs"
            py="py-2"
            px="px-4"
            disabled={locked || saving}
            onClick={handleSave}
          />
        </div>
      </div>

      {locked ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-700">
          {a.lockedNotice}
        </div>
      ) : null}
      {message ? (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
            message.ok ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {message.text}
        </div>
      ) : null}

      {list.length === 0 ? (
        <p className="py-4 text-center text-xs font-medium text-slate-500 dark:text-slate-400">{a.noQuestions}</p>
      ) : (
        <ol className="flex flex-col gap-2">
          {list.map((q, i) => (
            <li
              key={q.questionId}
              className="flex flex-col gap-3 rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-3 dark:border-hairline dark:bg-slate-800/50 sm:flex-row sm:items-center"
            >
              <span className="bidi-numeric flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-medium text-white">
                {i + 1}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <QuestionTypeBadge type={q.type} />
                <p dir="auto" className="line-clamp-2 text-sm font-semibold text-slate-900 dark:text-white">{q.name}</p>
                {q.imageKey ? <QuestionImage fileKey={q.imageKey} alt={q.name} className="max-h-16" /> : null}
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                {a.maxPoints}
                <input
                  type="number"
                  min={0.25}
                  max={100}
                  step={0.25}
                  disabled={locked}
                  value={q.maxPoints}
                  onChange={(e) =>
                    setList((cur) => cur.map((x, idx) => (idx === i ? { ...x, maxPoints: Number(e.target.value) } : x)))
                  }
                  className="bidi-numeric w-20 rounded-lg border border-hairline bg-white dark:bg-slate-800 dark:border-hairline dark:text-slate-100 px-2.5 py-1.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 disabled:opacity-60"
                />
              </label>
              <div className="flex items-center">
                <button type="button" disabled={locked || i === 0} onClick={() => move(i, -1)} aria-label={a.moveUp} className={iconBtn}>
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={locked || i === list.length - 1}
                  onClick={() => move(i, 1)}
                  aria-label={a.moveDown}
                  className={iconBtn}
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => setList((cur) => cur.filter((_, idx) => idx !== i))}
                  aria-label={a.remove}
                  className={`${iconBtn} hover:text-rose-600`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <QuestionPickerModal
        open={pickerOpen}
        excludeIds={list.map((q) => q.questionId)}
        onClose={() => setPickerOpen(false)}
        onAdd={addFromBank}
      />
    </section>
  );
}
