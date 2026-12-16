////////////
////////////   TODO: get student data from api and store it locally?
////////////          make every tab loads data seperately.... 
////////////


"use client";

import Footer from "@/core/components/footer";
import Header from "@/core/components/header";
import { studentSections, type StudentSection } from "../components/StudentTabBar";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import StudentLessonTab from "../components/StudentLessonsTab";
import StudentHomeworkTab from "../components/StudentHomeworkTab";
import StudentQuizzesTab from "../components/StudentQuizzesTab";
import StudentStatisticsTab from "../components/StudentStatisticsTab";
import UpNextStrip from "../components/UpNextStrip";

export default function StudentHomePage() {
    const pathname = usePathname();
    const router = useRouter();
    const tabFromUrl = pathname.split("/").at(-1);
    const initialTab = studentSections.find((s) => s === tabFromUrl) ?? "lessons";
    const [selectedValue, setSelectedValue] = useState<StudentSection>(initialTab);

    const handleTabChange = (value: StudentSection) => {
        setSelectedValue(value);
        const basePath = pathname.split("/").slice(0, -1).join("/") || "/";
        router.push(`${basePath}/${value}`);
    };

    return (
        <main className="min-h-screen w-screen flex flex-col items-center overflow-x-hidden">
            <Header isHome={false} selectedTab={selectedValue} onTabChange={handleTabChange} />
            <div className="w-full max-w-[1600px] px-4 sm:px-6 lg:px-12 xl:px-35">
                <div className="py-4 sm:py-6">
                    <UpNextStrip />
                    <div className={selectedValue === "lessons" ? "block rise-in" : "hidden"}>
                        <StudentLessonTab />
                    </div>
                    <div className={selectedValue === "homework" ? "block rise-in" : "hidden"}>
                        <StudentHomeworkTab />
                    </div>
                    <div className={selectedValue === "quizzes" ? "block rise-in" : "hidden"}>
                        <StudentQuizzesTab />
                    </div>
                    <div className={selectedValue === "statistics" ? "block rise-in" : "hidden"}>
                        <StudentStatisticsTab />
                    </div>
                </div>
            </div>
            <Footer isHome={false} onTabChange={handleTabChange} />
        </main>
    );
}
