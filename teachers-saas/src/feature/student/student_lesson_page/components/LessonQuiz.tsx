"use client";

import { useState } from "react";
import { CircleCheck, CircleHelp, RotateCcw } from "lucide-react";
import { fmt, useTranslations } from "@/i18n/use-translations";
import { choiceLabel } from "@/core/utils/choiceLabel";
import type { MiniQuizQuestion } from "@/feature/student/student_home/services/lessonService";

export default function LessonQuiz({ questions }: { questions: MiniQuizQuestion[] }) {
  const t = useTranslations().lessonPage;
  const ta = useTranslations().assessment;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  if (questions.length === 0) return null;

  const allAnswered = questions.every((q) => answers[q.id]);
  const correctCount = questions.filter((q) => answers[q.id] === q.correctAnswer).length;
  const score = Math.round((correctCount / questions.length) * 100);

  const retry = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <section className="mt-6 rounded-card border border-hairline bg-slate-50/80 p-4 sm:p-5 dark:border-hairline dark:bg-slate-800/60" aria-labelledby="lesson-quiz-title">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-3 dark:border-hairline">
        <div>
          <h2 id="lesson-quiz-title" className="flex items-center gap-2 text-sm font-medium text-primary-darkest dark:text-blue-200">
            <CircleCheck aria-hidden="true" className="h-4 w-4 text-stats-success dark:text-emerald-300" />
            {t.quizTitle}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {t.quizHint}
          </p>
        </div>
        {submitted && (
          <span className="rounded-full bg-stats-success-light px-3 py-1 text-xs font-medium text-stats-success dark:bg-emerald-950/40 dark:text-emerald-300" aria-live="polite">
            {fmt(t.score, { n: score })}
          </span>
        )}
      </div>

      {questions.map((q, qi) => (
        <fieldset key={q.id} className="mt-4 rounded-xl border border-hairline bg-white p-4 dark:border-hairline dark:bg-slate-900">
          <legend dir="auto" className="px-1 text-sm font-semibold leading-5 text-primary-darkest dark:text-blue-200">
            {qi + 1}. {q.name}
          </legend>
          <div className="mt-2 flex flex-col gap-2">
            {q.choices.map((choice) => {
              const correct = submitted && choice === q.correctAnswer;
              const incorrect = submitted && answers[q.id] === choice && choice !== q.correctAnswer;
              return (
                <label
                  key={choice}
                  className={`flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-colors focus-within:ring-2 focus-within:ring-primary ${
                    correct
                      ? "border-stats-success bg-stats-success-light text-stats-success dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                      : incorrect
                        ? "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
                        : "border-hairline bg-white text-primary-darkest hover:bg-slate-50 dark:border-hairline dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <input
                    type="radio"
                    name={`mini-quiz-${q.id}`}
                    checked={answers[q.id] === choice}
                    disabled={submitted}
                    onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: choice }))}
                    className="accent-primary select-text"
                  />
                  <span dir="auto">{choiceLabel(choice, ta)}</span>
                  {correct && <span className="ms-auto text-xs font-semibold">✓ {t.correct}</span>}
                  {incorrect && <span className="ms-auto text-xs font-semibold">{t.incorrect}</span>}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div className="mt-4 flex justify-end">
        {submitted ? (
          <button type="button" onClick={retry} className="inline-flex min-h-9 items-center gap-2 rounded-xl bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:cursor-pointer hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            {t.tryAgain}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setSubmitted(true)}
            disabled={!allAnswered}
            className="inline-flex min-h-9 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:cursor-pointer hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <CircleHelp aria-hidden="true" className="h-3.5 w-3.5" />
            {t.checkAnswers}
          </button>
        )}
      </div>
    </section>
  );
}
