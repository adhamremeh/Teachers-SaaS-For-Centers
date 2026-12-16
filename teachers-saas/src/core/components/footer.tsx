type FooterProps = {
    isHome: boolean;
    onTabChange?: (tab: StudentSection) => void;
};

// ==============

import { GraduationCap, LogIn } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { studentSections, type StudentSection } from '@/feature/student/student_home/components/StudentTabBar';
import { runLeaveGuard } from '@/core/services/leaveGuard';
import ContactTeacherButton from '@/feature/home/components/ContactTeacherButton';

import PrimaryButton from './primarybutton';
import showLogin from '@/feature/home/services/showLogin';
import { useTranslations } from '@/i18n/use-translations';

// ==============

export default function Footer({ isHome, onTabChange }: FooterProps) {
    if (!isHome) {
        return <StudentFooter onTabChange={onTabChange} />;
    }

    return <HomeFooter />;
}

function StudentFooter({ onTabChange }: { onTabChange?: (tab: StudentSection) => void }) {
    const t = useTranslations();
    const router = useRouter();
    const segs = usePathname().split("/").filter(Boolean);
    // /<locale>/student/<id>/... -> /<locale>/student/<id>/home/<tab>
    const tabHref = (tab: StudentSection) => `/${[...segs.slice(0, 3), "home", tab].join("/")}`;

    return (
        <footer className="mt-20 w-full border-t border-hairline bg-sunken px-4 py-10 text-ink-3 sm:px-6 sm:py-12 lg:px-10">
            <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:gap-8 lg:gap-10">
                <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-center sm:justify-between sm:text-start">
                    <div className="flex w-full items-center justify-center gap-3 sm:w-auto sm:justify-start">
                        <div className="rounded-control bg-primary p-2.5">
                            <GraduationCap className="h-5 w-5 text-white" />
                        </div>
                        <div className="flex flex-col items-center sm:items-start">
                            <p className="text-sm font-medium text-ink sm:text-base">{t.header.teacherName}</p>
                            <p className="text-xs">{t.header.tagline}</p>
                        </div>
                    </div>

                    <nav aria-label={t.studentTabs.aria} className="flex w-full flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:w-auto sm:justify-end sm:gap-x-6">
                        {studentSections.map((section) => (
                            <a
                                key={section}
                                href={tabHref(section)}
                                onClick={(e) => {
                                    e.preventDefault();
                                    if (onTabChange) {
                                        onTabChange(section);
                                        window.scrollTo({ top: 0, behavior: "smooth" });
                                    } else {
                                        runLeaveGuard(() => router.push(tabHref(section)));
                                    }
                                }}
                                className="transition-colors hover:cursor-pointer hover:text-ink"
                            >
                                {t.studentTabs[section]}
                            </a>
                        ))}
                        <ContactTeacherButton className="transition-colors hover:text-ink" />
                    </nav>

                </div>

                <div className="w-full border-t border-hairline"></div>

                <div className="flex flex-col gap-2 text-center text-xs sm:flex-row sm:justify-between sm:text-start">
                    <p>{t.footer.copyright}</p>
                    <p>{t.footer.contact}</p>
                </div>
            </div>
        </footer>
    );
}

function HomeFooter() {
    const t = useTranslations();

    return (
        <footer className="mt-20 w-full border-t border-hairline bg-sunken px-4 py-10 text-ink-3 sm:px-6 sm:py-12 lg:px-10">
            <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:gap-8 lg:gap-10">
                <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-center sm:justify-between sm:text-start">
                    <div className="flex w-full items-center justify-center gap-3 sm:w-auto sm:justify-start">
                        <div className="rounded-control bg-primary p-2.5">
                            <GraduationCap className="h-5 w-5 text-white" />
                        </div>
                        <div className="flex flex-col items-center sm:items-start">
                            <p className="text-sm font-medium text-ink sm:text-base">{t.header.teacherName}</p>
                            <p className="text-xs">{t.header.tagline}</p>
                        </div>
                    </div>

                    <div className="flex w-full flex-wrap items-center justify-center gap-3 text-xs sm:w-auto sm:justify-between sm:gap-5 lg:gap-6">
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
                        <ContactTeacherButton className="transition-colors hover:text-ink" />
                    </div>

                    <div className="w-full sm:w-auto">
                        <PrimaryButton
                            onClick={() => showLogin()}
                            preicon={LogIn}
                            title={t.header.studentLogin}
                            fontsize="text-sm"
                            py="py-1.5"
                        />
                    </div>
                </div>

                <div className="w-full border-t border-hairline"></div>

                <div className="flex flex-col gap-2 text-center text-xs sm:flex-row sm:justify-between sm:text-start">
                    <p>{t.footer.copyright}</p>
                    <p>{t.footer.contact}</p>
                </div>
            </div>
        </footer>
    );
}
