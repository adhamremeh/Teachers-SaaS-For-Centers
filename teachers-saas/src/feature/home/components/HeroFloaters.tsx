"use client";

import { useEffect, useRef, useState } from "react";
import { Award, BookOpen, CalendarClock, CircleCheck, Flame, MessageSquare, PlayCircle, TrendingUp, type LucideIcon } from "lucide-react";
import { useReducedMotion } from "@/core/hooks";
import { useTranslations } from "@/i18n/use-translations";

type Card = { icon: LucideIcon; title: string; sub: string; x: number; y: number; depth: number; delay: string; progress?: number };

// depth 0 = far (smaller, faint, blurred, barely moves), 1 = near (sharp, moves most)

const MAX_SHIFT = 40; // px a depth-1 layer moves at the viewport edge
const MAX_TILT = 14; // deg a depth-1 card tilts toward the cursor

/** Decorative depth layer behind the hero: small UI cards at several depths. Follows the mouse on fine pointers. */
export default function HeroFloaters() {
  const t = useTranslations();
  const reduced = useReducedMotion();
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const [clicks, setClicks] = useState<Record<number, number>>({}); // odd count = card toggled on

  const cards: Card[] = [
    { icon: Flame, title: t.home.floatStreak, sub: t.home.floatStreakDays, x: 12, y: 18, depth: 0.35, delay: "-2s" },
    { icon: PlayCircle, title: t.home.floatVideo, sub: t.home.floatVideoLength, x: 20, y: 40, depth: 0.6, delay: "-4s" },
    { icon: CircleCheck, title: t.home.floatLesson, sub: t.home.floatLessonStatus, x: 25, y: 62, depth: 0.95, delay: "0s" },
    { icon: TrendingUp, title: t.home.floatProgress, sub: t.home.floatProgressValue, x: 12, y: 84, depth: 0.45, delay: "-1s", progress: 68 },
    { icon: CalendarClock, title: t.home.floatNextClass, sub: t.home.floatNextClassTime, x: 88, y: 16, depth: 0.3, delay: "-3.5s" },
    { icon: Award, title: t.home.floatQuiz, sub: t.home.floatQuizScore, x: 78, y: 40, depth: 0.75, delay: "-1.5s" },
    { icon: MessageSquare, title: t.home.floatFeedback, sub: t.home.floatFeedbackText, x: 75, y: 62, depth: 0.9, delay: "-2.5s" },
    { icon: BookOpen, title: t.home.floatHomework, sub: t.home.floatHomeworkDue, x: 87, y: 85, depth: 0.5, delay: "-3s" },
  ];

  useEffect(() => {
    if (reduced || !window.matchMedia("(pointer: fine)").matches) return;
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let raf = 0;

    const tick = () => {
      cur.x += (target.x - cur.x) * 0.08;
      cur.y += (target.y - cur.y) * 0.08;
      for (const el of layers.current) {
        if (!el) continue;
        const d = Number(el.dataset.depth);
        const tilt = el.dataset.tilt ? ` rotateY(${cur.x * MAX_TILT * d}deg) rotateX(${-cur.y * MAX_TILT * d}deg)` : "";
        el.style.transform = `translate3d(${cur.x * MAX_SHIFT * d}px, ${cur.y * MAX_SHIFT * d}px, 0)${tilt}`;
      }
      raf = Math.abs(target.x - cur.x) + Math.abs(target.y - cur.y) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] hidden select-none overflow-hidden xl:block">
      {cards.map((c, ci) => (
        <div
          key={c.title}
          className="float-y absolute -translate-x-1/2 -translate-y-1/2 hover:z-10"
          style={{ left: `${c.x}%`, top: `${c.y}%`, animationDelay: c.delay, animationDuration: `${5 + (1 - c.depth) * 3}s` }}
        >
          <div style={{ perspective: "800px" }}>
            <div ref={(el) => { layers.current[ci] = el; }} data-depth={c.depth} data-tilt="1" className="will-change-transform">
              {(() => {
                const n = clicks[ci] ?? 0;
                const on = n % 2 === 1;
                return (
                  <div
                    onClick={(e) => {
                      setClicks((m) => ({ ...m, [ci]: n + 1 }));
                      if (!reduced) e.currentTarget.animate([{ transform: "scale(1)" }, { transform: "scale(1.1)" }, { transform: "scale(1)" }], { duration: 350, easing: "cubic-bezier(.2,.8,.2,1)" });
                    }}
                    // Depth look via vars so hover can override it (inline styles would win over classes)
                    style={{ "--s": 0.8 + c.depth * 0.2, "--o": 0.55 + c.depth * 0.4, "--b": `${c.depth < 0.7 ? (0.7 - c.depth) * 5 : 0}px` } as React.CSSProperties}
                    className={`pointer-events-auto flex cursor-pointer items-center gap-3 rounded-card border bg-card/70 px-4 py-3 text-start shadow-float backdrop-blur-md transition-[scale,opacity,filter,border-color,box-shadow] duration-300 ease-out [scale:var(--s)] opacity-(--o) [filter:blur(var(--b))] hover:[scale:1.08] hover:opacity-100 hover:[filter:none] hover:shadow-[0_0_0_1px_var(--color-primary),0_18px_44px_rgb(21_93_252/0.28)] active:[scale:0.97] ${on ? "border-primary/60" : "border-hairline"}`}
                  >
                    <span className={`flex h-9 w-9 items-center justify-center rounded-control transition-colors ${on ? "bg-primary text-white" : "bg-primary-bg text-primary dark:bg-primary-darkest/40 dark:text-blue-300"}`}>
                      <c.icon className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <span className="flex flex-col">
                      <span className="text-sm font-medium text-foreground">{c.title}</span>
                      <span className="text-xs text-ink-3">{c.sub}</span>
                      {c.progress !== undefined && (
                        <span className="mt-1.5 h-1.5 w-32 overflow-hidden rounded-full bg-raised">
                          <span className="block h-full rounded-full bg-primary transition-[width] duration-700 ease-out" style={{ width: `${on ? 100 : c.progress}%` }} />
                        </span>
                      )}
                    </span>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
