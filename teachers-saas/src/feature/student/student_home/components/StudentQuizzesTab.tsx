"use client";

import AllCaughtUp from "@/core/components/illustrations/AllCaughtUp";
import EmptyState from "@/core/components/EmptyState";
import NoQuizzes from "@/core/components/illustrations/NoQuizzes";
import ErrorBox from "@/core/components/ErrorBox";
import LessonSkeleton from "@/core/components/LessonSkeleton";
import SectionBanner from "@/core/components/SectionBanner";
import { fmt, useTranslations } from "@/i18n/use-translations";
import NoResults from "@/core/components/illustrations/NoResults";
import AssessmentFilterBar, { useAssessmentFilter } from "./AssessmentFilterBar";
import { Medal, SearchX } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import QuizCard from "./cards/QuizzesCard";
import { fetchStudentAssessments, type StudentAssessment } from "../services/assessmentService";
import { useGoTo } from "../services/studentNav";

export default function StudentQuizzesTab() {
    const t = useTranslations();
    const goTo = useGoTo();
    const [quizzes, setQuizzes] = useState<StudentAssessment[] | null>(null);
    const [error, setError] = useState("");
    const f = useAssessmentFilter(quizzes);

    const load = useCallback(() => {
        fetchStudentAssessments("quiz").then(setQuizzes).catch((e) => setError(e.message));
    }, []);

    useEffect(() => { load(); }, [load]);
    const retry = () => { setError(""); load(); };

    return (
        <div className="w-full text-black flex flex-col gap-5 dark:text-white">
            <SectionBanner icon={Medal} title={t.quizzes.bannerTitle} subtitle={t.quizzes.bannerSubtitle} />

            {quizzes && quizzes.length > 0 ? <AssessmentFilterBar f={f} /> : null}
            {error ? <ErrorBox message={error} onRetry={retry} /> : null}
            {quizzes === null && !error ? <LessonSkeleton /> : null}
            {quizzes?.length === 0 ? <EmptyState icon={Medal} illustration={<NoQuizzes />} title={t.quizzes.empty} description={t.quizzes.emptyDesc} /> : null}
            {quizzes && quizzes.length > 0 && quizzes.every((a) => ["submitted", "awaiting_grading", "graded", "closed"].includes(a.myStatus)) ? (
                <div className="flex items-center justify-center gap-3 rounded-panel bg-stats-success-light/70 p-4 dark:bg-emerald-950/30">
                    <AllCaughtUp className="h-16 w-auto" />
                    <p className="text-sm font-medium text-stats-success dark:text-emerald-300">{t.common.allCaughtUp}</p>
                </div>
            ) : null}
            {quizzes && quizzes.length > 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">{fmt(t.assessmentFilter.showing, { shown: f.filtered.length, total: quizzes.length })}</p>
            ) : null}
            {quizzes && quizzes.length > 0 && f.filtered.length === 0 ? (
                <EmptyState
                    icon={SearchX}
                    illustration={<NoResults />}
                    title={t.assessmentFilter.noMatch}
                    description={t.assessmentFilter.noMatchDesc}
                    action={
                        <button type="button" onClick={f.clear} className="rounded-xl bg-primary px-4 py-2 text-xs font-medium text-white hover:cursor-pointer hover:bg-primary-dark">
                            {t.assessmentFilter.clearFilters}
                        </button>
                    }
                />
            ) : null}
            <div className="grid grid-cols-1 justify-between gap-6 md:grid-cols-2">
                {f.filtered.map((quiz) => (
                    <QuizCard key={quiz.id} quiz={quiz} onEnter={(id) => goTo("quiz", id)} />
                ))}
            </div>
        </div>
    );
}
