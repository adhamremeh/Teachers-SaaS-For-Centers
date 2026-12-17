# Graph Report - LearnFlowForCenters  (2026-12-17)

## Corpus Check
- 319 files · ~137,494 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .example 2, .bat 2)

## Summary
- 1904 nodes · 5246 edges · 88 communities (71 shown, 17 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 243 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d79a7ac1`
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
- run-all.js
- Docker Compose
- HomePage.tsx
- Student App Deps
- Dashboard App Deps
- level.routes.js
- ref_lucide_react
- teachers-saas/src/i18n/use-translations.ts
- ref_react
- LessonSectionsPreview.tsx
- sendSuccess
- assessment.js
- db.js
- getUsage
- auth.routes.js
- assessment.schema.js
- Swagger Docs
- StudentHomeworkTab.tsx
- Dashboard tsconfig
- AdminHomePage.tsx
- Student tsconfig
- Unslop + depth spec (both apps)
- ref_lucide_react
- file.js
- lesson.routes.js
- GradedResult.tsx
- statistics.js
- authMiddleware.js
- GradingPage
- teachers-saas-dashboard/src/app/[locale]/layout.tsx
- LessonEditor.tsx
- teachers-saas-dashboard/src/core/services/api.ts
- teachers-saas-dashboard/eslint.config.mjs
- course.js
- student_assessment/page/AssessmentPage.tsx
- drizzle-orm
- AssessmentProgress.tsx
- Teacher Dashboard "Alive" Spec — `teachers-saas-dashboard`
- postcss.config.mjs
- admin_home/components/cards/StatisticsCards.tsx
- AppError
- useTranslations
- lesson.js
- Local test data (created 2026-12-15)
- question.routes.js
- teachers-saas/src/app/[locale]/layout.tsx
- ToastApi
- LessonEditor
- Dashboard Modals + Course Page Spec — `teachers-saas-dashboard`
- AssessmentCardProps
- CLAUDE.md
- Props
- Changes
- Props
- student_lesson_page/page/page.tsx
- Page background depth spec (both apps)
- CourseCardProps
- 🚀 Getting Started
- Props
- useToast
- Part 3: Question images (stem + each MCQ choice)
- teachers-saas-dashboard/README.md
- teachers-saas/README.md
- teachers-saas/AGENTS.md
- teachers-saas-dashboard/AGENTS.md
- adminHomeService.ts
- LessonPreview.tsx
- StudentCardProps
- AssessmentProgress.tsx
- course.routes.js
- scripts
- useTranslations
- loginRateLimit.js
- Part 1: Lesson page protection (student app only)
- AdminLessonPage
- LessonCard.tsx
- LessonCardProps
- SearchFilterBarProps

## God Nodes (most connected - your core abstractions)
1. `useTranslations()` - 96 edges
2. `apiFetch()` - 69 edges
3. `useTranslations()` - 68 edges
4. `sendSuccess()` - 65 edges
5. `AppError` - 62 edges
6. `SecondaryButton()` - 43 edges
7. `useToast()` - 36 edges
8. `StatusBadge()` - 36 edges
9. `AdminModal()` - 34 edges
10. `GradingPage()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `A1. i18n for all student pages` --references--> `StudentSection`  [INFERRED]
  docs/ui-ux-spec.md → teachers-saas/src/feature/student/student_home/components/StudentTabBar.tsx
- `B5. Lesson editor upload and ordering (`LessonEditor.tsx`)` --references--> `uploadFileToMinio()`  [INFERRED]
  docs/ui-ux-spec.md → teachers-saas-dashboard/src/feature/admin/admin_lesson_page/services/lessonPageService.ts
- `P13. Public home page (`feature/home/page/HomePage.tsx`)` --references--> `StatisticsCard()`  [INFERRED]
  docs/student-alive-spec.md → teachers-saas/src/feature/home/components/statisticsCard.tsx
- `Final report` --references--> `buildGradingQueue()`  [INFERRED]
  docs/dashboard-alive-spec.md → teachers-saas-dashboard/src/feature/admin/admin_assessment/services/gradingQueue.ts
- `Changes` --references--> `registerUser()`  [INFERRED]
  docs/protection-questions-limits-spec.md → backend/src/services/auth_service/signup.js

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

## Communities (88 total, 17 thin omitted)

### Community 0 - "seed.js"
Cohesion: 0.06
Nodes (54): ensureBucketExists(), answerFor(), assignPhones(), bcrypt, buildSections(), clamp01(), pick(), putAsset() (+46 more)

### Community 1 - "SecondaryButton"
Cohesion: 0.10
Nodes (31): Dashboard (teacher), QuestionImage(), useToast(), AssessmentQuestionsSection(), handleSave(), Props, PickerBody(), QuestionPickerModal() (+23 more)

### Community 2 - "DB Course Schema"
Cohesion: 0.06
Nodes (49): courses, coursesRelations, courseStudents, courseStudentsRelations, { pgTable, uuid, varchar, text, timestamp, jsonb, index, uniqueIndex }, { relations }, homeworkAnswers, homeworkAnswersRelations (+41 more)

### Community 3 - "Spec: lesson protection, question bank fixes, question images, upload limit, student cap"
Cohesion: 0.25
Nodes (7): Acceptance, Changes, Decision already made, Final checks (run all, report results), Ground rules, Part 5: `students_max_number` (cap on student accounts), Spec: lesson protection, question bank fixes, question images, upload limit, student cap

### Community 4 - "scripts"
Cohesion: 0.10
Nodes (20): description, name, private, scripts, build:all, db:push, db:seed, db:studio (+12 more)

### Community 5 - "backend/package.json"
Cohesion: 0.07
Nodes (35): dependencies, @aws-sdk/client-s3@^3.1175.0, @aws-sdk/s3-request-presigner@^3.1175.0, bcryptjs@^3.0.3, cookie-parser@^1.4.7, cors@^2.8.5, dotenv@^16.4.7, drizzle-orm@^0.45.4 (+27 more)

### Community 6 - "authHelpers.js"
Cohesion: 0.13
Nodes (25): adminResetPassword(), changePassword(), updateProfile(), getMe(), login(), logout(), bcrypt, changeOwnPassword() (+17 more)

### Community 7 - "drizzle.config.js"
Cohesion: 0.29
Nodes (3): dotenv, fs, path

### Community 8 - "run-all.js"
Cohesion: 0.07
Nodes (28): normalizeAnswer(), children, composeFile, __dirname, main(), pipeWithPrefix(), rootDir, services (+20 more)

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
Cohesion: 0.18
Nodes (13): createLevel(), deleteLevel(), listLevels(), updateLevel(), requireCenter(), { Router }, createLevel(), listLevels() (+5 more)

### Community 14 - "ref_lucide_react"
Cohesion: 0.07
Nodes (53): nextConfig, AdminHomeworkRoutePage(), HomeworkRoute(), AdminQuizRoutePage(), QuizRoute(), Footer(), AllCaughtUp(), StatusBadge() (+45 more)

### Community 15 - "teachers-saas/src/i18n/use-translations.ts"
Cohesion: 0.17
Nodes (16): useNow(), Level, useLevelLabel(), BUTTON, HomeworkCard(), QuizzesCard(), UI, duration() (+8 more)

### Community 16 - "ref_react"
Cohesion: 0.09
Nodes (38): D13. Shared polish (from the student app), B6. Safer destructive actions, ConfirmDeleteByName(), EmptyState(), EmptyStateProps, SkeletonCardGrid(), SkeletonListRows(), PrimaryButton() (+30 more)

### Community 17 - "LessonSectionsPreview.tsx"
Cohesion: 0.23
Nodes (14): handlePreviewFile(), ContentSection(), fileExt(), FileRow(), open(), getDownloadUrl(), isHttp(), Media() (+6 more)

### Community 18 - "sendSuccess"
Cohesion: 0.15
Nodes (22): blockStaff(), deleteStaff(), listStaff(), setAssistantTeachers(), unblockStaff(), updateStaff(), blockStudent(), deleteStudent() (+14 more)

### Community 19 - "assessment.js"
Cohesion: 0.14
Nodes (45): makeAssessmentController(), answerValues(), attemptStatus(), AUTO_TYPES, blank(), createAssessment(), deadlineOf(), deleteAssessment() (+37 more)

### Community 20 - "db.js"
Cohesion: 0.07
Nodes (25): { drizzle }, { Pool }, dotenv, envSchema, parsed, { z }, { getSignedUrl }, s3Client (+17 more)

### Community 21 - "getUsage"
Cohesion: 0.40
Nodes (6): getUsage(), Acceptance, Changes, Decision already made, Part 2: Question bank bugs, Root cause (verified against the live DB)

### Community 22 - "auth.routes.js"
Cohesion: 0.13
Nodes (19): signup(), requireStaffOrCenter(), idParam, { Router }, assertTeachers(), registerUser(), adminResetPasswordSchema, changePasswordSchema (+11 more)

### Community 23 - "assessment.schema.js"
Cohesion: 0.10
Nodes (16): answersMap, attemptParamSchema, gradesSchema, homeworkShape, idParamSchema, isoDate, name, password (+8 more)

### Community 24 - "Swagger Docs"
Cohesion: 0.09
Nodes (19): assessmentPaths, body(), pathsFor(), sec, uuidParam(), authPaths, coursePaths, filePaths (+11 more)

### Community 25 - "StudentHomeworkTab.tsx"
Cohesion: 0.09
Nodes (35): EmptyState(), EmptyStateProps, ErrorBox(), AllCaughtUp(), NoHomework(), NoLessons(), NoQuizzes(), NoResults() (+27 more)

### Community 26 - "Dashboard tsconfig"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+11 more)

### Community 27 - "AdminHomePage.tsx"
Cohesion: 0.12
Nodes (16): AdminHomeTabPage(), HeaderProps, ThemeToggle(), ThemeToggleProps, useDebounced(), GRADING_CHANGED, PendingGrading, usePendingGrading() (+8 more)

### Community 28 - "Student tsconfig"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 29 - "Unslop + depth spec (both apps)"
Cohesion: 0.12
Nodes (15): 0. Ground rules, 1. Direction (set from the user's "Calm academic" choice — do not stop to ask again), 2. Phase 0 — read before editing, 3. Phase 1 — tokens in `globals.css` (both apps), 4.1 Use 21st as reference only, 4.2 Implement once on the page, 4.3 Surface levels — the rule every component follows, 4.4 Login screen (`teachers-saas-dashboard/src/feature/login/page/page.tsx`) (+7 more)

### Community 30 - "ref_lucide_react"
Cohesion: 0.09
Nodes (31): BadgeVariant, DOT_CLASSES, StatusBadgeProps, API_BASE_URL, Course, Lesson, LessonContentType, LessonMaterial (+23 more)

### Community 31 - "file.js"
Cohesion: 0.21
Nodes (9): createPresignedDownloadUrl(), getDownloadUrl(), getUploadUrl(), crypto, generateDownloadUrl(), generateUploadUrl(), MAX_BYTES, path (+1 more)

### Community 32 - "lesson.routes.js"
Cohesion: 0.11
Nodes (18): getHealth(), deleteLesson(), markLessonCompleted(), updateLesson(), asyncHandler(), { Router }, { Router }, { Router } (+10 more)

### Community 33 - "GradedResult.tsx"
Cohesion: 0.08
Nodes (27): 0. Ground rules, Final report, M0. Shared motion helpers (do first), Order, P10. Results reveal, P11. Illustrated empty states, P12. Micro-interactions, P13. Public home page (`feature/home/page/HomePage.tsx`) (+19 more)

### Community 34 - "statistics.js"
Cohesion: 0.23
Nodes (13): getCenterStatistics(), getMyStatistics(), getStatistics(), { Router }, ASSESSMENTS, ATTEMPTS, getAtRiskStudents(), getCenterOverview() (+5 more)

### Community 35 - "authMiddleware.js"
Cohesion: 0.17
Nodes (19): assistantTeachers(), authenticate(), denyCenter(), { eq, and, isNull, asc }, extractToken(), jwt, optionalAuth(), requireStudent() (+11 more)

### Community 36 - "GradingPage"
Cohesion: 0.17
Nodes (17): D3. Cross-assessment grading queue, AdminHomeworkSubmissionRoutePage(), HomeworkGradingRoute(), AdminQuizSubmissionRoutePage(), QuizGradingRoute(), GradingPage(), finishQueue(), gradeInvalid() (+9 more)

### Community 37 - "teachers-saas-dashboard/src/app/[locale]/layout.tsx"
Cohesion: 0.05
Nodes (41): 0. Ground rules (apply to every package), A1. i18n for all student pages, A3. Quiz / homework taking UX (`AssessmentPage.tsx`), A4. Results view (`ResultCard` in `AssessmentPage.tsx`), A5. Navigation without full reloads, A6. Responsive navigation, A7. Lesson content polish (`LessonContent.tsx`), A8. Small-text sweep (+33 more)

### Community 38 - "LessonEditor.tsx"
Cohesion: 0.09
Nodes (38): M1. Modals always on top of everything (all dashboard tabs), M2. Course page: two-column layout + header stats chips, M5. Enroll popup: search by name, enroll several at once, AdminCourseRoutePage(), AdminModal(), AdminModalProps, ModalDirtyContext, noopSubscribe() (+30 more)

### Community 39 - "teachers-saas-dashboard/src/core/services/api.ts"
Cohesion: 0.15
Nodes (18): Home(), Header(), badge(), countFor(), handleLogout(), tabLabel(), useCurrentUser(), Login() (+10 more)

### Community 41 - "course.js"
Cohesion: 0.21
Nodes (9): deleteCourse(), getCourse(), listCourses(), createCourse(), deleteCourse(), { eq, and, isNull, ilike, or, desc, count }, getCourseById(), listCourses() (+1 more)

### Community 42 - "student_assessment/page/AssessmentPage.tsx"
Cohesion: 0.10
Nodes (30): Student_homework_page(), Student_quiz_page(), API_BASE_URL, apiFetch(), endSession(), SESSION_GONE, disableLeaveGuards(), Guard (+22 more)

### Community 43 - "drizzle-orm"
Cohesion: 0.15
Nodes (10): appSettings, { pgTable, integer, timestamp, check }, { sql }, auditLogs, { pgTable, uuid, varchar, text, timestamp, jsonb, index }, levels, { pgTable, uuid, varchar, integer, timestamp }, { eq, isNull } (+2 more)

### Community 44 - "AssessmentProgress.tsx"
Cohesion: 0.24
Nodes (7): D7. Assessment card status timeline + submissions progress, AssessmentPhase, assessmentPhase(), base, now, PHASE_STAGE, PhaseInput

### Community 45 - "Teacher Dashboard "Alive" Spec — `teachers-saas-dashboard`"
Cohesion: 0.22
Nodes (8): 0. Ground rules, D0. Motion groundwork (do first), D10. Inline quick actions, D11. Lesson editor live preview, D5. Statistics tab animations (no visual redesign), Final report, Order, Teacher Dashboard "Alive" Spec — `teachers-saas-dashboard`

### Community 47 - "admin_home/components/cards/StatisticsCards.tsx"
Cohesion: 0.23
Nodes (10): subscribeRM(), useCountUp(), useInView(), useNow(), useReducedMotion(), CountText(), KpiCardProps, KpiStatCard() (+2 more)

### Community 48 - "AppError"
Cohesion: 0.10
Nodes (36): db, AppError, bcrypt, { eq, and, isNull, count, inArray }, deleteStaff(), { eq, and, isNull, asc, inArray, ne, count, sql }, findStaffOrThrow(), listStaff() (+28 more)

### Community 49 - "useTranslations"
Cohesion: 0.09
Nodes (31): Student_home_page(), BlockedAccountPopup(), Footer(), FooterProps, HomeFooter(), StudentFooter(), Header(), HeaderProps (+23 more)

### Community 50 - "lesson.js"
Cohesion: 0.35
Nodes (11): getLesson(), contentTypesOf(), createLesson(), deleteLesson(), { eq, and, asc }, findLessonOrThrow(), getLessonById(), listCourseLessons() (+3 more)

### Community 51 - "Local test data (created 2026-12-15)"
Cohesion: 0.40
Nodes (4): Content, Local test data (created 2026-12-15), Seeded center (`seed-db.bat` or `npm run db:seed`), Student site (http://localhost:3002) — all 3rd Prep, password `student123`

### Community 52 - "question.routes.js"
Cohesion: 0.23
Nodes (11): createQuestion(), deleteQuestion(), listQuestions(), updateQuestion(), { Router }, createQuestion(), deleteQuestion(), findQuestionOrThrow() (+3 more)

### Community 53 - "teachers-saas/src/app/[locale]/layout.tsx"
Cohesion: 0.16
Nodes (14): geistMono, geistSans, LocaleLayout(), metadata, plexArabic, defaultLocale, getDirection(), isLocale() (+6 more)

### Community 55 - "LessonEditor"
Cohesion: 0.23
Nodes (10): isMiniQuizValid(), LessonEditor(), changeQuestionType(), handleSave(), removeChoice(), updateChoice(), updateQuestion(), newQuestion() (+2 more)

### Community 56 - "Dashboard Modals + Course Page Spec — `teachers-saas-dashboard`"
Cohesion: 0.25
Nodes (7): 0. Ground rules, Dashboard Modals + Course Page Spec — `teachers-saas-dashboard`, Final report, i18n keys to add (both `en.json` and `ar.json`), M3. Lesson rows (improved list rows), M4. Enrolled students column: search + confirm unenroll, Order

### Community 60 - "Changes"
Cohesion: 0.20
Nodes (10): createPresignedUploadUrl(), Acceptance, Changes, Current behaviour, Part 4: Lesson upload limit of 20 MB, formatSize(), handleFileUpload(), updateSection() (+2 more)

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

### Community 68 - "Part 3: Question images (stem + each MCQ choice)"
Cohesion: 0.29
Nodes (7): refineQuestion(), Acceptance, Backend, Data model, Decision already made, Part 3: Question images (stem + each MCQ choice), Student app

### Community 69 - "teachers-saas-dashboard/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 70 - "teachers-saas/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 75 - "adminHomeService.ts"
Cohesion: 0.10
Nodes (43): D2. Pending-grading badges on the tab bar, apiFetch(), AdminStatisticsTab(), AdminStudentsTab(), handleCreateStudent(), handleEditStudent(), handleRemoveStudent(), handleResetPassword() (+35 more)

### Community 76 - "LessonPreview.tsx"
Cohesion: 0.39
Nodes (7): NoLessons(), LessonPreview(), MiniQuizPreview(), firstItem(), hasPreviewSections(), lessonEntries(), LessonSectionsPreview()

### Community 78 - "AssessmentProgress.tsx"
Cohesion: 0.43
Nodes (5): COURSE_COLOR, CourseColor, courseColor(), AssessmentProgress(), Props

### Community 79 - "course.routes.js"
Cohesion: 0.12
Nodes (21): createCourse(), updateCourse(), enrollStudent(), listCourseStudents(), unenrollStudent(), createLesson(), listCourseLessons(), homeworkController (+13 more)

### Community 80 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, db:generate, db:purge-deleted-assessments, db:push, db:seed, db:studio, db:wipe, dev (+2 more)

### Community 81 - "useTranslations"
Cohesion: 0.16
Nodes (13): A2. Dark mode on student pages, ThemeToggle(), ThemeToggleProps, TEACHER_PHONE, MissionVisionCard(), MissionVisionCardProps, TeacherBioCard(), ContactPopup() (+5 more)

### Community 82 - "loginRateLimit.js"
Cohesion: 0.60
Nodes (4): failures, isLocked(), loginRateLimit(), recordFailure()

### Community 83 - "Part 1: Lesson page protection (student app only)"
Cohesion: 0.40
Nodes (5): Acceptance, Decision already made, Implementation, Part 1: Lesson page protection (student app only), Scope

### Community 85 - "LessonCard.tsx"
Cohesion: 0.31
Nodes (7): LessonContentItem, LessonSection, base, zero, LessonContentCounts, lessonContentCounts(), walk()

## Knowledge Gaps
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Changes` connect `Changes` to `file.js`?**
  _High betweenness centrality (0.182) - this node is a cross-community bridge._
- **Should `seed.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05673274094326726 - nodes in this community are weakly interconnected._
- **Why does `generateUploadUrl()` connect `file.js` to `seed.js`, `AppError`, `Changes`?**
  _High betweenness centrality (0.145) - this node is a cross-community bridge._
- **Should `SecondaryButton` be split into smaller, more focused modules?**
  _Cohesion score 0.10204081632653061 - nodes in this community are weakly interconnected._
- **Why does `formatSize()` connect `Changes` to `ref_lucide_react`, `LessonEditor`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **Should `DB Course Schema` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._
- **Should `scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._