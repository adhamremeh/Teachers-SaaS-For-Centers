"use client";

import { useEffect, useState, type FormEvent } from "react";
import { KeyRound, Save, UserCog } from "lucide-react";
import PrimaryButton from "@/core/components/primarybutton";
import { ApiClientError } from "@/core/services/api";
import { useToast } from "@/core/components/Toast";
import { useTranslations } from "@/i18n/use-translations";
import { getCurrentTeacher } from "@/feature/login/services/loginService";
import { changeTeacherPassword, updateTeacherProfile } from "../../services/adminHomeService";

export default function AccountSection() {
  const t = useTranslations();
  const toast = useToast();

  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  // Password Security state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordErr, setPasswordErr] = useState<string | null>(null);

  // Prefill the form with the signed-in teacher.
  useEffect(() => {
    getCurrentTeacher()
      .then((me) => {
        if (me?.data?.user) {
          setProfileName(me.data.user.name || "");
          setProfilePhone(me.data.user.phone || "");
          setProfileEmail(me.data.user.email || "");
        }
      })
      .catch(() => {});
  }, []);

  async function handleSaveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setProfileSaving(true);
    setProfileErr(null);
    try {
      const res = await updateTeacherProfile({
        name: profileName.trim(),
        phone: profilePhone.trim(),
        email: profileEmail.trim() || null,
      });
      if (res.data?.user) {
        setProfileName(res.data.user.name);
        setProfilePhone(res.data.user.phone);
        setProfileEmail(res.data.user.email || "");
      }
      toast.success(t.admin.settings.profileSaved);
    } catch (err) {
      setProfileErr(err instanceof ApiClientError ? err.message : "Failed to update profile");
    } finally {
      setProfileSaving(false);
    }
  }

  async function handleChangePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPasswordSaving(true);
    setPasswordErr(null);
    try {
      await changeTeacherPassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      toast.success(t.admin.settings.passwordChanged);
    } catch (err) {
      setPasswordErr(err instanceof ApiClientError ? err.message : "Failed to change password");
    } finally {
      setPasswordSaving(false);
    }
  }

  return (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <form
              onSubmit={handleSaveProfile}
              className="flex flex-col justify-between gap-5 rounded-panel border border-hairline bg-white p-6 shadow-card dark:border-hairline dark:bg-slate-900"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-card bg-primary-light text-primary dark:bg-primary/20 dark:text-blue-400">
                    <UserCog className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-medium text-slate-900 dark:text-white">
                      {t.admin.settings.profileTitle}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.admin.settings.profileSubtitle}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.admin.students.nameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.admin.students.phoneLabel}
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    required
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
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
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className="rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white"
                  />
                </div>

                {profileErr ? (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                    {profileErr}
                  </div>
                ) : null}
              </div>

              <div className="flex justify-end border-t border-hairline pt-4 dark:border-hairline">
                <PrimaryButton
                  type="submit"
                  disabled={profileSaving}
                  preicon={Save}
                  title={profileSaving ? t.common.saving : t.common.save}
                  fontsize="text-xs"
                  py="py-2.5"
                  px="px-5"
                />
              </div>
            </form>

            <form
              onSubmit={handleChangePassword}
              className="flex flex-col justify-between gap-5 rounded-panel border border-hairline bg-white p-6 shadow-card dark:border-hairline dark:bg-slate-900"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-card bg-primary-light text-primary dark:bg-primary/20 dark:text-blue-400">
                    <KeyRound className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-medium text-slate-900 dark:text-white">
                      {t.admin.settings.securityTitle}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.admin.settings.securitySubtitle}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.admin.settings.currentPasswordLabel}
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••"
                    className="rounded-xl border border-hairline bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white dark:border-hairline dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.admin.settings.newPasswordLabel}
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

                {passwordErr ? (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                    {passwordErr}
                  </div>
                ) : null}
              </div>

              <div className="flex justify-end border-t border-hairline pt-4 dark:border-hairline">
                <PrimaryButton
                  type="submit"
                  disabled={passwordSaving}
                  preicon={KeyRound}
                  title={passwordSaving ? t.common.saving : t.admin.settings.changePasswordBtn}
                  fontsize="text-xs"
                  py="py-2.5"
                  px="px-5"
                />
              </div>
            </form>
          </div>
  );
}
