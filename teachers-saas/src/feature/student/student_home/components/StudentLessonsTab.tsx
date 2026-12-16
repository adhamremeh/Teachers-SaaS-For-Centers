"use client";

import EmptyState from "@/core/components/EmptyState";
import NoLessons from "@/core/components/illustrations/NoLessons";
import NoResults from "@/core/components/illustrations/NoResults";
import ErrorBox from "@/core/components/ErrorBox";
import LessonSkeleton from "@/core/components/LessonSkeleton";
import SectionBanner from "@/core/components/SectionBanner";
import { fmt, useTranslations } from "@/i18n/use-translations";
import { SearchX, Video } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import LessonCard from "./cards/LessonsCard";
import CourseProgress from "./CourseProgress";
import LessonFilterBar, { type LessonSort, type LessonStatusFilter } from "./LessonFilterBar";
import { fetchStudentLessons, type StudentLesson } from "../services/lessonService";
import { useGoTo } from "../services/studentNav";

export default function StudentLessonsTab() {
    const t = useTranslations();
    const goTo = useGoTo();
    const [lessons, setLessons] = useState<StudentLesson[] | null>(null);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState<LessonStatusFilter>("all");
    const [sort, setSort] = useState<LessonSort>("course");

    const load = useCallback(() => {
        fetchStudentLessons().then(setLessons).catch((e) => setError(e.message));
    }, []);

    useEffect(() => { load(); }, [load]);
    const retry = () => { setError(""); load(); };

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        const list = (lessons ?? []).filter(
            (l) =>
                (!q || l.name.toLowerCase().includes(q)) &&
                (status === "all" || (status === "completed" ? l.isCompleted : !l.isCompleted))
        );
        return list.sort((a, b) =>
            sort === "newest"
                ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                : a.courseName.localeCompare(b.courseName) || a.order - b.order
        );
    }, [lessons, search, status, sort]);

    const clearFilters = () => {
        setSearch("");
        setStatus("all");
    };

    return (
        <div className="w-full text-black flex flex-col gap-5 dark:text-white">
            <SectionBanner icon={Video} title={t.lessons.bannerTitle} subtitle={t.lessons.bannerSubtitle} />

            {lessons && lessons.length > 0 ? (
                <LessonFilterBar search={search} onSearch={setSearch} status={status} onStatus={setStatus} sort={sort} onSort={setSort} />
            ) : null}

            <div className="flex w-full flex-col gap-3">
                {error ? <ErrorBox message={error} onRetry={retry} /> : null}
                {lessons === null && !error ? <LessonSkeleton /> : null}
                {lessons?.length === 0 ? <EmptyState icon={Video} illustration={<NoLessons />} title={t.lessons.empty} description={t.lessons.emptyDesc} /> : null}
                {lessons && lessons.length > 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">{fmt(t.lessons.showing, { shown: filtered.length, total: lessons.length })}</p>
                ) : null}
                {lessons && lessons.length > 0 && filtered.length === 0 ? (
                    <EmptyState
                        icon={SearchX}
                        illustration={<NoResults />}
                        title={t.lessons.noMatch}
                        description={t.lessons.noMatchDesc}
                        action={
                            <button type="button" onClick={clearFilters} className="rounded-xl bg-primary px-4 py-2 text-xs font-medium text-white hover:cursor-pointer hover:bg-primary-dark">
                                {t.lessons.clearFilters}
                            </button>
                        }
                    />
                ) : null}
                {lessons && lessons.length > 0 ? <CourseProgress lessons={lessons} /> : null}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
                    {filtered.map((lesson, i) => (
                        <LessonCard key={lesson.id} lesson={lesson} index={i} onEnter={(lessonId) => goTo("lesson", lessonId)} />
                    ))}
                </div>
            </div>
        </div>
    );
}
