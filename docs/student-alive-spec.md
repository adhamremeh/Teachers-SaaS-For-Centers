# Student Site "Alive" Spec — `teachers-saas`

Implementation spec for an agent. It builds on `docs/ui-ux-spec.md`, which is already implemented (i18n, dark mode, `EmptyState`, `ErrorBox`, `router.push` navigation). Work package by package, in the order of the last section.

---

## 0. Ground rules

The rules in `docs/ui-ux-spec.md` section 0 all apply: graphify first, no new npm deps, every string in `en.json` and `ar.json`, `dark:` variants, logical RTL utilities, `npx tsc --noEmit` + `npm run lint` after each package, `graphify update .`, no backend changes, and a final report.

On top of those:

1. **Do not commit.** The checkout has the user's uncommitted work. Leave all changes uncommitted, and never revert or reformat unrelated lines.
2. **Reduced motion is mandatory.** Every animation, count-up, confetti, transition or parallax must check `prefers-reduced-motion: reduce` and render the final state instantly. Use the shared hook from M0.
3. **No fake content.** Never invent testimonials, numbers, names or reviews. Where real content is needed, render nothing until the teacher supplies it (see H3).
4. **Performance:** animations use `transform` / `opacity` only. Count-ups and reveals run once per mount. Intervals are cleared on unmount. No animation runs while `document.hidden`.
5. **Accessibility:** decorative motion and SVG are `aria-hidden`. Live countdowns are **not** in an `aria-live` region; they would spam screen readers. Provide the absolute date in a `title` / `sr-only` instead.

---

## M0. Shared motion helpers (do first)

Create `src/core/hooks/motion.ts` and export it from `src/core/hooks/index.ts`:

- `useReducedMotion(): boolean`: reads `matchMedia("(prefers-reduced-motion: reduce)")` and updates on change. SSR default `false`.
- `useInView<T extends Element>(options?: { once?: boolean; threshold?: number }): [RefObject<T>, boolean]`: IntersectionObserver, `once` defaults to `true`.
- `useCountUp(target: number, { duration = 1200, start = true }): number`: rAF-driven ease-out (`1 - (1 - t) ** 3`). Returns 0 while `start` is false, then animates to `target` once `start` turns true. Under reduced motion it returns `target` immediately. Integers are rounded; preserve decimals if `target` has them.
- `useNow(intervalMs: number): number`: `Date.now()` re-rendered on an interval, paused while `document.hidden`.

Create `src/core/components/Confetti.tsx`:
- `fireConfetti(opts?: { particleCount?: number; origin?: { x: number; y: number } })`, an imperative function.
- It creates a fixed, full-screen, `pointer-events-none` `<canvas aria-hidden>` and draws about 80 particles in brand colours (`#155dfc`, `#00bc7d`, `#9810fa`, `#60a5fa`, `#fbbf24`) with gravity and fade. It removes itself after about 2.5 s.
- It is a no-op when reduced motion is on. Keep it under ~80 lines, with no library.

Add to `src/app/globals.css`:
```css
@keyframes shimmer { 100% { transform: translateX(100%); } }
.shimmer { position: relative; overflow: hidden; }
.shimmer::after { content: ""; position: absolute; inset: 0; transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, rgb(255 255 255 / 0.5), transparent);
  animation: shimmer 1.4s infinite; }
.dark .shimmer::after { background: linear-gradient(90deg, transparent, rgb(255 255 255 / 0.06), transparent); }
[dir="rtl"] .shimmer::after { animation-direction: reverse; }

@keyframes rise-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
.rise-in { animation: rise-in 450ms cubic-bezier(.2,.8,.2,1) both; }

@keyframes pop { 0% { transform: scale(.6); opacity: 0; } 60% { transform: scale(1.08); } 100% { transform: scale(1); opacity: 1; } }
.pop { animation: pop 400ms cubic-bezier(.2,.8,.2,1) both; }
```
Use these classes with an inline `style={{ animationDelay }}` for staggering. The reduced-motion block from the previous spec already neutralises them; verify that it exists.

**Accept:** helpers type-check. With OS reduced motion on, `useCountUp` returns the target on the first render and `fireConfetti` draws nothing.

---

## P2. "Up next" strip

**Where:** a new `src/feature/student/student_home/components/UpNextStrip.tsx`, rendered in `StudentHomePage.tsx` above the tab content, so it shows on every tab.

**Data:** `fetchMyStatistics().upcoming` (`statisticsService.ts`). Each `UpcomingItem` has `kind`, `name`, `courseName`, `openAt`, `closeAt` and `status: "upcoming" | "in_progress" | "open"`.

**Do:**
1. Fetch once on mount. If the fetch fails or returns an empty list, render **nothing** (no error box; this is a bonus strip).
2. Sort by the relevant time: for `upcoming`, `openAt`; otherwise `closeAt`. Nulls go last.
3. Layout:
   - A section titled "Up next" (translated) with a small count badge.
   - Then a horizontal row: `flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2`, cards `snap-start shrink-0 w-64 sm:w-72`.
   - Hide the scrollbar visually but keep it scrollable. RTL must scroll from the right naturally (no `scroll-left` math).
4. Card content:
   - kind icon (`Medal` quiz / `Paperclip` homework), name (`line-clamp-2`), course chip
   - status pill:
     - `open` / `in_progress`: "Open now" with a pulsing dot (`animate-ping` on a small green dot; static under reduced motion)
     - `upcoming`: "Opens soon"
   - countdown line: "Closes in 2d 5h" / "Opens in 3h 12m" / "Closes in 4m 10s". Use `useNow`, ticking every 30 s, or every 1 s when under 1 h remains. Format with `Intl.RelativeTimeFormat` pieces or the translated `{d}d {h}h {m}m` templates. Arabic digits follow the locale.
   - full date in `title` and `sr-only`
5. Urgency colours (border plus countdown text):
   - under 24 h: amber
   - under 2 h: rose
   - past `closeAt`: remove the card on the next tick
6. Click (whole card, as a `button` or `Link`) goes to the quiz or homework page. Reuse the same URL builder the quizzes and homework tabs use (`graphify callers goTo` or look at `StudentQuizzesTab.tsx`). Do not duplicate it; extract it to a shared helper if needed.
7. Cards enter with `rise-in`, staggered by 60 ms.

**Accept:**
- With items: the strip shows, sorted, and countdowns tick.
- With no items, the strip is absent.
- Mobile 375px: swipeable with snap.
- RTL: cards start at the right edge.
- Clicking opens the right page.

---

## P5. Celebration moments

**Triggers:**
1. **Lesson completed.** On the lesson page (`student_lesson_page/page/page.tsx`), when `markLessonCompleted` succeeds:
   - `fireConfetti()` from the button's position (convert its `getBoundingClientRect()` centre to the 0–1 origin)
   - the check icon gets `pop`
   - the button text changes to "Completed ✓"
2. **High score.** In `AssessmentPage.tsx` result phase, when `result.status === "graded"` and `totalGrade / maxTotal >= 0.9`: `fireConfetti({ particleCount: 140 })` once, after the P10 count-up finishes.
3. **New best.** In the same result view:
   - fetch `fetchMyStatistics()` and take `recentResults` of the same `kind`, excluding this assessment id
   - if this percent is higher than all of them (and there is at least one previous result), show a "New best score!" pill (`Trophy` icon, amber, `pop`) next to the score
   - on fetch failure, show nothing
4. **Perfect score:** 100% shows the "Perfect score!" pill instead of "New best".

**Fire once:** record each celebration in `localStorage` under the key `celebrated:<kind>:<id>` (lesson: `celebrated:lesson:<id>`) and skip it if already set. Reloading a graded result must not re-fire. Wrap storage access in try/catch.

**Accept:**
- Completing a lesson shows confetti once; reloading the lesson does not fire again.
- A 90%+ graded result fires once.
- Under reduced motion there is no confetti, and the pills appear without animation.

---

## P6. Lesson cards + two-per-row grid

Files: `student_home/components/StudentLessonsTab.tsx`, `student_home/components/cards/LessonsCard.tsx`.

**Do:**
1. **Grid:** wrap only the `filtered.map(...)` cards in `<div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">`. Filter bar, count line, empty states and errors stay full width above it. Two cards per row from `md` (768px), one below. Cards in a row are equal height (`h-full` on the card, footer pinned with `mt-auto` in a `flex flex-col`).
2. **Course colour identity.** Create `src/core/utils/courseColor.ts`: `courseColor(courseId: string)` returns one of 6 fixed palette entries, chosen by a stable string hash.
   - Each entry is `{ from, to, text, chipBg, chipText, darkChipBg, darkChipText }` as full Tailwind class strings, written out literally so Tailwind sees them. Options: blue, emerald, violet, amber, rose, cyan.
   - Use it for: the card's top accent bar, the course chip, and the lesson page header (P8).
3. **Card header tile.**
   - Add a top band `h-24 rounded-t-[20px] bg-gradient-to-br {from} {to}`, carrying a large semi-transparent icon for the lesson's primary content type (`Video`, `FileText`, `Headphones`, `Image`, `Link`, else `BookOpen`), and the lesson number as a big faint numeral at the end side.
   - The list API has no media URLs, so **no YouTube thumbnails**; do not add fetches per card.
4. **Completed state:** a "Completed" ribbon/pill at the top-end corner of the band (`CircleCheck`, green), and the card body slightly muted (`opacity-90`). Keep the existing check icon logic.
5. **Course progress:**
   - Above the grid, show one slim progress row per course present in `lessons`: course chip, "{done}/{total} lessons", and a thin bar in the course colour.
   - The bar fills with a `scaleX` transform from 0 when it scrolls into view (`useInView`).
   - Computed client-side from `lessons` (`isCompleted`). Hidden if there is only one course and zero lessons.
6. **Hover/press:** keep `hover:-translate-y-1 hover:shadow-md`. Add `active:translate-y-0 active:scale-[.99]`. The band's icon scales to 1.1 on card hover (`group-hover:scale-110 transition-transform`).
7. **Entrance:** cards use `rise-in`, staggered by `Math.min(index, 8) * 50ms`.

**Accept:**
- At 768px and up, two cards per row of equal height; below that, one.
- Every course has a consistent colour across reloads and across the cards and lesson page.
- The progress rows match the completed counts.

---

## P8. Lesson page reading flow + back button

File: `student_lesson_page/page/page.tsx` (plus `LessonContent.tsx` as needed).

**Do:**
1. **Back button.** At the top of the content, before the title, add a `Back to lessons` button (`ArrowLeft` with `rtl:rotate-180`, translated). It goes to the lessons tab (`/<locale>/student/<studentId>/home/lessons`). Build the URL from the path segments the same way the other pages do, and navigate with `router.push`.
2. **Lesson header:**
   - A banner in the course colour gradient (`courseColor(lesson.courseId)`) with the course name chip, "Lesson {n}", the title, and the completed state.
   - The course name comes from `fetchStudentLessons()` (needed for step 5 anyway). Until it loads, show the banner without the chip.
3. **Reading progress bar:**
   - A fixed 3px bar directly under the sticky site header (`top-16` or the header's real height; measure it).
   - Its width (as `scaleX`, origin start, RTL-aware via `origin-left rtl:origin-right`) tracks scroll progress through the lesson content element, not the whole page.
   - Use a passive `scroll` listener with rAF throttling.
4. **Table of contents:**
   - Built from the rendered sections (title plus type icon). On `lg` and up, a sticky sidebar (`lg:grid lg:grid-cols-[1fr_240px] gap-8`, TOC at the end side). Below `lg`, a collapsible "In this lesson" `<details>` above the content.
   - Each section gets an `id`; clicking a TOC item scrolls to it smoothly (instantly under reduced motion) with `scroll-mt-24`.
   - Highlight the active section via IntersectionObserver.
   - Hide the TOC if there are fewer than 2 sections.
5. **Next lesson card.**
   - Load `fetchStudentLessons()`, keep the lessons with the same `courseId`, sort by `order`, and take the first with `order > current`.
   - At the end of the page (after the mini quiz), show a card in the course colour: "Up next: Lesson {n} — {name}" with an arrow button that does `router.push` to it.
   - If there is none: "You finished this course's lessons 🎉" with a button back to lessons.
   - If the fetch fails, show only the back-to-lessons button.
6. **Mark as complete:**
   - The endpoint exists: `markLessonCompleted` in `lessonService.ts`, already wired on this page.
   - Keep it, but also repeat a "Mark as complete" button inside the next-lesson card area, so students don't have to scroll back up. Both buttons share the same state.
   - Celebration per P5.

**Accept:**
- The back button returns to the lessons tab with no full page reload.
- The progress bar reaches 100% at the end of the content.
- TOC links scroll to their sections and the active one is highlighted.
- The next lesson card navigates correctly, including the last-lesson case.

---

## P10. Results reveal

File: `student_assessment/page/AssessmentPage.tsx`, result phase.

**Do:**
1. When `result.status === "graded"`, the summary card (added in the previous spec, A4) becomes the hero:
   - a big score that counts up from 0 to `totalGrade` (`useCountUp`, 1200 ms), "/ {maxTotal}"
   - a percentage ring: SVG circle, `stroke-dasharray` animated from 0 to the percent over the same duration
   - ring colour: ≥ 90% emerald, ≥ 60% blue, ≥ 40% amber, else rose
2. After the count-up ends:
   - the correct / partial / wrong counts `pop` in, staggered by 80 ms
   - then the answer `ResultCard`s appear with `rise-in`, staggered by `Math.min(i, 10) * 70ms`
   - P5 celebrations fire at this point
3. Not graded yet (`awaiting_grading` / `submitted`): show the existing banner, with an animated hourglass or check SVG (`pop`), not the count-up.
4. Reduced motion: everything renders in its final state at once.

**Accept:** opening a graded result shows the score counting up, the ring filling, then the cards cascading. Under reduced motion it is all static and immediate.

---

## P11. Illustrated empty states

**Do:**
1. Create `src/core/components/illustrations/` with small inline-SVG React components (each about 40 lines or fewer, `viewBox` about `0 0 160 120`, `aria-hidden`):
   - `NoLessons`: an open book
   - `NoHomework`: a clipboard with a check
   - `NoQuizzes`: a medal or trophy
   - `NoStats`: a bar chart with a sparkle
   - `NoResults`: a magnifying glass, for filtered-empty
   - `AllCaughtUp`: a sun or a checkmark in a circle, for "nothing due"

   Colours:
   - use `currentColor` plus Tailwind classes: `text-primary` strokes, `fill-primary-fill` / `dark:fill-primary/20` fills, and an accent `fill-stats-success-light` / `dark:fill-emerald-900/40`
   - must look right in light and dark mode
   - original simple shapes only; no copied artwork
2. Extend the student `EmptyState.tsx` with an optional `illustration?: React.ReactNode` prop. When it is given, render it (`h-28 w-auto`) instead of the icon tile. Add a subtle float animation (`translateY` ±4px, 4 s loop) that is disabled under reduced motion.
3. Use the illustrations in the lessons, homework, quizzes and statistics tabs, and in the filtered-empty case. The homework and quizzes tabs, when none are pending, can use `AllCaughtUp` with "You're all caught up!" (translated).

**Accept:** every student empty state shows an illustration that is readable in both themes.

---

## P12. Micro-interactions

**Do:**
1. **Press feedback:** add `active:scale-95 transition-transform` to `primarybutton.tsx`, `secondarybutton.tsx`, and the inline primary buttons in the student feature files. Use `active:scale-[.99]` for big cards. Keep the existing hover lift.
2. **Shimmer skeletons:** in `LessonSkeleton.tsx`, and in the skeletons added for the assessment page and media, replace `animate-pulse` with the `shimmer` class from M0 on each block.
3. **Sliding tab indicator** in the logged-in `header.tsx` tab group:
   - a single absolutely positioned pill behind the tabs that moves to the active tab
   - measure with `offsetLeft` / `offsetWidth` through refs, using `inset-inline-start` so it works in RTL
   - animate `transform` and `width` over 250 ms
   - recalculate on resize and on language change
   - remove the per-tab white background, so the pill is the indicator
   - same treatment in `StudentTabBar.tsx` if it is still rendered anywhere (check with `graphify importers`); otherwise leave it
4. **Page transitions:**
   - Create `src/core/services/navigate.ts`: `navigate(router, href)`. It calls `document.startViewTransition(() => router.push(href))` when the API exists and reduced motion is off; otherwise it calls `router.push(href)`.
   - Add the CSS: `::view-transition-old(root), ::view-transition-new(root) { animation-duration: 200ms; }`.
   - Use it for the student in-app navigations changed in the previous spec (tab cards, lesson back button, next lesson, up-next strip).
   - Do **not** use it in `AssessmentPage.tsx`'s leave guard paths.
5. **Tab content switch:** when the student tab changes, the newly shown panel fades in (`rise-in`, no stagger).

**Accept:**
- Buttons visibly press.
- Skeletons shimmer, in both themes.
- The tab pill slides between tabs in both LTR and RTL.
- Navigating lesson ↔ list cross-fades in Chromium and works normally in Firefox.

---

## P13. Public home page (`feature/home/page/HomePage.tsx`)

**Do:**
1. **Count-up stats:**
   - `StatisticsCard` gets its `number` as a string ("12+", "2500+", "98%"). Parse it into a numeric part plus prefix and suffix (regex `/^(\D*)([\d.,]+)(\D*)$/`). If that fails, render the string as is.
   - When the card scrolls into view (`useInView`), count up with `useCountUp` and format with `Intl.NumberFormat(locale)`.
   - Add dark variants to `statisticsCard.tsx` (it has none: `bg-white`, `text-black`, `border-slate-200`).
2. **Scroll reveal:** each home section (hero, teacher bio, statistics) gets `rise-in` when it enters view (`useInView` toggles the class on). Stat cards stagger by 100 ms.
3. **Teacher photo parallax:**
   - the hero image moves at about 0.15× scroll speed (`translateY` through rAF on a passive scroll listener), clamped to ±40px
   - disabled under reduced motion and on screens under `md`
   - find the image with `graphify outline` on `HomePage.tsx` / `aboutTeacherCard.tsx` (`professor_pic.png`)
4. **Testimonials section, real content only:**
   - Add a `TestimonialsSection` component that reads `t.home.testimonials` as an array of `{ quote, name, role }` from the dictionaries.
   - Add the key as an **empty array** `[]` in both `en.json` and `ar.json`, and add a dictionary comment key `"_testimonialsNote": "Fill with real student quotes, with permission."`.
   - Render the section only when the array is non-empty. Layout: a heading, then a responsive grid (1 / 2 / 3 columns) of quote cards with a `Quote` icon, the text, and the name and role. Cards use `rise-in` with stagger.
   - Do **not** write any sample quotes.
5. **Hero CTA:** the login `PrimaryButton` gets a soft glow pulse ring (an `animate-ping` pseudo layer at low opacity) that runs 3 times, then stops. Reduced motion: none.

**Accept:**
- Stat numbers count up once, when scrolled into view, in the locale's digits.
- Sections reveal on scroll.
- The parallax is smooth with no layout shift.
- The testimonials section is hidden while the array is empty.
- The home page is fully styled in dark mode.

---

## Order

M0, P12 (shimmer, press, `navigate` helper), P6, P8, P2, P11, P10, P5, P13.

## Final report

Per package: done / skipped (with reason), deviations, and what was not checked in a browser. Specifically list: the header height used for P8's progress bar, and whether View Transitions were verified.
