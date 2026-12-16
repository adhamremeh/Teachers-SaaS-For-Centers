# Graph Report - LearnFlow  (2026-12-14)

## Corpus Check
- 295 files · ~110,183 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .example 2, .bat 2)

## Summary
- 1724 nodes · 4682 edges · 74 communities (59 shown, 15 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 189 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9a5f686a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- AppError
- QuestionFormModal.tsx
- DB Course Schema
- Toast.tsx
- scripts
- backend/package.json
- teachers-saas/src/core/components/header.tsx
- drizzle.config.js
- Dev Runner Script
- Docker Compose
- lessonContent.ts
- Student App Deps
- Dashboard App Deps
- Teacher Dashboard "Alive" Spec — `teachers-saas-dashboard`
- testClient.js
- EnrollStudentsModal.tsx
- apiFetch
- SecondaryButton
- sendSuccess
- assessment.js
- lessonPageService.ts
- teachers-saas/src/i18n/use-translations.ts
- seed.js
- assessment.schema.js
- Swagger Docs
- StudentHomeworkTab.tsx
- Dashboard tsconfig
- LessonSectionsPreview.tsx
- Student tsconfig
- Unslop + depth spec (both apps)
- AssessmentCard.tsx
- AdminCoursesTab.tsx
- admin_home/components/cards/StatisticsCards.tsx
- GradedResult.tsx
- auth.routes.js
- teachers-saas-dashboard/src/app/[locale]/layout.tsx
- teachers-saas-dashboard/src/app/[locale]/layout.tsx
- auth.routes.js
- AdminHomePage.tsx
- teachers-saas-dashboard/eslint.config.mjs
- AdminAssessmentsTab.tsx
- student_assessment/page/AssessmentPage.tsx
- AssessmentCardProps
- postcss.config.mjs
- ToastApi
- useTranslations
- LessonEditor.tsx
- loginRateLimit.js
- teachers-saas/src/app/[locale]/layout.tsx
- scripts
- CLAUDE.md
- Dashboard Modals + Course Page Spec — `teachers-saas-dashboard`
- LessonEditor.tsx
- student_lesson_page/page/page.tsx
- Page background depth spec (both apps)
- 🚀 Getting Started
- Props
- Header
- Props
- teachers-saas-dashboard/README.md
- teachers-saas/README.md
- teachers-saas/AGENTS.md
- teachers-saas-dashboard/AGENTS.md
- SearchFilterBarProps
- CourseCardProps
- StudentCardProps
- course.routes.js
- seedContent.js
- AdminStatisticsTab.tsx
- useTranslations
- teachers-saas-dashboard/src/core/hooks/motion.ts
- LessonCardProps

## God Nodes (most connected - your core abstractions)
1. `useTranslations()` - 91 edges
2. `useTranslations()` - 67 edges
3. `apiFetch()` - 59 edges
4. `sendSuccess()` - 55 edges
5. `AppError` - 50 edges
6. `SecondaryButton()` - 41 edges
7. `useToast()` - 36 edges
8. `AdminModal()` - 34 edges
9. `fmt()` - 30 edges
10. `StatusBadge()` - 30 edges

## Surprising Connections (you probably didn't know these)
- `B1. `AdminModal` accessibility and safe close` --references--> `AdminModal()`  [INFERRED]
  docs/ui-ux-spec.md → teachers-saas-dashboard/src/core/components/AdminModal.tsx
- `P8. Lesson page reading flow + back button` --references--> `fetchStudentLessons()`  [INFERRED]
  docs/student-alive-spec.md → teachers-saas/src/feature/student/student_home/services/lessonService.ts
- `Final report` --references--> `buildGradingQueue()`  [INFERRED]
  docs/dashboard-alive-spec.md → teachers-saas-dashboard/src/feature/admin/admin_assessment/services/gradingQueue.ts
- `P13. Public home page (`feature/home/page/HomePage.tsx`)` --references--> `StatisticsCard()`  [INFERRED]
  docs/student-alive-spec.md → teachers-saas/src/feature/home/components/statisticsCard.tsx
- `P2. "Up next" strip` --references--> `UpcomingItem`  [INFERRED]
  docs/student-alive-spec.md → teachers-saas/src/feature/student/student_home/services/statisticsService.ts

## Import Cycles
- 2-file cycle: `backend/src/models/courses.js -> backend/src/models/users.js -> backend/src/models/courses.js`
- 2-file cycle: `backend/src/models/courses.js -> backend/src/models/homeworks.js -> backend/src/models/courses.js`
- 2-file cycle: `backend/src/models/courses.js -> backend/src/models/lessons.js -> backend/src/models/courses.js`
- 2-file cycle: `backend/src/models/courses.js -> backend/src/models/quizzes.js -> backend/src/models/courses.js`
- 2-file cycle: `backend/src/models/homeworks.js -> backend/src/models/questions.js -> backend/src/models/homeworks.js`
- 2-file cycle: `backend/src/models/homeworks.js -> backend/src/models/users.js -> backend/src/models/homeworks.js`
- 2-file cycle: `backend/src/models/questions.js -> backend/src/models/quizzes.js -> backend/src/models/questions.js`
- 2-file cycle: `backend/src/models/quizzes.js -> backend/src/models/users.js -> backend/src/models/quizzes.js`
- 2-file cycle: `teachers-saas/src/core/services/api.ts -> teachers-saas/src/feature/home/services/loginService.ts -> teachers-saas/src/core/services/api.ts`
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

## Communities (74 total, 15 thin omitted)

### Community 0 - "AppError"
Cohesion: 0.08
Nodes (41): db, { drizzle }, AppError, auditLogs, { pgTable, uuid, varchar, text, timestamp, jsonb, index }, levels, { pgTable, uuid, varchar, integer, timestamp }, { eq, isNull } (+33 more)

### Community 1 - "QuestionFormModal.tsx"
Cohesion: 0.19
Nodes (13): PickerBody(), QuestionPickerModal(), SubmissionAnswer, QuestionForm(), handleSubmit(), QuestionFormModal(), TYPES, BankQuestion (+5 more)

### Community 2 - "DB Course Schema"
Cohesion: 0.07
Nodes (40): courses, coursesRelations, courseStudents, courseStudentsRelations, { pgTable, uuid, varchar, text, timestamp, jsonb, index, uniqueIndex }, { relations }, homeworkAnswers, homeworkAnswersRelations (+32 more)

### Community 3 - "Toast.tsx"
Cohesion: 0.22
Nodes (8): B3. Unified toast feedback, DURATION, ToastAction, ToastCard(), ToastContext, ToastItem, ToastKind, ToastProvider()

### Community 4 - "scripts"
Cohesion: 0.10
Nodes (20): description, name, private, scripts, build:all, db:push, db:seed, db:studio (+12 more)

### Community 5 - "backend/package.json"
Cohesion: 0.08
Nodes (34): dependencies, @aws-sdk/client-s3@^3.1175.0, @aws-sdk/s3-request-presigner@^3.1175.0, bcryptjs@^3.0.3, cookie-parser@^1.4.7, cors@^2.8.5, dotenv@^16.4.7, drizzle-orm@^0.45.4 (+26 more)

### Community 6 - "teachers-saas/src/core/components/header.tsx"
Cohesion: 0.09
Nodes (28): A1. i18n for all student pages, Header(), HeaderProps, HomeHeader(), StudentHeader(), handleLogout(), switchLanguage(), StudentTabsProps (+20 more)

### Community 7 - "drizzle.config.js"
Cohesion: 0.29
Nodes (3): dotenv, fs, path

### Community 8 - "Dev Runner Script"
Cohesion: 0.08
Nodes (26): children, composeFile, __dirname, main(), pipeWithPrefix(), rootDir, services, shutdown() (+18 more)

### Community 9 - "Docker Compose"
Cohesion: 0.06
Nodes (38): container_name, environment, healthcheck, image, networks, ports, restart, volumes (+30 more)

### Community 10 - "lessonContent.ts"
Cohesion: 0.31
Nodes (7): LessonContentItem, LessonSection, base, zero, LessonContentCounts, lessonContentCounts(), walk()

### Community 11 - "Student App Deps"
Cohesion: 0.08
Nodes (34): @tailwindcss/postcss, dependencies, lucide-react@^1.48.0, next@16.3.5, react@19.2.8, react-dom@19.2.8, devDependencies, eslint@^9 (+26 more)

### Community 12 - "Dashboard App Deps"
Cohesion: 0.08
Nodes (34): @tailwindcss/turbopack, dependencies, lucide-react@^1.79.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9 (+26 more)

### Community 13 - "Teacher Dashboard "Alive" Spec — `teachers-saas-dashboard`"
Cohesion: 0.20
Nodes (9): 0. Ground rules, D0. Motion groundwork (do first), D11. Lesson editor live preview, D5. Statistics tab animations (no visual redesign), Final report, Order, Teacher Dashboard "Alive" Spec — `teachers-saas-dashboard`, handlePreviewFile() (+1 more)

### Community 14 - "testClient.js"
Cohesion: 0.09
Nodes (30): dotenv, envSchema, parsed, { z }, createPresignedDownloadUrl(), createPresignedUploadUrl(), ensureBucketExists(), { getSignedUrl } (+22 more)

### Community 15 - "EnrollStudentsModal.tsx"
Cohesion: 0.24
Nodes (13): M5. Enroll popup: search by name, enroll several at once, useModalDirty(), Body(), boxes(), enroll(), onListKey(), onSearchKey(), toggle() (+5 more)

### Community 16 - "apiFetch"
Cohesion: 0.09
Nodes (46): B6. Safer destructive actions, API_BASE_URL, Course, CourseEnrollmentRow, LessonMaterial, Level, Student, ApiClientError (+38 more)

### Community 17 - "SecondaryButton"
Cohesion: 0.12
Nodes (33): M1. Modals always on top of everything (all dashboard tabs), AdminModal(), AdminModalProps, ModalDirtyContext, noopSubscribe(), openStack, ConfirmDeleteByName(), EmptyState() (+25 more)

### Community 18 - "sendSuccess"
Cohesion: 0.09
Nodes (32): enrollStudent(), listCourseStudents(), unenrollStudent(), getHealth(), deleteLesson(), markLessonCompleted(), updateLesson(), createLevel() (+24 more)

### Community 19 - "assessment.js"
Cohesion: 0.08
Nodes (56): makeAssessmentController(), getLesson(), answerValues(), attemptStatus(), AUTO_TYPES, blank(), createAssessment(), deadlineOf() (+48 more)

### Community 20 - "lessonPageService.ts"
Cohesion: 0.32
Nodes (7): B5. Lesson editor upload and ordering (`LessonEditor.tsx`), DownloadUrlResponse, fetchLesson(), putWithProgress(), requestUploadUrl(), uploadFileToMinio(), UploadUrlResponse

### Community 21 - "teachers-saas/src/i18n/use-translations.ts"
Cohesion: 0.12
Nodes (21): StatisticsCardProps, BUTTON, HomeworkCard(), QuizzesCard(), UI, RecentResultsCard(), dueLabel(), duration() (+13 more)

### Community 22 - "seed.js"
Cohesion: 0.09
Nodes (29): { Pool }, bcrypt, buildSections(), { eq, and }, putAsset(), { PutObjectCommand }, seed(), seedAttempt() (+21 more)

### Community 23 - "assessment.schema.js"
Cohesion: 0.09
Nodes (19): answersMap, attemptParamSchema, courseIdParamSchema, createHomeworkSchema, createQuizSchema, gradesSchema, homeworkShape, idParamSchema (+11 more)

### Community 24 - "Swagger Docs"
Cohesion: 0.09
Nodes (19): assessmentPaths, body(), pathsFor(), sec, uuidParam(), authPaths, coursePaths, filePaths (+11 more)

### Community 25 - "StudentHomeworkTab.tsx"
Cohesion: 0.11
Nodes (28): Student_home_page(), EmptyState(), EmptyStateProps, ErrorBox(), AllCaughtUp(), NoHomework(), NoQuizzes(), NoResults() (+20 more)

### Community 26 - "Dashboard tsconfig"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+11 more)

### Community 27 - "LessonSectionsPreview.tsx"
Cohesion: 0.23
Nodes (15): ContentSection(), fileExt(), FileRow(), open(), firstItem(), getDownloadUrl(), isHttp(), lessonEntries() (+7 more)

### Community 28 - "Student tsconfig"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 29 - "Unslop + depth spec (both apps)"
Cohesion: 0.12
Nodes (15): 0. Ground rules, 1. Direction (set from the user's "Calm academic" choice — do not stop to ask again), 2. Phase 0 — read before editing, 3. Phase 1 — tokens in `globals.css` (both apps), 4.1 Use 21st as reference only, 4.2 Implement once on the page, 4.3 Surface levels — the rule every component follows, 4.4 Login screen (`teachers-saas-dashboard/src/feature/login/page/page.tsx`) (+7 more)

### Community 30 - "AssessmentCard.tsx"
Cohesion: 0.21
Nodes (9): D7. Assessment card status timeline + submissions progress, AdminAssessment, AssessmentPhase, assessmentPhase(), base, now, PHASE_STAGE, PhaseInput (+1 more)

### Community 31 - "AdminCoursesTab.tsx"
Cohesion: 0.31
Nodes (8): AdminCoursesTab(), handleConfirmDelete(), handleSaveCourse(), CourseCounts, createCourse(), deleteCourse(), fetchCourseStudentsCount(), updateCourse()

### Community 32 - "admin_home/components/cards/StatisticsCards.tsx"
Cohesion: 0.32
Nodes (5): CountText(), KpiCardProps, KpiStatCard(), PercentageCard(), PercentageCardProps

### Community 33 - "GradedResult.tsx"
Cohesion: 0.12
Nodes (15): 0. Ground rules, Final report, M0. Shared motion helpers (do first), Order, P11. Illustrated empty states, P12. Micro-interactions, P13. Public home page (`feature/home/page/HomePage.tsx`), P2. "Up next" strip (+7 more)

### Community 34 - "auth.routes.js"
Cohesion: 0.07
Nodes (52): zod@^3.24.2, asyncHandler(), authenticate(), { eq, and, isNull }, extractToken(), jwt, optionalAuth(), requireStudent() (+44 more)

### Community 35 - "teachers-saas-dashboard/src/app/[locale]/layout.tsx"
Cohesion: 0.16
Nodes (14): geistMono, geistSans, LocaleLayout(), metadata, plexArabic, defaultLocale, getDirection(), isLocale() (+6 more)

### Community 37 - "teachers-saas-dashboard/src/app/[locale]/layout.tsx"
Cohesion: 0.08
Nodes (23): 0. Ground rules (apply to every package), A3. Quiz / homework taking UX (`AssessmentPage.tsx`), A4. Results view (`ResultCard` in `AssessmentPage.tsx`), A5. Navigation without full reloads, A6. Responsive navigation, A7. Lesson content polish (`LessonContent.tsx`), A8. Small-text sweep, A9. Empty states (student) (+15 more)

### Community 38 - "auth.routes.js"
Cohesion: 0.16
Nodes (18): adminResetPassword(), changePassword(), updateProfile(), getMe(), login(), logout(), signup(), changeOwnPassword() (+10 more)

### Community 39 - "AdminHomePage.tsx"
Cohesion: 0.14
Nodes (14): AdminHomeTabPage(), Home(), HeaderProps, ThemeToggle(), ThemeToggleProps, AdminSection, adminSections, AdminHomePage() (+6 more)

### Community 41 - "AdminAssessmentsTab.tsx"
Cohesion: 0.06
Nodes (64): D10. Inline quick actions, D3. Cross-assessment grading queue, AdminHomeworkRoutePage(), HomeworkRoute(), AdminHomeworkSubmissionRoutePage(), HomeworkGradingRoute(), AdminQuizRoutePage(), QuizRoute() (+56 more)

### Community 42 - "student_assessment/page/AssessmentPage.tsx"
Cohesion: 0.08
Nodes (35): P10. Results reveal, A2. Dark mode on student pages, Student_homework_page(), Student_quiz_page(), apiFetch(), claimCelebration(), AssessmentPage(), ChoiceList() (+27 more)

### Community 49 - "useTranslations"
Cohesion: 0.08
Nodes (33): LocaleHomePage(), LocaleHomePage(), BlockedAccountPopup(), Footer(), FooterProps, HomeFooter(), StudentFooter(), PrimaryButton() (+25 more)

### Community 50 - "LessonEditor.tsx"
Cohesion: 0.15
Nodes (15): handleToggleVisible(), formatSize(), isMiniQuizValid(), LessonEditor(), changeQuestionType(), handleFileUpload(), handleSave(), removeChoice() (+7 more)

### Community 52 - "loginRateLimit.js"
Cohesion: 0.60
Nodes (4): failures, isLocked(), loginRateLimit(), recordFailure()

### Community 53 - "teachers-saas/src/app/[locale]/layout.tsx"
Cohesion: 0.16
Nodes (14): geistMono, geistSans, LocaleLayout(), metadata, plexArabic, defaultLocale, getDirection(), isLocale() (+6 more)

### Community 54 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, db:generate, db:push, db:seed, db:studio, db:wipe, dev, dev:token (+1 more)

### Community 60 - "Dashboard Modals + Course Page Spec — `teachers-saas-dashboard`"
Cohesion: 0.22
Nodes (8): 0. Ground rules, Dashboard Modals + Course Page Spec — `teachers-saas-dashboard`, Final report, i18n keys to add (both `en.json` and `ar.json`), M3. Lesson rows (improved list rows), M4. Enrolled students column: search + confirm unenroll, Order, loadMore()

### Community 61 - "LessonEditor.tsx"
Cohesion: 0.17
Nodes (12): UnsavedBadge(), LessonContentType, LessonMiniQuizQuestion, LessonSections, COURSE_COLOR, CourseColor, courseColor(), EditableSection (+4 more)

### Community 62 - "student_lesson_page/page/page.tsx"
Cohesion: 0.07
Nodes (49): Student_lesson_page(), NoLessons(), LessonContentItem, LessonContentType, LessonMaterial, LessonSection, LessonSections, navigate() (+41 more)

### Community 63 - "Page background depth spec (both apps)"
Cohesion: 0.25
Nodes (7): 0. Ground rules, 1. Why it still looks flat (root cause — fix this first), 2. Use 21st (exactly two code fetches), 3. The background (direction: notebook graph paper + a faint blue pen wash), 4. Verify, 5. Done when, Page background depth spec (both apps)

### Community 65 - "🚀 Getting Started"
Cohesion: 0.29
Nodes (6): 1. Install Dependencies, 2. Run Directly with Node.js, 3. Database Management (Drizzle ORM), 📁 Directory Structure, 🚀 Getting Started, Teachers-SaaS Backend API

### Community 67 - "Header"
Cohesion: 0.38
Nodes (5): Header(), badge(), countFor(), handleLogout(), tabLabel()

### Community 69 - "teachers-saas-dashboard/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 70 - "teachers-saas/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 79 - "course.routes.js"
Cohesion: 0.08
Nodes (31): createCourse(), deleteCourse(), getCourse(), listCourses(), updateCourse(), createLesson(), listCourseLessons(), homeworkController (+23 more)

### Community 80 - "seedContent.js"
Cohesion: 0.15
Nodes (8): ATTEMPTS, COURSES, HOMEWORKS, mq(), mqTf(), QUIZZES, T, TF

### Community 82 - "AdminStatisticsTab.tsx"
Cohesion: 0.15
Nodes (16): D13. Shared polish (from the student app), D2. Pending-grading badges on the tab bar, NoStats(), SkeletonCardGrid(), useDebounced(), GRADING_CHANGED, PendingGrading, usePendingGrading() (+8 more)

### Community 83 - "useTranslations"
Cohesion: 0.09
Nodes (33): M2. Course page: two-column layout + header stats chips, nextConfig, AdminCourseRoutePage(), AdminLessonRoutePage(), Footer(), NoLessons(), BadgeVariant, DOT_CLASSES (+25 more)

### Community 84 - "teachers-saas-dashboard/src/core/hooks/motion.ts"
Cohesion: 0.47
Nodes (3): subscribeRM(), useCountUp(), useReducedMotion()

## Knowledge Gaps
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Lesson` connect `useTranslations` to `apiFetch`, `lessonContent.ts`, `lessonPageService.ts`, `LessonEditor.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `AppError` be split into smaller, more focused modules?**
  _Cohesion score 0.08397337429595494 - nodes in this community are weakly interconnected._
- **Why does `drizzle-orm` connect `AppError` to `auth.routes.js`, `DB Course Schema`, `backend/package.json`, `testClient.js`, `assessment.js`, `seed.js`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `DB Course Schema` be split into smaller, more focused modules?**
  _Cohesion score 0.07246376811594203 - nodes in this community are weakly interconnected._
- **Why does `useTranslations()` connect `useTranslations` to `QuestionFormModal.tsx`, `Toast.tsx`, `Header`, `AdminHomePage.tsx`, `AdminAssessmentsTab.tsx`, `EnrollStudentsModal.tsx`, `apiFetch`, `SecondaryButton`, `AdminStatisticsTab.tsx`, `LessonEditor.tsx`, `LessonSectionsPreview.tsx`, `LessonEditor.tsx`, `AssessmentCard.tsx`, `AdminCoursesTab.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Should `backend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.0773109243697479 - nodes in this community are weakly interconnected._