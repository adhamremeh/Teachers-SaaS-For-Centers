"use client";

type StudentTabsProps = {
    selectedTab?: StudentSection;
    onTabChange?: (tab: StudentSection) => void;
};

type HeaderProps = StudentTabsProps & {
    isHome: boolean;
};

import { ChartColumn, Earth, GraduationCap, LogIn, LogOut, Medal, Menu, Paperclip, User, Video, X } from "lucide-react";
import { studentSections, type StudentSection } from "@/feature/student/student_home/components/StudentTabBar";

import ThemeToggle from "./ThemeToggle";
import ContactTeacherButton from "@/feature/home/components/ContactTeacherButton";

const tabIcons = { lessons: Video, homework: Paperclip, quizzes: Medal, statistics: ChartColumn };
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "@/i18n/use-translations";
import { useLevelLabel } from "@/core/hooks/useLevelLabel";
import PrimaryButton from "./primarybutton";
import { runLeaveGuard } from "@/core/services/leaveGuard";
import showLogin from "@/feature/home/services/showLogin";
import { cacheUser, clearCachedUser, getCurrentUser, logoutStudent, readCachedUser, type AuthUser } from "@/feature/home/services/loginService";

export default function Header({ isHome, selectedTab, onTabChange }: HeaderProps) {
    if (!isHome) {
        return <StudentHeader selectedTab={selectedTab} onTabChange={onTabChange} />;
    }

    return <HomeHeader />;

}


function StudentHeader({ selectedTab, onTabChange }: StudentTabsProps) {
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [user, setUser] = useState<Pick<AuthUser, "name" | "level"> | null>(null);
    const levelLabel = useLevelLabel();
    const locale = useLocale();

    useEffect(() => {
        setUser(readCachedUser());
        // No/expired session: apiFetch clears the cookie and goes home.
        getCurrentUser().then((u) => { cacheUser(u); setUser(u); }).catch(() => {});
    }, []);

    function handleLogout() {
        runLeaveGuard(async () => {
            await logoutStudent().catch(() => {});
            clearCachedUser();
            window.location.href = `/${locale}`;
        });
    }

    const pathname = usePathname();
    const router = useRouter();
    const t = useTranslations();
    const pathSegments = pathname.split("/");
    const currentLocale = pathSegments[1] === "ar" ? "ar" : "en";
    const language = currentLocale === "ar" ? "العربية" : "English";

    // Sliding pill behind the active tab: positioned by DOM mutation (no state) so it never re-renders.
    const tabsRef = useRef<HTMLDivElement>(null);
    const pillRef = useRef<HTMLSpanElement>(null);
    useEffect(() => {
        const box = tabsRef.current;
        const pill = pillRef.current;
        if (!box || !pill) return;
        let first = true;
        const place = () => {
            const el = box.querySelector<HTMLElement>('[aria-selected="true"]');
            if (!el) { pill.style.opacity = "0"; return; }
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
        return () => ro.disconnect();
    }, [selectedTab, currentLocale, onTabChange]);

    function switchLanguage() {
        pathSegments[1] = currentLocale === "ar" ? "en" : "ar";
        const target = `${pathSegments.join("/")}${window.location.search}${window.location.hash}`;
        setDrawerOpen(false);
        runLeaveGuard(() => router.push(target));
    }

    return (
        <header className="sticky top-0 z-30 w-full border-b border-hairline bg-card text-ink">
            <nav aria-label={t.header.mainNavigation} className="flex w-full items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
                <a href="/" className="flex shrink-0 items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-control bg-primary">
                        <GraduationCap className="h-5 w-5 text-white" strokeWidth={1.5} />
                    </div>
                    <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-ink sm:text-base">{t.header.teacherName}</span>
                        </div>
                        <span className="hidden text-xs text-ink-3 xl:block">{t.header.tagline}</span>
                    </div>
                </a>

                {onTabChange ? (
                    <div ref={tabsRef} className="relative hidden items-center gap-1 rounded-card bg-sunken p-1 lg:flex" role="tablist" aria-label={t.studentTabs.aria}>
                        <span ref={pillRef} aria-hidden className="pointer-events-none absolute inset-y-1 start-1 rounded-control bg-card opacity-0 shadow-xs ring-1 ring-hairline transition-[transform,width] duration-250 ease-out" />
                        {studentSections.map((section) => (
                            <button
                                key={section}
                                type="button"
                                role="tab"
                                aria-selected={selectedTab === section}
                                onClick={() => onTabChange(section)}
                                className={`relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap rounded-control px-3.5 py-2 text-xs font-medium transition-colors duration-150 hover:cursor-pointer ${selectedTab === section ? "text-ink" : "text-ink-2 hover:bg-raised hover:text-ink"}`}
                            >
                                {(() => { const Icon = tabIcons[section]; return <Icon className={`h-4 w-4 shrink-0 ${selectedTab === section ? "text-primary" : "text-ink-3"}`} strokeWidth={1.5} />; })()}
                                <span>{t.studentTabs[section]}</span>
                            </button>
                        ))}
                    </div>
                ) : null}

                <div className="hidden shrink-0 items-center gap-2 lg:flex">
                    <div className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control border border-hairline bg-sunken px-3 py-2 text-xs font-medium text-ink-2">
                        <User className="h-4 w-4 shrink-0 text-ink-3" strokeWidth={1.5} />
                        <span className="hidden max-w-36 truncate xl:inline">{user?.name}</span>
                        <span className="hidden text-ink-3 xl:inline">{user?.level ? `· ${levelLabel(user.level)}` : ""}</span>
                        <span className="sr-only xl:hidden">{user?.name}</span>
                    </div>
                    <ThemeToggle compact />
                    <button
                        type="button"
                        onClick={switchLanguage}
                        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control border border-hairline-strong bg-card px-3 py-2 text-xs font-medium text-ink-2 shadow-xs transition-colors hover:cursor-pointer hover:bg-raised hover:text-ink"
                        aria-label={currentLocale === "en" ? t.header.switchToArabic : t.header.switchToEnglish}
                    >
                        <Earth className="h-4 w-4 shrink-0 text-ink-3" strokeWidth={1.5} />
                        <span className="hidden xl:inline">{language}</span>
                    </button>
                    <button
                        type="button"
                        onClick={handleLogout}
                        title={t.header.logout}
                        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control bg-primary px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:cursor-pointer hover:bg-primary-dark"
                    >
                        <LogOut className="h-4 w-4 shrink-0 rtl:rotate-180" strokeWidth={1.5} />
                        <span className="hidden xl:inline">{t.header.logout}</span>
                        <span className="sr-only xl:hidden">{t.header.logout}</span>
                    </button>
                </div>

                <div className="flex items-center gap-2 lg:hidden">
                    <ThemeToggle compact />
                    <button
                        type="button"
                        onClick={switchLanguage}
                        className="inline-flex items-center gap-1 rounded-control border border-hairline-strong bg-card px-2.5 py-2 text-xs font-medium text-ink-2 hover:cursor-pointer hover:bg-raised"
                        aria-label={currentLocale === "en" ? t.header.switchToArabic : t.header.switchToEnglish}
                    >
                        <Earth className="h-4 w-4 text-ink-3" strokeWidth={1.5} />
                    </button>
                    <button
                        type="button"
                        aria-label={drawerOpen ? t.header.closeMenu : t.header.openMenu}
                        aria-expanded={drawerOpen}
                        onClick={() => setDrawerOpen((open) => !open)}
                        className="rounded-control border border-hairline-strong bg-card p-2 text-ink-2 hover:cursor-pointer hover:bg-raised"
                    >
                        {drawerOpen ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
                    </button>
                </div>
            </nav>

            {drawerOpen ? (
                <div className="flex flex-col gap-3 border-t border-hairline bg-card px-4 py-4 lg:hidden">
                    {onTabChange ? studentSections.map((section) => {
                        const Icon = tabIcons[section];
                        return (
                            <button
                                key={section}
                                type="button"
                                onClick={() => { onTabChange(section); setDrawerOpen(false); }}
                                className={`flex w-full items-center gap-2.5 rounded-control px-4 py-2.5 text-xs font-medium hover:cursor-pointer ${selectedTab === section ? "bg-raised text-ink" : "text-ink-2 hover:bg-raised"}`}
                            >
                                <Icon className="h-4 w-4 shrink-0 text-ink-3" strokeWidth={1.5} />
                                <span>{t.studentTabs[section]}</span>
                            </button>
                        );
                    }) : null}
                    <span className="text-xs text-ink-3">{user?.name}{user?.level ? ` · ${levelLabel(user.level)}` : ""}</span>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex items-center gap-1.5 rounded-control bg-primary px-3.5 py-2 text-xs font-medium text-white"
                    >
                        <LogOut className="h-4 w-4 rtl:rotate-180" strokeWidth={1.5} />
                        <span>{t.header.logout}</span>
                    </button>
                </div>
            ) : null}
        </header>
    );
}

function HomeHeader() {

    const [drawerOpen, setDrawerOpen] = useState(false);
    const pathname = usePathname();
    const router = useRouter();
    const t = useTranslations();
    const pathSegments = pathname.split("/");
    const currentLocale = pathSegments[1] === "ar" ? "ar" : "en";
    const language = currentLocale === "ar" ? "العربية" : "English";

    function switchLanguage() {
        pathSegments[1] = currentLocale === "ar" ? "en" : "ar";
        router.push(`${pathSegments.join("/")}${window.location.search}${window.location.hash}`);
        setDrawerOpen(false);
    }

    return (
        <header className="w-full border-b border-hairline bg-card px-4 py-4 text-ink-2 sm:px-6 sm:py-5 lg:px-10">
            <nav aria-label={t.header.mainNavigation} className="relative mx-auto flex w-full max-w-7xl flex-row items-center justify-between sm:flex-row sm:gap-6">
                <section aria-label={t.header.brand}>
                    <a href="/">
                        <div className="flex w-full flex-row items-center gap-3 sm:w-auto sm:gap-4">
                            <div className='p-2 bg-primary rounded-control'>
                                <GraduationCap className='text-white' />
                            </div>
                            <div className='flex flex-col items-start'>
                                <p className='text-ink font-medium'>{t.header.teacherName}</p>
                                <p className='text-xs text-ink-3'>{t.header.tagline}</p>
                            </div>
                        </div>
                    </a>
                </section>

                <div className="flex items-center gap-2 sm:hidden">
                    <button
                        type="button"
                        onClick={switchLanguage}
                        className="flex shrink-0 flex-row gap-1 rounded-control border border-hairline-strong bg-card px-3 py-1.5 text-sm text-ink-2 transition-colors hover:cursor-pointer hover:bg-raised hover:text-ink"
                        aria-label={currentLocale === "en" ? t.header.switchToArabic : t.header.switchToEnglish}
                    >
                        <Earth className="h-5" />
                        {language}
                    </button>
                    <button
                        type="button"
                        aria-label={drawerOpen ? t.header.closeMenu : t.header.openMenu}
                        aria-expanded={drawerOpen}
                        onClick={() => setDrawerOpen((open) => !open)}
                        className="rounded-control p-2 text-ink-2 hover:cursor-pointer hover:text-ink"
                    >
                        {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                </div>

                <div className={`${drawerOpen ? "flex" : "hidden"} absolute start-0 end-0 top-full z-20 mt-2 w-full flex-col gap-4 rounded-card border border-hairline bg-card p-4 shadow-float sm:static sm:mt-0 sm:flex sm:w-auto sm:flex-row sm:items-center sm:gap-6 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none`}>
                    <section aria-label={t.header.navigationLinks} className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm sm:gap-4 lg:gap-6">
                        <button type="button" onClick={() => {
                            const target = document.getElementById("about-teacher");
                            if (target) window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 50, behavior: "smooth" });
                        }} className="hover:cursor-pointer hover:text-ink">
                            {t.header.aboutTeacher}
                        </button>
                        <button type="button" onClick={() => {
                            const target = document.getElementById("statistics");
                            if (target) window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 50, behavior: "smooth" });
                        }} className="hover:cursor-pointer hover:text-ink">
                            {t.header.statistics}
                        </button>
                        <ContactTeacherButton className="hover:text-ink" />
                    </section>

                    <section aria-label={t.header.accountActions} className="flex justify-center sm:justify-end">
                        <div className="flex w-full items-center justify-center gap-2 sm:w-auto sm:gap-3">
                            <button
                                type="button"
                                onClick={switchLanguage}
                                className="hidden shrink-0 flex-row gap-1 rounded-control border border-hairline-strong bg-card px-3 py-1.5 text-sm text-ink-2 transition-colors hover:cursor-pointer hover:bg-raised hover:text-ink sm:flex"
                                aria-label={currentLocale === "en" ? t.header.switchToArabic : t.header.switchToEnglish}
                            >
                                <Earth className="h-5" />
                                {language}
                            </button>

                            <ThemeToggle compact />
                            <PrimaryButton onClick={() => showLogin()}
                                preicon={LogIn} title={t.header.studentLogin} fontsize="text-sm" py="py-1.5" />
                        </div>
                    </section>
                </div>
            </nav>
        </header>
    );
}