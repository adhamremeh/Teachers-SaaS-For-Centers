"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { Plus, Video } from "lucide-react";
import PrimaryButton from "@/core/components/primarybutton";
import SecondaryButton from "@/core/components/secondarybutton";
import AdminModal from "@/core/components/AdminModal";
import SectionBanner from "@/core/components/SectionBanner";
import StatusBadge from "@/core/components/StatusBadge";
import EmptyState from "@/core/components/EmptyState";
import NoLessons from "@/core/components/illustrations/NoLessons";
import { SkeletonListRows } from "@/core/components/LoadingSkeleton";
import type { Lesson } from "@/core/models/types";
import { ApiClientError } from "@/core/services/api";
import { useToast } from "@/core/components/Toast";
import { useTranslations } from "@/i18n/use-translations";
import LessonCard from "@/feature/admin/admin_home/components/cards/LessonCard";
import { updateLessonDetails } from "@/feature/admin/admin_lesson_page/services/lessonPageService";
import {
  createLessonInCourse,
  deleteLessonFromCourse,
  fetchCourseLessons,
} from "../services/coursePageService";

export default function CourseLessonsSection({
  courseId,
  onLessonsChange,
}: {
  courseId: string;
  onLessonsChange?: (lessons: Lesson[]) => void;
}) {
  const t = useTranslations();
  const toast = useToast();
  const pathname = usePathname();
  const locale = pathname.split("/")[1] === "ar" ? "ar" : "en";

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add lesson modal
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState("");
  const [order, setOrder] = useState(1);
  const [isVisible, setIsVisible] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState<Lesson | null>(null);

  const loadLessons = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchCourseLessons(courseId);
      setLessons(res.data || []);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load course lessons");
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    if (!loading) onLessonsChange?.(lessons);
  }, [lessons, loading, onLessonsChange]);

  useEffect(() => {
    loadLessons();
  }, [loadLessons]);

  async function handleCreateLesson(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createLessonInCourse(courseId, {
        name: name.trim(),
        order: Number(order) || 1,
        isVisible,
      });
      setAddOpen(false);
      setName("");
      toast.success(t.common.toastCreated);
      await loadLessons();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to create lesson");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleVisible(lesson: Lesson) {
    const current = lesson.isVisible ?? lesson.is_visible ?? true;
    const patch = (v: boolean) =>
      setLessons((cur) => cur.map((l) => (l.id === lesson.id ? { ...l, isVisible: v, is_visible: v } : l)));
    patch(!current); // optimistic
    try {
      await updateLessonDetails(lesson.id, { isVisible: !current });
      toast.success(!current ? t.common.toastLessonVisible : t.common.toastLessonHidden);
    } catch (err) {
      patch(current);
      toast.error(err instanceof ApiClientError ? err.message : t.admin.assessment.saveFailed);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await deleteLessonFromCourse(deleteTarget.id);
      setDeleteTarget(null);
      toast.success(t.common.toastDeleted);
      await loadLessons();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to delete lesson");
      setDeleteTarget(null);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="flex flex-col gap-4">
      <SectionBanner
        icon={Video}
        title={t.admin.lessons.courseLessonsTitle}
        subtitle={t.admin.lessons.courseLessonsSubtitle}
        badge={loading ? undefined : <StatusBadge variant="info" label={<span className="bidi-numeric">{lessons.length}</span>} />}
        action={
          <PrimaryButton
            preicon={Plus}
            title={t.admin.lessons.addLesson}
            fontsize="text-xs sm:text-sm"
            py="py-2.5"
            px="px-4"
            onClick={() => {
              setOrder(lessons.length + 1);
              setIsVisible(true);
              setAddOpen(true);
            }}
          />
        }
      />

      <div role="separator" className="h-px w-full bg-slate-200 dark:bg-slate-800" />

      {error ? (
        <div className="flex items-center justify-between rounded-card border border-rose-200 bg-rose-50 px-5 py-3 text-xs font-semibold text-rose-700">
          <span>{error}</span>
          <SecondaryButton title={t.common.retry} fontsize="text-xs" py="py-1.5" px="px-3" onClick={loadLessons} />
        </div>
      ) : null}

      {loading ? (
        <SkeletonListRows count={3} />
      ) : lessons.length === 0 ? (
        <EmptyState
          icon={Video}
          illustration={<NoLessons />}
          title={t.admin.lessons.emptyTitle}
          description={t.admin.lessons.emptyDesc}
        />
      ) : (
        <div className="flex flex-col gap-2.5">
          {lessons.map((lesson) => (
            <LessonCard
              key={lesson.id}
              lesson={lesson}
              courseId={courseId}
              locale={locale}
              onDelete={(l) => setDeleteTarget(l)}
              onToggleVisible={handleToggleVisible}
            />
          ))}
        </div>
      )}

      <AdminModal open={addOpen} onClose={() => setAddOpen(false)} title={t.admin.lessons.addLesson}>
        <form onSubmit={handleCreateLesson} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.lessons.nameLabel}</label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.admin.lessons.namePlaceholder}
                className="rounded-xl border border-hairline bg-slate-50/60 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.lessons.orderLabel}</label>
              <input
                type="number"
                min={1}
                required
                value={order}
                onChange={(e) => setOrder(Number(e.target.value) || 1)}
                className="bidi-numeric rounded-xl border border-hairline bg-slate-50/60 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 rounded-xl border border-hairline bg-slate-50 dark:bg-slate-800/60 px-3.5 py-3 text-xs font-medium text-slate-700 dark:text-slate-300 hover:cursor-pointer">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            <span>{t.admin.lessons.visibleLabel}</span>
          </label>

          <div className="mt-2 flex justify-end gap-2 border-t border-hairline pt-4">
            <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2.5" px="px-4" onClick={() => setAddOpen(false)} />
            <PrimaryButton
              type="submit"
              disabled={submitting}
              title={submitting ? t.common.creating : t.common.create}
              fontsize="text-xs"
              py="py-2.5"
              px="px-5"
            />
          </div>
        </form>
      </AdminModal>

      <AdminModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={t.admin.lessons.deleteLesson}
        maxWidthClass="max-w-md"
      >
        <div className="flex flex-col gap-5">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t.admin.lessons.deleteConfirm}{" "}
            <strong className="text-slate-900 dark:text-white">{deleteTarget?.name}</strong>
          </p>
          <div className="flex justify-end gap-2">
            <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2" px="px-4" onClick={() => setDeleteTarget(null)} />
            <PrimaryButton
              disabled={submitting}
              className="bg-rose-600 hover:bg-rose-700"
              title={submitting ? t.common.deleting : t.common.delete}
              fontsize="text-xs"
              py="py-2"
              px="px-4"
              onClick={handleDelete}
            />
          </div>
        </div>
      </AdminModal>
    </section>
  );
}
