"use client";

import Footer from "@/core/components/footer";
import Header from "@/core/components/header";
import { adminSections, sectionsFor, type AdminSection } from "../components/AdminTabBar";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import AdminCoursesTab from "../components/AdminCoursesTab";
import AdminStudentsTab from "../components/AdminStudentsTab";
import AdminAssessmentsTab from "../components/AdminAssessmentsTab";
import AdminQuestionsTab from "../components/AdminQuestionsTab";
import AdminStatisticsTab from "../components/AdminStatisticsTab";
import AdminSettingsTab from "../components/AdminSettingsTab";
import CenterOverviewTab from "../components/CenterOverviewTab";
import CenterTeachersTab from "../components/CenterTeachersTab";
import { useCurrentUser } from "@/core/hooks";
import { homeTabFor } from "@/feature/login/services/loginService";

function isAdminSection(value: string | undefined): value is AdminSection {
  return adminSections.includes(value as AdminSection);
}

export default function AdminHomePage() {
  const pathname = usePathname();
  const segments = pathname.split("/");
  const locale = segments[1] === "ar" ? "ar" : "en";
  const tabFromUrl = segments.at(-1);
  const user = useCurrentUser();
  const allowed = sectionsFor(user?.role);
  // A tab of another role (e.g. a center opening /admin/courses) falls back to the role's home tab.
  const resolvedUrlTab: AdminSection =
    isAdminSection(tabFromUrl) && allowed.includes(tabFromUrl) ? tabFromUrl : homeTabFor(user?.role);

  const [selectedValue, setSelectedValue] = useState<AdminSection>(resolvedUrlTab);

  useEffect(() => {
    setSelectedValue(resolvedUrlTab);
  }, [resolvedUrlTab]);

  const handleTabChange = (value: AdminSection) => {
    setSelectedValue(value);
    const nextUrl = `/${locale}/admin/${value}`;
    if (window.location.pathname !== nextUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center overflow-x-hidden transition-colors duration-300">
      <Header activeTab={selectedValue} onTabChange={handleTabChange} />
      <div key={selectedValue} className="rise-in w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
        {!user ? null : (
          <>
        {selectedValue === "overview" ? <CenterOverviewTab /> : null}
        {selectedValue === "teachers" ? <CenterTeachersTab /> : null}
        {selectedValue === "courses" ? <AdminCoursesTab /> : null}
        {selectedValue === "students" ? <AdminStudentsTab isCenter={user.role === "center"} /> : null}
        {selectedValue === "homeworks" ? <AdminAssessmentsTab kind="homework" /> : null}
        {selectedValue === "quizzes" ? <AdminAssessmentsTab kind="quiz" /> : null}
        {selectedValue === "questions" ? <AdminQuestionsTab /> : null}
        {selectedValue === "statistics" ? <AdminStatisticsTab /> : null}
        {selectedValue === "settings" ? <AdminSettingsTab isCenter={user.role === "center"} /> : null}
          </>
        )}
      </div>
      <Footer />
    </main>
  );
}
