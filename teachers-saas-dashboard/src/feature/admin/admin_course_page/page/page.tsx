"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { useParams, usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Header from "@/core/components/header";
import Footer from "@/core/components/footer";
import type { Lesson } from "@/core/models/types";
import { useTranslations } from "@/i18n/use-translations";
import CourseDetailsSection from "../components/CourseDetailsSection";
import CourseLessonsSection from "../components/CourseLessonsSection";
import CourseEnrollmentsSection from "../components/CourseEnrollmentsSection";

export default function AdminCoursePage() {
  const { courseId } = useParams<{ courseId: string }>();
  const pathname = usePathname();
  const locale = pathname.split("/")[1] === "ar" ? "ar" : "en";
  const t = useTranslations();
  const [lessonStats, setLessonStats] = useState<{ lessons: number; visibleLessons: number }>();
  const [students, setStudents] = useState<number>();
  const [courseName, setCourseName] = useState<string>();
  const onLessonsChange = useCallback(
    (list: Lesson[]) =>
      setLessonStats({ lessons: list.length, visibleLessons: list.filter((x) => x.isVisible ?? x.is_visible ?? true).length }),
    []
  );

  return (
    <main className="flex min-h-screen flex-col transition-colors duration-300">
      <Header />
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        <div>
          <Link
            href={`/${locale}/admin/courses`}
            className="inline-flex items-center gap-2 rounded-xl border border-hairline bg-white dark:border-hairline dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 px-4 py-2 text-xs font-medium text-slate-600 shadow-xs transition-colors  hover:bg-slate-50 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{t.admin.courses.backToCourses}</span>
          </Link>
        </div>

        <CourseDetailsSection courseId={courseId} stats={{ ...lessonStats, students }} onNameChange={setCourseName} />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start xl:grid-cols-[minmax(0,1fr)_400px]">
          <CourseLessonsSection courseId={courseId} onLessonsChange={onLessonsChange} />
          <CourseEnrollmentsSection courseId={courseId} courseName={courseName} onCountChange={setStudents} />
        </div>
      </div>
      <Footer />
    </main>
  );
}
