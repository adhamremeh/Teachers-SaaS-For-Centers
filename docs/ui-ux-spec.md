# UI/UX Improvement Spec — `teachers-saas` (student app) and `teachers-saas-dashboard` (teacher app)

Implementation spec for an agent. Work package by work package, in order. Each package lists files, required behaviour, and acceptance criteria. Do not start the next package until the current one passes its checks.

---

## 0. Ground rules (apply to every package)

1. **Codebase lookup:** `graphify-out/graph.json` exists. Before any grep or source read, use `graphify def NAME`, `graphify callers NAME`, `graphify outline FILE`, or `graphify query "<question>"`. Read raw files only at the lines these point to. After code changes, run `graphify update .`.
2. **Uncommitted work exists** in both apps (see `git status`). Never revert, reformat, or overwrite unrelated changes. Edit only what a package needs.
3. **No new npm dependencies.** Stack: Next 16, React 19, Tailwind v4, `lucide-react`. Use what is there.
4. **Reuse existing components** before writing new ones: dashboard `core/components/` (`AdminModal`, `EmptyState`, `LoadingSkeleton`, `StatusBadge`, `PrimaryButton`, `SecondaryButton`), student `core/components/` (`LessonSkeleton`, `primarybutton`, `secondarybutton`).
5. **Every user-visible string goes through i18n**, in both `en.json` and `ar.json` of the app being edited. Arabic text must be real Arabic, not English copied over. No hard-coded English in TSX (aria-labels included).
6. **Every new or edited element gets `dark:` variants**, following the dashboard's existing palette:
   - page bg: `bg-slate-50 dark:bg-slate-950`
   - card: `bg-white dark:bg-slate-900`, border `border-slate-200 dark:border-slate-800`
   - primary text: `text-slate-900 dark:text-white`; secondary: `text-slate-500 dark:text-slate-400`
   - subtle fill: `bg-slate-50 dark:bg-slate-800/60`; hover: `hover:bg-slate-50 dark:hover:bg-slate-800`
   - error box: `border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300`
   - success box: `border-emerald-200 bg-stats-success-light text-stats-success dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300`
7. **RTL:** use logical Tailwind utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`) instead of `ml/mr/pl/pr/left/right/text-left` in code you touch. Directional icons (`ArrowLeft`, chevrons) get `rtl:rotate-180`.
8. **Checks after each package**, in each app touched:
   ```
   npx tsc --noEmit
   npm run lint
   ```
   Both must pass with no new errors. Then `graphify update .` from repo root.
9. **Do not change backend code** (`backend/`). If a package needs API data that does not exist, skip that sub-item and list it in the final report.
10. **Final report:** per package, what was done, what was skipped and why, and anything not verified in a browser.

---

## Phase A — Student app (`teachers-saas`)

### A1. i18n for all student pages

**Problem:** `teachers-saas/src/i18n/dictionaries/{en,ar}.json` only has `header, home, teacher, statistics, footer, login, blocked`. All student pages are hard-coded English, so Arabic users get an RTL page full of English.

**Hook:** `useTranslations()` in `src/i18n/use-translations.ts` returns the dictionary object (`t.header.tagline`). Keep that API.

**Do:**
1. Add dictionary sections (names are suggestions; keep nesting shallow):
   - `studentTabs`: `lessons`, `homework`, `quizzes`, `statistics`
   - `lessons`: empty state, "Showing {shown} of {total} lessons", "No lessons match your filters.", "Clear filters", search placeholder, clear-search aria-label, filter and sort option labels from `LessonFilterBar.tsx`, "This lesson has no content yet.", "Open file", "Loading media…", file-open error
   - `assessment`: every string in `AssessmentPage.tsx`: type labels (`TYPE_LABEL`), "Exam", "Homework", "Back", "Saving…", "Saved", "Not saved", "Retry", "Due {date}", "Late", "Loading…", "Unable to open this page.", "This exam is not open yet.", "This is closed.", "Incorrect password.", "This exam requires a password", "Start exam", "Submit Exam", "Submit Homework", modal titles and bodies, "Submit", "Cancel", "Submitting…", "Leave exam?", "Submit and leave", "Stay", result banners, "Your answer", "Correct answer: {x}", "No answer", "Teacher feedback: {x}", "{n} pts", "Question {n}", "Type your answer", "Write your answer here"
   - `homework`, `quizzes`, `stats`: every string in `StudentHomeworkTab.tsx`, `StudentQuizzesTab.tsx`, `StudentStatisticsTab.tsx`, `cards/*.tsx`, `LessonQuiz.tsx`, `student_lesson_page/page/page.tsx`
   - `common`: "Retry", "Loading…", "Close"
   - `theme`: "Switch to light mode", "Switch to dark mode", "Light mode", "Dark mode" (used in `ThemeToggle.tsx`)
2. For interpolation, add one helper to `use-translations.ts`: `fmt(template, vars)` replacing `{key}`. For plurals (`"{n} unanswered question(s)"`), use separate `one` / `other` keys. Arabic needs `one`, `two`, `few`, `many`, `other` keys picked by `Intl.PluralRules("ar")`. Put this in the same helper file.
3. **Tab state keys:** `StudentTabBar.tsx:3` and `StudentHomePage.tsx:19-31` use English labels as state values. Change `StudentSection` to slugs `"lessons" | "homework" | "quizzes" | "statistics"`. Delete the `tabByUrl` / `tabToUrl` maps (URL segment = slug). Render the label via `t.studentTabs[slug]`. Update every consumer: `graphify callers StudentSection` and the student `header.tsx` (`selectedTab`, `onTabChange`, `tabIcons`).
4. Dates: `formatDateTime` in `assessmentService.ts` must format with the current locale (`ar-EG` / `en-US` via `Intl.DateTimeFormat`). Pass locale in or read it from the pathname the same way `useTranslations` does.

**Accept:**
- Running `grep -rnE '>[A-Z][a-z]+( [a-z]+)*<|"[A-Z][a-z]+ [a-z]' teachers-saas/src/feature teachers-saas/src/core/components --include=*.tsx` shows no user-visible English literals left (teacher proper name excepted).
- `/ar/student/<id>/home/lessons` shows Arabic tab names, empty states, and filter labels. `/en/...` is unchanged in meaning.
- Tab switching still updates the URL and survives reload.

### A2. Dark mode on student pages

**Problem:** `layout.tsx` adds `.dark` when the OS prefers dark or the toggle is on. Only `HomePage.tsx` has `dark:` classes, so student pages render white cards on the dark `body` (#0b1120). The result is broken contrast, and the toggle looks like it does nothing.

**Do:** add `dark:` variants (palette in rule 0.6) to every element with a light bg, border, or text colour in:
- `feature/student/student_home/**` (page, tabs, `LessonFilterBar`, all `cards/*`)
- `feature/student/student_lesson_page/**` (`page.tsx`, `LessonContent.tsx`, `LessonQuiz.tsx`)
- `feature/student/student_assessment/page/AssessmentPage.tsx` (including the in-file `Modal`, `QuestionCard`, `ResultCard`, `ChoiceList`)
- `core/components/footer.tsx` (non-home variant), `core/components/header.tsx` (non-home variant around line 197), `LessonSkeleton.tsx`, `SectionBanner.tsx`, `BlockedAccountPopup.tsx`, `primarybutton.tsx`, `secondarybutton.tsx`
- `StudentHomePage.tsx:47` `bg-white` becomes `bg-white dark:bg-slate-950`.

Coloured chips (`bg-primary-fill`, `bg-primary-bg`, `bg-stats-success-light`, `bg-rose-50`) need dark versions too, e.g. `dark:bg-primary/20 dark:text-blue-300`, `dark:bg-emerald-950/40 dark:text-emerald-300`.

**Accept:**
- With `.dark` on `<html>`, no student page shows a white or light-grey surface. All text meets WCAG AA contrast (4.5:1 body, 3:1 large and UI).
- Toggling theme on every student page visibly changes it. Light mode looks the same as before.

### A3. Quiz / homework taking UX (`AssessmentPage.tsx`)

**Do:**
1. **Progress + navigator.** In the sticky header (line ~332), add "`{answered}/{total}` answered" and a compact row of numbered buttons, one per question. Mark answered vs unanswered (filled vs outlined, plus an `aria-label` "Question 3, answered"). Clicking one scrolls that question into view (`scrollIntoView({block:"center"})`, then focus its first input). Give each `QuestionCard` `id={`q-${q.questionId}`}`. Show the navigator only in `phase === "taking"`. It must wrap on mobile without horizontal page scroll.
2. **Timer warnings.** Current: red only under 60 s. New: amber (`border-amber-300 bg-amber-50 text-amber-700` plus dark variants) at 300 s or less, red at 60 s or less. Add a visually hidden `aria-live="assertive"` region that announces once at 5 min, 1 min and 10 s left (translated). Do not announce every tick.
3. **Save retry.** When `saveState === "error"`, show "Not saved" plus a "Retry" button that re-runs the draft save with `answersRef.current`. Also listen to `window` `offline`/`online`: when offline, show "Offline. Answers will save when you reconnect.", and on `online` trigger a save if a save failed or is pending.
4. **Leave modal.** Keep the current rule: leaving an active quiz submits it. In the leave modal, autofocus the **Stay** button, not the destructive one. In the shared `Modal`, add Esc = cancel (only when `!busy`).
5. **Modal accessibility** (in-file `Modal`): on open, move focus to the first focusable element (or the one marked `autoFocus`). Trap Tab / Shift+Tab inside. On close, restore focus to the element that opened it. Add `aria-labelledby` pointing at the `h2` and `aria-describedby` pointing at the body text.
6. **Loading:** replace `<p>Loading…</p>` (line ~358) with a skeleton: three card-shaped `animate-pulse` blocks matching the `QuestionCard` layout, with dark variants.
7. **Back button icon:** `ArrowLeft` gets `rtl:rotate-180`.

**Accept:**
- Answering a question updates the counter and that navigator item immediately.
- With DevTools offline, typing shows the offline message. Going back online saves, and the status becomes "Saved".
- Keyboard only: you can open the submit modal, Tab stays inside it, Esc closes it, and focus returns to the Submit button.
- Existing behaviour unchanged: auto-submit at 0, leave guard, password flow, result view.

### A4. Results view (`ResultCard` in `AssessmentPage.tsx`)

**Do:**
1. Replace the `"  ← your answer"` text suffix with a small pill badge "Your answer" placed at the end of the option row.
2. Add icons so the result is not shown by colour alone: correct option gets `CheckCircle2` (green), the student's wrong choice gets `XCircle` (rose). Both `aria-hidden`, with the meaning also given in text (`sr-only` "Correct" / "Incorrect").
3. Card header: add an icon next to the score: full marks `CheckCircle2`, zero `XCircle`, partial `MinusCircle` (amber).
4. When `result.status === "graded"`, put a summary card above the list: score, percentage, and counts of correct / partial / wrong.

**Accept:** a greyscale screenshot still shows which answers were right or wrong, and which one the student picked.

### A5. Navigation without full reloads

**Problem:** cards and tabs navigate with `window.location.href` (`StudentHomeworkTab.tsx:12`, `StudentLessonsTab.tsx:45`, `StudentQuizzesTab.tsx:12`, `StudentStatisticsTab.tsx:12`), so every click reloads the whole page.

**Do:**
- In those four tab files, replace with `router.push(...)` from `next/navigation` (same target URL). Better still, render the card as `<Link href=...>` if the card is a single clickable element. Keep keyboard activation working.
- **Do not change** `AssessmentPage.tsx` hard navigations (lines ~272, 288, 317) or `header.tsx` logout / auth redirects. The comment at `AssessmentPage.tsx:157` explains why the quiz guard needs them.
- `LoginPopUp.tsx:99` may stay as is (login resets state).

**Accept:** going from the lessons tab to a lesson page and back does not trigger a full document load (DevTools Network: no new `document` request). Tab state is preserved.

### A6. Responsive navigation

**Problem:** the header tab bar shows only at `xl` (≥1280px). Laptops (1024–1279px) and tablets get the hamburger menu.

**Do:** in `core/components/header.tsx` (logged-in variant), show the tab group from `lg` up. Below `lg`, keep the drawer. If the bar overflows at `lg`, collapse the user-name chip into the drawer or an avatar first. Tab labels must not truncate. Also change the matching `xl:hidden` / `xl:flex` pairs.

**Accept:** at 1024px, 1280px and 1440px widths, tabs are visible with no overflow or wrapping. At 375px and 768px, the drawer works and closes after a selection.

### A7. Lesson content polish (`LessonContent.tsx`)

**Do:**
1. `FileRow`: the button label is "Open file" (translated), and it shows the file extension from the key if there is one (e.g. "Open file (.pdf)"). Pick the icon by type: `FileText` for pdf/doc, `FileImage` for images, else `FileDown`.
2. On a `getDownloadUrl` failure, show an inline translated error under the button (`role="alert"`) instead of the silent `catch {}`.
3. `Media` loading: replace "Loading media…" with an `aspect-video` `animate-pulse` block (or `h-12` for audio).
4. Readability: lesson body text goes from `text-[12px] leading-5` to `text-sm leading-6` (14px), and on `sm` and up to `sm:text-base sm:leading-7`. Section titles go from `text-[13px]` to `text-sm sm:text-base`. Constrain prose width to `max-w-prose`, but not media.

**Accept:** no `text-[1x px]` sizes remain in `LessonContent.tsx`. File-open failure shows a message.

### A8. Small-text sweep

**Do:** across `teachers-saas/src` (21 hits of `text-[10px]` / `text-[11px]`), bump to at least `text-xs` (12px). For body or reading text use `text-sm`. Badges and chips may stay `text-xs`.

**Accept:** `grep -rn "text-\[1[01]px\]" teachers-saas/src` returns nothing.

### A9. Empty states (student)

**Do:** copy the dashboard's `EmptyState.tsx` into `teachers-saas/src/core/components/EmptyState.tsx` (same props: `icon`, `title`, `description?`, `action?`), adding dark variants. Use it for:
- no lessons (`BookOpen`), no homework (`Paperclip`), no quizzes (`Medal`), no stats yet (`ChartColumn`)
- no lessons matching filters (`SearchX`), with the "Clear filters" button as `action`

Error states: replace bare `<p role="alert" className="text-sm text-red-600">` in the tabs with the error-box style (rule 0.6), plus a "Retry" button that re-runs the tab's fetch.

**Accept:** each empty or error case shows an icon, a title, and (for errors) a working Retry.

---

## Phase B — Dashboard (`teachers-saas-dashboard`)

### B1. `AdminModal` accessibility and safe close

File: `src/core/components/AdminModal.tsx`.

**Do:**
1. Focus management: on open, focus the first focusable element in the body (or `[autofocus]`). Trap Tab / Shift+Tab. On close, restore focus to the opener (`document.activeElement` captured when it opens).
2. `aria-labelledby` pointing at the `h2` (`useId()`), instead of `aria-label`.
3. Lock body scroll while open (`document.body.style.overflow = "hidden"`, restored on close).
4. New optional prop `dirty?: boolean`. When `dirty` is true, Esc, the backdrop click, and the X button ask before closing. Use a small inline confirm row inside the modal ("Discard changes?" with Discard / Keep editing buttons), not `window.confirm`. Strings are translated (`common.discardChanges`, `common.discard`, `common.keepEditing`).
5. Close button `aria-label="Close modal"` comes from the dictionary.
6. Pass `dirty` from the form modals that edit data: `AssessmentFormModal`, `QuestionFormModal`, and the add/edit student and course modals in `AdminStudentsTab.tsx` / `AdminCoursesTab.tsx`. "Dirty" means the form values differ from the initial values.

**Accept:** keyboard-only use works as in A3.5. Typing in the "Add student" form and pressing Esc shows the discard prompt. An untouched form closes at once.

### B2. Unsaved-changes guard on editor pages

Files: `feature/admin/admin_lesson_page/components/LessonEditor.tsx`, `feature/admin/admin_assessment/page/GradingPage.tsx`, `feature/admin/admin_course_page/components/CourseDetailsSection.tsx`, `feature/admin/admin_assessment/components/AssessmentDetailsSection.tsx`.

**Do:**
1. Create one hook, `src/core/hooks/useUnsavedChangesGuard.ts`: `useUnsavedChangesGuard(dirty: boolean)`.
   - When dirty, register `beforeunload` (`e.preventDefault(); e.returnValue = ""`).
   - Intercept in-app link clicks in the capture phase: same-origin `<a href>`, left click, no modifier keys, not `target=_blank`. Show a translated confirm dialog through `AdminModal`; the hook returns the dialog element or a render function.
   - Pattern reference: the student app's `AssessmentPage.tsx` lines 268–302 (click capture + `beforeunload`).
   - Export it from `src/core/hooks/index.ts`.
2. Track dirtiness in each editor by comparing current state to the last loaded or saved snapshot (`JSON.stringify` compare is fine). Reset the snapshot after a successful save.
3. `GradingPage.tsx` already computes changed drafts against `original` (line ~60). Reuse that logic for `dirty`.
4. Show a small "Unsaved changes" badge (amber, translated) next to the Save button while dirty.

**Accept:** edit a lesson, click a header link: confirm dialog appears. Cancel keeps the edits; confirm navigates. Reloading the tab shows the browser's native prompt. After saving, navigation needs no confirm.

### B3. Unified toast feedback

**Problem:** only `AdminStudentsTab.tsx` has a (static, inline) toast. Other pages use inline notices or show nothing.

**Do:**
1. Create `src/core/components/Toast.tsx`: a `ToastProvider` (React context) plus a `useToast()` hook returning `{ success(msg), error(msg) }`.
   - Render a fixed stack at `bottom-4 end-4` (logical, so RTL-aware) with `role="status"` (success) / `role="alert"` (error).
   - Auto-dismiss after 4 s (errors 7 s), pause on hover, close button. At most 3 visible. Dark variants.
   - Respect `prefers-reduced-motion` (no slide animation).
2. Mount the provider once in `src/app/[locale]/layout.tsx` (inside `<body>`). Mark it `"use client"`; keep the layout itself a server component.
3. Replace:
   - `AdminStudentsTab.tsx` `toast` state + inline banner (lines ~45, 303–310) with `useToast().success`
   - `LessonEditor.tsx` `savedNotice` banner (lines ~107, 271–275) with a toast
   - `GradingPage.tsx` `message` with `ok: true` becomes a toast. Keep validation errors (`gradeRange`) inline next to the field.
   - every create / update / delete success path in `AdminCoursesTab`, `AdminAssessmentsTab`, `AdminQuestionsTab`, `AdminSettingsTab`, `CourseLessonsSection`, `CourseEnrollmentsSection`, `CourseDetailsSection`, `AssessmentDetailsSection`, `AssessmentQuestionsSection`: add a toast if the action currently gives no feedback
4. Keep **load errors** as the existing inline error box with Retry (good pattern). Only action results become toasts.

**Accept:** every create, edit, delete, enroll, unenroll, block, reset-password and save action shows exactly one toast. There are no duplicate inline success banners.

### B4. Grading workflow (`GradingPage.tsx`)

**Do:**
1. **Save & next:** check whether the assessment's submissions list is available from `admin_assessment/services/assessmentService.ts` (the one `AssessmentSubmissionsSection` uses).
   - If it is, add a "Save & next" button next to "Save grades". It saves, then routes to the next submission that is `pending_grading` (same URL pattern `.../submission/[attemptId]`). If there are none left, go back to the assessment page with a toast "All submissions graded".
   - Also show "Submission {i} of {n}" with prev/next links.
   - If no list endpoint exists, skip this item and report it.
2. **Keyboard:** Enter in a grade input moves focus to the next grade input (`preventDefault` on form submit). Ctrl/Cmd+S triggers save.
3. **Quick fill:** next to each grade input, add a "Full marks" button that sets the grade to `maxPoints`, and a "0" button.
4. **Per-question dirty marker:** a small amber dot on questions whose draft differs from `original`.
5. **Validation:** show the out-of-range error inline under the specific input (`aria-invalid`, `aria-describedby`), not only in the global message.

**Accept:** a teacher can grade a whole submission with the keyboard only, and move to the next pending submission in one click (if the endpoint exists).

### B5. Lesson editor upload and ordering (`LessonEditor.tsx`)

**Do:**
1. **Upload progress:** find `uploadFileToMinio` in `admin_lesson_page/services/lessonPageService.ts`.
   - If it uploads with `fetch` to a presigned URL, add an optional `onProgress(pct: number)` param and switch only the PUT to `XMLHttpRequest` (`xhr.upload.onprogress`). Keep the same error handling and return value.
   - Show a progress bar plus a percentage in the section's upload area while `uploadingKey === sec.key`.
2. **Section reorder:** add move-up / move-down buttons (`ChevronUp` / `ChevronDown`, translated aria-labels) per section.
   - First verify that section order survives save + reload. Sections are an object keyed by section key, so check whether the backend keeps key insertion order or has an `order` field (`graphify query "lesson sections order"`, `backend/src/models/lessons.js`).
   - If order persists, implement the buttons. If not, skip and report (backend change needed; rule 0.9).
3. Uploading or replacing a file shows the filename and size of the selected file before and after upload.

**Accept:** uploading a large file shows a moving progress bar. Reorder (if implemented) persists after reload.

### B6. Safer destructive actions

Files: `AdminCoursesTab.tsx` (`handleConfirmDelete`), `AdminSettingsTab.tsx` (`handleDeleteLevel`).

**Do:** deleting a **course** or a **level** (these cascade) requires typing the course or level name into an input in the existing confirm modal. The delete button stays disabled until the text matches (trimmed, case-insensitive). Add the translated prompt "Type {name} to confirm". Other deletes (question, assessment, lesson, student removal) keep the current single confirm.

**Accept:** the course delete button is disabled until the name matches.

### B7. Split `AdminSettingsTab.tsx` (870 lines)

**Do:** look at it with `graphify outline teachers-saas-dashboard/src/feature/admin/admin_home/components/AdminSettingsTab.tsx`. Move each visually separate card or section (headings at ~lines 422 and 509, plus the levels list) into its own component file under `admin_home/components/settings/`. Keep state where it is shared and pass props down. **No behaviour or visual change.** If the layout uses the `lg:grid-cols-12` grid with a side nav, make the side items anchor links (`href="#settings-levels"` etc.) with `scroll-mt-24` on the targets.

**Accept:** `AdminSettingsTab.tsx` is under 300 lines. The settings page looks and works the same (manually compare before and after).

### B8. Dashboard dark-mode gaps

**Do:** `src/core/components/EmptyState.tsx` and `LoadingSkeleton.tsx` have no `dark:` classes. Add them (rule 0.6; skeleton blocks `dark:bg-slate-800` / `dark:bg-slate-700`). Then grep `teachers-saas-dashboard/src` for `bg-white` without a `dark:bg-` on the same className and fix each one.

**Accept:** no white surfaces in dark mode anywhere in the dashboard.

### B9. Small-text sweep (dashboard)

Same as A8 for `teachers-saas-dashboard/src` (11 hits).

---

## Phase C — Both apps

### C1. Fonts

**Problem:** `globals.css` sets `body { font-family: Arial, Helvetica, sans-serif; }`, which overrides the Geist font loaded in `layout.tsx`. Arial also renders Arabic poorly.

**Do (in both apps):**
1. In `src/app/[locale]/layout.tsx`, also load an Arabic font from `next/font/google`: `IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400","500","600","700"], variable: "--font-arabic" })`. Add its `.variable` to `<html>`.
2. In `globals.css`, set `--font-sans: var(--font-geist-sans), var(--font-arabic), system-ui, sans-serif;` inside `@theme inline`. Change `body` to `font-family: var(--font-sans);`. Add `[dir="rtl"] body { font-family: var(--font-arabic), var(--font-geist-sans), system-ui, sans-serif; }`.

**Accept:** English pages render in Geist and Arabic pages in IBM Plex Sans Arabic (DevTools > Computed > Rendered fonts).

### C2. Reduced motion

**Do:** both apps use `hover:-translate-y-0.5` and `transition-all` widely. Add to both `globals.css`:
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; scroll-behavior: auto !important; }
}
```

### C3. Focus visibility

**Do:** add a global keyboard focus ring in both `globals.css`:
```css
:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
```
Then remove `outline-none` from inputs that have no `focus:` replacement. Inputs using `outline-none focus:border-primary` should also get `focus-visible:ring-2 focus-visible:ring-primary/30`.

**Accept:** pressing Tab through any page shows a visible focus indicator on every interactive element, in light and dark.

---

## Out of scope (do not do)

- Shared UI package or monorepo workspace between the two apps. Too big a refactor for this pass; keep components copied, but consistent.
- Undo-after-delete (needs soft-delete in the backend).
- "Preview as student" in the lesson editor (the student renderer lives in the other app).
- Changing the quiz rule that leaving submits the exam (product decision).
- Any backend change.

## Suggested order and commits

One commit per package, message `feat(student): A1 i18n for student pages`, etc. Order: A1, A2, C1, C2, C3, A3, A4, A5, A6, A7, A8, A9, B1, B3, B2, B4, B5, B6, B7, B8, B9. B3 comes before B2 because B2's confirm flow can use toasts.
