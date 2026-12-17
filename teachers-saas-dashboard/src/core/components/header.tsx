"use client";

import {
  BookOpen,
  ChartColumn,
  CircleHelp,
  Earth,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Medal,
  Menu,
  Paperclip,
  Settings,
  UserCog,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "@/i18n/use-translations";
import { homeTabFor, logoutTeacher } from "@/feature/login/services/loginService";
import { sectionsFor, type AdminSection } from "@/feature/admin/admin_home/components/AdminTabBar";
import ThemeToggle from "./ThemeToggle";
import { useCurrentUser, usePendingGrading } from "@/core/hooks";
import { ACTIVE_TEACHER_KEY } from "@/core/services/api";

type HeaderProps = {
  activeTab?: AdminSection;
  onTabChange?: (tab: AdminSection) => void;
};

export default function Header({ activeTab, onTabChange }: HeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const teacher = useCurrentUser();
  const [loggingOut, setLoggingOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations();
  const isCenter = teacher?.role === "center";
  const pending = usePendingGrading(!!teacher && !isCenter);
  const homeTab = homeTabFor(teacher?.role);
  const badgeLabel = isCenter
    ? t.header.centerBadge
    : teacher?.role === "assistant"
      ? t.header.assistantBadge
      : t.header.adminBadge;
  const countFor = (key: AdminSection) =>
    key === "homeworks" ? pending?.homeworks ?? 0 : key === "quizzes" ? pending?.quizzes ?? 0 : 0;
  const badge = (key: AdminSection) => {
    const n = countFor(key);
    return n > 0 ? (
      <span
        key={pending?.bump}
        aria-hidden
        className={`inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-rose-500 px-1.5 text-xs font-medium text-white ${pending && pending.bump > 0 ? "pop" : ""}`}
      >
        {n > 99 ? "99+" : n}
      </span>
    ) : null;
  };
  const tabLabel = (key: AdminSection, label: string) => {
    const n = countFor(key);
    return n > 0 ? `${label}, ${t.header.toGrade.replace("{n}", String(n))}` : label;
  };
  const pathSegments = pathname.split("/");
  const currentLocale = pathSegments[1] === "ar" ? "ar" : "en";
  const language = currentLocale === "ar" ? "العربية" : "English";

  const resolvedTab: AdminSection =
    activeTab ||
    (pathname.includes("/admin/overview")
      ? "overview"
      : pathname.includes("/admin/teachers")
        ? "teachers"
        : pathname.includes("/admin/students")
      ? "students"
      : pathname.includes("/admin/course/") || pathname.includes("/admin/lesson/")
        ? "courses"
        : pathname.includes("/admin/homeworks") || pathname.includes("/admin/homework/")
          ? "homeworks"
          : pathname.includes("/admin/quizzes") || pathname.includes("/admin/quiz/")
            ? "quizzes"
            : pathname.includes("/admin/questions")
              ? "questions"
              : pathname.includes("/admin/statistics")
          ? "statistics"
          : pathname.includes("/admin/settings")
            ? "settings"
            : homeTab);

  const allNavItems: { key: AdminSection; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
    { key: "overview", label: t.admin.tabs.overview, icon: LayoutDashboard },
    { key: "teachers", label: t.admin.tabs.teachers, icon: UserCog },
    { key: "courses", label: t.admin.tabs.courses, icon: BookOpen },
    { key: "students", label: t.admin.tabs.students, icon: Users },
    { key: "homeworks", label: t.admin.tabs.homeworks, icon: Paperclip },
    { key: "quizzes", label: t.admin.tabs.quizzes, icon: Medal },
    { key: "questions", label: t.admin.tabs.questions, icon: CircleHelp },
    { key: "statistics", label: t.admin.tabs.statistics, icon: ChartColumn },
    { key: "settings", label: t.admin.tabs.settings, icon: Settings },
  ];
  // Until the user is known, show no tabs rather than the wrong role's tabs.
  const allowed = teacher ? sectionsFor(teacher.role) : [];
  const navItems = allNavItems
    .filter((item) => allowed.includes(item.key))
    .sort((a, b) => allowed.indexOf(a.key) - allowed.indexOf(b.key));

  // Assistant working for several teachers: pick whose space to work in. Reload so every view refetches.
  const teacherOptions = teacher?.role === "assistant" ? teacher.teachers ?? [] : [];
  function switchTeacher(id: string) {
    window.localStorage.setItem(ACTIVE_TEACHER_KEY, id);
    window.location.reload();
  }
  const teacherSwitcher =
    teacherOptions.length > 1 ? (
      <label className="inline-flex shrink-0 items-center gap-1.5 rounded-control border border-hairline bg-sunken px-2.5 py-1.5 text-xs font-medium text-ink-2">
        <span className="whitespace-nowrap text-ink-3">{t.header.workingFor}</span>
        <select
          value={teacher?.teacherId ?? ""}
          onChange={(e) => switchTeacher(e.target.value)}
          className="max-w-40 truncate bg-transparent text-xs font-medium text-ink outline-none hover:cursor-pointer"
        >
          {teacherOptions.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      </label>
    ) : null;

  // Sliding pill behind the active tab: positioned by DOM mutation (no state, no re-render).
  const tabsRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const box = tabsRef.current;
    const pill = pillRef.current;
    if (!box || !pill) return;
    let first = true;
    const place = () => {
      const el = box.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!el || box.clientWidth === 0) {
        pill.style.opacity = "0";
        return;
      }
      const rtl = getComputedStyle(box).direction === "rtl";
      const start = rtl ? box.clientWidth - (el.offsetLeft + el.offsetWidth) : el.offsetLeft;
      pill.style.transition = first ? "none" : "";
      pill.style.width = `${el.offsetWidth}px`;
      pill.style.transform = `translateX(${rtl ? -start : start}px)`;
      pill.style.opacity = "1";
      first = false;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(box);
    box.querySelectorAll("[role=tab]").forEach((el) => ro.observe(el));
    void document.fonts?.ready.then(place);
    return () => ro.disconnect();
  }, [resolvedTab, currentLocale, onTabChange, navItems.length]);

  function switchLanguage() {
    pathSegments[1] = currentLocale === "ar" ? "en" : "ar";
    router.push(`${pathSegments.join("/")}${window.location.search}${window.location.hash}`);
    setDrawerOpen(false);
  }

  function handleNavClick(tab: AdminSection) {
    setDrawerOpen(false);
    if (onTabChange) {
      onTabChange(tab);
    } else {
      router.push(`/${currentLocale}/admin/${tab}`);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutTeacher();
    } catch {
      // Proceed to login even if cookie already expired
    } finally {
      setLoggingOut(false);
      router.push(`/${currentLocale}`);
    }
  }

  return (
    <header className="sticky top-0 z-30 w-full border-b border-hairline bg-card text-ink">
      <nav
        aria-label={t.header.mainNavigation}
        className="flex w-full items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8"
      >
        {/* Brand */}
        <Link href={`/${currentLocale}/admin/${homeTab}`} className="flex shrink-0 items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-control bg-primary">
            <GraduationCap className="h-5 w-5 text-white" strokeWidth={1.5} />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-ink sm:text-base">
                {teacher?.role === "assistant"
                  ? teacherOptions.find((o) => o.id === teacher.teacherId)?.name ?? teacher.name
                  : teacher?.name ?? "LearnFlow"}
              </span>
            </div>
            <span className="hidden text-xs text-ink-3 2xl:block">{badgeLabel}</span>
          </div>
        </Link>

        {/* Desktop Navigation Tabs inside the Blue Bar */}
        <div
          ref={tabsRef}
          className="relative hidden items-center gap-1 rounded-card bg-sunken p-1 xl:flex"
          role="tablist"
          aria-label="Admin sections"
        >
          <span
            ref={pillRef}
            aria-hidden
            className="pointer-events-none absolute inset-y-1 start-1 rounded-control bg-card opacity-0 shadow-xs ring-1 ring-hairline transition-[transform,width] duration-250 ease-out"
          />
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = resolvedTab === item.key;
            const tabClass = `relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap rounded-control px-2.5 py-2 text-xs font-medium transition-colors duration-150 2xl:px-3.5 hover:cursor-pointer ${
              active
                ? "text-ink"
                : "text-ink-2 hover:bg-raised hover:text-ink"
            }`;

            if (!onTabChange) {
              return (
                <Link
                  key={item.key}
                  href={`/${currentLocale}/admin/${item.key}`}
                  role="tab"
                  aria-selected={active}
                  title={item.label}
                  aria-label={tabLabel(item.key, item.label)}
                  className={tabClass}
                >
                  <Icon className={`hidden h-4 w-4 shrink-0 2xl:block ${active ? "text-primary" : "text-ink-3"}`} strokeWidth={1.5} />
                  <span>{item.label}</span>
                  {badge(item.key)}
                </Link>
              );
            }

            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleNavClick(item.key)}
                title={item.label}
                aria-label={tabLabel(item.key, item.label)}
                className={tabClass}
              >
                <Icon className={`hidden h-4 w-4 shrink-0 2xl:block ${active ? "text-primary" : "text-ink-3"}`} strokeWidth={1.5} />
                <span>{item.label}</span>
                {badge(item.key)}
              </button>
            );
          })}
        </div>

        {/* Desktop Right Controls */}
        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          {teacherSwitcher}
          {teacher ? (
            <div className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control border border-hairline bg-sunken px-3 py-2 text-xs font-medium text-ink-2">
              <UserRound className="h-4 w-4 shrink-0 text-ink-3" strokeWidth={1.5} />
              <span className="hidden max-w-36 truncate 2xl:inline">{teacher.name}</span>
            </div>
          ) : null}

          <ThemeToggle compact />

          <button
            type="button"
            onClick={switchLanguage}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control border border-hairline-strong bg-card px-3 py-2 text-xs font-medium text-ink-2 shadow-xs transition-colors hover:cursor-pointer hover:bg-raised hover:text-ink"
            aria-label={currentLocale === "en" ? t.header.switchToArabic : t.header.switchToEnglish}
          >
            <Earth className="h-4 w-4 shrink-0 text-ink-3" strokeWidth={1.5} />
            <span>{language}</span>
          </button>

          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control bg-primary px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:cursor-pointer hover:bg-primary-dark disabled:opacity-60"
          >
            <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            <span>{t.header.logout}</span>
          </button>
        </div>

        {/* Mobile / Tablet Compact Controls */}
        <div className="flex items-center gap-2 xl:hidden">
          <ThemeToggle compact />
          <button
            type="button"
            onClick={switchLanguage}
            className="inline-flex items-center gap-1 rounded-control border border-hairline-strong bg-card px-2.5 py-2 text-xs font-medium text-ink-2 hover:cursor-pointer hover:bg-raised"
            aria-label={currentLocale === "en" ? t.header.switchToArabic : t.header.switchToEnglish}
          >
            <Earth className="h-4 w-4 text-ink-3" strokeWidth={1.5} />
            <span className="hidden sm:inline">{language}</span>
          </button>
          <button
            type="button"
            aria-label={drawerOpen ? t.header.closeMenu : t.header.openMenu}
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((open) => !open)}
            className="relative rounded-control border border-hairline-strong bg-card p-2 text-ink-2 hover:cursor-pointer hover:bg-raised"
          >
            {drawerOpen ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
            {!drawerOpen && pending && pending.total > 0 ? (
              <span aria-hidden className="absolute -end-1 -top-1 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-card" />
            ) : null}
          </button>
        </div>
      </nav>

      {/* Mobile / Tablet Dropdown Menu */}
      {drawerOpen ? (
        <div className="border-t border-hairline bg-card px-4 py-4 xl:hidden">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = resolvedTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNavClick(item.key)}
                  aria-label={tabLabel(item.key, item.label)}
                  className={`flex min-h-10 w-full items-center gap-2.5 rounded-control px-4 py-2.5 text-xs font-medium transition-colors hover:cursor-pointer ${
                    active
                      ? "bg-raised text-ink"
                      : "text-ink-2 hover:bg-raised"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0 text-ink-3" strokeWidth={1.5} />
                  <span className="min-w-0 flex-1 truncate text-start">{item.label}</span>
                  {badge(item.key)}
                </button>
              );
            })}

            {teacherSwitcher ? <div className="mt-2">{teacherSwitcher}</div> : null}
            <div className="mt-2 flex items-center justify-between border-t border-hairline pt-3">
              {teacher ? (
                <span className="text-xs text-ink-3">
                  {teacher.name} ({teacher.phone})
                </span>
              ) : (
                <span />
              )}
              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-control bg-primary px-3.5 py-2 text-xs font-medium text-white"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.5} />
                <span>{t.header.logout}</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
