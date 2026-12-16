"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { LoaderCircle, Phone, UserMinus, UserPlus, Users } from "lucide-react";
import PrimaryButton from "@/core/components/primarybutton";
import SecondaryButton from "@/core/components/secondarybutton";
import AdminModal from "@/core/components/AdminModal";
import SearchFilterBar from "@/core/components/SearchFilterBar";
import SectionBanner from "@/core/components/SectionBanner";
import StatusBadge from "@/core/components/StatusBadge";
import EmptyState from "@/core/components/EmptyState";
import { SkeletonListRows } from "@/core/components/LoadingSkeleton";
import type { CourseEnrollmentRow } from "@/core/models/types";
import { ApiClientError } from "@/core/services/api";
import { useToast } from "@/core/components/Toast";
import { useTranslations } from "@/i18n/use-translations";
import { useLevelLabel } from "@/core/hooks";
import { fetchCourseEnrolledStudents, unenrollStudentFromCourse } from "../services/coursePageService";
import EnrollStudentsModal from "./EnrollStudentsModal";

const SEARCH_MIN = 5;

export default function CourseEnrollmentsSection({
  courseId,
  courseName,
  onCountChange,
}: {
  courseId: string;
  courseName?: string;
  onCountChange?: (count: number) => void;
}) {
  const t = useTranslations();
  const levelLabel = useLevelLabel();
  const l = t.admin.lessons;
  const toast = useToast();
  const locale = usePathname().split("/")[1] === "ar" ? "ar" : "en";

  const [enrolled, setEnrolled] = useState<CourseEnrollmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [toRemove, setToRemove] = useState<CourseEnrollmentRow | null>(null);
  const [removing, setRemoving] = useState(false);

  const onCountRef = useRef(onCountChange);
  useEffect(() => {
    onCountRef.current = onCountChange;
  });

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const res = await fetchCourseEnrolledStudents(courseId);
      const rows = res.data || [];
      setEnrolled(rows);
      onCountRef.current?.(rows.length);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load enrollments");
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const enrolledIds = useMemo(() => new Set(enrolled.map((e) => e.studentId)), [enrolled]);
  const needle = search.trim().toLowerCase();
  const shown = useMemo(
    () => (needle ? enrolled.filter((r) => r.name.toLowerCase().includes(needle) || r.phone.toLowerCase().includes(needle)) : enrolled),
    [enrolled, needle]
  );

  async function confirmUnenroll() {
    if (!toRemove) return;
    setRemoving(true);
    try {
      await unenrollStudentFromCourse(courseId, toRemove.studentId);
      toast.success(t.common.toastUnenrolled);
      setToRemove(null);
      await loadData();
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Failed to unenroll student");
    } finally {
      setRemoving(false);
    }
  }

  return (
    <section className="flex min-h-0 flex-col gap-4 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)]">
      <SectionBanner
        stack
        icon={Users}
        title={l.enrolledTitle}
        subtitle={l.enrolledSubtitle}
        badge={<StatusBadge variant="info" label={<span className="bidi-numeric">{enrolled.length}</span>} />}
        action={
          <PrimaryButton
            preicon={UserPlus}
            title={l.enrollExistingStudent}
            fontsize="text-xs sm:text-sm"
            py="py-2.5"
            px="px-4"
            onClick={() => setEnrollOpen(true)}
          />
        }
      />

      {enrolled.length > SEARCH_MIN ? (
        <div className="flex flex-col gap-1.5">
          <SearchFilterBar value={search} onChange={setSearch} placeholder={l.searchEnrolled} />
          {needle ? (
            <span className="bidi-numeric text-xs font-semibold text-slate-500 dark:text-slate-400">
              {l.shownOfTotal.replace("{shown}", String(shown.length)).replace("{total}", String(enrolled.length))}
            </span>
          ) : null}
        </div>
      ) : null}

      {error ? (
        <div className="flex items-center justify-between gap-3 rounded-card border border-rose-200 bg-rose-50 px-5 py-3 text-xs font-semibold text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          <span className="min-w-0">{error}</span>
          <SecondaryButton title={t.common.retry} fontsize="text-xs" py="py-1.5" px="px-3" onClick={loadData} />
        </div>
      ) : null}

      {loading ? (
        <SkeletonListRows count={3} />
      ) : enrolled.length === 0 ? (
        <EmptyState icon={Users} title={l.noEnrolledStudents} description={l.enrolledSubtitle} />
      ) : shown.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-hairline p-6 text-center dark:border-hairline">
          <p className="text-sm text-slate-500 dark:text-slate-400">{l.noEnrolledMatch}</p>
          <SecondaryButton title={l.clearSearch} fontsize="text-xs" py="py-2" px="px-4" onClick={() => setSearch("")} />
        </div>
      ) : (
        <ul className="flex min-h-0 flex-col gap-2 lg:overflow-y-auto">
          {shown.map((row) => (
            <li key={row.studentId} className="flex items-center gap-3 rounded-card border border-hairline bg-white p-3 shadow-card dark:border-hairline dark:bg-slate-900">
              <div aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-sm font-medium text-primary">
                {row.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="min-w-0 truncate text-sm font-medium text-slate-900 dark:text-white">{row.name}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  {row.level ? <StatusBadge variant="course" label={levelLabel(row.level)} className="whitespace-nowrap" /> : null}
                  <span className="inline-flex items-center gap-1">
                    <Phone aria-hidden="true" className="h-3 w-3 shrink-0 text-primary" />
                    <span className="bidi-numeric font-semibold text-slate-700 dark:text-slate-300">{row.phone}</span>
                  </span>
                  {row.enrolledAt ? (
                    <span className="bidi-numeric whitespace-nowrap">{new Date(row.enrolledAt).toLocaleDateString(locale)}</span>
                  ) : null}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setToRemove(row)}
                aria-label={l.unenrollAria.replace("{name}", row.name)}
                title={t.admin.students.unenroll}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 transition-colors hover:cursor-pointer hover:bg-rose-100 active:scale-95 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
              >
                <UserMinus className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <EnrollStudentsModal open={enrollOpen} onClose={() => setEnrollOpen(false)} courseId={courseId} enrolledIds={enrolledIds} onDone={loadData} />

      <AdminModal open={toRemove !== null} onClose={() => (removing ? undefined : setToRemove(null))} title={l.unenrollTitle} maxWidthClass="max-w-md">
        {toRemove ? (
          <div className="flex flex-col gap-4">
            <p className="break-words text-sm leading-6 text-slate-700 dark:text-slate-200">
              {(courseName ? l.unenrollConfirm : l.unenrollConfirmNoCourse).replace("{name}", toRemove.name).replace("{course}", courseName ?? "")}
            </p>
            <div className="flex justify-end gap-2">
              <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2" px="px-4" onClick={() => setToRemove(null)} />
              <button
                type="button"
                disabled={removing}
                onClick={confirmUnenroll}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:cursor-pointer hover:bg-rose-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {removing ? <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" /> : null}
                {l.unenrollAction}
              </button>
            </div>
          </div>
        ) : null}
      </AdminModal>
    </section>
  );
}
