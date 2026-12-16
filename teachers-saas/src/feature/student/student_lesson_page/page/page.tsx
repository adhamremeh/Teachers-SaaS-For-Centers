"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CircleCheck, LoaderCircle } from "lucide-react";
import { useParams, usePathname, useRouter } from "next/navigation";
import LessonContent, { lessonEntries, sectionAnchor, sectionIconFor } from "../components/LessonContent";
import LessonQuiz from "../components/LessonQuiz";
import LessonSkeleton from "@/core/components/LessonSkeleton";
import Header from "@/core/components/header";
import Footer from "@/core/components/footer";
import ErrorBox from "@/core/components/ErrorBox";
import { fireConfetti } from "@/core/components/Confetti";
import { useContentProtection, useReducedMotion } from "@/core/hooks";
import { navigate } from "@/core/services/navigate";
import { claimCelebration } from "@/core/services/celebrate";
import { courseColor } from "@/core/utils/courseColor";
import { fmt, useTranslations } from "@/i18n/use-translations";
import { apiFetch } from "@/core/services/api";
import {
  fetchLesson,
  fetchStudentLessons,
  markLessonCompleted,
  type StudentLesson,
  type StudentLessonDetail,
} from "@/feature/student/student_home/services/lessonService";

// Sticky site header is py-3 + h-10 icon tile = 64px (Tailwind top-16).
const HEADER_TOP = "top-16";

function CompleteButton({
  completed,
  completing,
  popped,
  onClick,
}: {
  completed: boolean;
  completing: boolean;
  popped: boolean;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const t = useTranslations().lessonPage;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={completed || completing}
      className={`inline-flex min-h-9.5 shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-medium shadow-card transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95 disabled:cursor-default ${
        completed
          ? "bg-white/90 text-stats-success dark:bg-slate-900/90 dark:text-emerald-300"
          : "bg-white text-slate-900 hover:cursor-pointer hover:bg-white/90 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
      }`}
    >
      {completing ? (
        <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
      ) : (
        <CircleCheck aria-hidden="true" className={`h-4 w-4 ${popped ? "pop" : ""}`} />
      )}
      {completed ? t.completedCheck : t.markCompleted}
    </button>
  );
}

export default function LessonPage() {
  const t = useTranslations();
  const tp = t.lessonPage;
  const { lessonId } = useParams<{ lessonId: string }>();
  const router = useRouter();
  const pathname = usePathname();
  const reduced = useReducedMotion();
  useContentProtection();
  const [lesson, setLesson] = useState<StudentLessonDetail | null>(null);
  const [courseName, setCourseName] = useState("");
  const [all, setAll] = useState<StudentLesson[] | null>(null);
  const [error, setError] = useState("");
  const [completed, setCompleted] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [popped, setPopped] = useState(false);
  const [activeId, setActiveId] = useState("");
  const barRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const segs = pathname.split("/").filter(Boolean);
  const lessonsHome = `/${[...segs.slice(0, -2), "home", "lessons"].join("/")}`;
  const lessonUrl = (id: string) => `/${[...segs.slice(0, -1), encodeURIComponent(id)].join("/")}`;

  useEffect(() => {
    (async () => {
      try {
        const [l, courses] = await Promise.all([
          fetchLesson(lessonId),
          apiFetch<{ id: string; name: string }[]>("/courses"),
        ]);
        setLesson(l);
        setCompleted(l.isCompleted);
        setCourseName(courses.find((c) => c.id === l.courseId)?.name ?? "");
      } catch (e) {
        setError((e as Error).message);
      }
    })();
    fetchStudentLessons().then(setAll).catch(() => setAll([]));
  }, [lessonId]);

  const entries = useMemo(() => (lesson ? lessonEntries(lesson.sections) : []), [lesson]);

  // Reading progress through the content element (DOM write, rAF-throttled).
  useEffect(() => {
    if (!lesson) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = contentRef.current;
      const bar = barRef.current;
      if (!el || !bar) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / Math.max(r.height, 1)));
      bar.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [lesson]);

  // Active TOC section.
  useEffect(() => {
    if (entries.length < 2) return;
    const io = new IntersectionObserver(
      (list) => {
        const hit = list.find((x) => x.isIntersecting);
        if (hit) setActiveId(hit.target.id);
      },
      { rootMargin: "-90px 0px -60% 0px" },
    );
    entries.forEach((e) => {
      const el = document.getElementById(sectionAnchor(e.key));
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [entries]);

  const complete = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const origin = { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight };
    setCompleting(true);
    try {
      await markLessonCompleted(lessonId);
      setCompleted(true);
      setPopped(true);
      if (claimCelebration(`lesson:${lessonId}`)) fireConfetti({ origin });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCompleting(false);
    }
  };

  const jump = (key: string) => {
    document.getElementById(sectionAnchor(key))?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  const c = courseColor(lesson?.courseId ?? "");
  const next = lesson && all
    ? all.filter((l) => l.courseId === lesson.courseId).sort((a, b) => a.order - b.order).find((l) => l.order > lesson.order)
    : undefined;

  const toc =
    entries.length >= 2 ? (
      <ul className="flex flex-col gap-1">
        {entries.map(({ key, title, item }) => {
          const Icon = sectionIconFor(item.type);
          const on = activeId === sectionAnchor(key);
          return (
            <li key={key}>
              <button
                type="button"
                onClick={() => jump(key)}
                aria-current={on ? "true" : undefined}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-xs font-semibold transition-colors hover:cursor-pointer ${
                  on
                    ? "bg-primary-bg text-primary-dark dark:bg-slate-800 dark:text-blue-300"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span className="line-clamp-2">{title}</span>
              </button>
            </li>
          );
        })}
      </ul>
    ) : null;

  return (
    <main className="lesson-protected select-none min-h-screen flex flex-col gap-6">
      <Header isHome={false} />
      {lesson ? (
        <div
          role="progressbar"
          aria-label={tp.progressAria}
          className={`pointer-events-none fixed inset-x-0 ${HEADER_TOP} z-20 h-[3px]`}
        >
          <div ref={barRef} className={`h-full w-full origin-left bg-gradient-to-r ${c.from} ${c.to} rtl:origin-right`} style={{ transform: "scaleX(0)" }} />
        </div>
      ) : null}

      <div className="mx-auto w-full max-w-250 px-4 sm:px-0">
        <button
          type="button"
          onClick={() => navigate(router, lessonsHome)}
          className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:cursor-pointer hover:bg-slate-100 active:scale-95 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4 rtl:rotate-180" />
          {tp.back}
        </button>
      </div>

      <article className="mx-auto w-full max-w-250 rounded-panel border border-hairline bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.12)] sm:p-6 dark:border-hairline dark:bg-slate-900">
        {error ? <ErrorBox message={error} /> : null}
        {!lesson && !error ? <LessonSkeleton count={1} /> : null}
        {lesson ? (
          <>
            <header className={`flex flex-col gap-3 rounded-card bg-gradient-to-br ${c.from} ${c.to} p-5 text-white sm:flex-row sm:items-center sm:justify-between`}>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {courseName ? (
                    <span className="inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">{courseName}</span>
                  ) : null}
                  <span className="text-xs font-semibold text-white/80">{fmt(t.lessons.lessonNumber, { n: lesson.order })}</span>
                </div>
                <h1 dir="auto" className="mt-2 text-lg font-medium leading-6 sm:text-xl">
                  {lesson.name}
                </h1>
              </div>
              <CompleteButton completed={completed} completing={completing} popped={popped} onClick={complete} />
            </header>

            {toc ? (
              <details className="mt-4 rounded-card border border-hairline p-3 lg:hidden dark:border-hairline">
                <summary className="cursor-pointer text-sm font-medium text-slate-900 dark:text-white">{tp.toc}</summary>
                <nav aria-label={tp.tocAria} className="mt-2">{toc}</nav>
              </details>
            ) : null}

            <div className={`pt-6 ${toc ? "lg:grid lg:grid-cols-[1fr_240px] lg:gap-8" : ""}`}>
              <div ref={contentRef} className="min-w-0">
                <LessonContent sections={lesson.sections} />
                <LessonQuiz questions={lesson.miniQuiz ?? []} />

                <div className={`mt-8 flex flex-col gap-3 rounded-card bg-gradient-to-br ${c.from} ${c.to} p-5 text-white`}>
                  {!completed ? (
                    <div>
                      <CompleteButton completed={completed} completing={completing} popped={popped} onClick={complete} />
                    </div>
                  ) : null}
                  {next ? (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p dir="auto" className="text-sm font-medium">{fmt(tp.nextUp, { n: next.order, name: next.name })}</p>
                      <button
                        type="button"
                        onClick={() => navigate(router, lessonUrl(next.id))}
                        className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-medium text-slate-900 transition-transform hover:cursor-pointer active:scale-95 dark:bg-slate-900 dark:text-white"
                      >
                        {tp.nextGo}
                        <ArrowRight aria-hidden="true" className="h-4 w-4 rtl:rotate-180" />
                      </button>
                    </div>
                  ) : all && all.length > 0 ? (
                    <p className="text-sm font-medium">{tp.courseDone}</p>
                  ) : null}
                  <div>
                    <button
                      type="button"
                      onClick={() => navigate(router, lessonsHome)}
                      className="inline-flex items-center gap-2 rounded-xl bg-white/20 px-4 py-2 text-xs font-medium transition-transform hover:cursor-pointer hover:bg-white/30 active:scale-95"
                    >
                      <ArrowLeft aria-hidden="true" className="h-4 w-4 rtl:rotate-180" />
                      {tp.backToLessons}
                    </button>
                  </div>
                </div>
              </div>

              {toc ? (
                <nav aria-label={tp.tocAria} className="hidden lg:block">
                  <div className="sticky top-24">
                    <p className="mb-2 px-3 text-xs font-medium text-slate-500 dark:text-slate-400">{tp.toc}</p>
                    {toc}
                  </div>
                </nav>
              ) : null}
            </div>
          </>
        ) : null}
      </article>
      <Footer isHome={false} />
    </main>
  );
}
