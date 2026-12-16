"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Header from "@/core/components/header";
import Footer from "@/core/components/footer";
import type { Lesson } from "@/core/models/types";
import { useTranslations } from "@/i18n/use-translations";
import LessonEditor from "../components/LessonEditor";

export default function AdminLessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const pathname = usePathname();
  const locale = pathname.split("/")[1] === "ar" ? "ar" : "en";
  const t = useTranslations();
  const [courseId, setCourseId] = useState<string | null>(null);

  function handleLessonLoaded(lesson: Lesson) {
    const cid = lesson.courseId || lesson.course_id || null;
    if (cid) setCourseId(cid);
  }

  const backHref = courseId
    ? `/${locale}/admin/course/${courseId}`
    : `/${locale}/admin/courses`;

  return (
    <main className="flex min-h-screen flex-col transition-colors duration-300">
      <Header />
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        <div>
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 rounded-xl border border-hairline bg-white dark:border-hairline dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 px-4 py-2 text-xs font-medium text-slate-600 shadow-xs transition-colors  hover:bg-slate-50 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{t.admin.lessons.backToCourse}</span>
          </Link>
        </div>

        <LessonEditor lessonId={lessonId} onLessonLoaded={handleLessonLoaded} />
      </div>
      <Footer />
    </main>
  );
}
