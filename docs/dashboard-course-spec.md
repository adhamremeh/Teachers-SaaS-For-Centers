# Dashboard Modals + Course Page Spec — `teachers-saas-dashboard`

Implementation spec for an agent. It builds on `docs/ui-ux-spec.md`, `docs/student-alive-spec.md` and `docs/dashboard-alive-spec.md`, which are all implemented. Work package by package, in the order of the last section.

Decisions already made by the user (do not change them):
- Course page uses a **two-column layout** on desktop: course header on top, lessons in a wide main column, enrolled students in a side column.
- Lesson cards stay **one lesson per row** (improved list rows, not a grid).
- The enroll popup lets the teacher **pick several students at once**.
- Extras: **confirm before unenroll**, **search the enrolled students**, **course stats chips in the course header**.

---

## 0. Ground rules

The rules in `docs/ui-ux-spec.md` section 0 and `docs/dashboard-alive-spec.md` section 0 apply:
- graphify first (`graphify def/callers/outline/query`), `graphify update .` after changes
- no new npm dependencies, **no backend changes**
- every string in both `src/i18n/dictionaries/en.json` and `ar.json`
- `dark:` variants and logical RTL utilities (`ms-/me-/ps-/pe-/start-/end-`, `rtl:rotate-180` on direction icons)
- reduced motion respected for any animation
- `npx tsc --noEmit` and `npm run lint` after each package (lint must not go above the current baseline)
- **do not commit**, switch no branch, never revert or reformat unrelated lines (the checkout holds the user's uncommitted work)
- **responsive at 375, 768, 1024, 1280 and 1536px**, LTR and RTL, light and dark: no horizontal page scroll, touch targets ≥ 40×40px below `md`, names use `min-w-0` + `truncate`

---

## M1. Modals always on top of everything (all dashboard tabs)

**Problem:** `src/core/components/AdminModal.tsx` renders its `fixed inset-0 z-50` overlay inline, inside the page tree. On the admin tabs the page content is wrapped in `<div key={selectedValue} className="rise-in …">` (`feature/admin/admin_home/page/AdminHomePage.tsx:43`). An element with a transform/opacity animation (fill mode `both`) becomes a containing block and a stacking context. So the "Add new" popups are positioned against that wrapper instead of the viewport, and the sticky header (`header.tsx:164`, `z-30`) can sit above them. Any future card with `transform`, `filter` or `backdrop-blur` around a modal would cause the same bug.

**Do:**
1. In `AdminModal.tsx`, render the overlay through a portal: `createPortal(<overlay…/>, document.body)` from `react-dom`. Guard for SSR: only portal after mount (e.g. a `mounted` state set in `useEffect`, or `typeof document !== "undefined"`), return `null` before that.
2. Keep everything else in the component unchanged: focus trap, focus restore, body-scroll lock, `dirty` confirm bar, `ModalDirtyContext`, `useModalDirty`. Context still works through a portal; do not move the provider.
3. Layering stays: header `z-30` < modal `z-50` < toast `z-[60]`. Do not change the header or toast.
4. Stacked modals: when one `AdminModal` opens while another is open (for example the unsaved-changes guard from `useUnsavedChangesGuard.tsx`), **Escape must close only the topmost one**. Keep a module-level stack of open modal ids; in the `keydown` handler, act only if this modal is the top of the stack. Push on open, remove on close/unmount. Body overflow must be restored only when the last modal closes.
5. On phones the panel must never be cut off: keep `max-h-[90vh]`, and make sure the body scrolls (`overflow-y-auto`, already there) while the title bar and the confirm bar stay visible. Use `max-h-[90dvh]` with `max-h-[90vh]` as fallback so the mobile browser bar does not hide the bottom.
6. Check every user of `AdminModal` (`graphify callers AdminModal`): `AdminCoursesTab`, `AdminStudentsTab`, `AdminQuestionsTab`, `AdminAssessmentsTab`, `AssessmentFormModal`, `QuestionPickerModal`, `QuestionFormModal`, `CourseDetailsSection`, `CourseLessonsSection`, `CourseEnrollmentsSection`, `settings/AssistantsSection`, `settings/LevelsSection`, `useUnsavedChangesGuard`. None of them should need changes; if one renders its own `fixed` overlay without `AdminModal`, move it to `AdminModal`.

**Accept:**
- On every admin tab, opening "Add …" while the page is scrolled shows the dimmed overlay over the **whole viewport, including the header**, with the panel centred in the viewport.
- Opening it during the tab's rise-in animation (switch tab, click Add at once) still covers the header.
- Escape with two modals open closes only the top one; the page stays scroll-locked until the last one closes.
- Focus is trapped in the top modal and returns to the opener on close.
- Responsive: at 375×667 a long form (Add student, Add assessment) scrolls inside the panel; its buttons are reachable.

---

## M2. Course page: two-column layout + header stats chips

**Files:** `feature/admin/admin_course_page/page/page.tsx`, `components/CourseDetailsSection.tsx`, `CourseLessonsSection.tsx`, `CourseEnrollmentsSection.tsx`.

**Layout:**
1. Widen the page container from `max-w-6xl` to `max-w-7xl`.
2. Order: back link, then `CourseDetailsSection` (full width), then a grid:
   ```
   grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px] lg:items-start
   ```
   - main column: `CourseLessonsSection`
   - side column: `CourseEnrollmentsSection`
3. Below `lg` everything stacks: header, lessons, students.
4. On `lg+` the side column is `lg:sticky lg:top-20` (below the sticky header) with the student list inside it scrolling on its own: `lg:max-h-[calc(100dvh-6rem)]` and the list area `overflow-y-auto`. The banner and search box in the side column stay visible while its list scrolls.
5. The side column is narrow, so the enrolled-students list there is **one column** (remove its `md:grid-cols-2`), with compact rows (see M4).

**Header stats chips (extra):**
1. `CourseDetailsSection` gets an optional prop `stats?: { lessons: number; visibleLessons: number; students: number }`.
2. The page owns that state. `CourseLessonsSection` gets `onLessonsChange?: (lessons: Lesson[]) => void` and calls it whenever its `lessons` state changes (load, create, delete, visibility toggle). `CourseEnrollmentsSection` gets `onCountChange?: (count: number) => void`, called whenever `enrolled` changes. No extra requests.
3. Under the course description, show a wrapping row of chips (`flex flex-wrap gap-2`), each with an icon and a `bidi-numeric` number:
   - lessons: `Video` icon, "{n} lessons"
   - visible: `Eye` icon, "{visible} visible", plus `EyeOff` "{hidden} hidden" only when hidden > 0
   - students: `Users` icon, "{n} students"
   Use the course colour from `core/utils/courseColor.ts` (`chipBg chipText darkChipBg darkChipText`) for the chips, and its `from`/`to` gradient for the course icon tile (replacing the plain `bg-primary`). While a count is unknown (`stats` undefined or the section still loading), show a small `shimmer` placeholder instead of the number.
4. Header layout on phones: the Edit button goes under the title block at full width (`w-full sm:w-auto`), the chips wrap.

**Accept:**
- At 1280px+: lessons on the start side, students on the end side (in RTL the sides swap automatically through the grid). Scrolling a long lesson list keeps the students column in view; a long student list scrolls inside its column.
- At 768px and 375px: single column, no horizontal scroll, the Edit button does not overlap the title.
- Creating, deleting or hiding a lesson and enrolling/unenrolling a student update the chips without reload.

---

## M3. Lesson rows (improved list rows)

**File:** `feature/admin/admin_home/components/cards/LessonCard.tsx` (only used by `CourseLessonsSection` today; confirm with `graphify callers LessonCard`). Keep its props backwards-compatible; add `courseId?: string`.

**Content counts helper:** create `feature/admin/admin_course_page/utils/lessonContent.ts`:
```ts
export type LessonContentCounts = { videos: number; files: number; other: number; materials: number; quiz: number };
export function lessonContentCounts(lesson: Lesson): LessonContentCounts
```
- Walk `lesson.sections` recursively (including `subsections`). `section.content` can be a single `LessonContentItem`, an array of them, or a string (a string counts as `other`).
- `video` counts as videos; `file` and `material` as files; every other type (`summary`, `image`, `audio`, `link`, `richText`) as `other`.
- `materials` = total length of all `section.materials` arrays.
- `quiz` = `lesson.miniQuiz?.length ?? 0`. The teacher's `GET /courses/:id/lessons` already returns full `sections` and `miniQuiz` (backend `lesson.js` `listCourseLessons`, teacher branch), so no new request.
- Add a small `lessonContent.check.ts` with `node:assert` cases (object content, array content, string content, nested subsections, missing sections), same style as `assessmentPhase.check.ts`.

**Row design (one lesson per row):**
```
[#3 tile] Lesson name (truncate)                     [visibility switch] [Manage →] [🗑]
          ▶ 2 videos · 📄 3 files · ❓ 5 questions · Updated 12 Mar
```
1. Number tile: `h-11 w-11` with the course gradient (`courseColor(courseId)`), falling back to the current primary gradient when `courseId` is missing.
2. Name: `text-base font-extrabold`, `truncate`, and the whole name is a link to the lesson editor (same href as Manage), so the row has a big click target.
3. Meta line: only non-zero counts, each with an icon (`PlayCircle`, `FileText`, `CircleHelp`, `Layers` for sections). When every count is 0, show a muted "Empty lesson — add content" hint in amber (`text-amber-700 dark:text-amber-300`) instead. Add the last update date (`updatedAt`) formatted with `toLocaleDateString(locale)` when present.
4. Hidden lessons: the row gets `opacity-70` on the text block plus a small "Hidden" chip with `EyeOff`, so hidden lessons stand out without reading the switch.
5. Actions on the end: `VisibilitySwitch` (existing), Manage link (existing style), Delete icon button (existing). Keep the existing delete-confirm modal.
6. Responsive:
   - `sm+`: one row, actions on the end.
   - below `sm`: name and meta first, then an actions bar with a top border: the switch on the start, Delete and Manage on the end. Manage grows (`flex-1`) so it is an easy tap target. No action is hidden.
7. List spacing: `flex flex-col gap-2.5`. Keep `hover:border-primary/35 hover:shadow-md`; drop the `hover:-translate-y-0.5` on the row (rows in a list should not jump).
8. Lessons section banner: show the lesson count in a `StatusBadge` like the students banner does.

**Accept:**
- Counts match the lesson editor content for at least one lesson with a video, one with files, one with a mini quiz, and one empty lesson.
- `node` runs `lessonContent.check.ts` without assertion errors (same command style as `assessmentPhase.check.ts`).
- Responsive: at 375px no element overflows, long Arabic lesson names truncate, all three actions are tappable.

---

## M4. Enrolled students column: search + confirm unenroll

**File:** `CourseEnrollmentsSection.tsx`.

1. **Search enrolled students (extra):** a search input under the banner (reuse the input style from `core/components/SearchFilterBar.tsx`, or the component itself without filters). Filter `enrolled` client-side by name or phone, case-insensitive, trimmed; Arabic text compares as-is. Show "{shown} of {total}" when a filter is active, and an empty message ("No students match your search") with a "Clear search" button when nothing matches. Only show the search box when there are more than 5 enrolled students.
2. **Compact rows** for the side column: avatar letter, name (`truncate`), level chip, phone on a second line, enrolled date (`toLocaleDateString(locale)`, not the hard-coded `"en-US"`). Unenroll becomes an icon button (`UserMinus`, `aria-label` "Unenroll {name}") at the end, `h-10 w-10` below `md`.
3. **Confirm before unenroll (extra):** clicking Unenroll opens an `AdminModal` (`max-w-md`): "Remove {name} from {course}? They lose access to this course's lessons and assessments. Their past submissions are kept." with Cancel and a red "Unenroll" button that shows a spinner while working. The course name comes from the page (pass it down from the details data, or fall back to the generic text without the name). Before writing "past submissions are kept", check the backend unenroll path (`graphify query "unenroll student from course"`); if it deletes submissions, change the sentence to say so instead.
4. Errors from unenroll go to `toast.error`, not the section error banner.

**Accept:**
- Search narrows the list as you type; clearing restores it.
- Unenroll always asks first; Cancel and Escape do nothing; confirm removes the student and updates the header chip.
- Responsive: at 1280px the column is 360–400px wide with no wrapping buttons; at 375px rows are full width.

---

## M5. Enroll popup: search by name, enroll several at once

**Files:** `CourseEnrollmentsSection.tsx`, `services/coursePageService.ts`. Consider moving the popup into its own `components/EnrollStudentsModal.tsx` to keep the section short.

**Current problems:** the popup is a plain `<select>` of `GET /students?limit=100`, fetched on page load. Students past the first 100 can never be enrolled, and a long select is hard to search.

**Data:** the backend already supports `GET /students?search=&page=&limit=` (max `limit` 100; `search` matches name, email or phone with `ILIKE`; response `meta: { page, limit, total, totalPages }`). There is no "not enrolled in this course" filter, so exclude already-enrolled students client-side using the `enrolled` ids.

**Do:**
1. Service: replace `fetchAllStudentsForEnroll()` with
   `searchStudentsForEnroll({ search, page }: { search: string; page: number })` calling `/students?limit=20&page=${page}${search ? `&search=${encodeURIComponent(search)}` : ""}`. Remove the old call from `loadData` so the page no longer loads all students up front.
2. Popup layout (`AdminModal`, `maxWidthClass="max-w-lg"`):
   - **Search input** at the top, `data-autofocus` (AdminModal focuses it on open), placeholder "Search by name or phone…", a clear (X) button when not empty.
   - **Results list** under it, `max-h-[50dvh] overflow-y-auto`, each row a `<label>` with a checkbox, avatar letter, name (`truncate`), phone and level chip. The whole row is clickable (min height 48px). Already-enrolled students are left out.
   - **Selected chips** above the list when anything is selected: each chip shows the name with an X to unselect; selections survive new searches (keep a `Map<id, Student>`).
   - **Footer:** "{n} selected" on the start, Cancel and "Enroll {n} students" (disabled at 0) on the end.
3. Search behaviour:
   - Debounce the query 300 ms with the existing `core/hooks/useDebounced.ts`.
   - Search runs on open with an empty query (first page of students).
   - Ignore out-of-order responses (keep a request counter; drop a response that is not the latest).
   - Loading: 4 `shimmer` placeholder rows on the first page, a small spinner at the bottom when loading more.
   - "Load more" button at the end of the list when `meta.page < meta.totalPages`; it appends the next page.
   - Empty result: "No students found for "{query}"". All results already enrolled: "All matching students are already enrolled".
   - Highlight the matched part of the name with `<mark>` styled `bg-amber-100 dark:bg-amber-900/50 rounded px-0.5` (plain substring match, case-insensitive; render as text nodes, never `dangerouslySetInnerHTML`).
4. Keyboard: Arrow Up/Down moves between result rows from the search box, Space toggles the focused row, Enter in the search box with exactly one result selects it. Tab order: search, chips, list, footer buttons.
5. Enrolling: call `enrollStudentToCourse` for each selected id **one at a time** (sequential, to keep the backend calm), showing "Enrolling 2 of 5…" on the button. Then:
   - all succeed: close, `toast.success("{n} students enrolled")`, reload enrollments
   - some fail: keep the popup open, remove the succeeded ones from the selection, show the failed names with the server message in the popup's error box, reload enrollments in the background
6. The `dirty` prop of `AdminModal` is true while at least one student is selected, so closing asks first (existing behaviour).
7. Reset search, selection and errors every time the popup opens.

**Accept:**
- Typing part of a name or phone finds students beyond the first 100.
- Selecting 3 students across two different searches and pressing Enroll enrolls all 3; the list, the count badge and the header chip update.
- A failed enroll (e.g. student deleted in another tab) shows which one failed, and the others are enrolled.
- Responsive: at 375px the popup fits the screen, the list scrolls inside it, the footer buttons stay visible, chips wrap; in RTL the search icon and clear button sit on the correct sides.

---

## i18n keys to add (both `en.json` and `ar.json`)

Under `admin.lessons` (or the closest existing namespace; check with grep before adding):
- `statsLessons` "{n} lessons", `statsVisible` "{n} visible", `statsHidden` "{n} hidden", `statsStudents` "{n} students"
- `countVideos` "{n} videos", `countFiles` "{n} files", `countQuestions` "{n} questions", `countSections` "{n} sections", `emptyLessonHint` "Empty lesson — add content", `hiddenChip` "Hidden", `updatedOn` "Updated {date}"
- `searchEnrolled` "Search enrolled students…", `shownOfTotal` "{shown} of {total}", `noEnrolledMatch` "No students match your search", `clearSearch` "Clear search"
- `unenrollTitle` "Unenroll student", `unenrollConfirm` "Remove {name} from {course}? …", `unenrollAria` "Unenroll {name}"
- `enrollSearchPlaceholder` "Search by name or phone…", `enrollSelected` "{n} selected", `enrollN` "Enroll {n} students", `enrollProgress` "Enrolling {i} of {n}…", `enrollNoResults` "No students found for \"{q}\"", `enrollAllEnrolled` "All matching students are already enrolled", `loadMore` "Load more", `enrollPartialFail` "Some students could not be enrolled:", `toastEnrolledN` "{n} students enrolled"

Use the placeholder replacement style the dashboard already uses (grep for an existing `{n}` or `{name}` key and copy how it is replaced). Arabic plurals: write a natural Arabic sentence that works for any number (e.g. "عدد الطلاب: {n}") rather than one English-style plural.

---

## Order

1. **M1** modal portal (affects every tab; smallest, do first and check every tab)
2. **M3** lesson rows + `lessonContent` helper and its check
3. **M5** enroll popup
4. **M4** enrolled column search + confirm unenroll
5. **M2** two-column layout + header chips (last, because it wires counts from M3–M5)

## Final report

For each package: done / partly done / skipped, with the reason. List every file changed or created, any deviation from this spec, the result of `tsc`, lint (error count against the baseline) and `lessonContent.check.ts`, and what was not checked in a browser.
