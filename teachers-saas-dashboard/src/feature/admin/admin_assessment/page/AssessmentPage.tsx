"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Header from "@/core/components/header";
import Footer from "@/core/components/footer";
import { useTranslations } from "@/i18n/use-translations";
import AssessmentDetailsSection from "../components/AssessmentDetailsSection";
import AssessmentFormModal from "../components/AssessmentFormModal";
import AssessmentQuestionsSection from "../components/AssessmentQuestionsSection";
import AssessmentSubmissionsSection from "../components/AssessmentSubmissionsSection";
import {
  fetchAssessment,
  fetchSubmissions,
  type AdminAssessmentDetail,
  type AssessmentKind,
  type SubmissionRow,
} from "../services/assessmentService";
import { errorMessage } from "../utils";

export default function AssessmentPage({ kind, id }: { kind: AssessmentKind; id: string }) {
  const t = useTranslations();
  const pathname = usePathname();
  const locale = pathname.split("/")[1] === "ar" ? "ar" : "en";
  const [assessment, setAssessment] = useState<AdminAssessmentDetail | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const [a, s] = await Promise.all([fetchAssessment(kind, id), fetchSubmissions(kind, id)]);
      setAssessment(a.data);
      setSubmissions(s.data || []);
      setError(null);
    } catch (err) {
      setError(errorMessage(err, t.admin.assessment.loadFailed));
    }
  }, [kind, id, t.admin.assessment.loadFailed]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <main className="flex min-h-screen flex-col transition-colors duration-300">
      <Header />
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        <div>
          <Link
            href={`/${locale}/admin/${kind === "quiz" ? "quizzes" : "homeworks"}`}
            className="inline-flex items-center gap-2 rounded-xl border border-hairline bg-white dark:border-hairline dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 px-4 py-2 text-xs font-medium text-slate-600 shadow-xs transition-colors  hover:bg-slate-50 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{kind === "quiz" ? t.admin.assessment.backQuiz : t.admin.assessment.backHomework}</span>
          </Link>
        </div>

        {error ? (
          <div className="rounded-card border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-700">{error}</div>
        ) : null}

        {assessment ? (
          <>
            <AssessmentDetailsSection kind={kind} assessment={assessment} locale={locale} onEdit={() => setEditOpen(true)} />
            <AssessmentQuestionsSection
              key={assessment.questions.map((q) => `${q.questionId}:${q.maxPoints}`).join("|")}
              kind={kind}
              assessment={assessment}
              onSaved={setAssessment}
            />
            <AssessmentSubmissionsSection kind={kind} assessmentId={id} rows={submissions} locale={locale} />
            <AssessmentFormModal
              kind={kind}
              open={editOpen}
              assessment={assessment}
              onClose={() => setEditOpen(false)}
              onSaved={load}
            />
          </>
        ) : null}
      </div>
      <Footer />
    </main>
  );
}
