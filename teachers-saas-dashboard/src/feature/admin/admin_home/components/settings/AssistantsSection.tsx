"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Mail, Phone, ShieldPlus, Trash2 } from "lucide-react";
import PrimaryButton from "@/core/components/primarybutton";
import SecondaryButton from "@/core/components/secondarybutton";
import AdminModal from "@/core/components/AdminModal";
import SectionBanner from "@/core/components/SectionBanner";
import EmptyState from "@/core/components/EmptyState";
import { ApiClientError } from "@/core/services/api";
import { useToast } from "@/core/components/Toast";
import { useTranslations } from "@/i18n/use-translations";
import StatusBadge from "@/core/components/StatusBadge";
import { getCurrentTeacher } from "@/feature/login/services/loginService";
import { createTeacherAccount, deleteStaff, fetchStaff, type StaffMember } from "../../services/adminHomeService";

export default function AssistantsSection() {
  const t = useTranslations();
  const toast = useToast();

  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantName, setAssistantName] = useState("");
  const [assistantPhone, setAssistantPhone] = useState("");
  const [assistantEmail, setAssistantEmail] = useState("");
  const [assistantPassword, setAssistantPassword] = useState("");
  const [assistantSaving, setAssistantSaving] = useState(false);
  const [assistantErr, setAssistantErr] = useState<string | null>(null);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [meId, setMeId] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<StaffMember | null>(null);
  const [removing, setRemoving] = useState(false);

  const loadStaff = useCallback(async () => {
    try {
      const [list, me] = await Promise.all([fetchStaff(), getCurrentTeacher()]);
      setStaff(list.data);
      setMeId(me.data.user.id);
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Failed to load accounts");
    }
  }, [toast]);

  useEffect(() => {
    void loadStaff();
  }, [loadStaff]);

  const iAmOwner = staff.some((s) => s.isOwner && s.id === meId);

  async function handleRemove() {
    if (!removeTarget) return;
    setRemoving(true);
    try {
      await deleteStaff(removeTarget.id);
      toast.success(t.common.toastDeleted);
      setRemoveTarget(null);
      await loadStaff();
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Failed to remove account");
    } finally {
      setRemoving(false);
    }
  }

  async function handleCreateAssistant(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAssistantSaving(true);
    setAssistantErr(null);
    try {
      const res = await createTeacherAccount({
        name: assistantName.trim(),
        phone: assistantPhone.trim(),
        email: assistantEmail.trim() || null,
        password: assistantPassword,
      });
      setAssistantOpen(false);
      setAssistantName("");
      setAssistantPhone("");
      setAssistantEmail("");
      setAssistantPassword("");
      toast.success(`${t.admin.settings.assistantCreated} (${res.data.user.name} — ${res.data.user.phone})`);
      await loadStaff();
    } catch (err) {
      setAssistantErr(
        err instanceof ApiClientError ? err.message : "Failed to create assistant account"
      );
    } finally {
      setAssistantSaving(false);
    }
  }

  return (
    <>
          <div className="flex flex-col gap-5">
            <SectionBanner
              icon={ShieldPlus}
              title={t.admin.settings.assistantsTitle}
              subtitle={t.admin.settings.assistantsSubtitle}
              action={
                <PrimaryButton
                  preicon={ShieldPlus}
                  title={t.admin.settings.addAssistant}
                  fontsize="text-xs sm:text-sm"
                  py="py-2.5"
                  px="px-4"
                  onClick={() => {
                    setAssistantErr(null);
                    setAssistantOpen(true);
                  }}
                />
              }
            />

            {staff.length > 1 ? (
              <ul className="flex flex-col gap-3">
                {staff.map((m) => (
                  <li
                    key={m.id}
                    className="flex flex-col justify-between gap-3 rounded-panel border border-hairline bg-white p-4 shadow-card sm:flex-row sm:items-center dark:border-hairline dark:bg-slate-900"
                  >
                    <div className="flex min-w-0 flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 dir="auto" className="truncate text-base font-medium text-slate-900 dark:text-white">{m.name}</h3>
                        {m.isOwner ? <StatusBadge variant="teacher" label={t.admin.settings.ownerBadge} /> : null}
                        {m.id === meId ? <StatusBadge variant="info" label={t.admin.settings.youBadge} /> : null}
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
                      </div>
                    </div>
                    {iAmOwner && !m.isOwner ? (
                      <button
                        type="button"
                        onClick={() => setRemoveTarget(m)}
                        aria-label={`${t.admin.settings.removeAssistant}: ${m.name}`}
                        className="inline-flex items-center justify-center gap-1.5 self-start rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 transition-colors hover:cursor-pointer hover:bg-rose-100 active:scale-95 sm:self-auto dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{t.common.delete}</span>
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={ShieldPlus}
                title={t.admin.settings.assistantsTitle}
                description={t.admin.settings.assistantsSubtitle}
                action={
                  <PrimaryButton
                    preicon={ShieldPlus}
                    title={t.admin.settings.addAssistant}
                    fontsize="text-xs"
                    py="py-2.5"
                    px="px-4"
                    onClick={() => {
                      setAssistantErr(null);
                      setAssistantOpen(true);
                    }}
                  />
                }
              />
            )}
          </div>

      <AdminModal
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        title={t.admin.settings.addAssistant}
        subtitle={t.admin.settings.assistantsSubtitle}
      >
        <form onSubmit={handleCreateAssistant} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.admin.students.nameLabel}
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={assistantName}
              onChange={(e) => setAssistantName(e.target.value)}
              placeholder="e.g. Assistant Ahmed"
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
                value={assistantPhone}
                onChange={(e) => setAssistantPhone(e.target.value)}
                placeholder={t.admin.students.phonePlaceholder}
                className="rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.admin.students.emailLabel}
              </label>
              <input
                type="email"
                dir="ltr"
                value={assistantEmail}
                onChange={(e) => setAssistantEmail(e.target.value)}
                placeholder={t.admin.students.emailPlaceholder}
                className="rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.admin.students.passwordLabel}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={assistantPassword}
              onChange={(e) => setAssistantPassword(e.target.value)}
              placeholder="••••••"
              className="rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white"
            />
          </div>

          {assistantErr ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {assistantErr}
            </p>
          ) : null}

          <div className="mt-2 flex justify-end gap-2 border-t border-hairline pt-4 dark:border-hairline">
            <SecondaryButton
              title={t.common.cancel}
              fontsize="text-xs"
              py="py-2.5"
              px="px-4"
              onClick={() => setAssistantOpen(false)}
            />
            <PrimaryButton
              type="submit"
              disabled={assistantSaving}
              title={assistantSaving ? t.common.creating : t.common.create}
              fontsize="text-xs"
              py="py-2.5"
              px="px-5"
            />
          </div>
        </form>
      </AdminModal>

      <AdminModal
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        title={t.admin.settings.removeAssistant}
        maxWidthClass="max-w-md"
      >
        <div className="flex flex-col gap-5">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t.admin.settings.removeAssistantConfirm}{" "}
            <strong className="text-slate-900 dark:text-white">{removeTarget?.name}</strong>
          </p>
          <div className="flex justify-end gap-2">
            <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2" px="px-4" onClick={() => setRemoveTarget(null)} />
            <PrimaryButton
              disabled={removing}
              className="bg-rose-600 hover:bg-rose-700"
              title={removing ? t.common.deleting : t.common.delete}
              fontsize="text-xs"
              py="py-2"
              px="px-4"
              onClick={handleRemove}
            />
          </div>
        </div>
      </AdminModal>
    </>
  );
}
