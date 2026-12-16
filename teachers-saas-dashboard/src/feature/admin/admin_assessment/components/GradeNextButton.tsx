"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, ClipboardCheck, LoaderCircle } from "lucide-react";
import { useToast } from "@/core/components/Toast";
import { usePendingGrading } from "@/core/hooks";
import { useLocale, useTranslations } from "@/i18n/use-translations";
import { errorMessage } from "../utils";
import { buildGradingQueue, saveQueue, submissionHref } from "../services/gradingQueue";

/** Walks through every pending submission, oldest first, across all courses and assessments. */
export default function GradeNextButton() {
  const a = useTranslations().admin.assessment;
  const locale = useLocale();
  const router = useRouter();
  const toast = useToast();
  const pending = usePendingGrading();
  const [busy, setBusy] = useState(false);
  const total = pending?.total;
  const done = total === 0;

  async function start() {
    setBusy(true);
    try {
      const queue = await buildGradingQueue();
      if (queue.length === 0) {
        toast.success(a.allGradedBtn);
        setBusy(false);
        return;
      }
      saveQueue(queue);
      router.push(submissionHref(locale, queue[0].kind, queue[0].assessmentId, queue[0].attemptId, true));
    } catch (err) {
      toast.error(errorMessage(err, a.queueBuildFailed));
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      disabled={done || busy}
      onClick={start}
      className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary-bg px-4 py-2.5 text-xs font-medium text-primary-dark shadow-card transition-transform hover:cursor-pointer  active:scale-95 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 sm:w-auto sm:text-sm dark:border-primary/40 dark:bg-primary/20 dark:text-blue-300"
    >
      {busy ? <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" /> : done ? <CircleCheck aria-hidden="true" className="h-4 w-4" /> : <ClipboardCheck aria-hidden="true" className="h-4 w-4" />}
      <span>{done ? a.allGradedBtn : a.gradeNext}</span>
      {total ? (
        <span aria-hidden="true" className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-xs font-medium text-white">
          {total > 99 ? "99+" : total}
        </span>
      ) : null}
    </button>
  );
}
