"use client";

import { useState, type FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Earth, Eye, EyeOff, GraduationCap, Lock, Phone } from "lucide-react";
import StatusBadge from "@/core/components/StatusBadge";
import ThemeToggle from "@/core/components/ThemeToggle";
import { ApiClientError } from "@/core/services/api";
import { DASHBOARD_ROLES, homeTabFor, loginTeacher, logoutTeacher } from "@/feature/login/services/loginService";
import { useTranslations } from "@/i18n/use-translations";

export default function Login() {
  const t = useTranslations();
  const pathname = usePathname();
  const router = useRouter();
  const pathSegments = pathname.split("/");
  const currentLocale = pathSegments[1] === "ar" ? "ar" : "en";
  const otherLanguage = currentLocale === "ar" ? "English" : "العربية";

  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function switchLanguage() {
    pathSegments[1] = currentLocale === "ar" ? "en" : "ar";
    router.push(pathSegments.join("/") || "/");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedPhone = phoneNumber.trim();
    if (!trimmedPhone || !password.trim()) {
      setErrorMessage(t.login.invalidCredentials);
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await loginTeacher(trimmedPhone, password);
      const { role } = response.data.user;
      if (!DASHBOARD_ROLES.includes(role)) {
        await logoutTeacher().catch(() => {});
        setErrorMessage(t.login.teacherOnlyError);
        return;
      }
      router.push(`/${currentLocale}/admin/${homeTabFor(role)}`);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage(t.login.invalidCredentials);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-4 py-10 text-ink">
      <div className="animate-login-enter relative z-10 flex w-full max-w-md flex-col gap-4">
        <div className="flex items-center justify-between px-1">
          <span className="text-sm font-medium text-ink">LearnFlow</span>

          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <button
              type="button"
              onClick={switchLanguage}
              className="inline-flex h-9 items-center gap-1.5 rounded-control border border-hairline-strong bg-card px-3 text-xs font-medium text-ink-2 shadow-xs transition-colors hover:cursor-pointer hover:bg-raised hover:text-ink"
            >
              <Earth className="h-4 w-4 text-ink-3" strokeWidth={1.5} />
              <span>{otherLanguage}</span>
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex w-full flex-col gap-6 rounded-panel border border-hairline bg-card p-6 shadow-float sm:p-8"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary text-white">
                <GraduationCap className="h-5 w-5" strokeWidth={1.5} />
              </div>
              <div className="flex flex-col items-start">
                <h1 className="text-lg font-medium text-ink">{t.header.teacherName}</h1>
                <p className="text-xs text-ink-3">{t.header.tagline}</p>
              </div>
            </div>
            <StatusBadge variant="course" label={t.login.teacherRole} />
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="phone"
                className="flex items-center gap-2 text-xs font-medium text-ink-2"
              >
                <Phone className="h-4 w-4 text-ink-3" strokeWidth={1.5} />
                <span>{t.login.phoneNumber}</span>
              </label>
              <input
                id="phone"
                type="tel"
                name="phone"
                dir="ltr"
                placeholder={t.login.phonePlaceholder}
                autoComplete="tel"
                value={phoneNumber}
                onChange={(event) => setPhoneNumber(event.target.value)}
                className="h-10 w-full rounded-control border border-hairline-strong bg-raised px-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="password"
                className="flex items-center gap-2 text-xs font-medium text-ink-2"
              >
                <Lock className="h-4 w-4 text-ink-3" strokeWidth={1.5} />
                <span>{t.login.password}</span>
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder={t.login.passwordPlaceholder}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-10 w-full rounded-control border border-hairline-strong bg-raised pe-11 ps-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute end-2 top-1/2 -translate-y-1/2 rounded-control p-1.5 text-ink-3 transition-colors hover:cursor-pointer hover:bg-raised hover:text-ink"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" strokeWidth={1.5} /> : <Eye className="h-4 w-4" strokeWidth={1.5} />}
                </button>
              </div>
            </div>
          </div>

          {errorMessage ? (
            <div
              role="alert"
              className="rounded-control border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-300"
            >
              {errorMessage}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-medium text-white shadow-xs transition-[background-color,transform] duration-150 ease-out hover:cursor-pointer hover:bg-primary-dark active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{submitting ? t.login.signingIn : t.login.loginAsTeacher}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" strokeWidth={1.5} />
          </button>
        </form>
      </div>
    </main>
  );
}
