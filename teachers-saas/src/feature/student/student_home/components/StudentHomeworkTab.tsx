"use client";

import AllCaughtUp from "@/core/components/illustrations/AllCaughtUp";
import EmptyState from "@/core/components/EmptyState";
import NoHomework from "@/core/components/illustrations/NoHomework";
import ErrorBox from "@/core/components/ErrorBox";
import LessonSkeleton from "@/core/components/LessonSkeleton";
import SectionBanner from "@/core/components/SectionBanner";
import { fmt, useTranslations } from "@/i18n/use-translations";
import NoResults from "@/core/components/illustrations/NoResults";
import AssessmentFilterBar, { useAssessmentFilter } from "./AssessmentFilterBar";
import { Paperclip, SearchX } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import HomeworkCard from "./cards/HomeworkCard";
import { fetchStudentAssessments, type StudentAssessment } from "../services/assessmentService";
import { useGoTo } from "../services/studentNav";

export default function StudentHomeworkTab() {
    const t = useTranslations();
    const goTo = useGoTo();
    const [homeworks, setHomeworks] = useState<StudentAssessment[] | null>(null);
    const [error, setError] = useState("");
    const f = useAssessmentFilter(homeworks);

    const load = useCallback(() => {
        fetchStudentAssessments("homework").then(setHomeworks).catch((e) => setError(e.message));
    }, []);

    useEffect(() => { load(); }, [load]);
    const retry = () => { setError(""); load(); };

    return (
        <div className="w-full text-black flex flex-col gap-5 dark:text-white">
            <SectionBanner icon={Paperclip} title={t.homework.bannerTitle} subtitle={t.homework.bannerSubtitle} />

            {homeworks && homeworks.length > 0 ? <AssessmentFilterBar f={f} /> : null}
            {error ? <ErrorBox message={error} onRetry={retry} /> : null}
            {homeworks === null && !error ? <LessonSkeleton /> : null}
            {homeworks?.length === 0 ? <EmptyState icon={Paperclip} illustration={<NoHomework />} title={t.homework.empty} description={t.homework.emptyDesc} /> : null}
            {homeworks && homeworks.length > 0 && homeworks.every((a) => ["submitted", "awaiting_grading", "graded", "closed"].includes(a.myStatus)) ? (
                <div className="flex items-center justify-center gap-3 rounded-panel bg-stats-success-light/70 p-4 dark:bg-emerald-950/30">
                    <AllCaughtUp className="h-16 w-auto" />
                    <p className="text-sm font-medium text-stats-success dark:text-emerald-300">{t.common.allCaughtUp}</p>
                </div>
            ) : null}
            {homeworks && homeworks.length > 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">{fmt(t.assessmentFilter.showing, { shown: f.filtered.length, total: homeworks.length })}</p>
            ) : null}
            {homeworks && homeworks.length > 0 && f.filtered.length === 0 ? (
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
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {f.filtered.map((homework) => (
                    <HomeworkCard key={homework.id} homework={homework} onStartSolving={(id) => goTo("homework", id)} />
                ))}
            </div>
        </div>
    );
}
