# Spec: lesson protection, question bank fixes, question images, upload limit, student cap

Audience: implementing agent (Sonnet). Read this whole file before editing anything.

## Ground rules

- Repo: `E:\LearnFlow`. Three apps:
  - `backend/`: Express + Drizzle + Postgres + MinIO.
  - `teachers-saas-dashboard/`: teacher (admin) Next.js app.
  - `teachers-saas/`: student Next.js app.
- **The working tree has uncommitted edits.** They are in `backend/src/models/users.js`, `backend/src/services/auth_service/*`, `backend/src/routes/auth.routes.js`, `backend/src/middleware/authMiddleware.js`, `backend/src/utils/authHelpers.js` and several dashboard files. Build on them. Never revert, overwrite or "clean up" them. Never run `git checkout`/`git stash`/`git reset`.
- Use the knowledge graph first (see `CLAUDE.md`): `graphify def NAME`, `graphify callers NAME`, `graphify outline FILE`. Read raw files only at the lines it points to.
- Schema changes: edit the Drizzle models, then run `npm run db:push` in `backend/`. There is no migrations folder.
- Every new backend error code needs a key in **both** `teachers-saas-dashboard/src/i18n/dictionaries/en.json` and `ar.json`. It goes next to the existing `QUESTION_IN_USE` key, around line 470. Do the same in the `teachers-saas` dictionaries when the student app can show that error.
- New user-visible strings go through the existing i18n dictionaries (en + ar). Never hardcode English in components.
- Reuse existing components and helpers. Add no new dependencies.
- After all code changes, run `graphify update .` from the repo root.
- Do not commit. The user commits.

Implement the parts in this order: 2, 4, 3, 5, 1. Parts 3 and 4 share the upload helper.

---

## Part 1: Lesson page protection (student app only)

### Decision already made

The user chose deterrents only: **no watermark and no blur on focus loss.** A browser cannot really stop screenshots, screen recording or DevTools. This part only makes them harder for casual users. Do not claim more than that in code comments or UI text.

### Scope

Only the student lesson page:
- `teachers-saas/src/feature/student/student_lesson_page/page/page.tsx`
- its children `components/LessonContent.tsx` and `components/LessonQuiz.tsx`

Do not apply this site-wide or to the teacher dashboard.

### Implementation

Create one hook: `teachers-saas/src/core/hooks/useContentProtection.ts`. Put it in the `core/hooks` folder if that folder exists; otherwise use the nearest existing hooks folder in `teachers-saas/src/core`. Call it once from the lesson page component. The hook adds listeners on mount and removes them on unmount:

1. `contextmenu` on `document`: call `preventDefault()`.
2. `keydown` on `window`, with `capture: true`: call `preventDefault()` and `stopPropagation()` for each of these:
   - `F12`
   - Ctrl+Shift+`I` / `J` / `C`, and Cmd+Option+`I` / `J` / `C` on Mac. Match on `e.key.toLowerCase()`, and also on `e.code` (`KeyI`, `KeyJ`, `KeyC`).
   - Ctrl/Cmd+`U` (view source), Ctrl/Cmd+`S` (save), Ctrl/Cmd+`P` (print)
   - `PrintScreen`
3. `keyup` on `window` for `PrintScreen`. Browsers often report this key only on keyup. On keyup, call `navigator.clipboard.writeText("")` inside a `try/catch`, and ignore any rejection. This overwrites the captured image in browsers that allow it.
4. `copy` and `cut` on `document`: call `preventDefault()`. This blocks copying of lesson text.
5. `dragstart` on `document`: call `preventDefault()`. This blocks dragging images and videos out of the page.
6. A `beforeprint` listener is not needed, because Ctrl+P is blocked. Add a CSS rule instead: `@media print { .lesson-protected { display: none !important; } }`. Put it in the student app's `globals.css`, next to the existing rules.

Items 4–6 and the list below are additions beyond the user's key list. They support the same goal. Keep them unless the user removed them before you start:
- Add `className="lesson-protected select-none"` to the lesson page's root element. `select-none` is Tailwind's `user-select: none`. Inputs inside `LessonQuiz` must stay usable. If any `<input>`/`<textarea>` exists there, give it `select-text`.
- In `LessonContent.tsx`, on the `<video>` used for MinIO videos (around line 52): add `controlsList="nodownload noremoteplayback"`, `disablePictureInPicture` and `onContextMenu={(e) => e.preventDefault()}`.
- On `<img>` in the same file (around line 49): add `draggable={false}`.
- YouTube iframes cannot be protected. Leave them unchanged.

### Acceptance

- On a student lesson page, right-click, F12, Ctrl+Shift+I/J/C, Ctrl+U, Ctrl+S and Ctrl+P do nothing.
- Text cannot be selected or copied. Quiz answers can still be typed and chosen.
- On every other student page, these keys and right-click work as normal. The listeners must be removed on unmount: navigate away and test.
- MinIO video controls show no download button.

---

## Part 2: Question bank bugs

### Root cause (verified against the live DB)

**Bug A: the "Used in" counter is always 0.** In `backend/src/services/question_service/question.js`, `listQuestions` builds a correlated subquery with `${questions.id}`. In a single-table select, Drizzle prints column names without the table name. The generated SQL is:

```sql
(select count(*) from "quiz_questions" where "question_id" = "id")
```

Inside the subquery, `"id"` resolves to `quiz_questions.id`, not `questions.id`, so the count is always 0. This was confirmed with `.toSQL()`.

**Bug B: no question can be deleted.** The teacher deleted courses. `deleteCourse` in `backend/src/services/course_service/course.js:236` only soft-deletes the course: it sets `deleted_at`. The course's quizzes and homeworks stay in the DB. They are invisible in the UI and still link to bank questions through `quiz_questions`/`homework_questions`. The DB currently holds 9 quizzes and 9 homeworks, all in 3 soft-deleted courses. `getUsage()` correctly counts these leftover links, so `deleteQuestion` throws `QUESTION_IN_USE`. The leftovers cannot be deleted from the UI either: `deleteAssessment` calls `findActiveCourseOrThrow`. No course-restore feature exists.

### Decision already made

The user chose **purge on course delete**:
- The rule "a question used by a quiz or homework cannot be deleted" stays as it is.
- Deleting a course now also hard-deletes that course's quizzes and homeworks.
- A one-time cleanup removes the 18 existing leftovers.

### Changes

1. **Fix the counter** in `listQuestions` (`question.js`, the `usageCount` field around line 68). Qualify the outer column explicitly so the subquery can never pick up the inner `id`:

   ```js
   usageCount: sql`(
     (select count(*) from ${quizQuestions} qq where qq.question_id = "questions"."id") +
     (select count(*) from ${homeworkQuestions} hq where hq.question_id = "questions"."id")
   )::int`,
   ```

   Verify it: temporarily build the same select without `.limit/.offset` execution, call `.toSQL().sql` on it, and print it (for example, a temporary `console.log` in `listQuestions`). The printed SQL must contain `"questions"."id"` inside both subqueries. Remove the log afterwards. Then check the real list endpoint returns a nonzero count for a used question.

2. **Purge on course delete.** In `deleteCourse` (`course.js:236`), inside the existing transaction, before the soft-delete `update`:
   - `tx.delete(quizzes).where(eq(quizzes.courseId, courseId))`
   - `tx.delete(homeworks).where(eq(homeworks.courseId, courseId))`

   FK cascades (verified in the DB, all `ON DELETE CASCADE`) then remove the pivots, attempts and answers. Keep the course row itself soft-deleted. Keep the existing audit log entry, and append to its `notes` how many quizzes and homeworks were removed (use `.returning({ id })` lengths). Lessons are unchanged.

3. **One-time cleanup script.** Create `backend/src/scripts/purgeDeletedCourseAssessments.js`. It hard-deletes every quiz and homework whose course has `deleted_at IS NOT NULL`, in one transaction, and logs the counts. Copy the structure, `require`s and `pool.end()` handling of `backend/src/scripts/wipeContent.js`, including its `--yes` guard. Add `"db:purge-deleted-assessments": "node src/scripts/purgeDeletedCourseAssessments.js --yes"` to `backend/package.json` scripts. **Do not run it.** The user runs it.

4. `getUsage()` and `deleteQuestion()` stay as they are. `QUESTION_IN_USE` stays.

### Acceptance

- The bank shows a correct "Used in" count for a question that a live quiz or homework uses (create one to test).
- Deleting a question used by a live assessment still returns `QUESTION_IN_USE`.
- After the user runs the cleanup script, questions that only deleted courses used show 0 and can be deleted.
- Deleting a course removes its quizzes and homeworks, and their counts drop in the bank.

---

## Part 3: Question images (stem + each MCQ choice)

### Decision already made

- Optional image on the question stem.
- Optional image on each MCQ choice.
- Bank questions only. Lesson mini-quiz is out of scope.
- Choice text stays required. `correctAnswer` keeps matching choice text exactly as now, so grading is unchanged.

### Data model

In `backend/src/models/questions.js` add:

```js
imageKey: text("image_key"),            // MinIO key of the stem image, null = none
choiceImages: jsonb("choice_images"),   // array parallel to `choices`: (string|null)[], null = none
```

Then run `npm run db:push`.

`choiceImages` is a parallel array, so the existing `choices: string[]` format and the `correctAnswer` matching stay as they are. Do not change `choices` to objects.

### Backend

1. `backend/src/validators/question_validator/question.schema.js`:
   - Add to `baseShape`:
     - `imageKey: z.string().trim().max(500).nullable().optional()`
     - `choiceImages: z.array(z.string().trim().max(500).nullable()).nullable().optional()`
   - In `refineQuestion`:
     - If `choiceImages` is non-null, the type must be `mcq` and `choiceImages.length` must equal `choices.length`. Otherwise call `issue("choiceImages", ...)`.
     - Every non-null key must start with `questions/` and must not contain `..`. This stops a question from pointing at another folder's files.
   - Add both fields to `updateQuestionSchema` as optional.
2. `question.js`:
   - `normalize()` returns a fixed object and **silently drops unknown fields**. Add `imageKey: q.imageKey || null` to every branch. Add `choiceImages` to the `mcq` branch only (blank strings become null; an all-null array becomes `null`). Non-mcq types get `choiceImages: null`.
   - `updateQuestion` merge: add `imageKey` and `choiceImages` with the same "re-sent, else type-changed ? null : existing" rule used for `choices`. If `choices` is re-sent and `choiceImages` is not, set `choiceImages` to null. The old array may no longer line up.
   - `listQuestions` select: add `imageKey` and `choiceImages`.
3. `backend/src/services/assessment_service/assessment.js`, `loadQuestions` (around line 47): add `imageKey: questions.imageKey` and `choiceImages: questions.choiceImages` to the explicit select. Check every other place in that file that maps questions for students or for grading (around lines 518, 621 and 684). The new fields must pass through. Only `correctAnswer` is stripped for students.
4. Grep the backend for every other explicit `select({...})` over `questions` (statistics service, seeds). Add the fields where the question is shown to a user.
5. File upload: add `"questions"` to the `folder` enum in `backend/src/validators/file_validator/file.schema.js`. Question images use Part 4's size check with their own cap: **5 MB**, `contentType` must start with `image/`. Enforce this in the backend (see Part 4).
6. Update `backend/src/swagger/questions.swagger.js` and `schemas.js` with the two new fields.

### Dashboard (teacher)

1. `teachers-saas-dashboard/src/feature/admin/admin_lesson_page/services/lessonPageService.ts`: `uploadFileToMinio` hardcodes `folder: "lessons"`. Add an optional `folder` parameter that defaults to `"lessons"`, so existing callers stay unchanged.
2. `admin_questions/services/questionService.ts`: add `imageKey?: string | null` and `choiceImages?: (string | null)[] | null` to `BankQuestion` and `QuestionPayload`. Add the same fields to the question type in `core/models/types.ts` if one is there.
3. `admin_questions/components/QuestionFormModal.tsx`:
   - A "Add picture" control under the question text. Use a hidden `<input type="file" accept="image/*">` with a styled label, like the lesson editor's file input. It shows a thumbnail, upload progress, and a remove button.
   - For MCQ, a small image button per choice, with the same behaviour.
   - Validate on the client before upload: `file.type.startsWith("image/")` and `file.size <= 5 * 1024 * 1024`. Otherwise show an i18n error.
   - Upload with `uploadFileToMinio(file, onProgress, "questions")`.
   - Adding, removing or reordering choices must keep `choiceImages` aligned. Splice it in the same handlers.
   - Removing an image sets the key to null. It does not delete the MinIO object.
   - The existing `useModalDirty` / unsaved guard must notice image changes.
4. One small shared component, `core/components/QuestionImage.tsx` in each app (dashboard and student). It takes a `fileKey`, fetches a presigned URL with the existing download-url helper (`requestDownloadUrl` in the dashboard, the `lessonService.ts:54` helper in the student app), shows the shimmer skeleton while loading, and renders `<img>` with `alt`, `loading="lazy"` and `object-contain`. Follow the pattern of the student `Media` component in `LessonContent.tsx`. Presigned URLs last 15 minutes. On `onError`, refetch once.
5. Render the stem image and choice images in:
   - `AdminQuestionsTab.tsx` (small thumbnail in the row)
   - `admin_assessment/components/QuestionPickerModal.tsx`
   - `AssessmentQuestionsSection.tsx`
   - `admin_assessment/page/GradingPage.tsx`

### Student app

1. `teachers-saas/src/feature/student/student_home/services/assessmentService.ts`: add the two fields to the question type.
2. `teachers-saas/src/feature/student/student_assessment/page/AssessmentPage.tsx`:
   - Show the stem image under the question text.
   - Show each choice's image next to its label, inside the clickable choice, so clicking the image selects the choice.
   - Show the same images in any results/review view in that page.

### Acceptance

- The teacher creates an MCQ with a stem image and images on 2 of its 4 choices. Edit and reload: the images stay on the right choices.
- Removing a choice shifts its image away with it.
- Changing the type from MCQ to essay clears `choiceImages`.
- The student sees all images in the quiz/homework attempt and can select a choice by clicking its image.
- The grading page shows the images.
- A 6 MB image or a PDF is rejected for a question, on both client and server.
- Grading of existing questions is unchanged.

---

## Part 4: Lesson upload limit of 20 MB

### Current behaviour

`POST /files/upload-url` (`backend/src/routes/file.routes.js`) returns a presigned MinIO PUT URL. The browser then uploads directly to MinIO (`lessonPageService.ts`, `putWithProgress`). Nothing checks the size anywhere.

### Changes

1. `file.schema.js` `uploadUrlSchema`: add a required `fileSize: z.number().int().positive()`. Add a `superRefine`:
   - `folder` `lessons` / `materials` / `homework`: max `20 * 1024 * 1024` bytes.
   - `folder` `questions`: max `5 * 1024 * 1024` bytes, and `contentType` must start with `image/`.
   - Over the limit: `code: "custom"`, message "File is too large".

   Check what `validate` middleware returns for zod issues. If a distinct error code is needed, throw `new AppError("FILE_TOO_LARGE", "...", 413)` from the service instead, and put the size map in the service. Pick whichever matches how `validate` reports errors; the dashboard must show a clear localized message either way.
2. `file.js` `generateUploadUrl` and `config/s3.js` `createPresignedUploadUrl`: pass `fileSize` through and set `ContentLength: fileSize` on the `PutObjectCommand`, so the signature binds the length. **Verify this works; do not assume it.** With MinIO running, request a URL for `fileSize: 1000` and then PUT a 2000-byte body with curl. Expect a 4xx. If MinIO accepts it, first try passing `signableHeaders: new Set(["content-length"])` in the `getSignedUrl` options, and re-run the curl test (the v3 presigner may not sign the length by default). If MinIO still accepts the PUT, switch to a presigned POST with a `content-length-range` condition (`@aws-sdk/s3-presigned-post`, if it is already installed; check `backend/package.json`). If it is not installed, leave the client-side check plus the request-time check, and say so in your final report.
3. Dashboard `lessonPageService.ts`:
   - `requestUploadUrl` sends `fileSize: file.size`.
   - Export `MAX_LESSON_FILE_BYTES = 20 * 1024 * 1024`.
4. `LessonEditor.tsx` `handleFileUpload` (around line 224): before the upload, if `file.size > MAX_LESSON_FILE_BYTES`, show the error through the existing `setError` with an i18n string such as "File is larger than 20 MB." Reset the input, and do not upload. Also show "Max 20 MB" helper text next to the file input (around line 508), using the existing `formatSize` style.
5. Add i18n keys (en + ar) for the new message and for `FILE_TOO_LARGE`, if that code is used.

Files already uploaded are not affected.

### Acceptance

- A 25 MB file in the lesson editor is rejected immediately with a clear message, and no request is sent.
- A direct API call to `/files/upload-url` with `fileSize: 25 * 1024 * 1024` is rejected.
- A 19 MB file uploads normally, and the progress bar still works.

---

## Part 5: `students_max_number` (cap on student accounts)

### Decision already made

- A new single-row settings table holds the value. The user edits it only in the DB.
- No API, UI, swagger entry or response field may expose or change it. The only visible effect is the error when the cap is reached.
- NULL means unlimited.
- The count covers all students with `deleted_at IS NULL`. Blocked students count.

### Changes

1. New model `backend/src/models/app_settings.js`:

   ```js
   const appSettings = pgTable("app_settings", {
     id: integer("id").primaryKey().default(1),           // single row, always id = 1
     studentsMaxNumber: integer("students_max_number"),   // null = unlimited; edited directly in DB only
     updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
   });
   ```

   Add a check constraint `id = 1` if the installed Drizzle version supports `check()` in `pg-core`. Export the model from `backend/src/models/index.js`. Run `npm run db:push`.
2. Seed the row. In `backend/src/scripts/seed.js`, insert `{ id: 1, studentsMaxNumber: null }` with `onConflictDoNothing()`. Give the user one SQL line to run on the existing DB, and put it in the final report:

   ```sql
   insert into app_settings (id, students_max_number) values (1, null) on conflict do nothing;
   ```

   The code must also work if the row is missing; treat a missing row as unlimited.
3. Enforce in `registerUser` (`backend/src/services/auth_service/signup.js`). **This file has uncommitted edits; edit around them.** When `payload.role === "student"`, inside the existing `db.transaction`, before the `insert(users)`:
   - `select ... from app_settings where id = 1 for update`. The lock serializes concurrent signups so two requests cannot both pass at cap - 1.
   - If `studentsMaxNumber` is non-null, count `users` where `role = 'student'` and `deleted_at is null`.
   - If `count >= studentsMaxNumber`, throw `new AppError("STUDENT_LIMIT_REACHED", "The maximum number of students has been reached.", 403)`.
   - If the settings row is missing, skip the lock and the check.

   This covers teacher-created students and any self-signup path, because both go through `registerUser`. Grep for any other `insert(users)` with role student (seed scripts excluded). If one exists, apply the same check there.
4. Check whether any path brings a soft-deleted student back (sets `deleted_at` to null). If one exists, apply the same check there. Unblocking does not change the count, so it needs no check.
5. i18n: add `STUDENT_LIMIT_REACHED` to the dashboard `en.json` and `ar.json`. Suggested wording: "You have reached the maximum number of students for your plan. Contact support to increase it." Add it to the student app dictionaries too, if students can self-sign-up there.
6. Do not add the field to any zod schema, controller response, swagger doc, or the settings tab.

### Acceptance

- With `students_max_number = 2` and 2 non-deleted students, creating a third student from the dashboard shows the localized limit error, and no user row is created.
- Deleting a student frees a slot.
- Blocked students still count.
- With NULL, or with no row, there is no limit.
- `grep -ri "studentsMaxNumber\|students_max_number"` finds only the model, the seed script and the signup service. It finds nothing in routes, validators, swagger or frontend.

---

## Final checks (run all, report results)

1. Run `npm run lint` (or the configured lint/type-check) in `teachers-saas-dashboard/` and `teachers-saas/`. In `backend/`, start the dev server in the background, call the health route, then stop the server.
2. Run every Acceptance list above. For anything you could not check (for example, MinIO not running), say exactly which item and why.
3. `graphify update .` from the repo root.
4. Final report must include:
   - files changed
   - the SQL line for `app_settings`
   - the command `npm run db:purge-deleted-assessments`, for the user to run
   - the result of the MinIO `ContentLength` test
