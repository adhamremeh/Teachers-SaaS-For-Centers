"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Ban, CircleCheck, KeyRound, Mail, Pencil, Phone, ShieldPlus, Trash2, UserCog } from "lucide-react";
import PrimaryButton from "@/core/components/primarybutton";
import SecondaryButton from "@/core/components/secondarybutton";
import AdminModal from "@/core/components/AdminModal";
import SectionBanner from "@/core/components/SectionBanner";
import EmptyState from "@/core/components/EmptyState";
import StatusBadge from "@/core/components/StatusBadge";
import { SkeletonListRows } from "@/core/components/LoadingSkeleton";
import { ApiClientError } from "@/core/services/api";
import { useToast } from "@/core/components/Toast";
import { useTranslations } from "@/i18n/use-translations";
import {
  createStaffAccount,
  deleteStaff,
  fetchStaff,
  resetUserPassword,
  setAssistantTeachers,
  setStaffBlocked,
  updateStaff,
  type StaffMember,
} from "../services/adminHomeService";
import TeacherChecklist from "./TeacherChecklist";

const inputClass =
  "rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white";
const actionClass =
  "inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:cursor-pointer active:scale-95 hover:bg-slate-50 dark:border-hairline dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700";

type FormState = {
  id: string | null; // null = create
  role: "teacher" | "assistant";
  name: string;
  phone: string;
  email: string;
  password: string;
  teacherIds: string[];
};

const emptyForm: FormState = { id: null, role: "teacher", name: "", phone: "", email: "", password: "", teacherIds: [] };

/** Center: create, edit, block and remove teachers and assistants; assign assistants to teachers. */
export default function CenterTeachersTab() {
  const t = useTranslations();
  const c = t.admin.center;
  const toast = useToast();

  const [staff, setStaff] = useState<StaffMember[] | null>(null);
  const [form, setForm] = useState<FormState | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [blockTarget, setBlockTarget] = useState<StaffMember | null>(null);
  const [removeTarget, setRemoveTarget] = useState<StaffMember | null>(null);
  const [resetTarget, setResetTarget] = useState<StaffMember | null>(null);
  const [resetValue, setResetValue] = useState("");

  const load = useCallback(async () => {
    try {
      setStaff((await fetchStaff()).data);
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Failed to load accounts");
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const teachers = (staff ?? []).filter((m) => m.role === "teacher");
  const assistants = (staff ?? []).filter((m) => m.role === "assistant");
  const nameOf = (id: string) => teachers.find((x) => x.id === id)?.name ?? "";

  function openCreate() {
    setFormError(null);
    setForm(emptyForm);
  }

  function openEdit(m: StaffMember) {
    setFormError(null);
    setForm({
      id: m.id,
      role: m.role === "assistant" ? "assistant" : "teacher",
      name: m.name,
      phone: m.phone,
      email: m.email ?? "",
      password: "",
      teacherIds: m.teacherIds ?? [],
    });
  }

  async function run(action: () => Promise<unknown>, success: string, onDone: () => void, setErr?: (e: string) => void) {
    setBusy(true);
    try {
      await action();
      onDone();
      toast.success(success);
      await load();
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : "Request failed";
      if (setErr) setErr(msg);
      else {
        toast.error(msg);
        onDone();
      }
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form) return;
    setFormError(null);
    const base = { name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() || null };
    void run(
      async () => {
        if (!form.id) {
          await createStaffAccount({ ...base, password: form.password, role: form.role, teacherIds: form.teacherIds });
          return;
        }
        await updateStaff(form.id, base);
        if (form.role === "assistant") await setAssistantTeachers(form.id, form.teacherIds);
      },
      form.id ? t.common.toastUpdated : c.staffCreated,
      () => setForm(null),
      setFormError,
    );
  }

  function staffRow(m: StaffMember) {
    const detail =
      m.role === "teacher"
        ? c.statsLine.replace("{students}", String(m.studentsCount ?? 0)).replace("{courses}", String(m.coursesCount ?? 0))
        : m.teacherIds?.length
          ? `${c.worksFor}: ${m.teacherIds.map(nameOf).join(" · ")}`
          : c.noTeachersAssigned;
    return (
      <li
        key={m.id}
        className="flex flex-col justify-between gap-3 rounded-panel border border-hairline bg-white p-4 shadow-card sm:flex-row sm:items-center dark:border-hairline dark:bg-slate-900"
      >
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 dir="auto" className="truncate text-base font-medium text-slate-900 dark:text-white">{m.name}</h3>
            {m.blockedAt ? (
              <StatusBadge variant="danger" icon={Ban} label={c.blocked} />
            ) : (
              <StatusBadge variant="active" label={c.active} />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-primary dark:text-blue-400" />
              <span className="bidi-numeric font-semibold text-slate-700 dark:text-slate-200">{m.phone}</span>
            </span>
            {m.email ? (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                <span className="truncate">{m.email}</span>
              </span>
            ) : null}
            <span dir="auto">{detail}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={actionClass} onClick={() => openEdit(m)}>
            <Pencil className="h-3.5 w-3.5 text-primary dark:text-blue-400" />
            <span>{c.editStaff}</span>
          </button>
          <button
            type="button"
            className={actionClass}
            onClick={() => {
              setResetValue("");
              setResetTarget(m);
            }}
          >
            <KeyRound className="h-3.5 w-3.5 text-primary dark:text-blue-400" />
            <span>{t.admin.students.resetPassword}</span>
          </button>
          <button type="button" className={actionClass} onClick={() => setBlockTarget(m)}>
            {m.blockedAt ? (
              <CircleCheck className="h-3.5 w-3.5 text-primary dark:text-blue-400" />
            ) : (
              <Ban className="h-3.5 w-3.5 text-primary dark:text-blue-400" />
            )}
            <span>{m.blockedAt ? c.unblock : c.block}</span>
          </button>
          <button
            type="button"
            onClick={() => setRemoveTarget(m)}
            aria-label={`${t.common.delete}: ${m.name}`}
            title={t.common.delete}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 transition-colors hover:cursor-pointer active:scale-95 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </li>
    );
  }

  const addButton = (
    <PrimaryButton preicon={ShieldPlus} title={c.addStaff} fontsize="text-xs sm:text-sm" py="py-2.5" px="px-4" onClick={openCreate} />
  );

  return (
    <section className="flex w-full flex-col gap-6">
      <SectionBanner icon={UserCog} title={c.staffTitle} subtitle={c.staffSubtitle} action={addButton} />

      {staff === null ? (
        <SkeletonListRows count={3} />
      ) : staff.length === 0 ? (
        <EmptyState icon={UserCog} title={c.emptyStaffTitle} description={c.emptyStaffDesc} action={addButton} />
      ) : (
        <>
          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {c.teachersGroup} <span className="bidi-numeric text-slate-400">({teachers.length})</span>
            </h2>
            <ul className="flex flex-col gap-3">{teachers.map(staffRow)}</ul>
          </div>
          {assistants.length ? (
            <div className="flex flex-col gap-3">
              <h2 className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {c.assistantsGroup} <span className="bidi-numeric text-slate-400">({assistants.length})</span>
              </h2>
              <ul className="flex flex-col gap-3">{assistants.map(staffRow)}</ul>
            </div>
          ) : null}
        </>
      )}

      <AdminModal open={Boolean(form)} onClose={() => setForm(null)} title={form?.id ? c.editStaff : c.addStaff}>
        {form ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {!form.id ? (
              <fieldset className="flex flex-col gap-1.5">
                <legend className="mb-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">{c.roleLabel}</legend>
                <div className="flex gap-2">
                  {(["teacher", "assistant"] as const).map((role) => (
                    <label
                      key={role}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm hover:cursor-pointer ${
                        form.role === role ? "border-primary bg-primary-bg/60 text-primary-dark" : "border-hairline text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="staff-role"
                        className="sr-only"
                        checked={form.role === role}
                        onChange={() => setForm({ ...form, role })}
                      />
                      {role === "teacher" ? c.roleTeacher : c.roleAssistant}
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : null}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="staff-name" className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.students.nameLabel}</label>
              <input id="staff-name" type="text" required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="staff-phone" className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.students.phoneLabel}</label>
                <input id="staff-phone" type="tel" dir="ltr" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder={t.admin.students.phonePlaceholder} className={inputClass} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="staff-email" className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.students.emailLabel}</label>
                <input id="staff-email" type="email" dir="ltr" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder={t.admin.students.emailPlaceholder} className={inputClass} />
              </div>
            </div>

            {!form.id ? (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="staff-password" className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.students.passwordLabel}</label>
                <input id="staff-password" type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••" className={inputClass} />
              </div>
            ) : null}

            {form.role === "assistant" ? (
              <TeacherChecklist
                teachers={teachers.map((x) => ({ id: x.id, name: x.name }))}
                value={form.teacherIds}
                onChange={(teacherIds) => setForm({ ...form, teacherIds })}
                label={c.assignTeachers}
              />
            ) : null}

            {formError ? (
              <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">{formError}</p>
            ) : null}

            <div className="mt-2 flex justify-end gap-2 border-t border-hairline pt-4 dark:border-hairline">
              <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2.5" px="px-4" onClick={() => setForm(null)} />
              <PrimaryButton
                type="submit"
                disabled={busy}
                title={busy ? t.common.saving : form.id ? t.common.save : t.common.create}
                fontsize="text-xs"
                py="py-2.5"
                px="px-5"
              />
            </div>
          </form>
        ) : null}
      </AdminModal>

      <AdminModal
        open={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title={t.admin.students.resetPassword}
        subtitle={resetTarget ? `${resetTarget.name} (${resetTarget.phone})` : undefined}
        maxWidthClass="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!resetTarget) return;
            void run(
              () => resetUserPassword({ userId: resetTarget.id, newPassword: resetValue }),
              t.admin.students.passwordResetSuccess,
              () => setResetTarget(null),
            );
          }}
          className="flex flex-col gap-4"
        >
          <input
            type="password"
            required
            minLength={6}
            value={resetValue}
            onChange={(e) => setResetValue(e.target.value)}
            placeholder="••••••"
            aria-label={t.admin.students.newPasswordLabel}
            className={inputClass}
          />
          <div className="flex justify-end gap-2">
            <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2" px="px-4" onClick={() => setResetTarget(null)} />
            <PrimaryButton type="submit" disabled={busy} title={busy ? t.common.saving : t.common.save} fontsize="text-xs" py="py-2" px="px-4" />
          </div>
        </form>
      </AdminModal>

      <AdminModal
        open={Boolean(blockTarget)}
        onClose={() => setBlockTarget(null)}
        title={blockTarget?.blockedAt ? c.unblock : c.block}
        maxWidthClass="max-w-md"
      >
        <div className="flex flex-col gap-5">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {(blockTarget?.blockedAt ? c.unblockConfirm : c.blockConfirm).replace("{name}", blockTarget?.name ?? "")}
          </p>
          <div className="flex justify-end gap-2">
            <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2" px="px-4" onClick={() => setBlockTarget(null)} />
            <PrimaryButton
              disabled={busy}
              className={blockTarget?.blockedAt ? "" : "bg-rose-600 hover:bg-rose-700"}
              title={blockTarget?.blockedAt ? c.unblock : c.block}
              fontsize="text-xs"
              py="py-2"
              px="px-4"
              onClick={() =>
                blockTarget &&
                void run(
                  () => setStaffBlocked(blockTarget.id, !blockTarget.blockedAt),
                  t.common.toastUpdated,
                  () => setBlockTarget(null),
                )
              }
            />
          </div>
        </div>
      </AdminModal>

      <AdminModal open={Boolean(removeTarget)} onClose={() => setRemoveTarget(null)} title={t.common.delete} maxWidthClass="max-w-md">
        <div className="flex flex-col gap-5">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {c.deleteConfirm} <strong className="text-slate-900 dark:text-white">{removeTarget?.name}</strong>
          </p>
          {removeTarget?.role === "teacher" ? <p className="text-xs text-slate-500">{c.deleteTeacherHint}</p> : null}
          <div className="flex justify-end gap-2">
            <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2" px="px-4" onClick={() => setRemoveTarget(null)} />
            <PrimaryButton
              disabled={busy}
              className="bg-rose-600 hover:bg-rose-700"
              title={busy ? t.common.deleting : t.common.delete}
              fontsize="text-xs"
              py="py-2"
              px="px-4"
              onClick={() =>
                removeTarget && void run(() => deleteStaff(removeTarget.id), t.common.toastDeleted, () => setRemoveTarget(null))
              }
            />
          </div>
        </div>
      </AdminModal>
    </section>
  );
}
