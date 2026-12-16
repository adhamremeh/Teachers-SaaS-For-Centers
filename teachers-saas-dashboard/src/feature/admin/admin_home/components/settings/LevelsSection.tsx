"use client";

import { useMemo, useState, type FormEvent } from "react";
import { AlertTriangle, Globe2, Layers, Pencil, Plus, Trash2 } from "lucide-react";
import PrimaryButton from "@/core/components/primarybutton";
import SecondaryButton from "@/core/components/secondarybutton";
import AdminModal from "@/core/components/AdminModal";
import ConfirmDeleteByName from "@/core/components/ConfirmDeleteByName";
import SectionBanner from "@/core/components/SectionBanner";
import StatusBadge from "@/core/components/StatusBadge";
import EmptyState from "@/core/components/EmptyState";
import { SkeletonListRows } from "@/core/components/LoadingSkeleton";
import { ApiClientError } from "@/core/services/api";
import { useToast } from "@/core/components/Toast";
import { useTranslations } from "@/i18n/use-translations";
import type { Course, Level } from "@/core/models/types";
import { createLevel, deleteLevel, updateLevel } from "../../services/adminHomeService";

export default function LevelsSection({
  levels,
  courses,
  loading,
  error: loadError,
  onReload,
}: {
  levels: Level[];
  courses: Course[];
  loading: boolean;
  error: string | null;
  onReload: () => void;
}) {
  const t = useTranslations();
  const toast = useToast();
  const [actionError, setActionError] = useState<string | null>(null);
  const error = actionError ?? loadError;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Level | null>(null);
  const [nameEn, setNameEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [order, setOrder] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Level | null>(null);

  function openAddModal() {
    setEditing(null);
    setNameEn("");
    setNameAr("");
    setOrder(levels.length + 1);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(lvl: Level) {
    setEditing(lvl);
    setNameEn(lvl.nameEn);
    setNameAr(lvl.nameAr);
    setOrder(lvl.order);
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSaveLevel(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!nameEn.trim() || !nameAr.trim()) return;
    setSubmitting(true);
    setFormError(null);
    try {
      if (editing) {
        await updateLevel(editing.id, {
          nameEn: nameEn.trim(),
          nameAr: nameAr.trim(),
          order: Number(order) || 1,
        });
      } else {
        await createLevel({
          nameEn: nameEn.trim(),
          nameAr: nameAr.trim(),
          order: Number(order) || 1,
        });
      }
      setModalOpen(false);
      toast.success(editing ? t.common.toastUpdated : t.common.toastCreated);
      await onReload();
    } catch (err) {
      setFormError(err instanceof ApiClientError ? err.message : "Failed to save level");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteLevel() {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      setActionError(null);
      await deleteLevel(deleteTarget.id);
      setDeleteTarget(null);
      toast.success(t.common.toastDeleted);
      await onReload();
    } catch (err) {
      setActionError(err instanceof ApiClientError ? err.message : "Failed to delete level");
      setDeleteTarget(null);
    } finally {
      setSubmitting(false);
    }
  }

  const affectedCoursesForDelete = useMemo(() => {
    if (!deleteTarget) return [];
    const candidates = new Set([
      deleteTarget.nameEn.trim().toLowerCase(),
      deleteTarget.nameAr.trim().toLowerCase(),
    ]);
    return courses.filter((c) => candidates.has((c.level || "").trim().toLowerCase()));
  }, [courses, deleteTarget]);

  return (
    <>
          <div className="flex flex-col gap-5">
            <SectionBanner
              icon={Layers}
              title={t.admin.settings.title}
              subtitle={t.admin.settings.subtitle}
              action={
                <PrimaryButton
                  preicon={Plus}
                  title={t.admin.settings.addLevel}
                  fontsize="text-xs sm:text-sm"
                  py="py-2.5"
                  px="px-4"
                  onClick={openAddModal}
                />
              }
            />

            {error ? (
              <div className="flex items-center justify-between gap-4 rounded-card border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-700">
                <span>{error}</span>
                <SecondaryButton
                  title={t.common.retry}
                  fontsize="text-xs"
                  py="py-2"
                  px="px-3.5"
                  onClick={() => { setActionError(null); onReload(); }}
                />
              </div>
            ) : null}

            {loading ? (
              <SkeletonListRows count={4} />
            ) : levels.length === 0 ? (
              <EmptyState
                icon={Layers}
                title={t.admin.settings.emptyTitle}
                description={t.admin.settings.emptyDesc}
                action={
                  <PrimaryButton
                    preicon={Plus}
                    title={t.admin.settings.addLevel}
                    fontsize="text-xs"
                    py="py-2.5"
                    px="px-4"
                    onClick={openAddModal}
                  />
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {levels.map((lvl) => (
                  <article
                    key={lvl.id}
                    className="flex items-center justify-between gap-3 rounded-panel border border-hairline bg-white p-4 shadow-card transition-colors duration-300  hover:border-primary/35 hover:shadow-float dark:border-hairline dark:bg-slate-900"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-xs font-medium text-white">
                        <span className="bidi-numeric">#{lvl.order}</span>
                      </div>
                      <div className="flex min-w-0 flex-col gap-1">
                        <span className="truncate text-sm font-medium text-slate-900 dark:text-white">
                          {lvl.nameAr}
                        </span>
                        <StatusBadge
                          variant="course"
                          icon={Globe2}
                          label={lvl.nameEn}
                          className="w-fit"
                        />
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(lvl)}
                        className="rounded-xl border border-hairline bg-slate-50 p-2 text-slate-600 transition-colors hover:cursor-pointer hover:border-primary-border hover:bg-primary-light hover:text-primary dark:border-hairline dark:bg-slate-800 dark:text-slate-300"
                        aria-label={t.common.edit}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(lvl)}
                        className="rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-600 transition-colors hover:cursor-pointer hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-400"
                        aria-label={t.common.delete}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t.admin.settings.editLevel : t.admin.settings.addLevel}
      >
        <form onSubmit={handleSaveLevel} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.admin.settings.nameArLabel}
            </label>
            <input
              type="text"
              required
              dir="rtl"
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              placeholder={t.admin.settings.nameArPlaceholder}
              className="rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.admin.settings.nameEnLabel}
              </label>
              <input
                type="text"
                required
                dir="ltr"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder={t.admin.settings.nameEnPlaceholder}
                className="rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.admin.settings.orderLabel}
              </label>
              <input
                type="number"
                min={1}
                required
                value={order}
                onChange={(e) => setOrder(Number(e.target.value) || 1)}
                className="bidi-numeric rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          {formError ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {formError}
            </p>
          ) : null}

          <div className="mt-2 flex justify-end gap-2 border-t border-hairline pt-4 dark:border-hairline">
            <SecondaryButton
              title={t.common.cancel}
              fontsize="text-xs"
              py="py-2.5"
              px="px-4"
              onClick={() => setModalOpen(false)}
            />
            <PrimaryButton
              type="submit"
              disabled={submitting}
              title={
                submitting
                  ? editing
                    ? t.common.saving
                    : t.common.creating
                  : editing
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
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={t.admin.settings.deleteLevel}
        maxWidthClass="max-w-md"
      >
        <div className="flex flex-col gap-5">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t.admin.settings.deleteConfirm}{" "}
            <strong className="text-slate-900 dark:text-white">
              {deleteTarget?.nameAr} ({deleteTarget?.nameEn})
            </strong>
          </p>

          {affectedCoursesForDelete.length > 0 ? (
            <div
              role="alert"
              className="flex flex-col gap-2 rounded-card border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200"
            >
              <div className="flex items-center gap-2 font-medium">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>{t.admin.settings.deleteCoursesWarning}</span>
              </div>
              <ul className="list-disc space-y-1 ps-5 font-semibold">
                {affectedCoursesForDelete.map((course) => (
                  <li key={course.id}>{course.name}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {deleteTarget ? (
            <ConfirmDeleteByName
              name={deleteTarget.nameEn}
              acceptedNames={[deleteTarget.nameAr]}
              busy={submitting}
              onCancel={() => setDeleteTarget(null)}
              onConfirm={handleDeleteLevel}
            />
          ) : null}
        </div>
      </AdminModal>
    </>
  );
}
