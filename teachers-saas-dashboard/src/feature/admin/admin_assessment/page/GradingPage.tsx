"use client";

import { GRADING_CHANGED } from "@/core/hooks";
import AllCaughtUp from "@/core/components/illustrations/AllCaughtUp";
import { clearQueue, loadQueue, submissionHref, type QueueItem } from "../services/gradingQueue";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import QuestionImage from "@/core/components/QuestionImage";
import Header from "@/core/components/header";
import Footer from "@/core/components/footer";
import StatusBadge from "@/core/components/StatusBadge";
import PrimaryButton from "@/core/components/primarybutton";
import SecondaryButton from "@/core/components/secondarybutton";
import UnsavedBadge from "@/core/components/UnsavedBadge";
import { useToast } from "@/core/components/Toast";
import { useUnsavedChangesGuard } from "@/core/hooks";
import { useTranslations } from "@/i18n/use-translations";
import QuestionTypeBadge from "../../admin_questions/components/QuestionTypeBadge";
import {
  fetchSubmission,
  fetchSubmissions,
  saveGrades,
  type AssessmentKind,
  type SubmissionDetail,
  type SubmissionRow,
} from "../services/assessmentService";
import { errorMessage, formatDateTime } from "../utils";

type Draft = { grade: string; feedback: string };

function toDrafts(d: SubmissionDetail): Record<string, Draft> {
  return Object.fromEntries(
    d.answers.map((a) => [a.questionId, { grade: a.grade === null ? "" : String(a.grade), feedback: a.feedback ?? "" }])
  );
}

type Props = { kind: AssessmentKind; id: string; attemptId: string };

export default function GradingPage({ kind, id, attemptId }: Props) {
  const t = useTranslations();
  const a = t.admin.assessment;
  const toast = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const locale = pathname.split("/")[1] === "ar" ? "ar" : "en";
  const [detail, setDetail] = useState<SubmissionDetail | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [rows, setRows] = useState<SubmissionRow[]>([]);
  const queueMode = useSearchParams().get("queue") === "1";
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [queueDone, setQueueDone] = useState(false);
  const tabHref = `/${locale}/admin/${kind === "quiz" ? "quizzes" : "homeworks"}`;

  function finishQueue() {
    clearQueue();
    setQueueDone(true);
    toast.success(a.queueDone);
  }

  const load = useCallback(async () => {
    try {
      const res = await fetchSubmission(kind, id, attemptId);
      if (queueMode) {
        const q = loadQueue();
        setQueue(q);
        // Already graded elsewhere: skip to the next waiting item.
        if (res.data.status !== "pending_grading") {
          const at = q.findIndex((x) => x.attemptId === attemptId);
          if (at >= 0) {
            const nxt = q[at + 1];
            if (nxt) router.replace(submissionHref(locale, nxt.kind, nxt.assessmentId, nxt.attemptId, true));
            else {
              clearQueue();
              setQueueDone(true);
              toast.success(a.queueDone);
            }
            return;
          }
        }
      }
      setDetail(res.data);
      setDrafts(toDrafts(res.data));
    } catch (err) {
      setMessage({ ok: false, text: errorMessage(err, a.loadFailed) });
    }
    // Navigation list is optional: grading still works without it.
    fetchSubmissions(kind, id).then((res) => setRows(res.data.filter((x) => x.submittedAt))).catch(() => {});
  }, [kind, id, attemptId, a.loadFailed, a.queueDone, queueMode, locale, router, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const original = detail ? toDrafts(detail) : {};
  const isChanged = (qid: string) => {
    const d = drafts[qid];
    const o = original[qid];
    return !!d && !!o && (d.grade !== o.grade || d.feedback !== o.feedback);
  };
  const gradeInvalid = (qid: string, max: number) => {
    const g = drafts[qid]?.grade;
    if (!g) return false;
    const n = Number(g);
    return !Number.isFinite(n) || n < 0 || n > max;
  };
  const dirty = !!detail && detail.answers.some((x) => isChanged(x.questionId));
  const guard = useUnsavedChangesGuard(dirty);

  const idx = rows.findIndex((x) => x.attemptId === attemptId);
  const prevRow = idx > 0 ? rows[idx - 1] : null;
  const nextRow = idx >= 0 && idx < rows.length - 1 ? rows[idx + 1] : null;
  const submissionUrl = (aid: string) => submissionHref(locale, kind, id, aid, queueMode);
  const qi = queue.findIndex((x) => x.attemptId === attemptId);

  /** Returns true when there is nothing left to save or the save succeeded. */
  async function handleSave(): Promise<boolean> {
    if (!detail) return false;
    const changed = detail.answers.filter((x) => {
      const d = drafts[x.questionId];
      return d.grade !== "" && isChanged(x.questionId);
    });
    if (detail.answers.some((x) => gradeInvalid(x.questionId, x.maxPoints))) {
      setMessage({ ok: false, text: a.gradeRange });
      return false;
    }
    if (changed.length === 0) return true;
    setSaving(true);
    setMessage(null);
    try {
      const res = await saveGrades(
        kind,
        id,
        attemptId,
        changed.map((x) => ({
          questionId: x.questionId,
          grade: Number(drafts[x.questionId].grade),
          feedback: drafts[x.questionId].feedback,
        }))
      );
      setDetail(res.data);
      setDrafts(toDrafts(res.data));
      toast.success(a.gradesSaved);
      window.dispatchEvent(new Event(GRADING_CHANGED));
      return true;
    } catch (err) {
      setMessage({ ok: false, text: errorMessage(err, a.saveFailed) });
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAndNext() {
    if (!(await handleSave())) return;
    if (queueMode && qi >= 0) {
      const nxt = queue[qi + 1];
      if (nxt) router.push(submissionHref(locale, nxt.kind, nxt.assessmentId, nxt.attemptId, true));
      else finishQueue();
      return;
    }
    const next = rows.find((x) => x.status === "pending_grading" && x.attemptId !== attemptId);
    if (next) router.push(submissionUrl(next.attemptId));
    else {
      toast.success(a.allGraded);
      router.push(`/${locale}/admin/${kind}/${id}`);
    }
  }

  // Ctrl/Cmd+S saves. Ref keeps the listener on the latest closure.
  const saveRef = useRef(handleSave);
  useEffect(() => {
    saveRef.current = handleSave;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void saveRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const setDraft = (qid: string, patch: Partial<Draft>) =>
    setDrafts((cur) => ({ ...cur, [qid]: { ...cur[qid], ...patch } }));

  function focusNextGrade(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const inputs = Array.from(document.querySelectorAll<HTMLInputElement>("input[data-grade]"));
    const i = inputs.indexOf(e.currentTarget);
    (inputs[i + 1] ?? document.getElementById("grading-save"))?.focus();
  }

  const statusVariant = detail?.status === "graded" ? "success" : detail?.status === "pending_grading" ? "warning" : "draft";
  const statusLabel =
    detail?.status === "graded" ? a.statusGraded : detail?.status === "pending_grading" ? a.statusPending : a.statusInProgress;

  return (
    <main className="flex min-h-screen flex-col transition-colors duration-300">
      {guard}
      <Header />
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        {queueMode && qi >= 0 && !queueDone ? (
          <div className="rise-in flex flex-col gap-2 rounded-card border border-primary/25 bg-primary-bg px-4 py-3 dark:border-primary/30 dark:bg-primary/10">
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-sm font-medium text-primary-dark dark:text-blue-300">
                {a.queueTitle} · <span className="bidi-numeric">{a.queuePos.replace("{i}", String(qi + 1)).replace("{n}", String(queue.length))}</span>
              </span>
              <span className="min-w-0 truncate text-xs font-semibold text-slate-700 dark:text-slate-200">{queue[qi].assessmentName}</span>
              <span className="max-w-full truncate rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-primary-dark dark:bg-slate-800 dark:text-blue-300">{queue[qi].courseName}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white dark:bg-slate-800">
                <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${((qi + 1) / queue.length) * 100}%` }} />
              </div>
              <Link
                href={tabHref}
                onClick={clearQueue}
                className="inline-flex min-h-10 shrink-0 items-center rounded-lg px-2 text-xs font-medium text-slate-600 underline underline-offset-2 hover:text-slate-900 md:min-h-0 dark:text-slate-300 dark:hover:text-white"
              >
                {a.queueExit}
              </Link>
            </div>
          </div>
        ) : null}

        {queueDone ? (
          <div className="pop flex flex-col items-center gap-3 rounded-panel border border-emerald-200 bg-stats-success-light/70 px-6 py-10 text-center dark:border-emerald-900/60 dark:bg-emerald-950/30">
            <AllCaughtUp className="h-24 w-auto sm:h-28" />
            <h2 className="text-xl font-medium text-slate-900 dark:text-white">{a.queueDone}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{a.queueDoneDesc}</p>
            <Link href={tabHref} className="mt-1 inline-flex min-h-10 items-center rounded-xl bg-primary px-5 py-2.5 text-xs font-medium text-white hover:bg-primary-dark">
              {a.queueBackToTab}
            </Link>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/${locale}/admin/${kind}/${id}`}
            className="inline-flex items-center gap-2 rounded-xl border border-hairline bg-white dark:border-hairline dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 px-4 py-2 text-xs font-medium text-slate-600 shadow-xs transition-colors  hover:bg-slate-50 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{a.backToAssessment}</span>
          </Link>
          {idx >= 0 ? (
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              {prevRow ? (
                <Link href={submissionUrl(prevRow.attemptId)} aria-label={a.prevSubmission} className="rounded-lg border border-hairline p-1.5 hover:bg-slate-50 dark:border-hairline dark:hover:bg-slate-800">
                  <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                </Link>
              ) : null}
              <span className="bidi-numeric">{a.submissionPos.replace("{i}", String(idx + 1)).replace("{n}", String(rows.length))}</span>
              {nextRow ? (
                <Link href={submissionUrl(nextRow.attemptId)} aria-label={a.nextSubmission} className="rounded-lg border border-hairline p-1.5 hover:bg-slate-50 dark:border-hairline dark:hover:bg-slate-800">
                  <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>

        {message ? (
          <div
            role="alert"
            className="rounded-card border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            {message.text}
          </div>
        ) : null}

        {detail && !queueDone ? (
          <>
            <section className="flex flex-col gap-2 rounded-panel border border-hairline bg-white p-5 shadow-card dark:border-hairline dark:bg-slate-900">
              <h1 className="text-xl font-medium text-slate-900 dark:text-white">{a.gradingTitle}</h1>
              <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                <span>{detail.student.name}</span>
                <span className="bidi-numeric text-xs text-slate-500 dark:text-slate-400">{detail.student.phone}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">· {formatDateTime(detail.submittedAt, locale)}</span>
                {detail.isLate ? <StatusBadge variant="danger" label={a.late} /> : null}
                <StatusBadge variant={statusVariant} label={statusLabel} />
              </div>
              <p className="bidi-numeric text-sm font-medium text-primary-dark">
                {a.total}: {detail.totalGrade === null ? "—" : detail.totalGrade} {a.outOf} {detail.maxTotal}
              </p>
            </section>

            {detail.answers.map((ans, i) => {
              const d = drafts[ans.questionId];
              const manual = !ans.autoGraded;
              return (
                <section
                  key={ans.questionId}
                  className="flex flex-col gap-3 rounded-panel border border-hairline bg-white p-5 shadow-card dark:border-hairline dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bidi-numeric text-sm font-medium text-slate-500 dark:text-slate-400">#{i + 1}</span>
                    {isChanged(ans.questionId) ? (
                      <span role="img" aria-label={a.changedMarker} title={a.changedMarker} className="h-2 w-2 rounded-full bg-amber-500" />
                    ) : null}
                    <QuestionTypeBadge type={ans.type} />
                    {ans.autoGraded ? <StatusBadge variant="info" label={a.autoGraded} /> : null}
                    <span className="bidi-numeric ms-auto text-xs font-medium text-slate-500 dark:text-slate-400">
                      {ans.maxPoints} {a.totalPoints}
                    </span>
                  </div>
                  <p dir="auto" className="whitespace-pre-wrap text-sm font-medium text-slate-900 dark:text-white">{ans.name}</p>
                  {ans.imageKey ? <QuestionImage fileKey={ans.imageKey} alt={ans.name} /> : null}

                  {ans.choices ? (
                    <ul className="flex flex-col gap-1.5">
                      {ans.choices.map((c, ci) => (
                        <li
                          key={c}
                          dir="auto"
                          className={`rounded-lg border px-3 py-2 text-sm ${
                            c === ans.correctAnswer
                              ? "border-emerald-300 bg-emerald-50 font-medium text-emerald-800"
                              : "border-hairline text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {c}
                          {ans.choiceImages?.[ci] ? (
                            <QuestionImage fileKey={ans.choiceImages[ci]!} alt={c} className="mt-1 max-h-32" />
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{a.studentAnswer}</span>
                    <p dir="auto" className="whitespace-pre-wrap rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                      {ans.answer && ans.answer.trim() ? ans.answer : <em className="text-slate-400">{a.noAnswer}</em>}
                    </p>
                  </div>

                  {ans.correctAnswer && manual ? (
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{a.referenceAnswer}</span>
                      <p dir="auto" className="whitespace-pre-wrap text-sm font-semibold text-emerald-700">{ans.correctAnswer}</p>
                    </div>
                  ) : null}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <div className="flex flex-col gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                      <label htmlFor={`grade-${ans.questionId}`}>
                        {a.grade} (0–{ans.maxPoints})
                      </label>
                      <input
                        id={`grade-${ans.questionId}`}
                        data-grade
                        type="number"
                        min={0}
                        max={ans.maxPoints}
                        step={0.25}
                        value={d?.grade ?? ""}
                        onChange={(e) => setDraft(ans.questionId, { grade: e.target.value })}
                        onKeyDown={focusNextGrade}
                        aria-invalid={gradeInvalid(ans.questionId, ans.maxPoints) || undefined}
                        aria-describedby={gradeInvalid(ans.questionId, ans.maxPoints) ? `grade-err-${ans.questionId}` : undefined}
                        className={`bidi-numeric rounded-xl border bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:bg-white focus-visible:ring-2 focus-visible:ring-primary/30 dark:bg-slate-800 dark:text-white ${
                          gradeInvalid(ans.questionId, ans.maxPoints) ? "border-rose-400 focus:border-rose-500" : "border-hairline focus:border-primary dark:border-hairline"
                        }`}
                      />
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDraft(ans.questionId, { grade: String(ans.maxPoints) })}
                          className="rounded-lg border border-hairline px-2 py-1 text-xs font-medium text-slate-600 hover:cursor-pointer hover:bg-slate-50 dark:border-hairline dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          {a.fullMarks}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDraft(ans.questionId, { grade: "0" })}
                          className="bidi-numeric rounded-lg border border-hairline px-2 py-1 text-xs font-medium text-slate-600 hover:cursor-pointer hover:bg-slate-50 dark:border-hairline dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          {a.zeroMarks}
                        </button>
                      </div>
                      {gradeInvalid(ans.questionId, ans.maxPoints) ? (
                        <span id={`grade-err-${ans.questionId}`} role="alert" className="text-xs font-semibold text-rose-600 dark:text-rose-300">
                          {a.gradeRangeField.replace("{max}", String(ans.maxPoints))}
                        </span>
                      ) : null}
                    </div>
                    <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 sm:col-span-3">
                      {a.feedback}
                      <textarea
                        rows={2}
                        value={d?.feedback ?? ""}
                        onChange={(e) => setDraft(ans.questionId, { feedback: e.target.value })}
                        placeholder={a.feedbackPlaceholder}
                        className="rounded-xl border border-hairline bg-slate-50/60 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm font-normal outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white"
                      />
                    </label>
                  </div>
                </section>
              );
            })}

            <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-end gap-3">
              {dirty ? <UnsavedBadge /> : null}
              {rows.length > 0 ? (
                <SecondaryButton
                  title={a.saveAndNext}
                  disabled={saving}
                  fontsize="text-sm"
                  py="py-3"
                  px="px-5"
                  onClick={() => void handleSaveAndNext()}
                />
              ) : null}
              <PrimaryButton
                id="grading-save"
                title={saving ? t.common.saving : a.saveGrades}
                disabled={saving}
                fontsize="text-sm"
                py="py-3"
                px="px-6"
                onClick={() => void handleSave()}
              />
            </div>
          </>
        ) : null}
      </div>
      <Footer />
    </main>
  );
}
