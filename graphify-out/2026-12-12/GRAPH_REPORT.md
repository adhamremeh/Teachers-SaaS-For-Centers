# Graph Report - LearnFlow  (2026-12-12)

## Corpus Check
- 251 files · ~91,933 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .example 2, .bat 2)

## Summary
- 1580 nodes · 4041 edges · 67 communities (52 shown, 15 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 218 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9dc57a40`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- admin_assessment/services/assessmentService.ts
- apiFetch
- DB Course Schema
- Dashboard Layout & Styles
- Drizzle & Tooling Config
- backend/package.json
- Dashboard Mock Data
- Student Mock Data
- Dev Runner Script
- Docker Compose
- CourseEnrollmentsSection.tsx
- Student App Deps
- Dashboard App Deps
- useTranslations
- AdminSettingsTab.tsx
- LessonEditor
- Auth Controllers
- ref_react
- Course Controllers
- assessment.js
- authMiddleware.js
- statistics.js
- seed.js
- assessment.schema.js
- Swagger Docs
- authMiddleware.js
- Dashboard tsconfig
- teachers-saas/src/core/components/header.tsx
- Student tsconfig
- file.js
- LoginPopUp.tsx
- level.routes.js
- sendSuccess
- Spec: Clean Data Reset, Lessons, Mini-Quizzes, Homework/Quizzes, Student Statistics
- Spec: Remove payments, merge Lessons into Courses, block students, student filters
- lessonPageService.ts
- db.js
- Phase B — Dashboard (`teachers-saas-dashboard`)
- authHelpers.js
- LessonContent.tsx
- teachers-saas-dashboard/eslint.config.mjs
- useTranslations
- student_assessment/page/AssessmentPage.tsx
- Phase A — Student app (`teachers-saas`)
- CourseCardProps
- StudentCardProps
- postcss.config.mjs
- question.routes.js
- teachers-saas/src/i18n/use-translations.ts
- question.js
- authenticate
- student_lesson_page/page/page.tsx
- teachers-saas/src/core/components/secondarybutton.tsx
- Props
- CLAUDE.md
- Props
- Props
- scripts
- 🚀 Getting Started
- teachers-saas-dashboard/README.md
- teachers-saas/README.md
- teachers-saas/AGENTS.md
- teachers-saas-dashboard/AGENTS.md

## God Nodes (most connected - your core abstractions)
1. `useTranslations()` - 62 edges
2. `apiFetch()` - 59 edges
3. `sendSuccess()` - 56 edges
4. `useTranslations()` - 52 edges
5. `AppError` - 49 edges
6. `SecondaryButton()` - 31 edges
7. `AssessmentPage()` - 30 edges
8. `StatusBadge()` - 29 edges
9. `PrimaryButton()` - 29 edges
10. `AdminSettingsTab()` - 27 edges

## Surprising Connections (you probably didn't know these)
- `B1. `AdminModal` accessibility and safe close` --references--> `AdminModal()`  [INFERRED]
  docs/ui-ux-spec.md → teachers-saas-dashboard/src/core/components/AdminModal.tsx
- `B5. Lesson editor upload and ordering (`LessonEditor.tsx`)` --references--> `uploadFileToMinio()`  [INFERRED]
  docs/ui-ux-spec.md → teachers-saas-dashboard/src/feature/admin/admin_lesson_page/services/lessonPageService.ts
- `2.4 Student filters` --references--> `getLocalizedLevelLabel()`  [INFERRED]
  SPEC-remove-payments-block-students.md → teachers-saas-dashboard/src/feature/admin/admin_home/services/adminHomeService.ts
- `6.2 Student tab` --references--> `fetchMyStatistics()`  [INFERRED]
  SPEC-lessons-assessments-stats.md → teachers-saas/src/feature/student/student_home/services/statisticsService.ts
- `A4. Results view (`ResultCard` in `AssessmentPage.tsx`)` --references--> `ResultCard()`  [INFERRED]
  docs/ui-ux-spec.md → teachers-saas/src/feature/student/student_assessment/page/AssessmentPage.tsx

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
- 3-file cycle: `backend/src/models/courses.js -> backend/src/models/users.js -> backend/src/models/quizzes.js -> backend/src/models/courses.js`
- 4-file cycle: `backend/src/models/courses.js -> backend/src/models/quizzes.js -> backend/src/models/users.js -> backend/src/models/homeworks.js -> backend/src/models/courses.js`
- 4-file cycle: `backend/src/models/homeworks.js -> backend/src/models/questions.js -> backend/src/models/quizzes.js -> backend/src/models/users.js -> backend/src/models/homeworks.js`
- 4-file cycle: `backend/src/models/courses.js -> backend/src/models/homeworks.js -> backend/src/models/users.js -> backend/src/models/quizzes.js -> backend/src/models/courses.js`
- 4-file cycle: `backend/src/models/homeworks.js -> backend/src/models/users.js -> backend/src/models/quizzes.js -> backend/src/models/questions.js -> backend/src/models/homeworks.js`
- 4-file cycle: `backend/src/models/courses.js -> backend/src/models/quizzes.js -> backend/src/models/questions.js -> backend/src/models/homeworks.js -> backend/src/models/courses.js`
- 4-file cycle: `backend/src/models/courses.js -> backend/src/models/homeworks.js -> backend/src/models/questions.js -> backend/src/models/quizzes.js -> backend/src/models/courses.js`
- 5-file cycle: `backend/src/models/courses.js -> backend/src/models/homeworks.js -> backend/src/models/questions.js -> backend/src/models/quizzes.js -> backend/src/models/users.js -> backend/src/models/courses.js`

## Communities (67 total, 15 thin omitted)

### Community 0 - "admin_assessment/services/assessmentService.ts"
Cohesion: 0.07
Nodes (47): 3.1 New tabs: `homeworks`, `quizzes`, `questions`, 3.2 Services, 3.3 Tab components (copy `AdminLessonsTab.tsx` structure exactly), 3.4 Show page (details + questions + submissions), 3.5 Grading page, 3.6 Question Bank tab, 3. Phase 2 — Teacher dashboard (`teachers-saas-dashboard/`), AdminHomeworkRoutePage() (+39 more)

### Community 1 - "apiFetch"
Cohesion: 0.09
Nodes (48): 3.1 Remove the Lessons tab (same five places as adding a tab), 3.2 Remove payment UI, 3.3 Blocking UI (Students Management tab), 3.4 Filters (Students Management tab), 3. Phase 2 — Dashboard (`teachers-saas-dashboard/`), SkeletonCardGrid(), FilterOption, SearchFilterBar() (+40 more)

### Community 2 - "DB Course Schema"
Cohesion: 0.07
Nodes (40): courses, coursesRelations, courseStudents, courseStudentsRelations, { pgTable, uuid, varchar, text, timestamp, jsonb, index, uniqueIndex }, { relations }, homeworkAnswers, homeworkAnswersRelations (+32 more)

### Community 3 - "Dashboard Layout & Styles"
Cohesion: 0.06
Nodes (29): geistMono, geistSans, LocaleLayout(), metadata, dictionaries, Dictionary, defaultLocale, getDirection() (+21 more)

### Community 4 - "Drizzle & Tooling Config"
Cohesion: 0.05
Nodes (34): dotenv, fs, path, description, devDependencies, concurrently@^9.1.2, name, private (+26 more)

### Community 5 - "backend/package.json"
Cohesion: 0.08
Nodes (34): dependencies, @aws-sdk/client-s3@^3.1175.0, @aws-sdk/s3-request-presigner@^3.1175.0, bcryptjs@^3.0.3, cookie-parser@^1.4.7, cors@^2.8.5, dotenv@^16.4.7, drizzle-orm@^0.45.4 (+26 more)

### Community 6 - "Dashboard Mock Data"
Cohesion: 0.06
Nodes (39): mockCourse, mockCourses, mockCourseStudent, mockCourseStudents, mockHomework, mockHomeworkAnswers, mockHomeworkQuestions, mockHomeworks (+31 more)

### Community 7 - "Student Mock Data"
Cohesion: 0.06
Nodes (42): mockCourse, mockCourses, mockCourseStudent, mockCourseStudents, mockHomework, mockHomeworkAnswers, mockHomeworkQuestions, mockHomeworks (+34 more)

### Community 8 - "Dev Runner Script"
Cohesion: 0.08
Nodes (26): children, composeFile, __dirname, main(), pipeWithPrefix(), rootDir, services, shutdown() (+18 more)

### Community 9 - "Docker Compose"
Cohesion: 0.06
Nodes (38): container_name, environment, healthcheck, image, networks, ports, restart, volumes (+30 more)

### Community 10 - "CourseEnrollmentsSection.tsx"
Cohesion: 0.14
Nodes (24): SkeletonListRows(), SectionBanner(), SectionBannerProps, ADMIN_TABS, AdminTabSlug, API_BASE_URL, CourseEnrollmentRow, ApiClientError (+16 more)

### Community 11 - "Student App Deps"
Cohesion: 0.08
Nodes (34): @tailwindcss/postcss, dependencies, lucide-react@^1.48.0, next@16.3.5, react@19.2.8, react-dom@19.2.8, devDependencies, eslint@^9 (+26 more)

### Community 12 - "Dashboard App Deps"
Cohesion: 0.08
Nodes (34): @tailwindcss/turbopack, dependencies, lucide-react@^1.79.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9 (+26 more)

### Community 13 - "useTranslations"
Cohesion: 0.06
Nodes (38): nextConfig, AdminCourseRoutePage(), AdminHomeworkSubmissionRoutePage(), HomeworkGradingRoute(), AdminLessonRoutePage(), AdminQuizSubmissionRoutePage(), QuizGradingRoute(), AdminHomeTabPage() (+30 more)

### Community 14 - "AdminSettingsTab.tsx"
Cohesion: 0.17
Nodes (16): B6. Safer destructive actions, EmptyState(), EmptyStateProps, AdminSettingsTab(), handleChangePassword(), handleCreateAssistant(), handleDeleteLevel(), handleSaveLevel() (+8 more)

### Community 15 - "LessonEditor"
Cohesion: 0.15
Nodes (17): 2.1 Schema: lesson mini-quiz, 2.2 Wipe script, 2.3 Seed (`backend/src/scripts/seed.js`), 2.4 Phase 1 acceptance, 2. Phase 1 — Backend schema + wipe + seed (`backend/`), LessonEditor(), changeQuestionType(), handleFileUpload() (+9 more)

### Community 16 - "Auth Controllers"
Cohesion: 0.14
Nodes (20): adminResetPassword(), changePassword(), updateProfile(), getMe(), { Router }, changeOwnPassword(), resetPasswordByTeacher(), updatePasswordWithAudit() (+12 more)

### Community 17 - "ref_react"
Cohesion: 0.12
Nodes (35): AdminModal(), AdminModalProps, PrimaryButton(), PrimaryButtonProps, SecondaryButton(), SecondaryButtonProps, AssessmentForm(), handleSubmit() (+27 more)

### Community 18 - "Course Controllers"
Cohesion: 0.08
Nodes (30): createCourse(), deleteCourse(), getCourse(), listCourses(), updateCourse(), createLesson(), listCourseLessons(), homeworkController (+22 more)

### Community 19 - "assessment.js"
Cohesion: 0.07
Nodes (78): makeAssessmentController(), getLesson(), AppError, answerValues(), attemptStatus(), AUTO_TYPES, blank(), createAssessment() (+70 more)

### Community 20 - "authMiddleware.js"
Cohesion: 0.12
Nodes (22): express@^4.21.2, getHealth(), deleteLesson(), markLessonCompleted(), updateLesson(), asyncHandler(), requireStudent(), requireTeacher() (+14 more)

### Community 21 - "statistics.js"
Cohesion: 0.26
Nodes (10): getMyStatistics(), getStatistics(), ASSESSMENTS, ATTEMPTS, getPlatformStatistics(), getStudentStatistics(), pct(), { sql } (+2 more)

### Community 22 - "seed.js"
Cohesion: 0.08
Nodes (28): bcrypt, buildSections(), { eq, and }, putAsset(), { PutObjectCommand }, seed(), seedAttempt(), seedContent() (+20 more)

### Community 23 - "assessment.schema.js"
Cohesion: 0.09
Nodes (19): answersMap, attemptParamSchema, courseIdParamSchema, createHomeworkSchema, createQuizSchema, gradesSchema, homeworkShape, idParamSchema (+11 more)

### Community 24 - "Swagger Docs"
Cohesion: 0.09
Nodes (19): assessmentPaths, body(), pathsFor(), sec, uuidParam(), authPaths, coursePaths, filePaths (+11 more)

### Community 25 - "authMiddleware.js"
Cohesion: 0.10
Nodes (32): db, { drizzle }, { eq, and, isNull }, jwt, auditLogs, { pgTable, uuid, varchar, text, timestamp, jsonb, index }, levels, { pgTable, uuid, varchar, integer, timestamp } (+24 more)

### Community 26 - "Dashboard tsconfig"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 27 - "teachers-saas/src/core/components/header.tsx"
Cohesion: 0.08
Nodes (31): LocaleHomePage(), LocaleHomePage(), Student_home_page(), Footer(), FooterProps, HomeFooter(), StudentFooter(), Header() (+23 more)

### Community 28 - "Student tsconfig"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 29 - "file.js"
Cohesion: 0.23
Nodes (12): createPresignedDownloadUrl(), createPresignedUploadUrl(), ensureBucketExists(), { getSignedUrl }, {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  CreateBucketCommand,
}, getDownloadUrl(), getUploadUrl(), crypto (+4 more)

### Community 30 - "LoginPopUp.tsx"
Cohesion: 0.15
Nodes (17): 4.2 Blocked popup, BlockedAccountPopup(), StudentHeader(), handleLogout(), switchLanguage(), API_BASE_URL, disableLeaveGuards(), runLeaveGuard() (+9 more)

### Community 31 - "level.routes.js"
Cohesion: 0.22
Nodes (11): createLevel(), deleteLevel(), listLevels(), updateLevel(), { Router }, createLevel(), listLevels(), createLevelSchema (+3 more)

### Community 32 - "sendSuccess"
Cohesion: 0.18
Nodes (17): enrollStudent(), listCourseStudents(), unenrollStudent(), blockStudent(), deleteStudent(), getStudent(), listStudents(), unblockStudent() (+9 more)

### Community 33 - "Spec: Clean Data Reset, Lessons, Mini-Quizzes, Homework/Quizzes, Student Statistics"
Cohesion: 0.13
Nodes (14): 0. Ground rules, 1. Decisions (already agreed with the owner), 3.1 Phase 2 acceptance, 3. Phase 2 — Dashboard: mini-quiz editor (`teachers-saas-dashboard/`), 4.2 Lessons tab filters, 4.3 Better lesson card, 4.5 Phase 3 acceptance, 4. Phase 3 — Student app: lessons (`teachers-saas/`) (+6 more)

### Community 34 - "Spec: Remove payments, merge Lessons into Courses, block students, student filters"
Cohesion: 0.22
Nodes (8): 0. Ground rules, 1. Decisions (agreed with the owner), 2.1 Schema (`src/models/`), 2.4 Student filters, 2.5 Tests (`test_endpoints/`), 2. Phase 1 — Backend (`backend/`), 5. Final checks, Spec: Remove payments, merge Lessons into Courses, block students, student filters

### Community 35 - "lessonPageService.ts"
Cohesion: 0.21
Nodes (13): Lesson, LessonMiniQuizQuestion, LessonSections, EditableSection, isMiniQuizValid(), handleSave(), TRUE_FALSE, DownloadUrlResponse (+5 more)

### Community 36 - "db.js"
Cohesion: 0.13
Nodes (18): { Pool }, dotenv, envSchema, parsed, { z }, s3Client, errorHandler(), { ZodError } (+10 more)

### Community 37 - "Phase B — Dashboard (`teachers-saas-dashboard`)"
Cohesion: 0.11
Nodes (17): 0. Ground rules (apply to every package), B1. `AdminModal` accessibility and safe close, B2. Unsaved-changes guard on editor pages, B3. Unified toast feedback, B4. Grading workflow (`GradingPage.tsx`), B5. Lesson editor upload and ordering (`LessonEditor.tsx`), B7. Split `AdminSettingsTab.tsx` (870 lines), B8. Dashboard dark-mode gaps (+9 more)

### Community 38 - "authHelpers.js"
Cohesion: 0.21
Nodes (13): login(), logout(), signup(), { eq, isNull }, printDevTokens(), authenticateUser(), registerUser(), clearAuthCookie() (+5 more)

### Community 39 - "LessonContent.tsx"
Cohesion: 0.24
Nodes (16): A7. Lesson content polish (`LessonContent.tsx`), 4.4 Lesson page (all hardcoded today: replace with real data), getDownloadUrl(), ContentSection(), fileExt(), FileRow(), open(), firstItem() (+8 more)

### Community 41 - "useTranslations"
Cohesion: 0.14
Nodes (24): 4.1 Lessons service, 4.1 Lessons without locks, 4. Phase 3 — Student app (`teachers-saas/`), EmptyState(), EmptyStateProps, ErrorBox(), SectionBanner(), SectionBannerProps (+16 more)

### Community 42 - "student_assessment/page/AssessmentPage.tsx"
Cohesion: 0.10
Nodes (28): Student_homework_page(), Student_quiz_page(), apiFetch(), Guard, leaveGuardsDisabled(), setLeaveGuard(), AssessmentPage(), Kind (+20 more)

### Community 43 - "Phase A — Student app (`teachers-saas`)"
Cohesion: 0.19
Nodes (13): A1. i18n for all student pages, A2. Dark mode on student pages, A3. Quiz / homework taking UX (`AssessmentPage.tsx`), A4. Results view (`ResultCard` in `AssessmentPage.tsx`), A5. Navigation without full reloads, A6. Responsive navigation, A8. Small-text sweep, A9. Empty states (student) (+5 more)

### Community 48 - "question.routes.js"
Cohesion: 0.19
Nodes (12): createQuestion(), deleteQuestion(), listQuestions(), updateQuestion(), { Router }, listQuestions(), baseShape, createQuestionSchema (+4 more)

### Community 50 - "teachers-saas/src/i18n/use-translations.ts"
Cohesion: 0.16
Nodes (19): BUTTON, QuizzesCard(), UI, PercentageCard(), RecentResultsCard(), UpcomingDeadlinesCard(), dueLabel(), StudentStatisticsTab() (+11 more)

### Community 51 - "question.js"
Cohesion: 0.26
Nodes (7): createQuestion(), deleteQuestion(), { eq, and, ilike, desc, count, sql }, findQuestionOrThrow(), getUsage(), normalize(), updateQuestion()

### Community 52 - "authenticate"
Cohesion: 0.70
Nodes (5): authenticate(), extractToken(), optionalAuth(), resolveUserFromToken(), 2.3 Blocking

### Community 54 - "student_lesson_page/page/page.tsx"
Cohesion: 0.24
Nodes (10): Student_lesson_page(), LessonSkeleton(), LessonSections, fetchLesson(), markLessonCompleted(), MiniQuizQuestion, StudentLessonDetail, LessonQuiz() (+2 more)

### Community 64 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, db:generate, db:push, db:seed, db:studio, db:wipe, dev, dev:token (+1 more)

### Community 65 - "🚀 Getting Started"
Cohesion: 0.29
Nodes (6): 1. Install Dependencies, 2. Run Directly with Node.js, 3. Database Management (Drizzle ORM), 📁 Directory Structure, 🚀 Getting Started, Teachers-SaaS Backend API

### Community 69 - "teachers-saas-dashboard/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 70 - "teachers-saas/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

## Knowledge Gaps
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonEditor()` connect `LessonEditor` to `admin_assessment/services/assessmentService.ts`, `lessonPageService.ts`, `CourseEnrollmentsSection.tsx`, `useTranslations`, `ref_react`?**
  _High betweenness centrality (0.232) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `sendSuccess()` (e.g. with `response.js` and `2.2 Files to create (follow existing layering exactly)`) actually correct?**
  _`sendSuccess()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `admin_assessment/services/assessmentService.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06597222222222222 - nodes in this community are weakly interconnected._
- **Why does `2.1 Schema: lesson mini-quiz` connect `LessonEditor` to `assessment.js`?**
  _High betweenness centrality (0.146) - this node is a cross-community bridge._
- **Should `apiFetch` be split into smaller, more focused modules?**
  _Cohesion score 0.08672659968270756 - nodes in this community are weakly interconnected._
- **Why does `getLessonById()` connect `assessment.js` to `LessonEditor`?**
  _High betweenness centrality (0.144) - this node is a cross-community bridge._
- **Should `DB Course Schema` be split into smaller, more focused modules?**
  _Cohesion score 0.07246376811594203 - nodes in this community are weakly interconnected._