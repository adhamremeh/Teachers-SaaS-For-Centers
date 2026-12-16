"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { BookOpen, Plus } from "lucide-react";
import PrimaryButton from "@/core/components/primarybutton";
import SecondaryButton from "@/core/components/secondarybutton";
import AdminModal from "@/core/components/AdminModal";
import ConfirmDeleteByName from "@/core/components/ConfirmDeleteByName";
import SectionBanner from "@/core/components/SectionBanner";
import SearchFilterBar from "@/core/components/SearchFilterBar";
import EmptyState from "@/core/components/EmptyState";
import NoLessons from "@/core/components/illustrations/NoLessons";
import { SkeletonCardGrid } from "@/core/components/LoadingSkeleton";
import type { Course, Level } from "@/core/models/types";
import { ApiClientError } from "@/core/services/api";
import { useToast } from "@/core/components/Toast";
import { useTranslations } from "@/i18n/use-translations";
import {
  createCourse,
  deleteCourse,
  fetchAdminCourses,
  fetchCourseLessonsList,
  fetchCourseStudentsCount,
  fetchLevels,
  updateCourse,
} from "../services/adminHomeService";
import CourseCard from "./cards/CourseCard";

type CourseCounts = Record<string, { lessons: number; students: number }>;
const CUSTOM_LEVEL_OPTION = "__custom__";

export default function AdminCoursesTab() {
  const t = useTranslations();
  const toast = useToast();
  const pathname = usePathname();
  const locale = pathname.split("/")[1] === "ar" ? "ar" : "en";

  const [courses, setCourses] = useState<Course[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [counts, setCounts] = useState<CourseCounts>({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create / Edit modal state
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [name, setName] = useState("");
  const [selectedLevelOption, setSelectedLevelOption] = useState<string>(CUSTOM_LEVEL_OPTION);
  const [customLevel, setCustomLevel] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete modal state
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [res, levelsRes] = await Promise.all([
        fetchAdminCourses({ limit: 100 }),
        fetchLevels().catch(() => ({ data: [] as Level[] })),
      ]);
      const rows = res.data || [];
      setCourses(rows);
      setLevels(levelsRes.data || []);

      const countEntries = await Promise.all(
        rows.map(async (course) => {
          const [lessonsRes, studentsRes] = await Promise.allSettled([
            fetchCourseLessonsList(course.id),
            fetchCourseStudentsCount(course.id),
          ]);
          return [
            course.id,
            {
              lessons: lessonsRes.status === "fulfilled" ? lessonsRes.value.data.length : 0,
              students: studentsRes.status === "fulfilled" ? studentsRes.value.data.length : 0,
            },
          ] as const;
        })
      );
      setCounts(Object.fromEntries(countEntries));
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : t.common.noResults);
    } finally {
      setLoading(false);
    }
  }, [t.common.noResults]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.level.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
    );
  }, [courses, search]);

  function openCreateModal() {
    setEditingCourse(null);
    setName("");
    if (levels.length > 0) {
      setSelectedLevelOption(levels[0].nameEn);
      setCustomLevel("");
    } else {
      setSelectedLevelOption(CUSTOM_LEVEL_OPTION);
      setCustomLevel("Level 12");
    }
    setDescription("");
    setFormError(null);
    setFormModalOpen(true);
  }

  function openEditModal(course: Course) {
    setEditingCourse(course);
    setName(course.name);
    const normalized = course.level.trim().toLowerCase();
    const matched = levels.find(
      (l) =>
        l.nameEn.trim().toLowerCase() === normalized ||
        l.nameAr.trim().toLowerCase() === normalized
    );
    if (matched) {
      setSelectedLevelOption(matched.nameEn);
      setCustomLevel("");
    } else {
      setSelectedLevelOption(CUSTOM_LEVEL_OPTION);
      setCustomLevel(course.level);
    }
    setDescription(course.description || "");
    setFormError(null);
    setFormModalOpen(true);
  }

  const effectiveLevel =
    selectedLevelOption === CUSTOM_LEVEL_OPTION ? customLevel.trim() : selectedLevelOption.trim();
  const courseDirty = editingCourse
    ? name !== editingCourse.name || description !== (editingCourse.description || "") || effectiveLevel !== editingCourse.level.trim() && !levels.some((l) => l.nameEn === effectiveLevel && (l.nameEn.trim().toLowerCase() === editingCourse.level.trim().toLowerCase() || l.nameAr.trim().toLowerCase() === editingCourse.level.trim().toLowerCase()))
    : name !== "" || description !== "";

  async function handleSaveCourse(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !effectiveLevel) return;
    setSubmitting(true);
    setFormError(null);
    try {
      if (editingCourse) {
        await updateCourse(editingCourse.id, {
          name: name.trim(),
          level: effectiveLevel,
          description: description.trim(),
        });
      } else {
        await createCourse({
          name: name.trim(),
          level: effectiveLevel,
          description: description.trim(),
        });
      }
      setFormModalOpen(false);
      toast.success(editingCourse ? t.common.toastUpdated : t.common.toastCreated);
      await loadCourses();
    } catch (err) {
      setFormError(err instanceof ApiClientError ? err.message : "Failed to save course");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!courseToDelete) return;
    setDeleting(true);
    try {
      await deleteCourse(courseToDelete.id);
      setCourseToDelete(null);
      toast.success(t.common.toastDeleted);
      await loadCourses();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to delete course");
      setCourseToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="flex w-full flex-col gap-6">
      <SectionBanner
        icon={BookOpen}
        title={t.admin.courses.title}
        subtitle={t.admin.courses.subtitle}
        action={
          <PrimaryButton
            preicon={Plus}
            title={t.admin.courses.addCourse}
            fontsize="text-xs sm:text-sm"
            py="py-2.5"
            px="px-4"
            onClick={openCreateModal}
          />
        }
      />

      <SearchFilterBar
        value={search}
        onChange={setSearch}
        placeholder={t.admin.courses.searchPlaceholder}
      />

      {error ? (
        <div className="flex items-center justify-between gap-4 rounded-card border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-700">
          <span>{error}</span>
          <SecondaryButton title={t.common.retry} fontsize="text-xs" py="py-2" px="px-3.5" onClick={loadCourses} />
        </div>
      ) : null}

      {loading ? (
        <SkeletonCardGrid count={3} />
      ) : filteredCourses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          illustration={<NoLessons />}
          title={t.admin.courses.emptyTitle}
          description={t.admin.courses.emptyDesc}
          action={
            <PrimaryButton
              preicon={Plus}
              title={t.admin.courses.addCourse}
              fontsize="text-xs"
              py="py-2.5"
              px="px-4"
              onClick={openCreateModal}
            />
          }
        />
      ) : (
        <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              locale={locale}
              levels={levels}
              lessonsCount={counts[course.id]?.lessons ?? 0}
              studentsCount={counts[course.id]?.students ?? 0}
              onEdit={openEditModal}
              onDelete={(c) => setCourseToDelete(c)}
            />
          ))}
        </div>
      )}

      <AdminModal
        open={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        dirty={courseDirty}
        title={editingCourse ? t.admin.courses.editCourse : t.admin.courses.addCourse}
      >
        <form onSubmit={handleSaveCourse} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.admin.courses.nameLabel}
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.admin.courses.namePlaceholder}
              className="rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.admin.courses.levelLabel}
            </label>
            <select
              value={selectedLevelOption}
              onChange={(e) => setSelectedLevelOption(e.target.value)}
              className="rounded-xl border border-hairline bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 dark:border-hairline dark:bg-slate-800 dark:text-white"
            >
              {levels.map((lvl) => (
                <option key={lvl.id} value={lvl.nameEn}>
                  {locale === "ar" ? `${lvl.nameAr} (${lvl.nameEn})` : `${lvl.nameEn} (${lvl.nameAr})`}
                </option>
              ))}
              <option value={CUSTOM_LEVEL_OPTION}>{t.admin.students.customLevelOption}</option>
            </select>
          </div>

          {selectedLevelOption === CUSTOM_LEVEL_OPTION ? (
            <div className="flex flex-col gap-1.5">
              <input
                type="text"
                required
                value={customLevel}
                onChange={(e) => setCustomLevel(e.target.value)}
                placeholder={t.admin.courses.levelPlaceholder}
                className="rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white"
              />
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.admin.courses.descLabel}
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.admin.courses.descPlaceholder}
              className="rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white"
            />
          </div>

          {formError ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {formError}
            </p>
          ) : null}

          <div className="mt-2 flex items-center justify-end gap-2 border-t border-hairline pt-4 dark:border-hairline">
            <SecondaryButton
              title={t.common.cancel}
              fontsize="text-xs"
              py="py-2.5"
              px="px-4"
              onClick={() => setFormModalOpen(false)}
            />
            <PrimaryButton
              type="submit"
              disabled={submitting}
              title={
                submitting
                  ? editingCourse
                    ? t.common.saving
                    : t.common.creating
                  : editingCourse
                    ? t.common.save
                    : t.common.create
              }
              fontsize="text-xs"
              py="py-2.5"
              px="px-5"
            />
          </div>
        </form>
      </AdminModal>

      <AdminModal
        open={Boolean(courseToDelete)}
        onClose={() => setCourseToDelete(null)}
        title={t.admin.courses.deleteCourse}
        maxWidthClass="max-w-md"
      >
        <div className="flex flex-col gap-5">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t.admin.courses.deleteConfirm}{" "}
            <strong className="text-slate-900 dark:text-white">{courseToDelete?.name}</strong>
          </p>
          {courseToDelete ? (
            <ConfirmDeleteByName
              name={courseToDelete.name}
              busy={deleting}
              onCancel={() => setCourseToDelete(null)}
              onConfirm={handleConfirmDelete}
            />
          ) : null}
        </div>
      </AdminModal>
    </section>
  );
}
