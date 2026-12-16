# Graph Report - LearnFlow  (2026-12-13)

## Corpus Check
- 300 files · ~108,176 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .example 2, .bat 2)

## Summary
- 1773 nodes · 4860 edges · 87 communities (67 shown, 20 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 191 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2ab2d254`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sendSuccess
- level.routes.js
- DB Course Schema
- file.js
- Drizzle & Tooling Config
- backend/package.json
- teachers-saas-dashboard/src/core/models/mock-data.ts
- Student Mock Data
- Dev Runner Script
- Docker Compose
- AppError
- Student App Deps
- Dashboard App Deps
- GradingPage.tsx
- seedContent.js
- CourseLessonsSection.tsx
- Auth Controllers
- ref_react
- sendSuccess
- assessment.js
- statistics.js
- useTranslations
- seed.js
- assessment.schema.js
- Swagger Docs
- StudentHomeworkTab.tsx
- Dashboard tsconfig
- HomePage.tsx
- Student tsconfig
- teachers-saas/src/i18n/dictionaries.ts
- LessonSectionsPreview.tsx
- apiFetch
- student.routes.js
- GradedResult.tsx
- assessment.routes.factory.js
- teachers-saas-dashboard/src/core/constants/index.ts
- db.js
- teachers-saas-dashboard/src/app/[locale]/layout.tsx
- authMiddleware.js
- useTranslations
- teachers-saas-dashboard/eslint.config.mjs
- ToastApi
- student_assessment/page/AssessmentPage.tsx
- LessonsCard.tsx
- AssessmentCardProps
- question.routes.js
- postcss.config.mjs
- apiFetch
- LessonCard.tsx
- teachers-saas/src/core/components/header.tsx
- LessonEditor.tsx
- AssessmentProgress.tsx
- configrations.js
- teachers-saas/src/app/[locale]/layout.tsx
- scripts
- teachers-saas/src/core/components/secondarybutton.tsx
- lesson.schema.js
- Props
- CLAUDE.md
- Dashboard Modals + Course Page Spec — `teachers-saas-dashboard`
- Toast.tsx
- Props
- student_lesson_page/page/page.tsx
- lessonPageService.ts
- Phase A — Student app (`teachers-saas`)
- 🚀 Getting Started
- UI/UX Improvement Spec — `teachers-saas` (student app) and `teachers-saas-dashboard` (teacher app)
- Phase B — Dashboard (`teachers-saas-dashboard`)
- assessmentPhase.ts
- teachers-saas-dashboard/README.md
- teachers-saas/README.md
- teachers-saas/AGENTS.md
- teachers-saas-dashboard/AGENTS.md
- admin_home/components/cards/StatisticsCards.tsx
- teachers-saas-dashboard/src/i18n/dictionaries.ts
- StudentCardProps
- AdminModalProps
- SearchFilterBarProps
- Props
- useTranslations
- CourseCardProps
- LessonCardProps
- HeaderProps
- Props
- teachers-saas/next.config.ts

## God Nodes (most connected - your core abstractions)
1. `useTranslations()` - 93 edges
2. `useTranslations()` - 67 edges
3. `apiFetch()` - 59 edges
4. `sendSuccess()` - 55 edges
5. `AppError` - 48 edges
6. `SecondaryButton()` - 41 edges
7. `PrimaryButton()` - 39 edges
8. `useToast()` - 36 edges
9. `AdminModal()` - 34 edges
10. `GradingPage()` - 33 edges

## Surprising Connections (you probably didn't know these)
- `D2. Pending-grading badges on the tab bar` --references--> `fetchPlatformStatistics()`  [INFERRED]
  docs/dashboard-alive-spec.md → teachers-saas-dashboard/src/feature/admin/admin_home/services/adminHomeService.ts
- `Final report` --references--> `buildGradingQueue()`  [INFERRED]
  docs/dashboard-alive-spec.md → teachers-saas-dashboard/src/feature/admin/admin_assessment/services/gradingQueue.ts
- `M5. Enroll popup: search by name, enroll several at once` --references--> `enrollStudentToCourse()`  [INFERRED]
  docs/dashboard-course-spec.md → teachers-saas-dashboard/src/feature/admin/admin_course_page/services/coursePageService.ts
- `B1. `AdminModal` accessibility and safe close` --references--> `AdminModal()`  [INFERRED]
  docs/ui-ux-spec.md → teachers-saas-dashboard/src/core/components/AdminModal.tsx
- `A1. i18n for all student pages` --references--> `StudentSection`  [INFERRED]
  docs/ui-ux-spec.md → teachers-saas/src/feature/student/student_home/components/StudentTabBar.tsx

## Import Cycles
- 2-file cycle: `backend/src/models/courses.js -> backend/src/models/users.js -> backend/src/models/courses.js`
- 2-file cycle: `backend/src/models/courses.js -> backend/src/models/homeworks.js -> backend/src/models/courses.js`
- 2-file cycle: `backend/src/models/courses.js -> backend/src/models/lessons.js -> backend/src/models/courses.js`
- 2-file cycle: `backend/src/models/courses.js -> backend/src/models/quizzes.js -> backend/src/models/courses.js`
- 2-file cycle: `backend/src/models/homeworks.js -> backend/src/models/questions.js -> backend/src/models/homeworks.js`
- 2-file cycle: `backend/src/models/homeworks.js -> backend/src/models/users.js -> backend/src/models/homeworks.js`
- 2-file cycle: `backend/src/models/quizzes.js -> backend/src/models/users.js -> backend/src/models/quizzes.js`
- 2-file cycle: `backend/src/models/questions.js -> backend/src/models/quizzes.js -> backend/src/models/questions.js`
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

## Communities (87 total, 20 thin omitted)

### Community 0 - "sendSuccess"
Cohesion: 0.15
Nodes (19): enrollStudent(), listCourseStudents(), unenrollStudent(), createLesson(), deleteLesson(), getLesson(), listCourseLessons(), markLessonCompleted() (+11 more)

### Community 1 - "level.routes.js"
Cohesion: 0.18
Nodes (12): express@^4.21.2, getHealth(), asyncHandler(), { Router }, apiRouter, { Router }, { Router }, createLevelSchema (+4 more)

### Community 2 - "DB Course Schema"
Cohesion: 0.07
Nodes (40): courses, coursesRelations, courseStudents, courseStudentsRelations, { pgTable, uuid, varchar, text, timestamp, jsonb, index, uniqueIndex }, { relations }, homeworkAnswers, homeworkAnswersRelations (+32 more)

### Community 3 - "file.js"
Cohesion: 0.24
Nodes (10): createPresignedDownloadUrl(), createPresignedUploadUrl(), ensureBucketExists(), getDownloadUrl(), getUploadUrl(), crypto, generateDownloadUrl(), generateUploadUrl() (+2 more)

### Community 4 - "Drizzle & Tooling Config"
Cohesion: 0.05
Nodes (34): dotenv, fs, path, description, devDependencies, concurrently@^9.1.2, name, private (+26 more)

### Community 5 - "backend/package.json"
Cohesion: 0.08
Nodes (35): dependencies, @aws-sdk/client-s3@^3.1175.0, @aws-sdk/s3-request-presigner@^3.1175.0, bcryptjs@^3.0.3, cookie-parser@^1.4.7, cors@^2.8.5, dotenv@^16.4.7, drizzle-orm@^0.45.4 (+27 more)

### Community 6 - "teachers-saas-dashboard/src/core/models/mock-data.ts"
Cohesion: 0.07
Nodes (37): mockCourse, mockCourses, mockCourseStudent, mockCourseStudents, mockHomework, mockHomeworkAnswers, mockHomeworkQuestions, mockHomeworks (+29 more)

### Community 7 - "Student Mock Data"
Cohesion: 0.06
Nodes (42): mockCourse, mockCourses, mockCourseStudent, mockCourseStudents, mockHomework, mockHomeworkAnswers, mockHomeworkQuestions, mockHomeworks (+34 more)

### Community 8 - "Dev Runner Script"
Cohesion: 0.08
Nodes (26): children, composeFile, __dirname, main(), pipeWithPrefix(), rootDir, services, shutdown() (+18 more)

### Community 9 - "Docker Compose"
Cohesion: 0.06
Nodes (38): container_name, environment, healthcheck, image, networks, ports, restart, volumes (+30 more)

### Community 10 - "AppError"
Cohesion: 0.18
Nodes (22): AppError, { eq, and, isNull, ilike, or, desc, count }, findActiveCourseOrThrow(), enrollStudent(), { eq, and, isNull, desc }, unenrollStudent(), contentTypesOf(), deleteLesson() (+14 more)

### Community 11 - "Student App Deps"
Cohesion: 0.08
Nodes (34): @tailwindcss/postcss, dependencies, lucide-react@^1.48.0, next@16.3.5, react@19.2.8, react-dom@19.2.8, devDependencies, eslint@^9 (+26 more)

### Community 12 - "Dashboard App Deps"
Cohesion: 0.08
Nodes (34): @tailwindcss/turbopack, dependencies, lucide-react@^1.79.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9 (+26 more)

### Community 13 - "GradingPage.tsx"
Cohesion: 0.09
Nodes (35): D3. Cross-assessment grading queue, AdminHomeworkSubmissionRoutePage(), HomeworkGradingRoute(), AdminQuizSubmissionRoutePage(), QuizGradingRoute(), UnsavedBadge(), useDebounced(), GRADING_CHANGED (+27 more)

### Community 14 - "seedContent.js"
Cohesion: 0.15
Nodes (8): ATTEMPTS, COURSES, HOMEWORKS, mq(), mqTf(), QUIZZES, T, TF

### Community 15 - "CourseLessonsSection.tsx"
Cohesion: 0.10
Nodes (35): D13. Shared polish (from the student app), M2. Course page: two-column layout + header stats chips, AdminCourseRoutePage(), EmptyState(), EmptyStateProps, NoStats(), SkeletonCardGrid(), SkeletonListRows() (+27 more)

### Community 16 - "Auth Controllers"
Cohesion: 0.21
Nodes (12): { Router }, adminResetPasswordSchema, changePasswordSchema, updateProfileSchema, { z }, loginSchema, mapNumberAlias(), phoneSchema (+4 more)

### Community 17 - "ref_react"
Cohesion: 0.11
Nodes (33): D10. Inline quick actions, AdminModal(), ModalDirtyContext, noopSubscribe(), openStack, NoQuizzes(), PrimaryButton(), PrimaryButtonProps (+25 more)

### Community 18 - "sendSuccess"
Cohesion: 0.13
Nodes (20): createCourse(), deleteCourse(), getCourse(), listCourses(), updateCourse(), homeworkController, quizController, { Router } (+12 more)

### Community 19 - "assessment.js"
Cohesion: 0.14
Nodes (44): makeAssessmentController(), answerValues(), attemptStatus(), AUTO_TYPES, blank(), createAssessment(), deadlineOf(), deleteAssessment() (+36 more)

### Community 20 - "statistics.js"
Cohesion: 0.24
Nodes (10): getMyStatistics(), getStatistics(), { Router }, ASSESSMENTS, ATTEMPTS, getPlatformStatistics(), getStudentStatistics(), pct() (+2 more)

### Community 21 - "useTranslations"
Cohesion: 0.12
Nodes (28): ThemeToggle(), ThemeToggleProps, useNow(), MissionVisionCard(), MissionVisionCardProps, TeacherBioCard(), ContactPopup(), BUTTON (+20 more)

### Community 22 - "seed.js"
Cohesion: 0.08
Nodes (32): db, bcrypt, buildSections(), { eq, and }, putAsset(), { PutObjectCommand }, seed(), seedAttempt() (+24 more)

### Community 23 - "assessment.schema.js"
Cohesion: 0.09
Nodes (19): answersMap, attemptParamSchema, courseIdParamSchema, createHomeworkSchema, createQuizSchema, gradesSchema, homeworkShape, idParamSchema (+11 more)

### Community 24 - "Swagger Docs"
Cohesion: 0.09
Nodes (19): assessmentPaths, body(), pathsFor(), sec, uuidParam(), authPaths, coursePaths, filePaths (+11 more)

### Community 25 - "StudentHomeworkTab.tsx"
Cohesion: 0.12
Nodes (26): EmptyState(), EmptyStateProps, ErrorBox(), AllCaughtUp(), NoHomework(), NoLessons(), NoQuizzes(), NoResults() (+18 more)

### Community 26 - "Dashboard tsconfig"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+11 more)

### Community 27 - "HomePage.tsx"
Cohesion: 0.19
Nodes (15): LocaleHomePage(), LocaleHomePage(), Reveal(), subscribeRM(), useCountUp(), useInView(), useReducedMotion(), ParallaxImage() (+7 more)

### Community 28 - "Student tsconfig"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 29 - "teachers-saas/src/i18n/dictionaries.ts"
Cohesion: 0.21
Nodes (8): dictionaries, Dictionary, defaultLocale, Locale, locales, config, getPreferredLocale(), proxy()

### Community 30 - "LessonSectionsPreview.tsx"
Cohesion: 0.27
Nodes (12): ContentSection(), fileExt(), FileRow(), open(), getDownloadUrl(), isHttp(), Media(), Notes() (+4 more)

### Community 31 - "apiFetch"
Cohesion: 0.08
Nodes (51): B6. Safer destructive actions, ConfirmDeleteByName(), NoResults(), FilterOption, SearchFilterBar(), Course, Level, Student (+43 more)

### Community 32 - "student.routes.js"
Cohesion: 0.24
Nodes (12): blockStudent(), deleteStudent(), getStudent(), listStudents(), unblockStudent(), updateStudent(), { Router }, setStudentBlocked() (+4 more)

### Community 33 - "GradedResult.tsx"
Cohesion: 0.08
Nodes (24): 0. Ground rules, Final report, M0. Shared motion helpers (do first), Order, P11. Illustrated empty states, P12. Micro-interactions, P13. Public home page (`feature/home/page/HomePage.tsx`), P2. "Up next" strip (+16 more)

### Community 34 - "assessment.routes.factory.js"
Cohesion: 0.19
Nodes (13): authenticate(), extractToken(), optionalAuth(), requireStudent(), requireTeacher(), resolveUserFromToken(), validate(), makeAssessmentRouter() (+5 more)

### Community 35 - "teachers-saas-dashboard/src/core/constants/index.ts"
Cohesion: 0.50
Nodes (3): ADMIN_TABS, AdminTabSlug, API_BASE_URL

### Community 36 - "db.js"
Cohesion: 0.13
Nodes (23): { drizzle }, { Pool }, dotenv, envSchema, parsed, { z }, { getSignedUrl }, s3Client (+15 more)

### Community 37 - "teachers-saas-dashboard/src/app/[locale]/layout.tsx"
Cohesion: 0.21
Nodes (9): B3. Unified toast feedback, geistMono, geistSans, LocaleLayout(), metadata, plexArabic, ToastProvider(), getDirection() (+1 more)

### Community 38 - "authMiddleware.js"
Cohesion: 0.10
Nodes (26): getMe(), login(), logout(), signup(), { eq, and, isNull }, jwt, auditLogs, { pgTable, uuid, varchar, text, timestamp, jsonb, index } (+18 more)

### Community 39 - "useTranslations"
Cohesion: 0.10
Nodes (22): AdminLessonRoutePage(), AdminHomeTabPage(), Home(), Footer(), Header(), badge(), countFor(), handleLogout() (+14 more)

### Community 42 - "student_assessment/page/AssessmentPage.tsx"
Cohesion: 0.08
Nodes (36): P10. Results reveal, A2. Dark mode on student pages, Student_homework_page(), Student_quiz_page(), API_BASE_URL, TEACHER_PHONE, apiFetch(), disableLeaveGuards() (+28 more)

### Community 43 - "LessonsCard.tsx"
Cohesion: 0.29
Nodes (9): CourseColor, courseColor(), PALETTE, ChipKey, CHIPS, chipsFor(), LessonCard(), CourseProgress() (+1 more)

### Community 45 - "question.routes.js"
Cohesion: 0.19
Nodes (12): createQuestion(), deleteQuestion(), listQuestions(), updateQuestion(), { Router }, listQuestions(), baseShape, createQuestionSchema (+4 more)

### Community 47 - "apiFetch"
Cohesion: 0.13
Nodes (33): AdminHomeworkRoutePage(), HomeworkRoute(), AdminQuizRoutePage(), QuizRoute(), NoHomework(), useNow(), AssessmentDetailsSection(), AssessmentForm() (+25 more)

### Community 48 - "LessonCard.tsx"
Cohesion: 0.31
Nodes (7): LessonContentItem, LessonSection, base, zero, LessonContentCounts, lessonContentCounts(), walk()

### Community 49 - "teachers-saas/src/core/components/header.tsx"
Cohesion: 0.08
Nodes (34): Student_home_page(), BlockedAccountPopup(), Footer(), FooterProps, HomeFooter(), StudentFooter(), Header(), HeaderProps (+26 more)

### Community 50 - "LessonEditor.tsx"
Cohesion: 0.15
Nodes (16): D11. Lesson editor live preview, formatSize(), isMiniQuizValid(), LessonEditor(), changeQuestionType(), handleFileUpload(), handlePreviewFile(), handleSave() (+8 more)

### Community 51 - "AssessmentProgress.tsx"
Cohesion: 0.23
Nodes (12): NoLessons(), CourseColor, courseColor(), PALETTE, AssessmentProgress(), Props, LessonPreview(), MiniQuizPreview() (+4 more)

### Community 52 - "configrations.js"
Cohesion: 0.33
Nodes (9): adminResetPassword(), changePassword(), updateProfile(), bcrypt, changeOwnPassword(), { eq, and, ne, isNull }, resetPasswordByTeacher(), updatePasswordWithAudit() (+1 more)

### Community 53 - "teachers-saas/src/app/[locale]/layout.tsx"
Cohesion: 0.24
Nodes (7): geistMono, geistSans, LocaleLayout(), metadata, plexArabic, getDirection(), isLocale()

### Community 54 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, db:generate, db:push, db:seed, db:studio, db:wipe, dev, dev:token (+1 more)

### Community 56 - "lesson.schema.js"
Cohesion: 0.20
Nodes (9): courseIdParamSchema, createLessonSchema, lessonIdParamSchema, lessonSectionSchema, lessonSectionsSchema, miniQuizQuestionSchema, miniQuizSchema, updateLessonSchema (+1 more)

### Community 59 - "Dashboard Modals + Course Page Spec — `teachers-saas-dashboard`"
Cohesion: 0.22
Nodes (8): 0. Ground rules, Dashboard Modals + Course Page Spec — `teachers-saas-dashboard`, Final report, i18n keys to add (both `en.json` and `ar.json`), M3. Lesson rows (improved list rows), M4. Enrolled students column: search + confirm unenroll, M5. Enroll popup: search by name, enroll several at once, Order

### Community 60 - "Toast.tsx"
Cohesion: 0.13
Nodes (19): M1. Modals always on top of everything (all dashboard tabs), useModalDirty(), DURATION, ToastAction, ToastCard(), ToastContext, ToastItem, ToastKind (+11 more)

### Community 62 - "student_lesson_page/page/page.tsx"
Cohesion: 0.10
Nodes (33): A7. Lesson content polish (`LessonContent.tsx`), Student_lesson_page(), LessonSections, navigate(), Pushable, VTDocument, fetchLesson(), fetchStudentLessons() (+25 more)

### Community 63 - "lessonPageService.ts"
Cohesion: 0.28
Nodes (8): LessonMiniQuizQuestion, LessonSections, DownloadUrlResponse, fetchLesson(), putWithProgress(), requestUploadUrl(), uploadFileToMinio(), UploadUrlResponse

### Community 64 - "Phase A — Student app (`teachers-saas`)"
Cohesion: 0.25
Nodes (8): A1. i18n for all student pages, A3. Quiz / homework taking UX (`AssessmentPage.tsx`), A4. Results view (`ResultCard` in `AssessmentPage.tsx`), A5. Navigation without full reloads, A6. Responsive navigation, A8. Small-text sweep, A9. Empty states (student), Phase A — Student app (`teachers-saas`)

### Community 65 - "🚀 Getting Started"
Cohesion: 0.29
Nodes (6): 1. Install Dependencies, 2. Run Directly with Node.js, 3. Database Management (Drizzle ORM), 📁 Directory Structure, 🚀 Getting Started, Teachers-SaaS Backend API

### Community 66 - "UI/UX Improvement Spec — `teachers-saas` (student app) and `teachers-saas-dashboard` (teacher app)"
Cohesion: 0.22
Nodes (8): 0. Ground rules (apply to every package), C1. Fonts, C2. Reduced motion, C3. Focus visibility, Out of scope (do not do), Phase C — Both apps, Suggested order and commits, UI/UX Improvement Spec — `teachers-saas` (student app) and `teachers-saas-dashboard` (teacher app)

### Community 67 - "Phase B — Dashboard (`teachers-saas-dashboard`)"
Cohesion: 0.25
Nodes (8): B1. `AdminModal` accessibility and safe close, B2. Unsaved-changes guard on editor pages, B4. Grading workflow (`GradingPage.tsx`), B5. Lesson editor upload and ordering (`LessonEditor.tsx`), B7. Split `AdminSettingsTab.tsx` (870 lines), B8. Dashboard dark-mode gaps, B9. Small-text sweep (dashboard), Phase B — Dashboard (`teachers-saas-dashboard`)

### Community 68 - "assessmentPhase.ts"
Cohesion: 0.29
Nodes (5): AssessmentPhase, base, now, PHASE_STAGE, PhaseInput

### Community 69 - "teachers-saas-dashboard/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 70 - "teachers-saas/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 75 - "admin_home/components/cards/StatisticsCards.tsx"
Cohesion: 0.14
Nodes (17): 0. Ground rules, D0. Motion groundwork (do first), D2. Pending-grading badges on the tab bar, D5. Statistics tab animations (no visual redesign), Final report, Order, Teacher Dashboard "Alive" Spec — `teachers-saas-dashboard`, Reveal() (+9 more)

### Community 76 - "teachers-saas-dashboard/src/i18n/dictionaries.ts"
Cohesion: 0.19
Nodes (8): dictionaries, Dictionary, defaultLocale, Locale, locales, config, getPreferredLocale(), proxy()

### Community 78 - "AdminModalProps"
Cohesion: 0.20
Nodes (3): AdminModalProps, Props, AdminTabBarProps

### Community 81 - "useTranslations"
Cohesion: 0.14
Nodes (21): D7. Assessment card status timeline + submissions progress, nextConfig, AllCaughtUp(), BadgeVariant, StatusBadge(), StatusBadgeProps, VARIANT_CLASSES, VisibilitySwitch() (+13 more)

## Knowledge Gaps
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Lesson` connect `CourseLessonsSection.tsx` to `teachers-saas-dashboard/src/core/models/mock-data.ts`, `useTranslations`, `LessonCard.tsx`, `useTranslations`, `lessonPageService.ts`, `apiFetch`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Should `DB Course Schema` be split into smaller, more focused modules?**
  _Cohesion score 0.07246376811594203 - nodes in this community are weakly interconnected._
- **Why does `drizzle-orm` connect `authMiddleware.js` to `DB Course Schema`, `db.js`, `backend/package.json`, `AppError`, `assessment.js`, `configrations.js`, `statistics.js`, `seed.js`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `Drizzle & Tooling Config` be split into smaller, more focused modules?**
  _Cohesion score 0.05110336817653891 - nodes in this community are weakly interconnected._
- **Why does `dotenv` connect `backend/package.json` to `Drizzle & Tooling Config`, `db.js`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `backend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.0761904761904762 - nodes in this community are weakly interconnected._
- **Should `teachers-saas-dashboard/src/core/models/mock-data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06538461538461539 - nodes in this community are weakly interconnected._