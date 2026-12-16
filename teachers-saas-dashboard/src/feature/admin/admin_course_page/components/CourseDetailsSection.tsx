"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { BookOpen, Eye, EyeOff, GraduationCap, Pencil, Users, Video } from "lucide-react";
import PrimaryButton from "@/core/components/primarybutton";
import SecondaryButton from "@/core/components/secondarybutton";
import AdminModal from "@/core/components/AdminModal";
import StatusBadge from "@/core/components/StatusBadge";
import type { Course } from "@/core/models/types";
import { ApiClientError } from "@/core/services/api";
import { useToast } from "@/core/components/Toast";
import { useLevelLabel, useUnsavedChangesGuard } from "@/core/hooks";
import { useTranslations } from "@/i18n/use-translations";
import { fetchCourseDetails, updateCourseDetails } from "../services/coursePageService";

type CourseStats = { lessons?: number; visibleLessons?: number; students?: number };

export default function CourseDetailsSection({
  courseId,
  stats,
  onNameChange,
}: {
  courseId: string;
  stats?: CourseStats;
  onNameChange?: (name: string) => void;
}) {
  const t = useTranslations();
  const levelLabel = useLevelLabel();
  const toast = useToast();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Edit modal
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState("");
  const [level, setLevel] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const formDirty =
    editOpen && !!course && (name !== course.name || level !== course.level || description !== (course.description || ""));
  const guard = useUnsavedChangesGuard(formDirty);

  const loadCourse = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchCourseDetails(courseId);
      setCourse(res.data);
      setName(res.data.name);
      setLevel(res.data.level);
      setDescription(res.data.description || "");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load course");
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  const courseName = course?.name;
  useEffect(() => {
    if (courseName) onNameChange?.(courseName);
  }, [courseName, onNameChange]);

  async function handleUpdate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateCourseDetails(courseId, {
        name: name.trim(),
        level: level.trim(),
        description: description.trim(),
      });
      setCourse(res.data);
      setEditOpen(false);
      toast.success(t.common.toastUpdated);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to update course");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="h-44 w-full animate-pulse rounded-panel border border-hairline bg-white dark:border-hairline dark:bg-slate-900 p-6 shadow-card" />
    );
  }

  if (error || !course) {
    return (
      <div className="flex items-center justify-between rounded-card border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-700">
        <span>{error || t.common.noResults}</span>
        <SecondaryButton title={t.common.retry} fontsize="text-xs" py="py-2" px="px-3.5" onClick={loadCourse} />
      </div>
    );
  }

  const hidden = stats?.lessons !== undefined && stats.visibleLessons !== undefined ? stats.lessons - stats.visibleLessons : 0;
  const chips = [
    { key: "lessons", icon: Video, value: stats?.lessons, text: t.admin.lessons.statsLessons },
    { key: "visible", icon: Eye, value: stats?.visibleLessons, text: t.admin.lessons.statsVisible },
    ...(hidden > 0 ? [{ key: "hidden", icon: EyeOff, value: hidden as number | undefined, text: t.admin.lessons.statsHidden }] : []),
    { key: "students", icon: Users, value: stats?.students, text: t.admin.lessons.statsStudents },
  ];

  return (
    <>
      {guard}
      <section className="flex flex-col gap-5 rounded-panel border border-hairline bg-white dark:border-hairline dark:bg-slate-900 p-6 shadow-card sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex min-w-0 items-start gap-4">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-card bg-primary text-white shadow-xs`}>
              <BookOpen className="h-6 w-6" />
            </div>
            <div className="flex min-w-0 flex-col gap-1.5">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <h1 dir="auto" className="min-w-0 break-words text-xl font-medium text-slate-950 dark:text-white sm:text-2xl">{course.name}</h1>
                <StatusBadge variant="course" icon={GraduationCap} label={levelLabel(course.level)} />
              </div>
              <p dir="auto" className="max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {course.description || "—"}
              </p>
              <ul className="mt-1 flex flex-wrap gap-2">
                {chips.map((c) => (
                  <li key={c.key} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium bg-primary-fill text-primary-dark dark:bg-primary/20 dark:text-blue-300`}>
                    <c.icon aria-hidden="true" className="h-3.5 w-3.5" />
                    {c.value === undefined ? (
                      <span className="shimmer inline-block h-3 w-14 rounded" aria-hidden="true" />
                    ) : (
                      <span className="bidi-numeric">{c.text.replace("{n}", String(c.value))}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <SecondaryButton
            preicon={Pencil}
            title={t.admin.courses.editCourse}
            fontsize="text-xs"
            py="py-2.5"
            px="px-4"
            onClick={() => {
              setName(course.name);
              setLevel(course.level);
              setDescription(course.description || "");
              setEditOpen(true);
            }}
            className="w-full shrink-0 sm:w-auto sm:self-start"
          />
        </div>
      </section>

      <AdminModal open={editOpen} onClose={() => setEditOpen(false)} title={t.admin.courses.editCourse} dirty={formDirty}>
        <form onSubmit={handleUpdate} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.courses.nameLabel}</label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl border border-hairline bg-slate-50/60 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.courses.levelLabel}</label>
            <input
              type="text"
              required
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="rounded-xl border border-hairline bg-slate-50/60 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.courses.descLabel}</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="rounded-xl border border-hairline bg-slate-50/60 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white"
            />
          </div>

          <div className="mt-2 flex justify-end gap-2 border-t border-hairline pt-4">
            <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2.5" px="px-4" onClick={() => setEditOpen(false)} />
            <PrimaryButton
              type="submit"
              disabled={saving}
              title={saving ? t.common.saving : t.common.save}
              fontsize="text-xs"
              py="py-2.5"
              px="px-5"
            />
          </div>
        </form>
      </AdminModal>
    </>
  );
}
