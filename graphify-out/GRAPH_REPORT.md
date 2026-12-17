# Graph Report - LearnFlowForCenters  (2026-12-17)

## Corpus Check
- 314 files · ~131,525 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .example 2, .bat 2)

## Summary
- 1887 nodes · 5175 edges · 91 communities (67 shown, 24 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 235 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `34e14828`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- seed.js
- SecondaryButton
- DB Course Schema
- Spec: lesson protection, question bank fixes, question images, upload limit, student cap
- scripts
- backend/package.json
- authHelpers.js
- promo.js
- run-all.js
- Docker Compose
- HomePage.tsx
- Student App Deps
- Dashboard App Deps
- level.routes.js
- useTranslations
- teachers-saas/src/i18n/use-translations.ts
- LessonEditor.tsx
- seedContent.js
- student.routes.js
- assessment.js
- db.js
- question.js
- auth.routes.js
- assessment.schema.js
- Swagger Docs
- StudentHomeworkTab.tsx
- Dashboard tsconfig
- AdminHomePage.tsx
- Student tsconfig
- Unslop + depth spec (both apps)
- LessonEditor
- file.js
- findActiveCourseOrThrow
- GradedResult.tsx
- statistics.js
- assessment.routes.factory.js
- GradingPage.tsx
- teachers-saas-dashboard/src/app/[locale]/layout.tsx
- LessonEditor.tsx
- teachers-saas-dashboard/src/core/services/api.ts
- teachers-saas-dashboard/eslint.config.mjs
- AdminAssessmentsTab.tsx
- student_assessment/page/AssessmentPage.tsx
- drizzle-orm
- AssessmentProgress.tsx
- UI/UX Improvement Spec — `teachers-saas` (student app) and `teachers-saas-dashboard` (teacher app)
- postcss.config.mjs
- Phase A — Student app (`teachers-saas`)
- AppError
- useTranslations
- teachers-saas-dashboard/src/proxy.ts
- Local test data (created 2026-12-15)
- question.routes.js
- teachers-saas/src/app/[locale]/layout.tsx
- ToastApi
- dev.mjs
- lesson.schema.js
- AssessmentCardProps
- CLAUDE.md
- Props
- teachers-saas-dashboard/next.config.ts
- Props
- student_lesson_page/page/page.tsx
- Page background depth spec (both apps)
- CourseCardProps
- 🚀 Getting Started
- Props
- useToast
- server.js
- teachers-saas-dashboard/README.md
- teachers-saas/README.md
- teachers-saas/AGENTS.md
- teachers-saas-dashboard/AGENTS.md
- adminHomeService.ts
- StudentCardProps
- ThemeToggle
- sendSuccess
- scripts
- useTranslations
- Phase B — Dashboard (`teachers-saas-dashboard`)
- Props
- LessonCardProps
- assessments.swagger.js
- TestRunner
- SearchFilterBarProps
- AdminModalProps

## God Nodes (most connected - your core abstractions)
1. `useTranslations()` - 96 edges
2. `apiFetch()` - 69 edges
3. `useTranslations()` - 68 edges
4. `sendSuccess()` - 65 edges
5. `AppError` - 62 edges
6. `SecondaryButton()` - 43 edges
7. `StatusBadge()` - 36 edges
8. `useToast()` - 36 edges
9. `AdminModal()` - 34 edges
10. `AdminStudentsTab()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `D2. Pending-grading badges on the tab bar` --references--> `fetchPlatformStatistics()`  [INFERRED]
  docs/dashboard-alive-spec.md → teachers-saas-dashboard/src/feature/admin/admin_home/services/adminHomeService.ts
- `A1. i18n for all student pages` --references--> `StudentSection`  [INFERRED]
  docs/ui-ux-spec.md → teachers-saas/src/feature/student/student_home/components/StudentTabBar.tsx
- `P13. Public home page (`feature/home/page/HomePage.tsx`)` --references--> `StatisticsCard()`  [INFERRED]
  docs/student-alive-spec.md → teachers-saas/src/feature/home/components/statisticsCard.tsx
- `Final report` --references--> `buildGradingQueue()`  [INFERRED]
  docs/dashboard-alive-spec.md → teachers-saas-dashboard/src/feature/admin/admin_assessment/services/gradingQueue.ts
- `B1. `AdminModal` accessibility and safe close` --references--> `AdminModal()`  [INFERRED]
  docs/ui-ux-spec.md → teachers-saas-dashboard/src/core/components/AdminModal.tsx

## Import Cycles
- 2-file cycle: `teachers-saas/src/core/services/api.ts -> teachers-saas/src/feature/home/services/loginService.ts -> teachers-saas/src/core/services/api.ts`
- 2-file cycle: `backend/src/models/courses.js -> backend/src/models/users.js -> backend/src/models/courses.js`
- 2-file cycle: `backend/src/models/courses.js -> backend/src/models/homeworks.js -> backend/src/models/courses.js`
- 2-file cycle: `backend/src/models/courses.js -> backend/src/models/lessons.js -> backend/src/models/courses.js`
- 2-file cycle: `backend/src/models/courses.js -> backend/src/models/quizzes.js -> backend/src/models/courses.js`
- 2-file cycle: `backend/src/models/homeworks.js -> backend/src/models/questions.js -> backend/src/models/homeworks.js`
- 2-file cycle: `backend/src/models/homeworks.js -> backend/src/models/users.js -> backend/src/models/homeworks.js`
- 2-file cycle: `backend/src/models/quizzes.js -> backend/src/models/users.js -> backend/src/models/quizzes.js`
- 2-file cycle: `backend/src/models/questions.js -> backend/src/models/quizzes.js -> backend/src/models/questions.js`
- 3-file cycle: `backend/src/models/courses.js -> backend/src/models/homeworks.js -> backend/src/models/users.js -> backend/src/models/courses.js`
- 3-file cycle: `backend/src/models/courses.js -> backend/src/models/quizzes.js -> backend/src/models/users.js -> backend/src/models/courses.js`
- 3-file cycle: `backend/src/models/courses.js -> backend/src/models/users.js -> backend/src/models/homeworks.js -> backend/src/models/courses.js`
- 3-file cycle: `backend/src/models/homeworks.js -> backend/src/models/questions.js -> backend/src/models/users.js -> backend/src/models/homeworks.js`
- 3-file cycle: `backend/src/models/courses.js -> backend/src/models/users.js -> backend/src/models/quizzes.js -> backend/src/models/courses.js`
- 3-file cycle: `backend/src/models/questions.js -> backend/src/models/users.js -> backend/src/models/quizzes.js -> backend/src/models/questions.js`
- 4-file cycle: `backend/src/models/courses.js -> backend/src/models/homeworks.js -> backend/src/models/questions.js -> backend/src/models/users.js -> backend/src/models/courses.js`
- 4-file cycle: `backend/src/models/courses.js -> backend/src/models/quizzes.js -> backend/src/models/questions.js -> backend/src/models/users.js -> backend/src/models/courses.js`
- 4-file cycle: `backend/src/models/courses.js -> backend/src/models/quizzes.js -> backend/src/models/users.js -> backend/src/models/homeworks.js -> backend/src/models/courses.js`
- 4-file cycle: `backend/src/models/homeworks.js -> backend/src/models/questions.js -> backend/src/models/quizzes.js -> backend/src/models/users.js -> backend/src/models/homeworks.js`
- 4-file cycle: `backend/src/models/courses.js -> backend/src/models/homeworks.js -> backend/src/models/users.js -> backend/src/models/quizzes.js -> backend/src/models/courses.js`

## Communities (91 total, 24 thin omitted)

### Community 0 - "seed.js"
Cohesion: 0.11
Nodes (21): bcrypt, buildSections(), { eq, and }, putAsset(), { PutObjectCommand }, seed(), seedAttempt(), seedContent() (+13 more)

### Community 1 - "SecondaryButton"
Cohesion: 0.12
Nodes (29): Dashboard (teacher), ModalDirtyContext, openStack, useModalDirty(), QuestionImage(), useToast(), AssessmentQuestionsSection(), handleSave() (+21 more)

### Community 2 - "DB Course Schema"
Cohesion: 0.06
Nodes (49): courses, coursesRelations, courseStudents, courseStudentsRelations, { pgTable, uuid, varchar, text, timestamp, jsonb, index, uniqueIndex }, { relations }, homeworkAnswers, homeworkAnswersRelations (+41 more)

### Community 3 - "Spec: lesson protection, question bank fixes, question images, upload limit, student cap"
Cohesion: 0.10
Nodes (20): Acceptance, Acceptance, Acceptance, Acceptance, Changes, Current behaviour, Data model, Decision already made (+12 more)

### Community 4 - "scripts"
Cohesion: 0.10
Nodes (20): description, name, private, scripts, build:all, db:push, db:seed, db:studio (+12 more)

### Community 5 - "backend/package.json"
Cohesion: 0.09
Nodes (29): dependencies, @aws-sdk/client-s3@^3.1175.0, @aws-sdk/s3-request-presigner@^3.1175.0, bcryptjs@^3.0.3, cookie-parser@^1.4.7, dotenv@^16.4.7, drizzle-orm@^0.45.4, express@^4.21.2 (+21 more)

### Community 6 - "authHelpers.js"
Cohesion: 0.12
Nodes (27): adminResetPassword(), changePassword(), updateProfile(), getMe(), login(), logout(), printDevTokens(), bcrypt (+19 more)

### Community 7 - "promo.js"
Cohesion: 0.11
Nodes (13): dotenv, fs, path, { chromium }, caption(), card(), { chromium }, fs (+5 more)

### Community 8 - "run-all.js"
Cohesion: 0.13
Nodes (19): runHealthAndSwaggerTests(), runAuthTests(), runCleanupMutationTests(), runStudentsAndCoursesTests(), runLessonsAndFilesTests(), runBlockAndFilterTests(), runStudentStatisticsTests(), runCenterIsolationTests() (+11 more)

### Community 9 - "Docker Compose"
Cohesion: 0.06
Nodes (39): container_name, environment, healthcheck, image, networks, ports, restart, volumes (+31 more)

### Community 10 - "HomePage.tsx"
Cohesion: 0.15
Nodes (17): LocaleHomePage(), LocaleHomePage(), Reveal(), subscribeRM(), useCountUp(), useInView(), useReducedMotion(), Card (+9 more)

### Community 11 - "Student App Deps"
Cohesion: 0.08
Nodes (34): @tailwindcss/postcss, dependencies, lucide-react@^1.48.0, next@16.3.5, react@19.2.8, react-dom@19.2.8, devDependencies, eslint@^9 (+26 more)

### Community 12 - "Dashboard App Deps"
Cohesion: 0.08
Nodes (34): @tailwindcss/turbopack, dependencies, lucide-react@^1.79.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9 (+26 more)

### Community 13 - "level.routes.js"
Cohesion: 0.22
Nodes (11): createLevel(), deleteLevel(), listLevels(), updateLevel(), { Router }, createLevel(), listLevels(), createLevelSchema (+3 more)

### Community 14 - "useTranslations"
Cohesion: 0.09
Nodes (31): AdminCourseRoutePage(), AdminHomeworkRoutePage(), HomeworkRoute(), AdminQuizRoutePage(), QuizRoute(), Footer(), Header(), badge() (+23 more)

### Community 15 - "teachers-saas/src/i18n/use-translations.ts"
Cohesion: 0.17
Nodes (16): useNow(), Level, useLevelLabel(), BUTTON, HomeworkCard(), QuizzesCard(), UI, duration() (+8 more)

### Community 16 - "LessonEditor.tsx"
Cohesion: 0.09
Nodes (36): EmptyState(), EmptyStateProps, NoLessons(), SkeletonListRows(), SectionBanner(), SectionBannerProps, BadgeVariant, DOT_CLASSES (+28 more)

### Community 17 - "seedContent.js"
Cohesion: 0.15
Nodes (8): ATTEMPTS, COURSES, HOMEWORKS, mq(), mqTf(), QUIZZES, T, TF

### Community 18 - "student.routes.js"
Cohesion: 0.20
Nodes (15): blockStudent(), deleteStudent(), getStudent(), listStudents(), unblockStudent(), unlinkStudent(), updateStudent(), updateStudentTeachers() (+7 more)

### Community 19 - "assessment.js"
Cohesion: 0.11
Nodes (47): makeAssessmentController(), answerValues(), attemptStatus(), AUTO_TYPES, blank(), createAssessment(), deadlineOf(), deleteAssessment() (+39 more)

### Community 20 - "db.js"
Cohesion: 0.10
Nodes (11): db, { drizzle }, { Pool }, dotenv, envSchema, parsed, { z }, { eq, isNull } (+3 more)

### Community 21 - "question.js"
Cohesion: 0.15
Nodes (13): createQuestion(), deleteQuestion(), { eq, and, ilike, desc, count, sql }, findQuestionOrThrow(), getUsage(), listQuestions(), normalize(), updateQuestion() (+5 more)

### Community 22 - "auth.routes.js"
Cohesion: 0.12
Nodes (22): zod@^3.24.2, requireStaffOrCenter(), failures, isLocked(), loginRateLimit(), recordFailure(), idParam, { Router } (+14 more)

### Community 23 - "assessment.schema.js"
Cohesion: 0.09
Nodes (19): answersMap, attemptParamSchema, courseIdParamSchema, createHomeworkSchema, createQuizSchema, gradesSchema, homeworkShape, idParamSchema (+11 more)

### Community 24 - "Swagger Docs"
Cohesion: 0.11
Nodes (14): authPaths, coursePaths, filePaths, healthPaths, swaggerSpec, swaggerUi, lessonPaths, levelPaths (+6 more)

### Community 25 - "StudentHomeworkTab.tsx"
Cohesion: 0.09
Nodes (35): EmptyState(), EmptyStateProps, ErrorBox(), AllCaughtUp(), NoHomework(), NoLessons(), NoQuizzes(), NoResults() (+27 more)

### Community 26 - "Dashboard tsconfig"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+11 more)

### Community 27 - "AdminHomePage.tsx"
Cohesion: 0.10
Nodes (29): D13. Shared polish (from the student app), AdminHomeTabPage(), SkeletonCardGrid(), GRADING_CHANGED, PendingGrading, usePendingGrading(), GradeNextButton(), start() (+21 more)

### Community 28 - "Student tsconfig"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 29 - "Unslop + depth spec (both apps)"
Cohesion: 0.12
Nodes (15): 0. Ground rules, 1. Direction (set from the user's "Calm academic" choice — do not stop to ask again), 2. Phase 0 — read before editing, 3. Phase 1 — tokens in `globals.css` (both apps), 4.1 Use 21st as reference only, 4.2 Implement once on the page, 4.3 Surface levels — the rule every component follows, 4.4 Login screen (`teachers-saas-dashboard/src/feature/login/page/page.tsx`) (+7 more)

### Community 30 - "LessonEditor"
Cohesion: 0.06
Nodes (40): 0. Ground rules, Dashboard Modals + Course Page Spec — `teachers-saas-dashboard`, Final report, i18n keys to add (both `en.json` and `ar.json`), M3. Lesson rows (improved list rows), M4. Enrolled students column: search + confirm unenroll, Order, AdminLessonRoutePage() (+32 more)

### Community 31 - "file.js"
Cohesion: 0.15
Nodes (17): createPresignedDownloadUrl(), createPresignedUploadUrl(), ensureBucketExists(), { getSignedUrl }, s3Client, {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  CreateBucketCommand,
}, getDownloadUrl(), getUploadUrl() (+9 more)

### Community 32 - "findActiveCourseOrThrow"
Cohesion: 0.35
Nodes (12): listCourseAssessments(), findActiveCourseOrThrow(), contentTypesOf(), createLesson(), deleteLesson(), { eq, and, asc }, findLessonOrThrow(), getLessonById() (+4 more)

### Community 33 - "GradedResult.tsx"
Cohesion: 0.08
Nodes (27): 0. Ground rules, Final report, M0. Shared motion helpers (do first), Order, P10. Results reveal, P11. Illustrated empty states, P12. Micro-interactions, P13. Public home page (`feature/home/page/HomePage.tsx`) (+19 more)

### Community 34 - "statistics.js"
Cohesion: 0.21
Nodes (14): getCenterStatistics(), getMyStatistics(), getStatistics(), requireCenter(), { Router }, ASSESSMENTS, ATTEMPTS, getAtRiskStudents() (+6 more)

### Community 35 - "assessment.routes.factory.js"
Cohesion: 0.17
Nodes (19): assistantTeachers(), authenticate(), denyCenter(), { eq, and, isNull, asc }, extractToken(), jwt, optionalAuth(), requireStudent() (+11 more)

### Community 36 - "GradingPage.tsx"
Cohesion: 0.17
Nodes (18): D3. Cross-assessment grading queue, AdminHomeworkSubmissionRoutePage(), HomeworkGradingRoute(), AdminQuizSubmissionRoutePage(), QuizGradingRoute(), GradingPage(), finishQueue(), gradeInvalid() (+10 more)

### Community 37 - "teachers-saas-dashboard/src/app/[locale]/layout.tsx"
Cohesion: 0.21
Nodes (9): B3. Unified toast feedback, geistMono, geistSans, LocaleLayout(), metadata, plexArabic, ToastProvider(), getDirection() (+1 more)

### Community 38 - "LessonEditor.tsx"
Cohesion: 0.09
Nodes (37): M1. Modals always on top of everything (all dashboard tabs), M2. Course page: two-column layout + header stats chips, M5. Enroll popup: search by name, enroll several at once, AdminModal(), noopSubscribe(), ConfirmDeleteByName(), PrimaryButton(), PrimaryButtonProps (+29 more)

### Community 39 - "teachers-saas-dashboard/src/core/services/api.ts"
Cohesion: 0.11
Nodes (25): Home(), handleLogout(), API_BASE_URL, useCurrentUser(), ACTIVE_TEACHER_KEY, ApiErrorResponse, ApiSuccessResponse, endSession() (+17 more)

### Community 41 - "AdminAssessmentsTab.tsx"
Cohesion: 0.14
Nodes (25): AssessmentForm(), handleSubmit(), AssessmentFormModal(), AdminAssessment, AdminAssessmentDetail, AssessmentPayload, base(), createAssessment() (+17 more)

### Community 42 - "student_assessment/page/AssessmentPage.tsx"
Cohesion: 0.10
Nodes (30): Student_homework_page(), Student_quiz_page(), API_BASE_URL, apiFetch(), endSession(), SESSION_GONE, disableLeaveGuards(), Guard (+22 more)

### Community 43 - "drizzle-orm"
Cohesion: 0.20
Nodes (8): appSettings, { pgTable, integer, timestamp, check }, { sql }, auditLogs, { pgTable, uuid, varchar, text, timestamp, jsonb, index }, levels, { pgTable, uuid, varchar, integer, timestamp }, drizzle-orm

### Community 44 - "AssessmentProgress.tsx"
Cohesion: 0.06
Nodes (34): 0. Ground rules, D0. Motion groundwork (do first), D10. Inline quick actions, D11. Lesson editor live preview, D2. Pending-grading badges on the tab bar, D5. Statistics tab animations (no visual redesign), D7. Assessment card status timeline + submissions progress, Final report (+26 more)

### Community 45 - "UI/UX Improvement Spec — `teachers-saas` (student app) and `teachers-saas-dashboard` (teacher app)"
Cohesion: 0.22
Nodes (8): 0. Ground rules (apply to every package), C1. Fonts, C2. Reduced motion, C3. Focus visibility, Out of scope (do not do), Phase C — Both apps, Suggested order and commits, UI/UX Improvement Spec — `teachers-saas` (student app) and `teachers-saas-dashboard` (teacher app)

### Community 47 - "Phase A — Student app (`teachers-saas`)"
Cohesion: 0.22
Nodes (9): A1. i18n for all student pages, A3. Quiz / homework taking UX (`AssessmentPage.tsx`), A4. Results view (`ResultCard` in `AssessmentPage.tsx`), A5. Navigation without full reloads, A6. Responsive navigation, A7. Lesson content polish (`LessonContent.tsx`), A8. Small-text sweep, A9. Empty states (student) (+1 more)

### Community 48 - "AppError"
Cohesion: 0.10
Nodes (37): AppError, { ZodError }, assertTeachers(), bcrypt, { eq, and, isNull, count, inArray }, registerUser(), deleteStaff(), { eq, and, isNull, asc, inArray, ne, count, sql } (+29 more)

### Community 49 - "useTranslations"
Cohesion: 0.09
Nodes (31): Student_home_page(), BlockedAccountPopup(), Footer(), FooterProps, HomeFooter(), StudentFooter(), Header(), HeaderProps (+23 more)

### Community 50 - "teachers-saas-dashboard/src/proxy.ts"
Cohesion: 0.33
Nodes (7): defaultLocale, Locale, locales, config, getPreferredLocale(), proxy(), readSession()

### Community 51 - "Local test data (created 2026-12-15)"
Cohesion: 0.40
Nodes (4): Content, Local test data (created 2026-12-15), Student site (http://localhost:3002) — all 3rd Prep, password `student123`, Teacher dashboard (http://localhost:3003)

### Community 52 - "question.routes.js"
Cohesion: 0.22
Nodes (10): getHealth(), createQuestion(), deleteQuestion(), listQuestions(), updateQuestion(), asyncHandler(), { Router }, { Router } (+2 more)

### Community 53 - "teachers-saas/src/app/[locale]/layout.tsx"
Cohesion: 0.16
Nodes (14): geistMono, geistSans, LocaleLayout(), metadata, plexArabic, defaultLocale, getDirection(), isLocale() (+6 more)

### Community 55 - "dev.mjs"
Cohesion: 0.16
Nodes (10): children, composeFile, __dirname, main(), pipeWithPrefix(), rootDir, services, shutdown() (+2 more)

### Community 56 - "lesson.schema.js"
Cohesion: 0.14
Nodes (16): createLesson(), deleteLesson(), getLesson(), listCourseLessons(), markLessonCompleted(), updateLesson(), { Router }, courseIdParamSchema (+8 more)

### Community 62 - "student_lesson_page/page/page.tsx"
Cohesion: 0.08
Nodes (45): Student_lesson_page(), QuestionImage(), useContentProtection(), LessonContentItem, LessonContentType, LessonMaterial, LessonSection, LessonSections (+37 more)

### Community 63 - "Page background depth spec (both apps)"
Cohesion: 0.25
Nodes (7): 0. Ground rules, 1. Why it still looks flat (root cause — fix this first), 2. Use 21st (exactly two code fetches), 3. The background (direction: notebook graph paper + a faint blue pen wash), 4. Verify, 5. Done when, Page background depth spec (both apps)

### Community 65 - "🚀 Getting Started"
Cohesion: 0.29
Nodes (6): 1. Install Dependencies, 2. Run Directly with Node.js, 3. Database Management (Drizzle ORM), 📁 Directory Structure, 🚀 Getting Started, Teachers-SaaS Backend API

### Community 67 - "useToast"
Cohesion: 0.25
Nodes (6): DURATION, ToastAction, ToastCard(), ToastContext, ToastItem, ToastKind

### Community 68 - "server.js"
Cohesion: 0.23
Nodes (12): cors@^2.8.5, helmet@^8.0.0, errorHandler(), apiRouter, cookieParser, cors, createApp(), express (+4 more)

### Community 69 - "teachers-saas-dashboard/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 70 - "teachers-saas/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 75 - "adminHomeService.ts"
Cohesion: 0.08
Nodes (54): Course, LessonMaterial, Level, Student, ApiClientError, apiFetch(), AdminCoursesTab(), handleSaveCourse() (+46 more)

### Community 79 - "sendSuccess"
Cohesion: 0.10
Nodes (32): signup(), blockStaff(), deleteStaff(), listStaff(), setAssistantTeachers(), unblockStaff(), updateStaff(), createCourse() (+24 more)

### Community 80 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, db:generate, db:purge-deleted-assessments, db:push, db:seed, db:studio, db:wipe, dev (+2 more)

### Community 81 - "useTranslations"
Cohesion: 0.16
Nodes (13): A2. Dark mode on student pages, ThemeToggle(), ThemeToggleProps, TEACHER_PHONE, MissionVisionCard(), MissionVisionCardProps, TeacherBioCard(), ContactPopup() (+5 more)

### Community 82 - "Phase B — Dashboard (`teachers-saas-dashboard`)"
Cohesion: 0.18
Nodes (11): B1. `AdminModal` accessibility and safe close, B2. Unsaved-changes guard on editor pages, B4. Grading workflow (`GradingPage.tsx`), B5. Lesson editor upload and ordering (`LessonEditor.tsx`), B6. Safer destructive actions, B7. Split `AdminSettingsTab.tsx` (870 lines), B8. Dashboard dark-mode gaps, B9. Small-text sweep (dashboard) (+3 more)

### Community 86 - "assessments.swagger.js"
Cohesion: 0.47
Nodes (5): assessmentPaths, body(), pathsFor(), sec, uuidParam()

## Knowledge Gaps
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Changes` connect `file.js` to `Spec: lesson protection, question bank fixes, question images, upload limit, student cap`, `LessonEditor`?**
  _High betweenness centrality (0.164) - this node is a cross-community bridge._
- **Should `seed.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10685483870967742 - nodes in this community are weakly interconnected._
- **Why does `generateUploadUrl()` connect `file.js` to `AppError`?**
  _High betweenness centrality (0.138) - this node is a cross-community bridge._
- **Should `SecondaryButton` be split into smaller, more focused modules?**
  _Cohesion score 0.1178743961352657 - nodes in this community are weakly interconnected._
- **Why does `AppError` connect `AppError` to `seed.js`, `findActiveCourseOrThrow`, `statistics.js`, `assessment.routes.factory.js`, `authHelpers.js`, `sendSuccess`, `assessment.js`, `question.js`, `auth.routes.js`, `file.js`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Should `DB Course Schema` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._
- **Should `Spec: lesson protection, question bank fixes, question images, upload limit, student cap` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._