"use client";

import { useRef, useState, type FormEvent } from "react";
import { ImagePlus, Plus, X } from "lucide-react";
import QuestionImage from "@/core/components/QuestionImage";
import { uploadFileToMinio } from "@/feature/admin/admin_lesson_page/services/lessonPageService";
import AdminModal, { useModalDirty } from "@/core/components/AdminModal";
import PrimaryButton from "@/core/components/primarybutton";
import SecondaryButton from "@/core/components/secondarybutton";
import { useToast } from "@/core/components/Toast";
import { useTranslations } from "@/i18n/use-translations";
import { errorMessage } from "../../admin_assessment/utils";
import {
  createQuestion,
  updateQuestion,
  type BankQuestion,
  type QuestionType,
} from "../services/questionService";

type Props = {
  open: boolean;
  question?: BankQuestion | null; // edit when set
  onClose: () => void;
  onSaved: (question: BankQuestion) => void;
};

const TYPES: QuestionType[] = ["mcq", "trueFalse", "complete", "essay"];
const inputClass =
  "rounded-xl border border-hairline bg-slate-50/60 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Optional image control: uploads to MinIO (questions/), shows thumbnail + remove. */
function ImagePicker({
  value,
  onChange,
  alt,
  compact,
}: {
  value: string | null;
  onChange: (key: string | null) => void;
  alt: string;
  compact?: boolean;
}) {
  const t = useTranslations();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pct, setPct] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function pick(file: File | undefined) {
    if (!file) return;
    setErr(null);
    if (!file.type.startsWith("image/")) return setErr(t.admin.questions.pictureInvalid);
    if (file.size > MAX_IMAGE_BYTES) return setErr(t.admin.questions.pictureTooLarge);
    setPct(0);
    try {
      onChange(await uploadFileToMinio(file, setPct, "questions"));
    } catch (e) {
      setErr(errorMessage(e, t.admin.assessment.saveFailed, t.admin.questions.errors));
    } finally {
      setPct(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={pct !== null}
          onClick={() => inputRef.current?.click()}
          aria-label={t.admin.questions.addPicture}
          className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-hairline px-2 py-1.5 text-xs font-medium text-primary hover:cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          {compact ? null : t.admin.questions.addPicture}
        </button>
        <input ref={inputRef} type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
        {pct !== null ? (
          <span className="bidi-numeric text-xs text-slate-600 dark:text-slate-300">
            {t.admin.questions.pictureUploading.replace("{pct}", String(pct))}
          </span>
        ) : null}
        {value ? (
          <>
            <QuestionImage fileKey={value} alt={alt} className="max-h-16" />
            <button
              type="button"
              onClick={() => onChange(null)}
              aria-label={t.admin.questions.removePicture}
              className="rounded-lg p-1.5 text-slate-400 hover:cursor-pointer hover:bg-rose-50 hover:text-rose-600"
            >
              <X className="h-4 w-4" />
            </button>
          </>
        ) : null}
      </div>
      {err ? <span className="text-xs font-semibold text-rose-700">{err}</span> : null}
    </div>
  );
}

function QuestionForm({ question, onClose, onSaved }: Omit<Props, "open">) {
  const t = useTranslations();
  const toast = useToast();
  const [type, setType] = useState<QuestionType>(question?.type ?? "mcq");
  const [name, setName] = useState(question?.name ?? "");
  const [choices, setChoices] = useState<string[]>(question?.type === "mcq" && question.choices ? question.choices : ["", ""]);
  const [imageKey, setImageKey] = useState<string | null>(question?.imageKey ?? null);
  const [choiceImages, setChoiceImages] = useState<(string | null)[]>(() => {
    const n = question?.type === "mcq" && question.choices ? question.choices.length : 2;
    return Array.from({ length: n }, (_, i) => question?.choiceImages?.[i] ?? null);
  });
  const [correct, setCorrect] = useState<string>(() =>
    question?.type === "mcq"
      ? String(Math.max(0, (question.choices ?? []).indexOf(question.correctAnswer ?? "")))
      : (question?.correctAnswer ?? (question?.type === "trueFalse" ? "True" : question ? "" : "0"))
  ); // mcq: choice index as string; trueFalse: "True"|"False"; complete: reference text
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const snapshot = JSON.stringify({ type, name, choices, correct, imageKey, choiceImages });
  const [initialSnapshot] = useState(snapshot);
  useModalDirty(snapshot !== initialSnapshot);


  function changeType(next: QuestionType) {
    setType(next);
    setCorrect(next === "trueFalse" ? "True" : next === "mcq" ? "0" : "");
  }

  function removeChoice(i: number) {
    setChoices((c) => c.filter((_, idx) => idx !== i));
    setChoiceImages((c) => c.filter((_, idx) => idx !== i));
    const cur = Number(correct);
    if (i < cur) setCorrect(String(cur - 1));
    else if (i === cur) setCorrect("0");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const trimmed = choices.map((c) => c.trim());
      const payload =
        type === "mcq"
          ? { type, name: name.trim(), choices: trimmed, correctAnswer: trimmed[Number(correct)] ?? "" }
          : type === "trueFalse"
            ? { type, name: name.trim(), choices: null, correctAnswer: correct }
            : type === "complete"
              ? { type, name: name.trim(), choices: null, correctAnswer: correct.trim() || null }
              : { type, name: name.trim(), choices: null, correctAnswer: null };
      const images = type === "mcq" && choiceImages.some(Boolean) ? choiceImages : null;
      const res = question
        ? await updateQuestion(question.id, { ...payload, imageKey, choiceImages: images })
        : await createQuestion({ ...payload, imageKey, choiceImages: images });
      toast.success(question ? t.common.toastUpdated : t.common.toastCreated);
      onSaved(res.data);
      onClose();
    } catch (err) {
      setError(errorMessage(err, t.admin.assessment.saveFailed, t.admin.questions.errors));
    } finally {
      setSubmitting(false);
    }
  }

  return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.questions.typeLabel}</label>
          <select
            value={type}
            onChange={(e) => changeType(e.target.value as QuestionType)}
            className="rounded-xl border border-hairline bg-white dark:bg-slate-800 dark:border-hairline dark:text-slate-100 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            {TYPES.map((ty) => (
              <option key={ty} value={ty}>
                {t.admin.questions.types[ty]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.questions.textLabel}</label>
          <textarea
            required
            rows={3}
            maxLength={5000}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.admin.questions.textPlaceholder}
            className={inputClass}
          />
          <ImagePicker value={imageKey} onChange={setImageKey} alt={t.admin.questions.pictureAlt} />
        </div>

        {type === "mcq" ? (
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.questions.choicesLabel}</label>
            {choices.map((c, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correct-choice"
                  checked={Number(correct) === i}
                  onChange={() => setCorrect(String(i))}
                  className="h-4 w-4 accent-primary"
                />
                <input
                  type="text"
                  required
                  value={c}
                  onChange={(e) => setChoices((arr) => arr.map((x, idx) => (idx === i ? e.target.value : x)))}
                  placeholder={`${t.admin.questions.choicePlaceholder} ${i + 1}`}
                  className={`${inputClass} flex-1`}
                />
                <ImagePicker
                  compact
                  value={choiceImages[i] ?? null}
                  onChange={(k) => setChoiceImages((arr) => arr.map((x, idx) => (idx === i ? k : x)))}
                  alt={t.admin.questions.choicePictureAlt}
                />
                {choices.length > 2 ? (
                  <button
                    type="button"
                    onClick={() => removeChoice(i)}
                    aria-label={t.admin.questions.removeChoice}
                    className="rounded-lg p-1.5 text-slate-400 hover:cursor-pointer hover:bg-rose-50 hover:text-rose-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            ))}
            {choices.length < 10 ? (
              <button
                type="button"
                onClick={() => {
                  setChoices((c) => [...c, ""]);
                  setChoiceImages((c) => [...c, null]);
                }}
                className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-primary hover:cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                {t.admin.questions.addChoice}
              </button>
            ) : null}
          </div>
        ) : null}

        {type === "trueFalse" ? (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.questions.correctLabel}</label>
            <div className="flex gap-4">
              {(["True", "False"] as const).map((v) => (
                <label key={v} className="flex items-center gap-2 text-sm font-semibold hover:cursor-pointer">
                  <input
                    type="radio"
                    name="tf-correct"
                    checked={correct === v}
                    onChange={() => setCorrect(v)}
                    className="h-4 w-4 accent-primary"
                  />
                  {v === "True" ? t.admin.questions.trueLabel : t.admin.questions.falseLabel}
                </label>
              ))}
            </div>
          </div>
        ) : null}

        {type === "complete" ? (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.questions.referenceLabel}</label>
            <input type="text" value={correct} onChange={(e) => setCorrect(e.target.value)} className={inputClass} />
          </div>
        ) : null}

        {error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            {error}
          </div>
        ) : null}

        <div className="mt-2 flex justify-end gap-2 border-t border-hairline pt-4">
          <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2.5" px="px-4" onClick={onClose} />
          <PrimaryButton
            type="submit"
            disabled={submitting}
            title={submitting ? t.common.saving : t.common.save}
            fontsize="text-xs"
            py="py-2.5"
            px="px-5"
          />
        </div>
      </form>
  );
}

export default function QuestionFormModal({ open, question, onClose, onSaved }: Props) {
  const t = useTranslations();
  return (
    <AdminModal
      open={open}
      onClose={onClose}
      title={question ? t.admin.questions.edit : t.admin.questions.add}
      maxWidthClass="max-w-xl"
    >
      <QuestionForm question={question} onClose={onClose} onSaved={onSaved} />
    </AdminModal>
  );
}
