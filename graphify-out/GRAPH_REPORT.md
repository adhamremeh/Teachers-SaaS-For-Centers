# Graph Report - LearnFlow  (2026-12-15)

## Corpus Check
- 308 files · ~121,841 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .example 2, .bat 2)

## Summary
- 1794 nodes · 4921 edges · 78 communities (62 shown, 16 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 212 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9bbb199b`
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
- drizzle.config.js
- Dev Runner Script
- Docker Compose
- HomePage.tsx
- Student App Deps
- Dashboard App Deps
- level.routes.js
- drizzle-orm
- Toast.tsx
- apiFetch
- ref_react
- student.routes.js
- assessment.js
- testClient.js
- teachers-saas/src/i18n/use-translations.ts
- auth.routes.js
- assessment.schema.js
- Swagger Docs
- StudentHomeworkTab.tsx
- Dashboard tsconfig
- question.js
- Student tsconfig
- Unslop + depth spec (both apps)
- LessonSectionsPreview.tsx
- file.js
- LessonEditor
- GradedResult.tsx
- statistics.js
- authMiddleware.js
- GradingPage.tsx
- teachers-saas-dashboard/src/app/[locale]/layout.tsx
- LessonEditor.tsx
- teachers-saas-dashboard/src/core/components/header.tsx
- teachers-saas-dashboard/eslint.config.mjs
- apiFetch
- student_assessment/page/AssessmentPage.tsx
- LessonsCard.tsx
- Teacher Dashboard "Alive" Spec — `teachers-saas-dashboard`
- uploadFileToMinio
- postcss.config.mjs
- useTranslations
- student.js
- useTranslations
- requestDownloadUrl
- Local test data (created 2026-12-15)
- question.routes.js
- teachers-saas/src/app/[locale]/layout.tsx
- ToastApi
- scripts
- lesson.schema.js
- AssessmentCardProps
- CLAUDE.md
- Props
- Dashboard Modals + Course Page Spec — `teachers-saas-dashboard`
- Props
- student_lesson_page/page/page.tsx
- Page background depth spec (both apps)
- CourseCardProps
- 🚀 Getting Started
- Props
- teachers-saas-dashboard/README.md
- teachers-saas/README.md
- teachers-saas/AGENTS.md
- teachers-saas-dashboard/AGENTS.md
- SearchFilterBarProps
- useTranslations
- StudentCardProps
- course.routes.js
- LessonCardProps

## God Nodes (most connected - your core abstractions)
1. `useTranslations()` - 92 edges
2. `useTranslations()` - 68 edges
3. `apiFetch()` - 63 edges
4. `sendSuccess()` - 58 edges
5. `AppError` - 53 edges
6. `SecondaryButton()` - 41 edges
7. `useToast()` - 36 edges
8. `AdminModal()` - 34 edges
9. `StatusBadge()` - 34 edges
10. `GradingPage()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `B1. `AdminModal` accessibility and safe close` --references--> `AdminModal()`  [INFERRED]
  docs/ui-ux-spec.md → teachers-saas-dashboard/src/core/components/AdminModal.tsx
- `P13. Public home page (`feature/home/page/HomePage.tsx`)` --references--> `StatisticsCard()`  [INFERRED]
  docs/student-alive-spec.md → teachers-saas/src/feature/home/components/statisticsCard.tsx
- `D2. Pending-grading badges on the tab bar` --references--> `fetchPlatformStatistics()`  [INFERRED]
  docs/dashboard-alive-spec.md → teachers-saas-dashboard/src/feature/admin/admin_home/services/adminHomeService.ts
- `Final report` --references--> `buildGradingQueue()`  [INFERRED]
  docs/dashboard-alive-spec.md → teachers-saas-dashboard/src/feature/admin/admin_assessment/services/gradingQueue.ts
- `M5. Enroll popup: search by name, enroll several at once` --references--> `enrollStudentToCourse()`  [INFERRED]
  docs/dashboard-course-spec.md → teachers-saas-dashboard/src/feature/admin/admin_course_page/services/coursePageService.ts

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

## Communities (78 total, 16 thin omitted)

### Community 0 - "seed.js"
Cohesion: 0.08
Nodes (28): bcrypt, buildSections(), { eq, and }, putAsset(), { PutObjectCommand }, seed(), seedAttempt(), seedContent() (+20 more)

### Community 1 - "SecondaryButton"
Cohesion: 0.10
Nodes (27): AdminModal(), AdminModalProps, ModalDirtyContext, noopSubscribe(), openStack, FilterOption, AssessmentQuestionsSection(), handleSave() (+19 more)

### Community 2 - "DB Course Schema"
Cohesion: 0.07
Nodes (40): courses, coursesRelations, courseStudents, courseStudentsRelations, { pgTable, uuid, varchar, text, timestamp, jsonb, index, uniqueIndex }, { relations }, homeworkAnswers, homeworkAnswersRelations (+32 more)

### Community 3 - "Spec: lesson protection, question bank fixes, question images, upload limit, student cap"
Cohesion: 0.15
Nodes (12): Acceptance, Acceptance, Changes, Decision already made, Decision already made, Final checks (run all, report results), Ground rules, Implementation (+4 more)

### Community 4 - "scripts"
Cohesion: 0.10
Nodes (20): description, name, private, scripts, build:all, db:push, db:seed, db:studio (+12 more)

### Community 5 - "backend/package.json"
Cohesion: 0.08
Nodes (31): dependencies, @aws-sdk/client-s3@^3.1175.0, @aws-sdk/s3-request-presigner@^3.1175.0, cookie-parser@^1.4.7, cors@^2.8.5, dotenv@^16.4.7, drizzle-orm@^0.45.4, helmet@^8.0.0 (+23 more)

### Community 6 - "authHelpers.js"
Cohesion: 0.15
Nodes (22): adminResetPassword(), changePassword(), updateProfile(), getMe(), login(), logout(), signup(), printDevTokens() (+14 more)

### Community 7 - "drizzle.config.js"
Cohesion: 0.29
Nodes (3): dotenv, fs, path

### Community 8 - "Dev Runner Script"
Cohesion: 0.07
Nodes (27): normalizeAnswer(), children, composeFile, __dirname, main(), pipeWithPrefix(), rootDir, services (+19 more)

### Community 9 - "Docker Compose"
Cohesion: 0.06
Nodes (38): container_name, environment, healthcheck, image, networks, ports, restart, volumes (+30 more)

### Community 10 - "HomePage.tsx"
Cohesion: 0.11
Nodes (21): LocaleHomePage(), LocaleHomePage(), Reveal(), subscribeRM(), useCountUp(), useInView(), useReducedMotion(), claimCelebration() (+13 more)

### Community 11 - "Student App Deps"
Cohesion: 0.08
Nodes (34): @tailwindcss/postcss, dependencies, lucide-react@^1.48.0, next@16.3.5, react@19.2.8, react-dom@19.2.8, devDependencies, eslint@^9 (+26 more)

### Community 12 - "Dashboard App Deps"
Cohesion: 0.08
Nodes (34): @tailwindcss/turbopack, dependencies, lucide-react@^1.79.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9 (+26 more)

### Community 13 - "level.routes.js"
Cohesion: 0.18
Nodes (14): createLevel(), deleteLevel(), listLevels(), updateLevel(), { Router }, createLevel(), deleteLevel(), findLevelOrThrow() (+6 more)

### Community 14 - "drizzle-orm"
Cohesion: 0.08
Nodes (21): bcryptjs@^3.0.3, appSettings, { pgTable, integer, timestamp, check }, { sql }, auditLogs, { pgTable, uuid, varchar, text, timestamp, jsonb, index }, levels, { pgTable, uuid, varchar, integer, timestamp } (+13 more)

### Community 15 - "Toast.tsx"
Cohesion: 0.25
Nodes (6): DURATION, ToastAction, ToastCard(), ToastContext, ToastItem, ToastKind

### Community 16 - "apiFetch"
Cohesion: 0.08
Nodes (51): D13. Shared polish (from the student app), B6. Safer destructive actions, AdminHomeTabPage(), NoLessons(), SkeletonCardGrid(), SkeletonListRows(), SearchFilterBar(), Course (+43 more)

### Community 17 - "ref_react"
Cohesion: 0.12
Nodes (27): M1. Modals always on top of everything (all dashboard tabs), M2. Course page: two-column layout + header stats chips, ConfirmDeleteByName(), EmptyState(), EmptyStateProps, PrimaryButton(), PrimaryButtonProps, SecondaryButton() (+19 more)

### Community 18 - "student.routes.js"
Cohesion: 0.24
Nodes (12): blockStudent(), deleteStudent(), getStudent(), listStudents(), unblockStudent(), updateStudent(), { Router }, setStudentBlocked() (+4 more)

### Community 19 - "assessment.js"
Cohesion: 0.07
Nodes (63): makeAssessmentController(), getLesson(), AppError, failures, isLocked(), loginRateLimit(), recordFailure(), answerValues() (+55 more)

### Community 20 - "testClient.js"
Cohesion: 0.12
Nodes (24): { drizzle }, { Pool }, dotenv, envSchema, parsed, { z }, { getSignedUrl }, s3Client (+16 more)

### Community 21 - "teachers-saas/src/i18n/use-translations.ts"
Cohesion: 0.13
Nodes (24): P2. "Up next" strip, useNow(), BUTTON, HomeworkCard(), QuizzesCard(), UI, RecentResultsCard(), UpcomingDeadlinesCard() (+16 more)

### Community 22 - "auth.routes.js"
Cohesion: 0.19
Nodes (14): zod@^3.24.2, { Router }, adminResetPasswordSchema, changePasswordSchema, staffIdParamSchema, updateProfileSchema, { z }, loginSchema (+6 more)

### Community 23 - "assessment.schema.js"
Cohesion: 0.09
Nodes (19): answersMap, attemptParamSchema, courseIdParamSchema, createHomeworkSchema, createQuizSchema, gradesSchema, homeworkShape, idParamSchema (+11 more)

### Community 24 - "Swagger Docs"
Cohesion: 0.09
Nodes (19): assessmentPaths, body(), pathsFor(), sec, uuidParam(), authPaths, coursePaths, filePaths (+11 more)

### Community 25 - "StudentHomeworkTab.tsx"
Cohesion: 0.11
Nodes (31): EmptyState(), EmptyStateProps, ErrorBox(), AllCaughtUp(), NoHomework(), NoLessons(), NoQuizzes(), NoResults() (+23 more)

### Community 26 - "Dashboard tsconfig"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+11 more)

### Community 27 - "question.js"
Cohesion: 0.15
Nodes (14): db, deleteQuestion(), { eq, and, ilike, desc, count, sql }, findQuestionOrThrow(), getUsage(), normalize(), updateQuestion(), refineQuestion() (+6 more)

### Community 28 - "Student tsconfig"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 29 - "Unslop + depth spec (both apps)"
Cohesion: 0.12
Nodes (15): 0. Ground rules, 1. Direction (set from the user's "Calm academic" choice — do not stop to ask again), 2. Phase 0 — read before editing, 3. Phase 1 — tokens in `globals.css` (both apps), 4.1 Use 21st as reference only, 4.2 Implement once on the page, 4.3 Surface levels — the rule every component follows, 4.4 Login screen (`teachers-saas-dashboard/src/feature/login/page/page.tsx`) (+7 more)

### Community 30 - "LessonSectionsPreview.tsx"
Cohesion: 0.06
Nodes (45): D7. Assessment card status timeline + submissions progress, subscribeRM(), useCountUp(), useInView(), useReducedMotion(), LessonContentItem, LessonSection, COURSE_COLOR (+37 more)

### Community 31 - "file.js"
Cohesion: 0.21
Nodes (10): createPresignedDownloadUrl(), ensureBucketExists(), getDownloadUrl(), getUploadUrl(), crypto, generateDownloadUrl(), generateUploadUrl(), MAX_BYTES (+2 more)

### Community 32 - "LessonEditor"
Cohesion: 0.23
Nodes (10): isMiniQuizValid(), LessonEditor(), changeQuestionType(), handleSave(), removeChoice(), updateChoice(), updateQuestion(), newQuestion() (+2 more)

### Community 33 - "GradedResult.tsx"
Cohesion: 0.12
Nodes (14): 0. Ground rules, Final report, M0. Shared motion helpers (do first), Order, P11. Illustrated empty states, P12. Micro-interactions, P13. Public home page (`feature/home/page/HomePage.tsx`), P5. Celebration moments (+6 more)

### Community 34 - "statistics.js"
Cohesion: 0.27
Nodes (9): getMyStatistics(), getStatistics(), ASSESSMENTS, ATTEMPTS, getPlatformStatistics(), getStudentStatistics(), pct(), { sql } (+1 more)

### Community 35 - "authMiddleware.js"
Cohesion: 0.11
Nodes (29): express@^4.21.2, getHealth(), deleteLesson(), markLessonCompleted(), updateLesson(), asyncHandler(), authenticate(), { eq, and, isNull } (+21 more)

### Community 36 - "GradingPage.tsx"
Cohesion: 0.10
Nodes (32): D3. Cross-assessment grading queue, AdminHomeworkSubmissionRoutePage(), HomeworkGradingRoute(), AdminQuizSubmissionRoutePage(), QuizGradingRoute(), UnsavedBadge(), GRADING_CHANGED, PendingGrading (+24 more)

### Community 37 - "teachers-saas-dashboard/src/app/[locale]/layout.tsx"
Cohesion: 0.05
Nodes (40): 0. Ground rules (apply to every package), A3. Quiz / homework taking UX (`AssessmentPage.tsx`), A4. Results view (`ResultCard` in `AssessmentPage.tsx`), A5. Navigation without full reloads, A6. Responsive navigation, A7. Lesson content polish (`LessonContent.tsx`), A8. Small-text sweep, A9. Empty states (student) (+32 more)

### Community 38 - "LessonEditor.tsx"
Cohesion: 0.08
Nodes (41): AdminLessonRoutePage(), useToast(), API_BASE_URL, useDebounced(), useLevelLabel(), CourseEnrollmentRow, Lesson, LessonContentType (+33 more)

### Community 39 - "teachers-saas-dashboard/src/core/components/header.tsx"
Cohesion: 0.11
Nodes (22): Home(), Header(), badge(), countFor(), handleLogout(), tabLabel(), HeaderProps, ThemeToggle() (+14 more)

### Community 41 - "apiFetch"
Cohesion: 0.12
Nodes (26): useModalDirty(), useNow(), Props, AssessmentForm(), handleSubmit(), AssessmentFormModal(), AdminAssessment, AdminAssessmentDetail (+18 more)

### Community 42 - "student_assessment/page/AssessmentPage.tsx"
Cohesion: 0.09
Nodes (33): P10. Results reveal, A2. Dark mode on student pages, Student_homework_page(), Student_quiz_page(), apiFetch(), Guard, leaveGuardsDisabled(), setLeaveGuard() (+25 more)

### Community 43 - "LessonsCard.tsx"
Cohesion: 0.29
Nodes (9): COURSE_COLOR, CourseColor, courseColor(), ChipKey, CHIPS, chipsFor(), LessonCard(), CourseProgress() (+1 more)

### Community 44 - "Teacher Dashboard "Alive" Spec — `teachers-saas-dashboard`"
Cohesion: 0.22
Nodes (8): 0. Ground rules, D0. Motion groundwork (do first), D10. Inline quick actions, D2. Pending-grading badges on the tab bar, D5. Statistics tab animations (no visual redesign), Final report, Order, Teacher Dashboard "Alive" Spec — `teachers-saas-dashboard`

### Community 45 - "uploadFileToMinio"
Cohesion: 0.19
Nodes (13): createPresignedUploadUrl(), Acceptance, Changes, Current behaviour, Part 4: Lesson upload limit of 20 MB, formatSize(), handleFileUpload(), updateSection() (+5 more)

### Community 47 - "useTranslations"
Cohesion: 0.29
Nodes (6): API_BASE_URL, TEACHER_PHONE, MissionVisionCard(), MissionVisionCardProps, TeacherBioCard(), ContactPopup()

### Community 48 - "student.js"
Cohesion: 0.23
Nodes (12): activeTeachers(), deleteStaff(), { eq, and, isNull, asc }, listStaff(), { eq, and, isNull, desc }, deleteStudent(), { eq, and, isNull, isNotNull, ilike, or, desc, count, sql }, findActiveStudentOrThrow() (+4 more)

### Community 49 - "useTranslations"
Cohesion: 0.08
Nodes (37): A1. i18n for all student pages, Student_home_page(), BlockedAccountPopup(), Footer(), FooterProps, HomeFooter(), StudentFooter(), Header() (+29 more)

### Community 50 - "requestDownloadUrl"
Cohesion: 0.18
Nodes (11): D11. Lesson editor live preview, Acceptance, Dashboard (teacher), Data model, Decision already made, Part 3: Question images (stem + each MCQ choice), Student app, QuestionImage() (+3 more)

### Community 51 - "Local test data (created 2026-12-15)"
Cohesion: 0.40
Nodes (4): Content, Local test data (created 2026-12-15), Student site (http://localhost:3002) — all 3rd Prep, password `student123`, Teacher dashboard (http://localhost:3003)

### Community 52 - "question.routes.js"
Cohesion: 0.19
Nodes (13): createQuestion(), deleteQuestion(), listQuestions(), updateQuestion(), { Router }, createQuestion(), listQuestions(), baseShape (+5 more)

### Community 53 - "teachers-saas/src/app/[locale]/layout.tsx"
Cohesion: 0.16
Nodes (14): geistMono, geistSans, LocaleLayout(), metadata, plexArabic, defaultLocale, getDirection(), isLocale() (+6 more)

### Community 55 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, db:generate, db:purge-deleted-assessments, db:push, db:seed, db:studio, db:wipe, dev (+2 more)

### Community 56 - "lesson.schema.js"
Cohesion: 0.22
Nodes (8): courseIdParamSchema, createLessonSchema, lessonIdParamSchema, lessonSectionSchema, lessonSectionsSchema, miniQuizQuestionSchema, miniQuizSchema, { z }

### Community 60 - "Dashboard Modals + Course Page Spec — `teachers-saas-dashboard`"
Cohesion: 0.22
Nodes (8): 0. Ground rules, Dashboard Modals + Course Page Spec — `teachers-saas-dashboard`, Final report, i18n keys to add (both `en.json` and `ar.json`), M3. Lesson rows (improved list rows), M4. Enrolled students column: search + confirm unenroll, M5. Enroll popup: search by name, enroll several at once, Order

### Community 62 - "student_lesson_page/page/page.tsx"
Cohesion: 0.08
Nodes (40): Student_lesson_page(), QuestionImage(), useContentProtection(), LessonContentItem, LessonContentType, LessonMaterial, LessonSection, LessonSections (+32 more)

### Community 63 - "Page background depth spec (both apps)"
Cohesion: 0.25
Nodes (7): 0. Ground rules, 1. Why it still looks flat (root cause — fix this first), 2. Use 21st (exactly two code fetches), 3. The background (direction: notebook graph paper + a faint blue pen wash), 4. Verify, 5. Done when, Page background depth spec (both apps)

### Community 65 - "🚀 Getting Started"
Cohesion: 0.29
Nodes (6): 1. Install Dependencies, 2. Run Directly with Node.js, 3. Database Management (Drizzle ORM), 📁 Directory Structure, 🚀 Getting Started, Teachers-SaaS Backend API

### Community 69 - "teachers-saas-dashboard/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 70 - "teachers-saas/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 76 - "useTranslations"
Cohesion: 0.10
Nodes (30): nextConfig, AdminCourseRoutePage(), AdminHomeworkRoutePage(), HomeworkRoute(), AdminQuizRoutePage(), QuizRoute(), Footer(), AllCaughtUp() (+22 more)

### Community 79 - "course.routes.js"
Cohesion: 0.11
Nodes (29): deleteStaff(), listStaff(), createCourse(), deleteCourse(), getCourse(), listCourses(), updateCourse(), enrollStudent() (+21 more)

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Changes` connect `uploadFileToMinio` to `file.js`?**
  _High betweenness centrality (0.196) - this node is a cross-community bridge._
- **Should `seed.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08367071524966262 - nodes in this community are weakly interconnected._
- **Why does `generateUploadUrl()` connect `file.js` to `assessment.js`, `uploadFileToMinio`?**
  _High betweenness centrality (0.168) - this node is a cross-community bridge._
- **Should `SecondaryButton` be split into smaller, more focused modules?**
  _Cohesion score 0.10289115646258504 - nodes in this community are weakly interconnected._
- **Why does `formatSize()` connect `uploadFileToMinio` to `LessonEditor`, `LessonEditor.tsx`?**
  _High betweenness centrality (0.128) - this node is a cross-community bridge._
- **Should `DB Course Schema` be split into smaller, more focused modules?**
  _Cohesion score 0.07246376811594203 - nodes in this community are weakly interconnected._
- **Should `scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._