"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { Medal, Paperclip, Plus } from "lucide-react";
import PrimaryButton from "@/core/components/primarybutton";
import GradeNextButton from "../../admin_assessment/components/GradeNextButton";
import SecondaryButton from "@/core/components/secondarybutton";
import AdminModal from "@/core/components/AdminModal";
import SectionBanner from "@/core/components/SectionBanner";
import SearchFilterBar from "@/core/components/SearchFilterBar";
import EmptyState from "@/core/components/EmptyState";
import NoQuizzes from "@/core/components/illustrations/NoQuizzes";
import NoHomework from "@/core/components/illustrations/NoHomework";
import { SkeletonListRows } from "@/core/components/LoadingSkeleton";
import type { Course } from "@/core/models/types";
import { useToast } from "@/core/components/Toast";
import { useTranslations } from "@/i18n/use-translations";
import { fetchAdminCourses, fetchCourseStudentsCount } from "../services/adminHomeService";
import { useNow } from "@/core/hooks";
import AssessmentCard from "./cards/AssessmentCard";
import AssessmentFormModal from "../../admin_assessment/components/AssessmentFormModal";
import {
  createAssessment,
  deleteAssessment,
  fetchAssessment,
  fetchCourseAssessments,
  setAssessmentQuestions,
  updateAssessment,
  type AdminAssessment,
  type AssessmentKind,
} from "../../admin_assessment/services/assessmentService";
import { errorMessage } from "../../admin_assessment/utils";

type AssessmentWithCourse = { assessment: AdminAssessment; courseId: string; courseName: string; enrolledCount?: number };

export default function AdminAssessmentsTab({ kind }: { kind: AssessmentKind }) {
  const t = useTranslations();
  const toast = useToast();
  const copy = kind === "quiz" ? t.admin.quizzes : t.admin.homeworks;
  const Icon = kind === "quiz" ? Medal : Paperclip;
  const pathname = usePathname();
  const locale = pathname.split("/")[1] === "ar" ? "ar" : "en";
  const now = useNow(60_000);

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseFilter, setSelectedCourseFilter] = useState("all");
  const [items, setItems] = useState<AssessmentWithCourse[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminAssessment | null>(null);
  const [toDelete, setToDelete] = useState<AdminAssessment | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [newId, setNewId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const coursesRes = await fetchAdminCourses({ limit: 100 });
      const courseList = coursesRes.data || [];
      setCourses(courseList);
      const groups = await Promise.all(
        courseList.map(async (course) => {
          const res = await fetchCourseAssessments(kind, course.id);
          const list = res.data || [];
          // One enrolled-students request per course (not per card); a failure just hides the progress bar.
          const enrolledCount = list.length
            ? await fetchCourseStudentsCount(course.id).then((r) => (r.data || []).length).catch(() => undefined)
            : undefined;
          return list.map((assessment) => ({ assessment, courseId: course.id, courseName: course.name, enrolledCount }));
        })
      );
      setItems(groups.flat());
    } catch (err) {
      setError(errorMessage(err, t.admin.assessment.loadFailed));
    } finally {
      setLoading(false);
    }
  }, [kind, t.admin.assessment.loadFailed]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCourseFilter !== "all" && item.courseId !== selectedCourseFilter) return false;
      return !q || item.assessment.name.toLowerCase().includes(q) || item.courseName.toLowerCase().includes(q);
    });
  }, [items, selectedCourseFilter, search]);

  async function handleToggleVisible(item: AdminAssessment) {
    const next = !item.isVisible;
    const patch = (isVisible: boolean) =>
      setItems((cur) => cur.map((x) => (x.assessment.id === item.id ? { ...x, assessment: { ...x.assessment, isVisible } } : x)));
    patch(next); // optimistic
    try {
      await updateAssessment(kind, item.id, { isVisible: next });
      toast.success(next ? copy.toastVisible : copy.toastHidden);
    } catch (err) {
      patch(item.isVisible);
      toast.error(errorMessage(err, t.admin.assessment.saveFailed));
    }
  }

  /** Copies settings and questions into a new, always-hidden assessment, inserted at the top of the list. */
  async function handleDuplicate(item: AdminAssessment) {
    const a = t.admin.assessment;
    let created: AdminAssessment;
    let questions: { questionId: string; order: number; maxPoints: number }[] = [];
    try {
      const detail = (await fetchAssessment(kind, item.id)).data;
      questions = detail.questions.map(({ questionId, order, maxPoints }) => ({ questionId, order, maxPoints }));
      created = (
        await createAssessment(kind, item.courseId, {
          name: `${item.name} ${a.copySuffix}`,
          isVisible: false,
          showGrades: detail.showGrades,
          closeAt: detail.closeAt,
          openAt: detail.openAt,
          duration: detail.duration,
          password: detail.password,
          allowLateSubmission: detail.allowLateSubmission,
        })
      ).data;
    } catch (err) {
      toast.error(errorMessage(err, a.saveFailed));
      return;
    }
    let copied = true;
    if (questions.length > 0) {
      try {
        await setAssessmentQuestions(kind, created.id, questions);
      } catch {
        copied = false;
      }
    }
    const source = items.find((x) => x.assessment.id === item.id);
    const fresh = {
      ...created,
      isVisible: false,
      questionCount: copied ? questions.length : 0,
      totalPoints: copied ? questions.reduce((sum, q) => sum + q.maxPoints, 0) : 0,
      submittedCount: 0,
      pendingGradingCount: 0,
    };
    setItems((cur) => [{ assessment: fresh, courseId: item.courseId, courseName: source?.courseName ?? "", enrolledCount: source?.enrolledCount }, ...cur]);
    setNewId(created.id);
    if (copied) toast.success(a.toastDuplicated, { label: t.common.open, href: `/${locale}/admin/${kind}/${created.id}` });
    else toast.error(a.toastCopyNoQuestions);
  }

  async function handleDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteAssessment(kind, toDelete.id);
      setToDelete(null);
      toast.success(t.common.toastDeleted);
      await loadAll();
    } catch (err) {
      setError(errorMessage(err, t.admin.assessment.saveFailed));
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="flex w-full flex-col gap-6">
      <SectionBanner
        icon={Icon}
        title={copy.title}
        subtitle={copy.subtitle}
        action={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <GradeNextButton />
          <PrimaryButton
            preicon={Plus}
            disabled={courses.length === 0}
            title={copy.add}
            fontsize="text-xs sm:text-sm"
            py="py-2.5"
            px="px-4"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          />
          </div>
        }
      />

      <SearchFilterBar
        value={search}
        onChange={setSearch}
        placeholder={copy.searchPlaceholder}
        rightSlot={
          <select
            value={selectedCourseFilter}
            onChange={(e) => setSelectedCourseFilter(e.target.value)}
            aria-label={t.admin.assessment.filterByCourse}
            className="rounded-xl border border-hairline bg-white dark:bg-slate-800 dark:border-hairline dark:text-slate-100 px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <option value="all">{t.common.all}</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        }
      />

      {error ? (
        <div className="flex items-center justify-between gap-4 rounded-card border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-700">
          <span>{error}</span>
          <SecondaryButton title={t.common.retry} fontsize="text-xs" py="py-2" px="px-3.5" onClick={loadAll} />
        </div>
      ) : null}

      {loading ? (
        <SkeletonListRows count={4} />
      ) : filtered.length === 0 ? (
        <EmptyState icon={Icon} illustration={kind === "quiz" ? <NoQuizzes /> : <NoHomework />} title={copy.emptyTitle} description={copy.emptyDesc} />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map(({ assessment, courseName, enrolledCount }) => (
            <AssessmentCard
              key={assessment.id}
              kind={kind}
              assessment={assessment}
              courseName={courseName}
              locale={locale}
              now={now}
              enrolledCount={enrolledCount}
              onEdit={(a) => {
                setEditing(a);
                setFormOpen(true);
              }}
              onDelete={setToDelete}
              onToggleVisible={handleToggleVisible}
              onDuplicate={handleDuplicate}
              isNew={assessment.id === newId}
            />
          ))}
        </div>
      )}

      <AssessmentFormModal
        kind={kind}
        open={formOpen}
        assessment={editing}
        courses={courses}
        defaultCourseId={selectedCourseFilter !== "all" ? selectedCourseFilter : courses[0]?.id || ""}
        onClose={() => setFormOpen(false)}
        onSaved={loadAll}
      />

      <AdminModal open={Boolean(toDelete)} onClose={() => setToDelete(null)} title={copy.deleteTitle} maxWidthClass="max-w-md">
        <div className="flex flex-col gap-5">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t.admin.assessment.deleteConfirm} <strong className="text-slate-900 dark:text-white">{toDelete?.name}</strong>
          </p>
          <div className="flex justify-end gap-2">
            <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2" px="px-4" onClick={() => setToDelete(null)} />
            <PrimaryButton
              disabled={deleting}
              className="bg-rose-600 hover:bg-rose-700"
              title={deleting ? t.common.deleting : t.common.delete}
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
