# Teacher Dashboard "Alive" Spec — `teachers-saas-dashboard`

Implementation spec for an agent. It builds on `docs/ui-ux-spec.md` (already implemented: toasts, `AdminModal` focus handling, `useUnsavedChangesGuard`, Save & next in `GradingPage`, dark mode, i18n). It reuses code from `docs/student-alive-spec.md`, which is implemented in `teachers-saas`. Work package by package, in the order of the last section.

---

## 0. Ground rules

The rules in `docs/ui-ux-spec.md` section 0 apply: graphify first, no new npm deps, every string in `en.json` and `ar.json`, `dark:` variants, logical RTL utilities, `npx tsc --noEmit` + `npm run lint` after each package, `graphify update .`, no backend changes, and a final report.

On top of those:

1. **Do not commit.** The checkout has the user's uncommitted work. Leave all changes uncommitted, and never revert or reformat unrelated lines.
2. **Copy, don't share.** The two apps stay separate. When this spec says "copy from the student app", copy the file into the dashboard's matching folder and adapt imports and i18n. Do not create a shared package or import across apps.
3. **Reduced motion is mandatory.** Every animation must render its final state at once under `prefers-reduced-motion: reduce`.
4. **Responsive is mandatory for every package.** Each one must work at **375, 768, 1024, 1280 and 1536px** widths, in LTR and RTL, light and dark:
   - no horizontal page scroll at any width (inner scrollers like tab rows are fine)
   - touch targets are at least 40×40px below `md` (buttons, toggles, icon buttons)
   - text never overflows its card: use `min-w-0` plus `truncate` or `line-clamp-*` on names
   - grids collapse to 1 column below `sm`, unless a package says otherwise
   - sticky elements must not cover content on short mobile screens (`max-h` with scroll)
   - every package's acceptance list includes a responsive check
5. **Performance:** polling pauses while `document.hidden`. No request per card where one list request already exists. Clear intervals and listeners on unmount.

---

## D0. Motion groundwork (do first)

Copy from `teachers-saas`:
- `src/core/hooks/motion.ts` (`useReducedMotion`, `useInView`, `useCountUp`, `useNow`) goes into `teachers-saas-dashboard/src/core/hooks/motion.ts`. Export it from `core/hooks/index.ts`.
- `src/core/components/Reveal.tsx` goes into the dashboard's `core/components/Reveal.tsx`.
- The CSS helpers from the student `globals.css`: `shimmer`, `rise-in`, `pop` keyframes and classes (including the `.dark` and `[dir="rtl"]` variants), plus the reduced-motion block if the dashboard lacks it.
- `src/core/utils/courseColor.ts` goes into the dashboard's `core/utils/courseColor.ts`, **unchanged**, so a course gets the same colour in both apps.

**Accept:** both apps' `courseColor` files are identical (`diff`). `tsc` passes.

---

## D2. Pending-grading badges on the tab bar

**Data:** `fetchPlatformStatistics()` (`adminHomeService.ts:215`, `GET /statistics`) returns `pendingGrading: { total, quizzes, homeworks }`. Check the exact function name with `graphify def`.

**Do:**
1. Create `src/core/hooks/usePendingGrading.ts`:
   - It fetches on mount, then every 60 s while `document.visibilityState === "visible"`, and refetches immediately when the tab becomes visible again.
   - It also refetches when a `window` event `"grading:changed"` fires.
   - It returns `{ quizzes, homeworks, total } | null`. On error it keeps the last value and stays silent.
2. In `GradingPage.tsx`, after a successful `saveGrades`, dispatch `window.dispatchEvent(new Event("grading:changed"))`.
3. In `core/components/header.tsx`, call the hook once and show a count badge on the `homeworks` and `quizzes` nav items, when the count is above 0:
   - desktop tab group (`xl:flex`, around line 137): a small pill at the end of the label, `min-w-5 h-5 rounded-full bg-rose-500 text-white text-xs` plus `px-1.5 font-bold`; show "99+" above 99
   - mobile drawer items: the same pill
   - hamburger button (below `xl`): a dot (`h-2.5 w-2.5 bg-rose-500 ring-2`) at its top-end corner when `total > 0`, so the teacher knows something is waiting without opening the drawer
   - when a count increases while the page is open, the badge plays `pop` once
4. Accessibility: the tab's accessible name includes the count ("Quizzes, 4 to grade", translated). The badge itself is `aria-hidden`.

**Accept:**
- Grading a submission and saving lowers the badge without a reload.
- The badge disappears at 0.
- Responsive: at 375px the hamburger dot shows, and in the drawer the badges don't wrap their labels. At 1280px the tab row still fits on one line, with the badges included (check against the header fix from the previous session; if it overflows, hide the tab icons first, not the badges).

---

## D3. Cross-assessment grading queue

**Goal:** one button walks through every pending submission in every course and assessment, oldest first.

**Data (existing endpoints only):**
- `fetchAdminCourses({ limit: 100 })`, then `fetchCourseAssessments(kind, courseId)` for both kinds (the same pattern as `AdminAssessmentsTab.tsx:53-60`)
- keep the assessments with `pendingGradingCount > 0`
- `fetchSubmissions(kind, id)` for those only; keep the rows with `status === "pending_grading"`
- sort by submitted time ascending (check the `SubmissionRow` field name)

**Do:**
1. Create `src/feature/admin/admin_assessment/services/gradingQueue.ts`:
   - `buildGradingQueue(): Promise<QueueItem[]>`, where `QueueItem = { kind, assessmentId, assessmentName, courseName, attemptId, studentName }`. Run the requests in parallel with `Promise.all`.
   - `saveQueue` / `loadQueue` / `clearQueue` using `sessionStorage` key `gradingQueue`, wrapped in try/catch.
   - Put the shortcut comment on the request fan-out: `// shortcut: N+1 requests per course/assessment, replace with a backend queue endpoint when courses grow`.
2. **Entry point:** a `GradeNextButton` component: "Grade next" plus the count from `usePendingGrading().total`. It is disabled with "All graded ✓" when the count is 0. On click: show a spinner, build the queue, save it, then `router.push` to the first item's submission URL with `?queue=1`. Reuse the URL builder `GradingPage` already uses (`submissionUrl`); extract it to a shared helper if needed. Place the button:
   - at the top of the Homeworks and Quizzes tabs (`AdminAssessmentsTab.tsx`), next to the existing actions
   - in the Statistics tab, beside the pending-grading KPI
3. **`GradingPage.tsx` with `?queue=1`:**
   - Show a queue bar at the top: "Grading queue · {i} of {n}", a thin progress bar (`rise-in` on mount; width transition on change), the current assessment name and course chip, and an "Exit queue" link (clears the queue and goes back to the tab).
   - Save & next in queue mode: after saving, go to the next queue item (it may belong to a different assessment), keeping `?queue=1`. Skip items that are no longer pending: if `fetchSubmission` returns a non-pending status, move on automatically.
   - Queue finished: clear the queue and show a full-width "All caught up!" card with the `AllCaughtUp` illustration (D13), a `pop` animation, and a button back to the tab. Also fire a toast.
   - Without `?queue=1`, current behaviour is unchanged.
4. **Responsive:** the queue bar stacks into 2 rows below `sm` (title row, then progress plus exit). The Grade next button is full width below `sm`.

**Accept:**
- With pending submissions in 2 courses and both kinds, the queue visits all of them oldest first, crossing assessments.
- Exit and reload behave sanely: a reload in queue mode continues from sessionStorage.
- A finished queue shows the completion card.
- Responsive checks pass.

---

## D5. Statistics tab animations (no visual redesign)

File: `feature/admin/admin_home/components/AdminStatisticsTab.tsx` and `cards/StatisticsCards.tsx`.

**Hard constraint:** keep the existing cards, bars and layout exactly as they are. **Do not** replace bars with rings, change colours or move cards. Only add motion.

**Do:**
1. **KPI count-up:** in `KpiStatCard`, when the value is numeric (or a numeric string with prefix or suffix: parse with `/^(\D*)([\d.,]+)(\D*)$/`), count up from 0 with `useCountUp` when the card enters view (`useInView`). Format with `Intl.NumberFormat(locale)`. Non-numeric values render as they are.
2. **Bars fill on view:** `PercentageCard` uses the `percentage-progress-fill` keyframe, which runs on mount, often off-screen. Gate it on `useInView`: before the card is in view, render the bar with the animation paused (`animation-play-state: paused`) and start it on enter. Animate the displayed percentage text in sync with `useCountUp` over the same 900 ms.
3. **Scroll reveal:** wrap each card in `Reveal` (or add `rise-in` on view), staggered by `index * 80ms`, capped at 6.
4. **Refresh:** when the Retry button reloads stats, the numbers count up again from their previous value to the new one, not from 0. Extend `useCountUp` with an optional `from`.
5. **Skeleton:** `SkeletonCardGrid` uses `shimmer` (see D13).

**Accept:**
- Side-by-side screenshots of the final state match the current tab pixel for pixel (layout and colours unchanged).
- Numbers count up once on view, and the bars fill when scrolled into view.
- Under reduced motion everything is static.
- Responsive: the existing grid still collapses correctly, and the count-up does not change card width (use `tabular-nums` and reserve width with `min-w-[Nch]` based on the final value's length).

---

## D7. Assessment card status timeline + submissions progress

File: `feature/admin/admin_home/components/cards/AssessmentCard.tsx`, data passed from `AdminAssessmentsTab.tsx`.

**Data:** `AdminAssessment` has `isVisible`, `openAt?` (quiz), `closeAt`, `createdAt`, `submittedCount` and `pendingGradingCount`. For the expected submission count, use the course's enrolled student count: `fetchCourseStudentsCount(courseId)` from `adminHomeService.ts`. Call it **once per course** inside the existing course loop in `AdminAssessmentsTab.tsx:57`, not once per card, and pass `enrolledCount` to each card.

**Do:**
1. **Status derivation**, in a pure function `assessmentPhase(a, now)` next to the card:
   - `draft`: `!isVisible`
   - `scheduled`: visible, quiz, `openAt` in the future
   - `open`: visible, started (or no `openAt`), and `closeAt` null or in the future
   - `closed`: `closeAt` in the past and `pendingGradingCount > 0`, or `submittedCount === 0`
   - `graded`: `closeAt` in the past, `submittedCount > 0` and `pendingGradingCount === 0`

   Put `assessmentPhase` in its own file, `assessmentPhase.ts`. Add `assessmentPhase.check.ts` next to it: plain `node:assert` calls covering all 5 phases, run with `node --experimental-strip-types`. Report the run in the final report.
2. **Timeline:**
   - A segmented bar of 4 stages: Draft, Open, Closed, Graded (homework: no Scheduled; quiz: Scheduled merges into Draft visually but its label says "Scheduled").
   - Completed stages are filled in the course colour (`courseColor`), the current one is filled with a pulsing dot, and future ones are grey.
   - In `open`, place a "now" dot inside the Open segment, at the position `(now - start) / (closeAt - start)`, where `start = openAt ?? createdAt`. No `closeAt` means no dot.
   - Labels under the segments show on `sm` and up. Below `sm`, show only the current stage's label next to the bar.
   - Timer: `useNow(60_000)`.
3. **Submissions progress:**
   - "{submitted}/{enrolled} submitted" with a thin bar. Bar colour: < 50% amber, ≥ 50% blue, 100% emerald.
   - If `pendingGradingCount > 0`, add a rose chip "{n} to grade" that links to the assessment's submissions page.
   - If `enrolledCount` failed to load, show only "{submitted} submitted" with no bar.
   - The bar fills on view, with a CSS width transition triggered by `useInView`.
4. Keep the existing card info (dates, question count, points, actions). Fit the new rows between the dates and the action buttons.

**Accept:**
- Each of the 5 phases renders correctly (check by adjusting dates in the UI).
- No extra request per card (Network: one students-count request per course).
- Responsive: at 375px the card shows the bar plus the current label without overflow. At 768px and up the full labels fit, or wrap cleanly.

---

## D10. Inline quick actions

**Endpoints:** `updateAssessment(kind, id, payload)` accepts a partial payload (the backend schema is `.partial()`). `updateLessonDetails(lessonId, { isVisible })` is a `PATCH` with optional fields.

**Do:**
1. **Visibility toggle on cards:**
   - On `AssessmentCard` and `LessonCard`, replace the static visible/hidden badge with an accessible switch (`role="switch"`, `aria-checked`, a translated label "Visible to students").
   - On toggle: optimistic update, call the API, success toast ("Quiz hidden" / "Quiz visible to students"). On failure, revert and show an error toast.
   - Disable the switch while its request is in flight.
   - The parent tab or section passes an `onToggleVisible(item)` callback and updates its list state. Find the callers with `graphify callers AssessmentCard` / `graphify callers LessonCard` (`AdminAssessmentsTab.tsx`, `CourseLessonsSection.tsx`).
   - The switch animates its knob with `transform`.
2. **Duplicate assessment:**
   - A "Duplicate" icon button (`Copy` icon, translated aria-label) on `AssessmentCard`.
   - Flow: `fetchAssessment(kind, id)` → `createAssessment(kind, courseId, { name: "{name} (copy)", isVisible: false, showGrades, closeAt, openAt, duration, password, allowLateSubmission })` → `setAssessmentQuestions(kind, newId, questions.map(({questionId, order, maxPoints}) => ...))`.
   - The copy is **always hidden**, so it never goes live by accident. Use the translated "(copy)" suffix.
   - On success: insert the new card at the top of the list with `pop`, show a toast with an "Open" action linking to the new assessment's page.
   - On a failure after the create step (questions failed): show an error toast saying the copy was created without questions, and still insert the card.
   - Check `AssessmentQuestion` for the exact field names.
3. **Responsive:** the card action row wraps on narrow cards. Icon buttons are 40×40 below `md`. The switch has a 44px-tall hit area.

**Accept:**
- Toggling visibility on a card persists after reload.
- Duplicating creates a hidden copy with the same questions.
- A failed request reverts the switch.
- Keyboard: Space toggles the switch.
- Responsive checks pass.

---

## D11. Lesson editor live preview

File: `feature/admin/admin_lesson_page/components/LessonEditor.tsx` (form at line ~280).

**Do:**
1. **Copy the renderer:** copy `teachers-saas/src/feature/student/student_lesson_page/components/LessonContent.tsx` (as it is now, after the student specs) into `teachers-saas-dashboard/src/feature/admin/admin_lesson_page/components/LessonPreview.tsx`.
   - Replace `getDownloadUrl` with the dashboard's `requestDownloadUrl` (`lessonPageService.ts:48`); check its return shape.
   - Replace student i18n keys with new `admin.lessonEditor.preview.*` keys.
   - Keep the student visuals (course colour banner, section styling) so the preview looks like what students see.
   - Copy the read-only display part of `LessonQuiz.tsx` as `MiniQuizPreview`, showing the questions and choices with the correct answer marked. No answering.
2. **Input:** the preview renders from the editor's **unsaved** state (`name`, `order`, `sectionsList`, `miniQuiz`). Convert `sectionsList` to the `LessonSections` shape the renderer expects; the editor's save handler already does this conversion, so reuse it (extract a function). Debounce preview updates by 300 ms with a `useDeferredValue` or timeout.
3. **Layout:**
   - **`xl` and up (≥1280px):** two columns `xl:grid xl:grid-cols-2 xl:gap-6`. The form is on the start side. The preview is on the end side, `sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto`, inside a card titled "Student preview" with a "Desktop / Mobile" width switch: Mobile wraps the preview in `max-w-[390px] mx-auto` with a phone-like rounded border.
   - **Below `xl`:** a segmented control at the top of the editor, "Edit | Preview" (sticky under the header), switching between the form and a full-width preview. Edit is the default. Switching keeps the form state (hide with `hidden`, don't unmount).
   - The Save button and the unsaved badge stay reachable in both modes. Below `xl`, put the Save button in a sticky bottom bar (`sticky bottom-0`, with a safe-area inset `pb-[env(safe-area-inset-bottom)]`).
4. **Media in preview:** uploaded files (MinIO keys) resolve through `requestDownloadUrl`. Cache the resolved URLs in a `Map` per key, so typing doesn't refetch them. YouTube links embed as in the student app.
5. **Empty preview:** when there are no sections, show `EmptyState` with the `NoLessons` illustration (D13) and "Add a section to see the preview".

**Accept:**
- Typing in a section's text updates the preview within about 300 ms.
- An uploaded video appears in the preview.
- At 1280px and up, side by side with a sticky preview. At 1024px and 375px, the Edit/Preview switch works, form state survives switching, and Save is always visible.
- The guard from `useUnsavedChangesGuard` still works.

---

## D13. Shared polish (from the student app)

**Do:**
1. **Illustrations:** copy `teachers-saas/src/core/components/illustrations/*` (`NoLessons`, `NoHomework`, `NoQuizzes`, `NoStats`, `NoResults`, `AllCaughtUp`) into the dashboard's `core/components/illustrations/`.
   - Add the `illustration?` prop to the dashboard `EmptyState.tsx`, the same way as in the student version (copy its implementation, including the float animation).
   - Use them in: courses tab (no courses: `NoLessons`), course lessons section (`NoLessons`), homeworks (`NoHomework`), quizzes (`NoQuizzes`), questions (`NoResults` for filtered-empty and `NoQuizzes` for an empty bank), statistics (`NoStats`), students tab (`NoResults` for filtered-empty), submissions with none pending (`AllCaughtUp`).
2. **Shimmer skeletons:** in `core/components/LoadingSkeleton.tsx` (`SkeletonCardGrid`, `SkeletonListRows`), replace `animate-pulse` with `shimmer` on each block.
3. **Press feedback:** add `active:scale-95 transition-transform` to `primarybutton.tsx`, `secondarybutton.tsx`, and the icon buttons on cards (`iconBtn` in `AssessmentCard.tsx`, and the same pattern in `CourseCard`, `LessonCard`, `StudentCard`). Large clickable cards get `active:scale-[.99]`.
4. **Sliding tab pill** in `core/components/header.tsx` (desktop tab group, line ~137):
   - Port the student header's implementation: one absolutely positioned pill behind the tabs, moved with `transform` and `width` over 250 ms, measured from refs, RTL-aware via `inset-inline-start`.
   - Recalculate on resize, on language change and on font load (`document.fonts.ready`).
   - Remove the active tab's own white background so the pill is the indicator.
   - D2 badges must sit inside each tab, above the pill (`relative z-10`).
5. **Tab panel entrance:** when `AdminHomePage` switches tabs, the new panel gets `rise-in` (key the wrapper by tab).

**Accept:**
- Every empty state has an illustration, and it looks right in dark mode.
- Skeletons shimmer.
- Buttons press.
- The pill slides correctly in LTR and RTL, and after switching language.
- Responsive: the illustrations scale (`h-24 sm:h-28`), and the pill exists only where the desktop tab row shows (`xl`).

---

## Order

D0, D13, D2, D5, D7, D10, D3, D11.

## Final report

Per package: done / skipped (with reason), deviations, and the responsive widths checked or not. List explicitly:
- the request count `buildGradingQueue` makes with the current data
- whether D5's final state was compared visually
- everything not checked in a browser
