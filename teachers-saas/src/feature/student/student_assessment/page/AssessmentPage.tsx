"use client";

import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, CalendarDays, CheckCircle2, Clock3, Hourglass, MinusCircle, Send, WifiOff, XCircle } from "lucide-react";
import { fmt, plural, useLocale, useTranslations } from "@/i18n/use-translations";
import Header from "@/core/components/header";
import Footer from "@/core/components/footer";
import QuestionImage from "@/core/components/QuestionImage";
import { choiceLabel } from "@/core/utils/choiceLabel";
import GradedResult from "./GradedResult";
import { leaveGuardsDisabled, setLeaveGuard } from "@/core/services/leaveGuard";
import {
  errorCode,
  fetchAssessment,
  fetchResult,
  formatDateTime,
  saveDraft,
  startAssessment,
  submitAssessment,
  type AssessmentKind,
  type AssessmentResult,
  type AttemptQuestion,
  type ResultAnswer,
  type StartResponse,
  type StudentAssessment,
} from "@/feature/student/student_home/services/assessmentService";

type Kind = AssessmentKind;
type Meta = Omit<StudentAssessment, "courseName" | "courseLevel">;
type Phase = "loading" | "password" | "taking" | "result" | "blocked";

const TYPE_KEY = { mcq: "typeMcq", trueFalse: "typeTrueFalse", complete: "typeComplete", essay: "typeEssay" } as const;
const SUBMITTED_STATUSES = ["awaiting_grading", "submitted", "graded"];
const FIELD_CLASS = "w-full rounded-xl border border-hairline bg-white p-3 text-sm text-slate-900 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 dark:border-hairline dark:bg-slate-900 dark:text-white";

function ChoiceList({ q, value, disabled, onChange }: {
  q: AttemptQuestion; value: string; disabled: boolean; onChange: (v: string) => void;
}) {
  const t = useTranslations().assessment;
  return (
    <div className="flex flex-col gap-2">
      {(q.choices ?? []).map((c, i) => (
        <label key={c} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition-colors focus-within:ring-2 focus-within:ring-primary ${
          value === c
            ? "border-primary bg-primary-bg text-primary-dark dark:bg-primary/20 dark:text-blue-200"
            : "border-hairline text-slate-800 hover:bg-slate-50 dark:border-hairline dark:text-slate-200 dark:hover:bg-slate-800"}`}>
          <input type="radio" name={q.questionId} checked={value === c} disabled={disabled} onChange={() => onChange(c)} className="accent-primary" />
          <span>{q.type === "mcq" ? `${String.fromCharCode(65 + i)}. ` : ""}{choiceLabel(c, t)}</span>
          {q.choiceImages?.[i] ? <QuestionImage fileKey={q.choiceImages[i]!} alt={c} className="max-h-24" /> : null}
        </label>
      ))}
    </div>
  );
}

function QuestionCard({ q, index, value, onChange }: {
  q: AttemptQuestion; index: number; value: string; onChange: (v: string) => void;
}) {
  const t = useTranslations().assessment;
  return (
    <fieldset id={`q-${q.questionId}`} className="scroll-mt-40 rounded-card border border-hairline bg-white p-5 shadow-card dark:border-hairline dark:bg-slate-900">
      <legend className="sr-only">{fmt(t.question, { n: index + 1 })}</legend>
      <div className="mb-3 flex items-center justify-between gap-3 text-xs font-medium">
        <span className="rounded-full bg-primary-fill px-3 py-1 text-primary-dark dark:bg-primary/20 dark:text-blue-200">{t[TYPE_KEY[q.type]]}</span>
        <span className="text-slate-500 dark:text-slate-400">{fmt(t.pts, { n: q.maxPoints })}</span>
      </div>
      <p className="mb-4 whitespace-pre-wrap text-sm font-semibold leading-6 text-slate-900 dark:text-white" dir="auto">{index + 1}. {q.name}</p>
      {q.imageKey ? <div className="mb-4"><QuestionImage fileKey={q.imageKey} alt={q.name} className="max-h-72" /></div> : null}

      {(q.type === "mcq" || q.type === "trueFalse") && <ChoiceList q={q} value={value} disabled={false} onChange={onChange} />}

      {q.type === "complete" && (
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={t.typeAnswer} className={FIELD_CLASS} />
      )}

      {q.type === "essay" && (
        <textarea rows={5} value={value} onChange={(e) => onChange(e.target.value)} placeholder={t.writeAnswer} className={`${FIELD_CLASS} resize-y`} />
      )}
    </fieldset>
  );
}

function ResultCard({ a, index, style }: { a: ResultAnswer; index: number; style?: React.CSSProperties }) {
  const t = useTranslations().assessment;
  const full = a.grade !== null && a.grade >= a.maxPoints;
  const zero = a.grade === 0;
  const ScoreIcon = full ? CheckCircle2 : zero ? XCircle : MinusCircle;
  const scoreColor = full ? "text-stats-success dark:text-emerald-300" : zero ? "text-rose-600 dark:text-rose-300" : "text-amber-600 dark:text-amber-300";
  return (
    <section style={style} className={`rise-in rounded-card border bg-white p-5 shadow-card dark:bg-slate-900 ${full ? "border-stats-success dark:border-emerald-700" : zero ? "border-rose-300 dark:border-rose-800" : "border-hairline"}`}>
      <div className="mb-3 flex items-center justify-between gap-3 text-xs font-medium">
        <span className="rounded-full bg-primary-fill px-3 py-1 text-primary-dark dark:bg-primary/20 dark:text-blue-200">{t[TYPE_KEY[a.type]]}</span>
        <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
          <ScoreIcon aria-hidden="true" className={`h-4 w-4 ${scoreColor}`} />
          {a.grade ?? 0} / {fmt(t.pts, { n: a.maxPoints })}
        </span>
      </div>
      <p className="mb-4 whitespace-pre-wrap text-sm font-semibold leading-6 text-slate-900 dark:text-white" dir="auto">{index + 1}. {a.name}</p>
      {a.imageKey ? <div className="mb-4"><QuestionImage fileKey={a.imageKey} alt={a.name} className="max-h-72" /></div> : null}

      {a.choices ? (
        <div className="flex flex-col gap-2">
          {a.choices.map((c, ci) => {
            const right = c === a.correctAnswer;
            const mine = a.answer === c;
            const wrong = mine && !right;
            return (
              <div key={c} className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm ${
                right ? "border-stats-success bg-stats-success-light text-stats-success dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                  : wrong ? "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
                  : "border-hairline text-slate-800 dark:border-hairline dark:text-slate-200"}`}>
                {right ? <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" /> : null}
                {wrong ? <XCircle aria-hidden="true" className="h-4 w-4 shrink-0" /> : null}
                <span dir="auto">{choiceLabel(c, t)}</span>
                {a.choiceImages?.[ci] ? <QuestionImage fileKey={a.choiceImages[ci]!} alt={c} className="max-h-24" /> : null}
                {right ? <span className="sr-only">{t.correct}</span> : null}
                {wrong ? <span className="sr-only">{t.incorrect}</span> : null}
                {mine ? (
                  <span className="ms-auto shrink-0 rounded-full bg-slate-900/10 px-2.5 py-0.5 text-xs font-medium dark:bg-white/15">{t.yourAnswer}</span>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-2 text-sm">
          <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-slate-800 dark:bg-slate-800/60 dark:text-slate-100" dir="auto">
            {a.answer?.trim() ? a.answer : <em className="text-slate-500 dark:text-slate-400">{t.noAnswer}</em>}
          </p>
          {a.correctAnswer ? <p className="text-xs font-semibold text-stats-success dark:text-emerald-300">{fmt(t.correctAnswer, { answer: a.correctAnswer })}</p> : null}
        </div>
      )}

      {a.feedback ? <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:bg-slate-800/60 dark:text-slate-200">{fmt(t.feedback, { text: a.feedback })}</p> : null}
    </section>
  );
}

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function Modal({ title, body, confirmLabel, cancelLabel, busy, autoFocusCancel, onConfirm, onCancel }: {
  title: string; body: string; confirmLabel: string; cancelLabel: string; busy: boolean; autoFocusCancel?: boolean; onConfirm: () => void; onCancel: () => void;
}) {
  const t = useTranslations().assessment;
  const uid = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(busy);
  const cancelRef = useRef(onCancel);
  useEffect(() => { busyRef.current = busy; cancelRef.current = onCancel; });

  // Focus first control (or the autoFocus one) on open; restore focus to the opener on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const el = dialogRef.current;
    (el?.querySelector<HTMLElement>("[data-autofocus]") ?? el?.querySelector<HTMLElement>(FOCUSABLE))?.focus();
    return () => opener?.focus?.();
  }, []);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.stopPropagation();
      if (!busyRef.current) cancelRef.current();
      return;
    }
    if (e.key !== "Tab") return;
    const items = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    if (items.length === 0) return;
    const first = items[0], last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !dialogRef.current?.contains(active))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (active === last || !dialogRef.current?.contains(active))) { e.preventDefault(); first.focus(); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby={`${uid}-title`} aria-describedby={`${uid}-body`} onKeyDown={onKeyDown}>
      <div className="fixed inset-0 bg-black/50" onClick={busy ? undefined : onCancel} aria-hidden="true" />
      <div ref={dialogRef} className="relative z-10 w-full max-w-md rounded-card bg-white p-6 shadow-float dark:bg-slate-900">
        <h2 id={`${uid}-title`} className="text-lg font-medium text-slate-950 dark:text-white">{title}</h2>
        <p id={`${uid}-body`} className="mt-2 text-sm text-slate-600 dark:text-slate-300">{body}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" disabled={busy} onClick={onCancel} data-autofocus={autoFocusCancel ? "" : undefined} className="rounded-xl border border-hairline px-4 py-2 text-xs font-medium text-slate-600 hover:cursor-pointer hover:bg-slate-50 disabled:opacity-50 dark:border-hairline dark:text-slate-300 dark:hover:bg-slate-800">{cancelLabel}</button>
          <button type="button" disabled={busy} onClick={onConfirm} className="rounded-xl bg-primary px-4 py-2 text-xs font-medium text-white hover:cursor-pointer hover:bg-primary-dark disabled:opacity-50">{busy ? t.submitting : confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

const subscribeOnline = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => { window.removeEventListener("online", cb); window.removeEventListener("offline", cb); };
};

function QuestionSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-5">
      {[0, 1, 2].map((i) => (
        <div key={i} className="shimmer rounded-card border border-hairline bg-white p-5 shadow-card dark:border-hairline dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <div className="h-6 w-28 rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="h-4 w-12 rounded bg-slate-200 dark:bg-slate-700" />
          </div>
          <div className="mb-4 h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="flex flex-col gap-2">
            <div className="h-10 rounded-xl bg-slate-100 dark:bg-slate-800" />
            <div className="h-10 rounded-xl bg-slate-100 dark:bg-slate-800" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AssessmentPage({ kind }: { kind: Kind }) {
  const isQuiz = kind === "quiz";
  const t = useTranslations().assessment;
  const common = useTranslations().common;
  const locale = useLocale();
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  const params = useParams<{ quizId?: string; homeworkId?: string }>();
  const id = (isQuiz ? params.quizId : params.homeworkId) ?? "";

  const [phase, setPhase] = useState<Phase>("loading");
  const [meta, setMeta] = useState<Meta | null>(null);
  const [session, setSession] = useState<StartResponse | null>(null);
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [submitting, setSubmitting] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [leaveProceed, setLeaveProceed] = useState<(() => void) | null>(null);
  const [announce, setAnnounce] = useState("");

  const answersRef = useRef(answers);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clockOffset = useRef(0);
  const submittingRef = useRef(false);
  const guardActive = useRef(false);
  const dirtyRef = useRef(false);

  // Explicit tab URL: history.back() could land on the guard's duplicate entry.
  const tabUrl = useCallback(() => {
    const seg = window.location.pathname.split("/").filter(Boolean);
    return `/${seg.slice(0, 3).join("/")}/home/${isQuiz ? "quizzes" : "homework"}`;
  }, [isQuiz]);

  const showResult = useCallback(async () => {
    const res = await fetchResult(kind, id);
    setResult(res);
    setPhase("result");
  }, [kind, id]);

  const begin = useCallback(async (pw?: string) => {
    try {
      const s = await startAssessment(kind, id, pw);
      clockOffset.current = Date.parse(s.serverNow) - Date.now();
      answersRef.current = s.answers;
      setAnswers(s.answers);
      setSession({ ...s, questions: [...s.questions].sort((a, b) => a.order - b.order) });
      setSecondsLeft(s.deadline && isQuiz ? Math.max(0, Math.floor((Date.parse(s.deadline) - (Date.now() + clockOffset.current)) / 1000)) : null);
      setPhase("taking");
    } catch (e) {
      const code = errorCode(e);
      if (code === "ALREADY_SUBMITTED") return showResult();
      if (code === "INVALID_PASSWORD") { setPasswordError(t.wrongPassword); setPhase("password"); return; }
      setMessage(code === "NOT_OPEN_YET" ? t.notOpenYet
        : code === "CLOSED" ? t.closedMsg
        : (e as Error).message);
      setPhase("blocked");
    }
  }, [kind, id, isQuiz, showResult, t]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const m = await fetchAssessment(kind, id);
        if (cancelled) return;
        setMeta(m);
        if (SUBMITTED_STATUSES.includes(m.myStatus)) return await showResult();
        if (isQuiz && m.requiresPassword && m.myStatus === "open") return setPhase("password");
        await begin();
      } catch (e) {
        if (cancelled) return;
        setMessage((e as Error).message);
        setPhase("blocked");
      }
    })();
    return () => { cancelled = true; };
  }, [kind, id, isQuiz, begin, showResult]);

  const submit = useCallback(async (): Promise<boolean> => {
    if (submittingRef.current) return false;
    submittingRef.current = true;
    setSubmitting(true);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    try {
      const res = await submitAssessment(kind, id, answersRef.current);
      guardActive.current = false;
      setResult(res);
      setPhase("result");
      return true;
    } catch (e) {
      const code = errorCode(e);
      if (code === "ALREADY_SUBMITTED" || code === "TIME_EXPIRED" || code === "CLOSED") {
        guardActive.current = false;
        await showResult().catch(() => { setMessage((e as Error).message); setPhase("blocked"); });
        return true;
      }
      setMessage((e as Error).message);
      return false;
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
      setConfirmSubmit(false);
    }
  }, [kind, id, showResult]);

  // Quiz clock: tick from the server-synced offset, auto-submit at 0.
  useEffect(() => {
    if (phase !== "taking" || !isQuiz || !session?.deadline) return;
    const deadline = Date.parse(session.deadline);
    const remaining = () => Math.max(0, Math.floor((deadline - (Date.now() + clockOffset.current)) / 1000));
    // Announce each threshold once; skip ones already passed when the quiz opens.
    const marks: [number, string][] = [[300, t.announce5], [60, t.announce1], [10, t.announce10]];
    const announced = new Set(marks.filter(([sec]) => remaining() <= sec).map(([sec]) => sec));
    const timer = setInterval(() => {
      const left = remaining();
      setSecondsLeft(left);
      for (const [sec, text] of marks) {
        if (left <= sec && left > 0 && !announced.has(sec)) { announced.add(sec); setAnnounce(text); }
      }
      if (left === 0) { clearInterval(timer); void submit(); }
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, isQuiz, session, submit, t]);

  const doSave = useCallback(async () => {
    try {
      await saveDraft(kind, id, answersRef.current);
      dirtyRef.current = false;
      setSaveState("saved");
    } catch (e) {
      const code = errorCode(e);
      if (code === "ALREADY_SUBMITTED" || code === "TIME_EXPIRED" || code === "CLOSED") {
        guardActive.current = false;
        void showResult();
      } else setSaveState("error");
    }
  }, [kind, id, showResult]);

  function onAnswer(qid: string, v: string) {
    const next = { ...answersRef.current, [qid]: v };
    answersRef.current = next;
    dirtyRef.current = true;
    setAnswers(next);
    setSaveState("saving");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => void doSave(), 800);
  }

  function retrySave() {
    setSaveState("saving");
    void doSave();
  }

  // Back online: flush answers that are still unsaved.
  useEffect(() => {
    if (phase !== "taking") return;
    const onOnline = () => { if (dirtyRef.current) { setSaveState("saving"); void doSave(); } };
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [phase, doSave]);

  function jumpTo(qid: string) {
    const el = document.getElementById(`q-${qid}`);
    el?.scrollIntoView({ block: "center" });
    el?.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true });
  }

  // Leave guard (quiz only, while in progress).
  const quizActive = isQuiz && phase === "taking";
  useEffect(() => {
    if (!quizActive) return;
    guardActive.current = true;
    const toTab = () => { window.location.href = tabUrl(); };

    history.pushState(null, "", location.href);
    const onPop = () => { history.pushState(null, "", location.href); setLeaveProceed(() => toTab); };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!guardActive.current || leaveGuardsDisabled()) return;
      e.preventDefault();
      e.returnValue = "";
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.getAttribute("href")?.startsWith("#")) return;
      e.preventDefault();
      e.stopPropagation();
      const href = a.href;
      setLeaveProceed(() => () => { window.location.href = href; });
    };

    window.addEventListener("popstate", onPop);
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    setLeaveGuard((proceed) => setLeaveProceed(() => proceed));
    return () => {
      guardActive.current = false;
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
      setLeaveGuard(null);
    };
  }, [quizActive, tabUrl]);

  async function confirmLeave() {
    const proceed = leaveProceed;
    if (!proceed) return;
    const ok = await submit();
    setLeaveProceed(null);
    if (ok) proceed();
  }

  const unanswered = session ? session.questions.filter((q) => !answers[q.questionId]?.trim()).length : 0;
  const mm = String(Math.floor((secondsLeft ?? 0) / 60)).padStart(2, "0");
  const ss = String((secondsLeft ?? 0) % 60).padStart(2, "0");
  const title = meta?.name ?? (isQuiz ? t.exam : t.homework);
  const total = session?.questions.length ?? 0;
  const timerTone = secondsLeft === null ? "" : secondsLeft <= 60
    ? "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
    : secondsLeft <= 300
      ? "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300"
      : "border-primary-border bg-primary-bg text-primary-dark dark:border-primary/30 dark:bg-primary/10 dark:text-blue-200";
  const isLate = !isQuiz && !!session && session.deadline === null && !!meta?.closeAt && Date.now() + clockOffset.current > Date.parse(meta.closeAt);
  const goBack = () => (quizActive ? setLeaveProceed(() => () => { window.location.href = tabUrl(); }) : (window.location.href = tabUrl()));

  const banner = !result ? null
    : result.status === "graded" ? fmt(t.bannerGraded, { score: result.totalGrade, max: result.maxTotal })
    : result.status === "awaiting_grading" ? t.bannerAwaiting
    : result.status === "submitted" ? t.bannerSubmitted : null;
  const graded = result?.status === "graded" ? result : null;
  const counts = graded
    ? graded.answers.reduce((c, a) => {
        if (a.grade !== null && a.grade >= a.maxPoints) c.correct++;
        else if (!a.grade) c.wrong++;
        else c.partial++;
        return c;
      }, { correct: 0, partial: 0, wrong: 0 })
    : null;

  return (
    <main className="min-h-screen flex flex-col gap-8">
      <Header isHome={false} />
      <div className="mx-auto flex w-full max-w-250 flex-col gap-5 px-4 sm:px-6">
        <button type="button" onClick={goBack} className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-slate-500 hover:cursor-pointer hover:text-slate-800 dark:text-slate-400 dark:hover:text-white">
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> {t.back}
        </button>

        <header className="sticky top-16 z-10 flex flex-wrap items-center justify-between gap-3 rounded-card border border-hairline bg-white p-4 shadow-card dark:border-hairline dark:bg-slate-900">
          <div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-primary-dark dark:bg-slate-800 dark:text-blue-300">{isQuiz ? t.exam : t.homework}</span>
            <h1 className="mt-2 text-lg font-medium text-slate-950 dark:text-white">{title}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {phase === "taking" && !online ? (
              <span role="status" className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                <WifiOff aria-hidden="true" className="h-4 w-4" /> {t.offline}
              </span>
            ) : null}
            {phase === "taking" && saveState !== "idle" ? (
              <span className={`inline-flex items-center gap-2 text-xs font-semibold ${saveState === "error" ? "text-rose-600 dark:text-rose-300" : "text-slate-500 dark:text-slate-400"}`}>
                {saveState === "saving" ? t.saving : saveState === "saved" ? t.saved : t.notSaved}
                {saveState === "error" ? (
                  <button type="button" onClick={retrySave} className="rounded-lg border border-rose-300 px-2 py-0.5 font-medium hover:cursor-pointer hover:bg-rose-50 dark:border-rose-800 dark:hover:bg-rose-950/40">{t.retry}</button>
                ) : null}
              </span>
            ) : null}
            {phase === "taking" && total > 0 ? (
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{fmt(t.answeredCount, { answered: total - unanswered, total })}</span>
            ) : null}
            {isQuiz && phase === "taking" && secondsLeft !== null ? (
              <div className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium ${timerTone}`}>
                <Clock3 aria-hidden="true" className="h-4 w-4" />
                <span className="sr-only">{t.timeLeft}</span> {mm}:{ss}
              </div>
            ) : null}
            {!isQuiz && meta ? (
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <CalendarDays className="h-4 w-4 text-primary" />
                {fmt(t.due, { date: formatDateTime(meta.closeAt, locale, common.noDeadline, common.deadlineUnavailable) })}
                {isLate ? <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">{t.late}</span> : null}
              </div>
            ) : null}
          </div>

          {phase === "taking" && session ? (
            <nav aria-label={t.navigator} className="flex max-h-24 w-full flex-wrap gap-1.5 overflow-y-auto border-t border-hairline pt-3 dark:border-hairline">
              {session.questions.map((q, i) => {
                const done = !!answers[q.questionId]?.trim();
                return (
                  <button
                    key={q.questionId}
                    type="button"
                    onClick={() => jumpTo(q.questionId)}
                    aria-label={fmt(done ? t.navAnswered : t.navUnanswered, { n: i + 1 })}
                    className={`h-8 min-w-8 rounded-lg border px-2 text-xs font-medium hover:cursor-pointer ${done
                      ? "border-primary bg-primary text-white"
                      : "border-slate-300 bg-transparent text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"}`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </nav>
          ) : null}
        </header>

        <div aria-live="assertive" role="status" className="sr-only">{announce}</div>

        {phase === "loading" ? <div role="status" aria-label={t.loading}><QuestionSkeleton /></div> : null}

        {phase === "blocked" ? (
          <div role="alert" className="rounded-card border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
            {message || t.unableToOpen}
          </div>
        ) : null}

        {phase === "password" ? (
          <form
            onSubmit={(e) => { e.preventDefault(); setPasswordError(""); void begin(password); }}
            className="flex flex-col gap-3 rounded-card border border-hairline bg-white p-5 shadow-card dark:border-hairline dark:bg-slate-900"
          >
            <label className="text-sm font-semibold text-slate-900 dark:text-white" htmlFor="exam-password">{t.passwordRequired}</label>
            <input id="exam-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className={FIELD_CLASS} />
            {passwordError ? <p role="alert" className="text-xs font-semibold text-rose-600 dark:text-rose-300">{passwordError}</p> : null}
            <div className="flex justify-end">
              <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-medium text-white hover:cursor-pointer hover:bg-primary-dark">
                {t.startExam}
              </button>
            </div>
          </form>
        ) : null}

        {phase === "taking" && session ? (
          <>
            {message ? <p role="alert" className="text-sm font-semibold text-rose-600 dark:text-rose-300">{message}</p> : null}
            {session.questions.map((q, i) => (
              <QuestionCard key={q.questionId} q={q} index={i} value={answers[q.questionId] ?? ""} onChange={(v) => onAnswer(q.questionId, v)} />
            ))}
            <div className="flex justify-end">
              <button type="button" disabled={submitting} onClick={() => setConfirmSubmit(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-medium text-white transition-colors hover:cursor-pointer hover:bg-primary-dark disabled:opacity-50">
                <Send className="h-4 w-4" /> {isQuiz ? t.submitExam : t.submitHomework}
              </button>
            </div>
          </>
        ) : null}

        {phase === "result" && result ? (
          <>
            {banner ? (
              <div role="status" className="flex items-center gap-3 rounded-card border border-emerald-200 bg-stats-success-light p-4 text-sm font-medium text-stats-success dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                {graded ? null : result.status === "awaiting_grading" ? <Hourglass aria-hidden="true" className="pop h-6 w-6 shrink-0" /> : <CheckCircle2 aria-hidden="true" className="pop h-6 w-6 shrink-0" />}
                {banner}
              </div>
            ) : null}
            {graded && counts ? (
              <GradedResult
                kind={kind} id={id}
                totalGrade={graded.totalGrade} maxTotal={graded.maxTotal}
                counts={counts} answers={graded.answers}
                renderCard={(a, i, style) => <ResultCard key={a.questionId} a={a} index={i} style={style} />}
              />
            ) : null}
          </>
        ) : null}
      </div>

      {confirmSubmit ? (
        <Modal
          title={isQuiz ? t.submitExamTitle : t.submitHomeworkTitle}
          body={`${unanswered > 0 ? plural(t, "unanswered", unanswered, locale) : ""}${t.submitBody}`}
          confirmLabel={t.submit} cancelLabel={t.cancel} busy={submitting}
          onConfirm={() => void submit()} onCancel={() => setConfirmSubmit(false)}
        />
      ) : null}

      {leaveProceed ? (
        <Modal
          title={t.leaveTitle}
          body={t.leaveBody}
          confirmLabel={t.leaveConfirm} cancelLabel={t.stay} busy={submitting} autoFocusCancel
          onConfirm={() => void confirmLeave()} onCancel={() => setLeaveProceed(null)}
        />
      ) : null}
      <Footer isHome={false} />
    </main>
  );
}
