"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { BookOpen, UserPlus, Users } from "lucide-react";
import PrimaryButton from "@/core/components/primarybutton";
import SecondaryButton from "@/core/components/secondarybutton";
import AdminModal from "@/core/components/AdminModal";
import SectionBanner from "@/core/components/SectionBanner";
import StatusBadge from "@/core/components/StatusBadge";
import SearchFilterBar from "@/core/components/SearchFilterBar";
import EmptyState from "@/core/components/EmptyState";
import NoResults from "@/core/components/illustrations/NoResults";
import { SkeletonListRows } from "@/core/components/LoadingSkeleton";
import type { Course, Level, Student } from "@/core/models/types";
import { ApiClientError } from "@/core/services/api";
import { useToast } from "@/core/components/Toast";
import { useTranslations } from "@/i18n/use-translations";
import {
  createStudentAccount,
  blockStudent,
  deleteStudentAccount,
  fetchAdminCourses,
  fetchAdminStudents,
  fetchLevels,
  fetchStaff,
  resetUserPassword,
  setStudentTeachers,
  unblockStudent,
  unlinkStudent,
  updateStudentAccount,
} from "../services/adminHomeService";
import StudentCard from "./cards/StudentCard";
import TeacherChecklist from "./TeacherChecklist";


/**
 * Students list. Teacher/assistant: their linked students, "remove from my list".
 * Center: every student, linked teachers, block / delete.
 */
export default function AdminStudentsTab({ isCenter }: { isCenter: boolean }) {
  const t = useTranslations();
  const toast = useToast();
  const pathname = usePathname();
  const locale = pathname.split("/")[1] === "ar" ? "ar" : "en";

  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [slots, setSlots] = useState<{ used: number; max: number } | null>(null);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | "active" | "blocked">("");
  const [teacherFilter, setTeacherFilter] = useState("");
  const [teachers, setTeachers] = useState<{ id: string; name: string }[]>([]);
  const [newTeacherIds, setNewTeacherIds] = useState<string[]>([]);
  // Center: assign teachers modal
  const [manageTarget, setManageTarget] = useState<Student | null>(null);
  const [manageIds, setManageIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add Student Modal
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [selectedLevelOption, setSelectedLevelOption] = useState<string>("");
  const [newPassword, setNewPassword] = useState("");
  const [modalError, setModalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Reset Password Modal
  const [resetTarget, setResetTarget] = useState<Student | null>(null);
  const [resetPassValue, setResetPassValue] = useState("");

  // Edit Modal
  const [editTarget, setEditTarget] = useState<Student | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editLevel, setEditLevel] = useState("");

  // Remove Modal
  const [removeTarget, setRemoveTarget] = useState<Student | null>(null);

  // Block / Unblock Modal
  const [blockTarget, setBlockTarget] = useState<Student | null>(null);

  const effectiveLevel = selectedLevelOption.trim();

  const matchingCoursesForLevel = useMemo(() => {
    if (!effectiveLevel) return [];
    const target = effectiveLevel.toLowerCase();
    const matchedLvl = levels.find(
      (l) =>
        l.nameEn.trim().toLowerCase() === target ||
        l.nameAr.trim().toLowerCase() === target
    );
    const candidates = new Set([target]);
    if (matchedLvl) {
      candidates.add(matchedLvl.nameEn.trim().toLowerCase());
      candidates.add(matchedLvl.nameAr.trim().toLowerCase());
    }
    return courses.filter((c) => candidates.has((c.level || "").trim().toLowerCase()));
  }, [courses, levels, effectiveLevel]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [studentsRes, coursesRes, levelsRes, staffRes] = await Promise.all([
        fetchAdminStudents({
          limit: 100,
          search: search.trim() || undefined,
          levelId: levelFilter || undefined,
          courseId: isCenter ? undefined : courseFilter || undefined,
          teacherId: isCenter ? teacherFilter || undefined : undefined,
          status: statusFilter || undefined,
        }),
        isCenter ? { data: [] as Course[] } : fetchAdminCourses({ limit: 100 }),
        fetchLevels().catch(() => ({ data: [] as Level[] })),
        isCenter ? fetchStaff() : null,
      ]);
      setStudents(studentsRes.data || []);
      const m = studentsRes.meta;
      setSlots(m?.studentsMax != null ? { used: m.studentsUsed ?? 0, max: m.studentsMax } : null);
      setCourses(coursesRes.data || []);
      setLevels(levelsRes.data || []);
      if (staffRes) setTeachers(staffRes.data.filter((u) => u.role === "teacher").map((u) => ({ id: u.id, name: u.name })));
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load students");
    } finally {
      setLoading(false);
    }
  }, [search, levelFilter, courseFilter, statusFilter, teacherFilter, isCenter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadData]);

  function openAddModal() {
    setModalError(null);
    setNewName("");
    setNewPhone("");
    setNewEmail("");
    setNewPassword("");
    setNewTeacherIds(teacherFilter && teacherFilter !== "none" ? [teacherFilter] : []);
    setSelectedLevelOption(levels[0]?.nameEn ?? "");
    setAddOpen(true);
  }

  async function handleCreateStudent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setModalError(null);
    try {
      const res = await createStudentAccount({
        name: newName.trim(),
        phone: newPhone.trim(),
        email: newEmail.trim() || null,
        level: effectiveLevel || null,
        password: newPassword,
        teacherIds: isCenter ? newTeacherIds : undefined,
      });
      setAddOpen(false);
      setNewName("");
      setNewPhone("");
      setNewEmail("");
      setNewPassword("");
      const enrolledCount = res.data.autoEnrolledCourses?.length ?? 0;
      toast.success(
        res.data.linkedExisting
          ? t.admin.students.linkedExisting
          : enrolledCount > 0
            ? t.admin.students.autoEnrolledSuccess
            : t.common.toastCreated,
      );
      await loadData();
    } catch (err) {
      setModalError(
        err instanceof ApiClientError
          ? (t.admin.questions.errors as Record<string, string>)[err.code] ?? err.message
          : "Failed to add student",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetPassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!resetTarget) return;
    setSubmitting(true);
    setModalError(null);
    try {
      await resetUserPassword({ userId: resetTarget.id, newPassword: resetPassValue });
      setResetTarget(null);
      setResetPassValue("");
      toast.success(t.admin.students.passwordResetSuccess);
    } catch (err) {
      setModalError(err instanceof ApiClientError ? err.message : "Failed to reset password");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleEditStudent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editTarget) return;
    setSubmitting(true);
    setModalError(null);
    try {
      await updateStudentAccount(editTarget.id, {
        name: editName.trim(),
        phone: editPhone.trim(),
        level: editLevel.trim() || null,
      });
      setEditTarget(null);
      toast.success(t.common.toastUpdated);
      await loadData();
    } catch (err) {
      setModalError(err instanceof ApiClientError ? err.message : "Failed to update student");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRemoveStudent() {
    if (!removeTarget) return;
    setSubmitting(true);
    try {
      await (isCenter ? deleteStudentAccount(removeTarget.id) : unlinkStudent(removeTarget.id));
      setRemoveTarget(null);
      toast.success(t.common.toastDeleted);
      await loadData();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to remove student");
      setRemoveTarget(null);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleBlock() {
    if (!blockTarget) return;
    const blocking = !blockTarget.blockedAt;
    setSubmitting(true);
    try {
      await (blocking ? blockStudent(blockTarget.id) : unblockStudent(blockTarget.id));
      setBlockTarget(null);
      toast.success(blocking ? t.admin.students.blockedToast : t.admin.students.unblockedToast);
      await loadData();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to update student");
      setBlockTarget(null);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSaveTeachers(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!manageTarget) return;
    setSubmitting(true);
    setModalError(null);
    try {
      await setStudentTeachers(manageTarget.id, manageIds);
      setManageTarget(null);
      toast.success(t.common.toastUpdated);
      await loadData();
    } catch (err) {
      setModalError(err instanceof ApiClientError ? err.message : "Failed to update teachers");
    } finally {
      setSubmitting(false);
    }
  }

  const addDirty = newName !== "" || newPhone !== "" || newEmail !== "" || newPassword !== "";
  const editInitialLevel = editTarget
    ? (levels.find((l) => l.nameEn === editTarget.level || l.nameAr === editTarget.level)?.nameEn ?? editTarget.level ?? "")
    : "";
  const editDirty = !!editTarget && (editName !== editTarget.name || editPhone !== editTarget.phone || editLevel !== editInitialLevel);

  const filterSelectClass =
    "rounded-xl border border-hairline bg-white dark:bg-slate-800 dark:border-hairline dark:text-slate-100 px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30";

  return (
    <section className="flex w-full flex-col gap-6">
      <SectionBanner
        icon={Users}
        title={t.admin.students.title}
        subtitle={t.admin.students.subtitle}
        badge={
          isCenter && slots ? (
            <StatusBadge
              variant={slots.used >= slots.max ? "danger" : slots.max - slots.used <= Math.ceil(slots.max * 0.1) ? "warning" : "info"}
              label={t.admin.students.slotsLeft
                .replace("{left}", String(Math.max(0, slots.max - slots.used)))
                .replace("{max}", String(slots.max))}
            />
          ) : null
        }
        action={
          <PrimaryButton
            preicon={UserPlus}
            title={t.admin.students.addStudent}
            fontsize="text-xs sm:text-sm"
            py="py-2.5"
            px="px-4"
            onClick={openAddModal}
          />
        }
      />

      <SearchFilterBar
        value={search}
        onChange={setSearch}
        placeholder={t.admin.students.searchPlaceholder}
        rightSlot={
          <div className="flex flex-wrap gap-2">
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              aria-label={t.admin.students.filterLevel}
              className={filterSelectClass}
            >
              <option value="">{t.admin.students.allLevels}</option>
              {levels.map((l) => (
                <option key={l.id} value={l.id}>
                  {locale === "ar" ? l.nameAr : l.nameEn}
                </option>
              ))}
            </select>
            {isCenter ? (
              <select
                value={teacherFilter}
                onChange={(e) => setTeacherFilter(e.target.value)}
                aria-label={t.admin.students.filterTeacher}
                className={filterSelectClass}
              >
                <option value="">{t.admin.students.allTeachers}</option>
                {teachers.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
                <option value="none">{t.admin.students.noTeacher}</option>
              </select>
            ) : (
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                aria-label={t.admin.students.filterCourse}
                className={filterSelectClass}
              >
                <option value="">{t.admin.students.allCourses}</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
                <option value="none">{t.admin.students.notEnrolled}</option>
              </select>
            )}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "" | "active" | "blocked")}
              aria-label={t.admin.students.filterStatus}
              className={filterSelectClass}
            >
              <option value="">{t.admin.students.allStatuses}</option>
              <option value="active">{t.admin.students.active}</option>
              <option value="blocked">{t.admin.students.blocked}</option>
            </select>
          </div>
        }
      />

      {error ? (
        <div className="flex items-center justify-between gap-4 rounded-card border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-700">
          <span>{error}</span>
          <SecondaryButton title={t.common.retry} fontsize="text-xs" py="py-2" px="px-3.5" onClick={loadData} />
        </div>
      ) : null}

      {loading ? (
        <SkeletonListRows count={4} />
      ) : students.length === 0 ? (
        <EmptyState
          icon={Users}
          illustration={<NoResults />}
          title={t.admin.students.emptyTitle}
          description={t.admin.students.emptyDesc}
          action={
            <PrimaryButton
              preicon={UserPlus}
              title={t.admin.students.addStudent}
              fontsize="text-xs"
              py="py-2.5"
              px="px-4"
              onClick={openAddModal}
            />
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {students.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              locale={locale}
              levels={levels}
              onEdit={(s) => {
                setModalError(null);
                setEditName(s.name);
                setEditPhone(s.phone);
                setEditLevel(levels.find((l) => l.nameEn === s.level || l.nameAr === s.level)?.nameEn ?? s.level ?? "");
                setEditTarget(s);
              }}
              onResetPassword={(s) => {
                setModalError(null);
                setResetPassValue("");
                setResetTarget(s);
              }}
              onRemove={(s) => setRemoveTarget(s)}
              removeMode={isCenter ? "delete" : "unlink"}
              onToggleBlock={isCenter ? (s) => setBlockTarget(s) : undefined}
              onManageTeachers={
                isCenter
                  ? (s) => {
                      setModalError(null);
                      setManageIds((s.teachers ?? []).map((x) => x.id));
                      setManageTarget(s);
                    }
                  : undefined
              }
            />
          ))}
        </div>
      )}

      <AdminModal open={addOpen} onClose={() => setAddOpen(false)} title={t.admin.students.addStudent} dirty={addDirty}>
        <form onSubmit={handleCreateStudent} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.admin.students.nameLabel}
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t.admin.students.namePlaceholder}
              className="rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.admin.students.phoneLabel}
              </label>
              <input
                type="tel"
                dir="ltr"
                required
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder={t.admin.students.phonePlaceholder}
                className="rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.admin.students.levelLabel}
              </label>
              <select
                value={selectedLevelOption}
                onChange={(e) => setSelectedLevelOption(e.target.value)}
                className="rounded-xl border border-hairline bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 dark:border-hairline dark:bg-slate-800 dark:text-white"
              >
                {levels.map((lvl) => (
                  <option key={lvl.id} value={lvl.nameEn}>
                    {locale === "ar" ? `${lvl.nameAr} (${lvl.nameEn})` : `${lvl.nameEn} (${lvl.nameAr})`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isCenter ? (
            <TeacherChecklist
              teachers={teachers}
              value={newTeacherIds}
              onChange={setNewTeacherIds}
              label={t.admin.students.teachersLabel}
            />
          ) : null}

          {effectiveLevel && !isCenter ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-primary-border bg-primary-bg/70 px-3.5 py-2.5 text-xs text-primary-dark dark:border-primary/30 dark:bg-primary/15 dark:text-blue-300">
              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-primary dark:text-blue-400" />
              <div className="flex flex-col gap-0.5">
                {matchingCoursesForLevel.length > 0 ? (
                  <>
                    <span className="font-medium">{t.admin.students.autoEnrollHint}</span>
                    <span className="font-semibold">
                      {matchingCoursesForLevel.map((c) => c.name).join(" • ")}
                    </span>
                  </>
                ) : (
                  <span className="font-medium text-slate-600 dark:text-slate-300">
                    {t.admin.students.noMatchingCoursesHint}
                  </span>
                )}
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.admin.students.emailLabel}
            </label>
            <input
              type="email"
              dir="ltr"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder={t.admin.students.emailPlaceholder}
              className="rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.admin.students.passwordLabel}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••"
              className="rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white"
            />
          </div>

          {modalError ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {modalError}
            </p>
          ) : null}

          <div className="mt-2 flex justify-end gap-2 border-t border-hairline pt-4 dark:border-hairline">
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
        open={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title={t.admin.students.resetPassword}
        subtitle={resetTarget ? `${resetTarget.name} (${resetTarget.phone})` : undefined}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.admin.students.newPasswordLabel}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={resetPassValue}
              onChange={(e) => setResetPassValue(e.target.value)}
              placeholder="••••••"
              className="rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white"
            />
          </div>
          {modalError ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {modalError}
            </p>
          ) : null}
          <div className="flex justify-end gap-2">
            <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2" px="px-4" onClick={() => setResetTarget(null)} />
            <PrimaryButton
              type="submit"
              disabled={submitting}
              title={submitting ? t.common.saving : t.common.save}
              fontsize="text-xs"
              py="py-2"
              px="px-4"
            />
          </div>
        </form>
      </AdminModal>

      <AdminModal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        dirty={editDirty}
        title={t.admin.students.editStudent}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleEditStudent} className="flex flex-col gap-4">
          <input type="text" required minLength={2} value={editName} onChange={(e) => setEditName(e.target.value)} placeholder={t.admin.students.nameLabel} aria-label={t.admin.students.nameLabel}
            className="rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white" />
          <input type="tel" dir="ltr" required value={editPhone} onChange={(e) => setEditPhone(e.target.value)} placeholder={t.admin.students.phoneLabel} aria-label={t.admin.students.phoneLabel}
            className="rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white" />
          <select value={editLevel} onChange={(e) => setEditLevel(e.target.value)} aria-label={t.admin.students.levelLabel}
            className="rounded-xl border border-hairline bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 dark:border-hairline dark:bg-slate-800 dark:text-white">
            {editLevel && !levels.some((l) => l.nameEn === editLevel) ? <option value={editLevel}>{editLevel}</option> : null}
            {levels.map((lvl) => (
              <option key={lvl.id} value={lvl.nameEn}>
                {locale === "ar" ? `${lvl.nameAr} (${lvl.nameEn})` : `${lvl.nameEn} (${lvl.nameAr})`}
              </option>
            ))}
          </select>
          {modalError ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">{modalError}</p>
          ) : null}
          <div className="flex justify-end gap-2">
            <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2" px="px-4" onClick={() => setEditTarget(null)} />
            <PrimaryButton type="submit" disabled={submitting} title={submitting ? t.common.saving : t.common.save} fontsize="text-xs" py="py-2" px="px-4" />
          </div>
        </form>
      </AdminModal>

      <AdminModal
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        title={isCenter ? t.admin.students.removeStudent : t.admin.students.removeFromList}
        maxWidthClass="max-w-md"
      >
        <div className="flex flex-col gap-5">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {isCenter ? t.admin.students.removeConfirm : t.admin.students.removeFromListConfirm}{" "}
            <strong className="text-slate-900 dark:text-white">{removeTarget?.name}</strong>
          </p>
          <div className="flex justify-end gap-2">
            <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2" px="px-4" onClick={() => setRemoveTarget(null)} />
            <PrimaryButton
              disabled={submitting}
              className="bg-rose-600 hover:bg-rose-700"
              title={submitting ? t.common.deleting : isCenter ? t.common.delete : t.admin.students.removeFromList}
              fontsize="text-xs"
              py="py-2"
              px="px-4"
              onClick={handleRemoveStudent}
            />
          </div>
        </div>
      </AdminModal>

      <AdminModal
        open={Boolean(blockTarget)}
        onClose={() => setBlockTarget(null)}
        title={blockTarget?.blockedAt ? t.admin.students.unblock : t.admin.students.block}
        maxWidthClass="max-w-md"
      >
        <div className="flex flex-col gap-5">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {(blockTarget?.blockedAt ? t.admin.students.unblockConfirm : t.admin.students.blockConfirm).replace(
              "{name}",
              blockTarget?.name ?? ""
            )}
          </p>
          <div className="flex justify-end gap-2">
            <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2" px="px-4" onClick={() => setBlockTarget(null)} />
            <PrimaryButton
              disabled={submitting}
              className={blockTarget?.blockedAt ? "" : "bg-rose-600 hover:bg-rose-700"}
              title={blockTarget?.blockedAt ? t.admin.students.unblock : t.admin.students.block}
              fontsize="text-xs"
              py="py-2"
              px="px-4"
              onClick={handleToggleBlock}
            />
          </div>
        </div>
      </AdminModal>
      <AdminModal
        open={Boolean(manageTarget)}
        onClose={() => setManageTarget(null)}
        title={t.admin.center.manageTeachersTitle}
        subtitle={manageTarget ? `${manageTarget.name} (${manageTarget.phone})` : undefined}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveTeachers} className="flex flex-col gap-4">
          <TeacherChecklist
            teachers={teachers}
            value={manageIds}
            onChange={setManageIds}
            label={t.admin.students.teachersLabel}
            hint={t.admin.center.manageTeachersHint}
          />
          {modalError ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">{modalError}</p>
          ) : null}
          <div className="flex justify-end gap-2">
            <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2" px="px-4" onClick={() => setManageTarget(null)} />
            <PrimaryButton type="submit" disabled={submitting} title={submitting ? t.common.saving : t.common.save} fontsize="text-xs" py="py-2" px="px-4" />
          </div>
        </form>
      </AdminModal>
    </section>
  );
}
