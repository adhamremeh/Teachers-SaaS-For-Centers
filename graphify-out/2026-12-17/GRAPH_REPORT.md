# Graph Report - LearnFlowForCenters  (2026-12-17)

## Corpus Check
- 314 files · ~130,683 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .example 2, .bat 2)

## Summary
- 1885 nodes · 5170 edges · 93 communities (72 shown, 21 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 234 edges (avg confidence: 0.88)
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
- level.js
- teachers-saas/src/i18n/use-translations.ts
- ref_lucide_react
- authMiddleware.js
- student.routes.js
- assessment.js
- db.js
- question.js
- auth.routes.js
- assessment.schema.js
- Swagger Docs
- StudentHomeworkTab.tsx
- Dashboard tsconfig
- admin_home/components/cards/StatisticsCards.tsx
- Student tsconfig
- Unslop + depth spec (both apps)
- LessonSectionsPreview.tsx
- file.js
- LessonEditor
- GradedResult.tsx
- statistics.js
- assessment.routes.factory.js
- GradingPage.tsx
- teachers-saas-dashboard/src/app/[locale]/layout.tsx
- LessonEditor.tsx
- teachers-saas-dashboard/src/core/components/header.tsx
- teachers-saas-dashboard/eslint.config.mjs
- apiFetch
- student_assessment/page/AssessmentPage.tsx
- LessonEditor.tsx
- Teacher Dashboard "Alive" Spec — `teachers-saas-dashboard`
- Part 3: Question images (stem + each MCQ choice)
- postcss.config.mjs
- testClient.js
- AppError
- useTranslations
- LessonPreview.tsx
- Local test data (created 2026-12-15)
- question.routes.js
- teachers-saas/src/app/[locale]/layout.tsx
- ToastApi
- dev.mjs
- lesson.schema.js
- AssessmentCardProps
- CLAUDE.md
- Props
- Body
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
- lessonContent.ts
- StudentCardProps
- LessonsCard.tsx
- sendSuccess
- scripts
- aboutTeacherCard.tsx
- AdminCoursesTab
- CourseLessonsSection
- assessmentPhase.ts
- LessonCardProps
- assessments.swagger.js
- runAssessmentsTests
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
10. `GradingPage()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `P13. Public home page (`feature/home/page/HomePage.tsx`)` --references--> `StatisticsCard()`  [INFERRED]
  docs/student-alive-spec.md → teachers-saas/src/feature/home/components/statisticsCard.tsx
- `Final report` --references--> `buildGradingQueue()`  [INFERRED]
  docs/dashboard-alive-spec.md → teachers-saas-dashboard/src/feature/admin/admin_assessment/services/gradingQueue.ts
- `B1. `AdminModal` accessibility and safe close` --references--> `AdminModal()`  [INFERRED]
  docs/ui-ux-spec.md → teachers-saas-dashboard/src/core/components/AdminModal.tsx
- `Changes` --references--> `registerUser()`  [INFERRED]
  docs/protection-questions-limits-spec.md → backend/src/services/auth_service/signup.js
- `P8. Lesson page reading flow + back button` --references--> `fetchStudentLessons()`  [INFERRED]
  docs/student-alive-spec.md → teachers-saas/src/feature/student/student_home/services/lessonService.ts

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

## Communities (93 total, 21 thin omitted)

### Community 0 - "seed.js"
Cohesion: 0.08
Nodes (29): ensureBucketExists(), bcrypt, buildSections(), { eq, and }, putAsset(), { PutObjectCommand }, seed(), seedAttempt() (+21 more)

### Community 1 - "SecondaryButton"
Cohesion: 0.13
Nodes (25): QuestionImage(), AssessmentQuestionsSection(), handleSave(), Props, PickerBody(), QuestionPickerModal(), AssessmentQuestion, errorMessage() (+17 more)

### Community 2 - "DB Course Schema"
Cohesion: 0.07
Nodes (43): courses, coursesRelations, courseStudents, courseStudentsRelations, { pgTable, uuid, varchar, text, timestamp, jsonb, index, uniqueIndex }, { relations }, homeworkAnswers, homeworkAnswersRelations (+35 more)

### Community 3 - "Spec: lesson protection, question bank fixes, question images, upload limit, student cap"
Cohesion: 0.10
Nodes (20): getUsage(), Acceptance, Acceptance, Acceptance, Acceptance, Changes, Changes, Decision already made (+12 more)

### Community 4 - "scripts"
Cohesion: 0.10
Nodes (20): description, name, private, scripts, build:all, db:push, db:seed, db:studio (+12 more)

### Community 5 - "backend/package.json"
Cohesion: 0.09
Nodes (29): dependencies, @aws-sdk/client-s3@^3.1175.0, @aws-sdk/s3-request-presigner@^3.1175.0, bcryptjs@^3.0.3, dotenv@^16.4.7, drizzle-orm@^0.45.4, express@^4.21.2, helmet@^8.0.0 (+21 more)

### Community 6 - "authHelpers.js"
Cohesion: 0.14
Nodes (23): adminResetPassword(), changePassword(), updateProfile(), login(), logout(), printDevTokens(), changeOwnPassword(), resetPasswordByTeacher() (+15 more)

### Community 7 - "promo.js"
Cohesion: 0.11
Nodes (13): dotenv, fs, path, { chromium }, caption(), card(), { chromium }, fs (+5 more)

### Community 8 - "run-all.js"
Cohesion: 0.16
Nodes (15): runHealthAndSwaggerTests(), runAuthTests(), runCleanupMutationTests(), runStudentsAndCoursesTests(), runLessonsAndFilesTests(), runBlockAndFilterTests(), runStudentStatisticsTests(), runCenterIsolationTests() (+7 more)

### Community 9 - "Docker Compose"
Cohesion: 0.06
Nodes (39): container_name, environment, healthcheck, image, networks, ports, restart, volumes (+31 more)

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
Cohesion: 0.36
Nodes (6): requireCenter(), { Router }, createLevelSchema, levelIdParamSchema, updateLevelSchema, { z }

### Community 14 - "level.js"
Cohesion: 0.21
Nodes (10): createLevel(), deleteLevel(), listLevels(), updateLevel(), { and, asc, eq, inArray, isNull, sql }, createLevel(), deleteLevel(), findLevelOrThrow() (+2 more)

### Community 15 - "teachers-saas/src/i18n/use-translations.ts"
Cohesion: 0.13
Nodes (24): P2. "Up next" strip, useNow(), BUTTON, HomeworkCard(), QuizzesCard(), UI, RecentResultsCard(), UpcomingDeadlinesCard() (+16 more)

### Community 16 - "ref_lucide_react"
Cohesion: 0.09
Nodes (32): nextConfig, AdminLessonRoutePage(), EmptyState(), EmptyStateProps, Footer(), FilterOption, SectionBanner(), SectionBannerProps (+24 more)

### Community 17 - "authMiddleware.js"
Cohesion: 0.38
Nodes (9): assistantTeachers(), authenticate(), { eq, and, isNull, asc }, extractToken(), jwt, optionalAuth(), resolveUserFromToken(), resolveWorkspace() (+1 more)

### Community 18 - "student.routes.js"
Cohesion: 0.31
Nodes (8): requireStaffOrCenter(), requireTeacher(), { Router }, listStudentsQuerySchema, studentIdParamSchema, studentTeachersSchema, updateStudentSchema, { z }

### Community 19 - "assessment.js"
Cohesion: 0.11
Nodes (56): makeAssessmentController(), getLesson(), answerValues(), attemptStatus(), AUTO_TYPES, blank(), createAssessment(), deadlineOf() (+48 more)

### Community 20 - "db.js"
Cohesion: 0.07
Nodes (19): db, { drizzle }, { Pool }, dotenv, envSchema, parsed, { z }, { ZodError } (+11 more)

### Community 21 - "question.js"
Cohesion: 0.17
Nodes (9): createQuestion(), deleteQuestion(), { eq, and, ilike, desc, count, sql }, findQuestionOrThrow(), listQuestions(), normalize(), updateQuestion(), refineQuestion() (+1 more)

### Community 22 - "auth.routes.js"
Cohesion: 0.13
Nodes (21): getMe(), failures, isLocked(), loginRateLimit(), recordFailure(), idParam, { Router }, adminResetPasswordSchema (+13 more)

### Community 23 - "assessment.schema.js"
Cohesion: 0.07
Nodes (31): createLesson(), listCourseLessons(), homeworkController, quizController, { Router }, answersMap, attemptParamSchema, courseIdParamSchema (+23 more)

### Community 24 - "Swagger Docs"
Cohesion: 0.11
Nodes (14): authPaths, coursePaths, filePaths, healthPaths, swaggerSpec, swaggerUi, lessonPaths, levelPaths (+6 more)

### Community 25 - "StudentHomeworkTab.tsx"
Cohesion: 0.11
Nodes (31): EmptyState(), EmptyStateProps, ErrorBox(), AllCaughtUp(), NoHomework(), NoLessons(), NoQuizzes(), NoResults() (+23 more)

### Community 26 - "Dashboard tsconfig"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+11 more)

### Community 27 - "admin_home/components/cards/StatisticsCards.tsx"
Cohesion: 0.27
Nodes (6): subscribeRM(), useCountUp(), useReducedMotion(), CountText(), KpiCardProps, PercentageCardProps

### Community 28 - "Student tsconfig"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 29 - "Unslop + depth spec (both apps)"
Cohesion: 0.12
Nodes (15): 0. Ground rules, 1. Direction (set from the user's "Calm academic" choice — do not stop to ask again), 2. Phase 0 — read before editing, 3. Phase 1 — tokens in `globals.css` (both apps), 4.1 Use 21st as reference only, 4.2 Implement once on the page, 4.3 Surface levels — the rule every component follows, 4.4 Login screen (`teachers-saas-dashboard/src/feature/login/page/page.tsx`) (+7 more)

### Community 30 - "LessonSectionsPreview.tsx"
Cohesion: 0.22
Nodes (15): ContentSection(), fileExt(), FileRow(), open(), firstItem(), getDownloadUrl(), hasPreviewSections(), isHttp() (+7 more)

### Community 31 - "file.js"
Cohesion: 0.19
Nodes (12): createPresignedDownloadUrl(), createPresignedUploadUrl(), getDownloadUrl(), getUploadUrl(), crypto, generateDownloadUrl(), generateUploadUrl(), MAX_BYTES (+4 more)

### Community 32 - "LessonEditor"
Cohesion: 0.16
Nodes (15): D11. Lesson editor live preview, isMiniQuizValid(), LessonEditor(), changeQuestionType(), handleFileUpload(), handlePreviewFile(), handleSave(), removeChoice() (+7 more)

### Community 33 - "GradedResult.tsx"
Cohesion: 0.12
Nodes (14): 0. Ground rules, Final report, M0. Shared motion helpers (do first), Order, P11. Illustrated empty states, P12. Micro-interactions, P13. Public home page (`feature/home/page/HomePage.tsx`), P5. Celebration moments (+6 more)

### Community 34 - "statistics.js"
Cohesion: 0.24
Nodes (12): getCenterStatistics(), getMyStatistics(), getStatistics(), { Router }, ASSESSMENTS, ATTEMPTS, getCenterOverview(), getPlatformStatistics() (+4 more)

### Community 35 - "assessment.routes.factory.js"
Cohesion: 0.26
Nodes (9): denyCenter(), requireStudent(), validate(), makeAssessmentRouter(), { Router }, { Router }, downloadUrlQuerySchema, uploadUrlSchema (+1 more)

### Community 36 - "GradingPage.tsx"
Cohesion: 0.12
Nodes (30): D3. Cross-assessment grading queue, AdminHomeworkSubmissionRoutePage(), HomeworkGradingRoute(), AdminQuizSubmissionRoutePage(), QuizGradingRoute(), UnsavedBadge(), usePendingGrading(), GradeNextButton() (+22 more)

### Community 37 - "teachers-saas-dashboard/src/app/[locale]/layout.tsx"
Cohesion: 0.05
Nodes (39): 0. Ground rules (apply to every package), A3. Quiz / homework taking UX (`AssessmentPage.tsx`), A4. Results view (`ResultCard` in `AssessmentPage.tsx`), A5. Navigation without full reloads, A6. Responsive navigation, A7. Lesson content polish (`LessonContent.tsx`), A8. Small-text sweep, A9. Empty states (student) (+31 more)

### Community 38 - "LessonEditor.tsx"
Cohesion: 0.10
Nodes (34): M1. Modals always on top of everything (all dashboard tabs), AdminCourseRoutePage(), AdminModal(), ModalDirtyContext, noopSubscribe(), openStack, useModalDirty(), ConfirmDeleteByName() (+26 more)

### Community 39 - "teachers-saas-dashboard/src/core/components/header.tsx"
Cohesion: 0.07
Nodes (36): AdminHomeTabPage(), Home(), Header(), badge(), countFor(), handleLogout(), tabLabel(), HeaderProps (+28 more)

### Community 41 - "apiFetch"
Cohesion: 0.09
Nodes (44): AdminHomeworkRoutePage(), HomeworkRoute(), AdminQuizRoutePage(), QuizRoute(), AllCaughtUp(), StatusBadge(), VisibilitySwitch(), useNow() (+36 more)

### Community 42 - "student_assessment/page/AssessmentPage.tsx"
Cohesion: 0.09
Nodes (33): P10. Results reveal, A2. Dark mode on student pages, Student_homework_page(), Student_quiz_page(), apiFetch(), Guard, leaveGuardsDisabled(), setLeaveGuard() (+25 more)

### Community 43 - "LessonEditor.tsx"
Cohesion: 0.20
Nodes (11): Current behaviour, B5. Lesson editor upload and ordering (`LessonEditor.tsx`), LessonMiniQuizQuestion, LessonSections, DownloadUrlResponse, fetchLesson(), MAX_LESSON_FILE_BYTES, putWithProgress() (+3 more)

### Community 44 - "Teacher Dashboard "Alive" Spec — `teachers-saas-dashboard`"
Cohesion: 0.20
Nodes (9): 0. Ground rules, D0. Motion groundwork (do first), D10. Inline quick actions, D2. Pending-grading badges on the tab bar, D5. Statistics tab animations (no visual redesign), D7. Assessment card status timeline + submissions progress, Final report, Order (+1 more)

### Community 45 - "Part 3: Question images (stem + each MCQ choice)"
Cohesion: 0.29
Nodes (7): Acceptance, Dashboard (teacher), Data model, Decision already made, Part 3: Question images (stem + each MCQ choice), Student app, QuestionPayload

### Community 47 - "testClient.js"
Cohesion: 0.18
Nodes (8): { getSignedUrl }, s3Client, {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  CreateBucketCommand,
}, @aws-sdk/client-s3, backendNodeModules, { DeleteObjectCommand }, { inArray }, path

### Community 48 - "AppError"
Cohesion: 0.11
Nodes (36): AppError, bcrypt, { eq, and, ne, isNull, sql }, assertTeachers(), bcrypt, { eq, and, isNull, count, inArray }, registerUser(), deleteStaff() (+28 more)

### Community 49 - "useTranslations"
Cohesion: 0.08
Nodes (37): A1. i18n for all student pages, Student_home_page(), BlockedAccountPopup(), Footer(), FooterProps, HomeFooter(), StudentFooter(), Header() (+29 more)

### Community 50 - "LessonPreview.tsx"
Cohesion: 0.26
Nodes (10): NoLessons(), useInView(), COURSE_COLOR, CourseColor, courseColor(), AssessmentProgress(), Props, LessonPreview() (+2 more)

### Community 51 - "Local test data (created 2026-12-15)"
Cohesion: 0.40
Nodes (4): Content, Local test data (created 2026-12-15), Student site (http://localhost:3002) — all 3rd Prep, password `student123`, Teacher dashboard (http://localhost:3003)

### Community 52 - "question.routes.js"
Cohesion: 0.20
Nodes (11): asyncHandler(), { Router }, { Router }, { Router }, baseShape, createQuestionSchema, listQuestionsQuerySchema, questionIdParamSchema (+3 more)

### Community 53 - "teachers-saas/src/app/[locale]/layout.tsx"
Cohesion: 0.16
Nodes (14): geistMono, geistSans, LocaleLayout(), metadata, plexArabic, defaultLocale, getDirection(), isLocale() (+6 more)

### Community 55 - "dev.mjs"
Cohesion: 0.17
Nodes (10): children, composeFile, __dirname, main(), pipeWithPrefix(), rootDir, services, shutdown() (+2 more)

### Community 56 - "lesson.schema.js"
Cohesion: 0.20
Nodes (10): { Router }, courseIdParamSchema, createLessonSchema, lessonIdParamSchema, lessonSectionSchema, lessonSectionsSchema, miniQuizQuestionSchema, miniQuizSchema (+2 more)

### Community 60 - "Body"
Cohesion: 0.13
Nodes (19): 0. Ground rules, Dashboard Modals + Course Page Spec — `teachers-saas-dashboard`, Final report, i18n keys to add (both `en.json` and `ar.json`), M2. Course page: two-column layout + header stats chips, M3. Lesson rows (improved list rows), M4. Enrolled students column: search + confirm unenroll, M5. Enroll popup: search by name, enroll several at once (+11 more)

### Community 62 - "student_lesson_page/page/page.tsx"
Cohesion: 0.08
Nodes (40): Student_lesson_page(), QuestionImage(), useContentProtection(), LessonContentItem, LessonContentType, LessonMaterial, LessonSection, LessonSections (+32 more)

### Community 63 - "Page background depth spec (both apps)"
Cohesion: 0.25
Nodes (7): 0. Ground rules, 1. Why it still looks flat (root cause — fix this first), 2. Use 21st (exactly two code fetches), 3. The background (direction: notebook graph paper + a faint blue pen wash), 4. Verify, 5. Done when, Page background depth spec (both apps)

### Community 65 - "🚀 Getting Started"
Cohesion: 0.29
Nodes (6): 1. Install Dependencies, 2. Run Directly with Node.js, 3. Database Management (Drizzle ORM), 📁 Directory Structure, 🚀 Getting Started, Teachers-SaaS Backend API

### Community 67 - "useToast"
Cohesion: 0.19
Nodes (12): DURATION, ToastAction, ToastCard(), ToastContext, ToastItem, ToastKind, useToast(), AccountSection() (+4 more)

### Community 68 - "server.js"
Cohesion: 0.23
Nodes (12): cookie-parser@^1.4.7, cors@^2.8.5, errorHandler(), apiRouter, cookieParser, cors, createApp(), express (+4 more)

### Community 69 - "teachers-saas-dashboard/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 70 - "teachers-saas/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 75 - "adminHomeService.ts"
Cohesion: 0.08
Nodes (45): D13. Shared polish (from the student app), SkeletonCardGrid(), SkeletonListRows(), AdminStatisticsTab(), AdminStudentsTab(), handleCreateStudent(), handleEditStudent(), handleRemoveStudent() (+37 more)

### Community 76 - "lessonContent.ts"
Cohesion: 0.27
Nodes (7): LessonContentItem, LessonSection, base, zero, LessonContentCounts, lessonContentCounts(), walk()

### Community 78 - "LessonsCard.tsx"
Cohesion: 0.29
Nodes (9): COURSE_COLOR, CourseColor, courseColor(), ChipKey, CHIPS, chipsFor(), LessonCard(), CourseProgress() (+1 more)

### Community 79 - "sendSuccess"
Cohesion: 0.07
Nodes (40): signup(), blockStaff(), deleteStaff(), listStaff(), setAssistantTeachers(), unblockStaff(), updateStaff(), createCourse() (+32 more)

### Community 80 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, db:generate, db:purge-deleted-assessments, db:push, db:seed, db:studio, db:wipe, dev (+2 more)

### Community 81 - "aboutTeacherCard.tsx"
Cohesion: 0.29
Nodes (6): API_BASE_URL, TEACHER_PHONE, MissionVisionCard(), MissionVisionCardProps, TeacherBioCard(), ContactPopup()

### Community 82 - "AdminCoursesTab"
Cohesion: 0.31
Nodes (7): B6. Safer destructive actions, AdminCoursesTab(), handleConfirmDelete(), handleSaveCourse(), createCourse(), deleteCourse(), updateCourse()

### Community 83 - "CourseLessonsSection"
Cohesion: 0.31
Nodes (8): CourseLessonsSection(), handleCreateLesson(), handleDelete(), handleToggleVisible(), createLessonInCourse(), deleteLessonFromCourse(), fetchCourseLessons(), updateLessonDetails()

### Community 84 - "assessmentPhase.ts"
Cohesion: 0.32
Nodes (6): AssessmentPhase, assessmentPhase(), base, now, PHASE_STAGE, PhaseInput

### Community 86 - "assessments.swagger.js"
Cohesion: 0.47
Nodes (5): assessmentPaths, body(), pathsFor(), sec, uuidParam()

## Knowledge Gaps
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Changes` connect `file.js` to `LessonEditor`, `Spec: lesson protection, question bank fixes, question images, upload limit, student cap`, `LessonEditor.tsx`?**
  _High betweenness centrality (0.175) - this node is a cross-community bridge._
- **Should `seed.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07926829268292683 - nodes in this community are weakly interconnected._
- **Why does `generateUploadUrl()` connect `file.js` to `seed.js`, `AppError`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **Should `SecondaryButton` be split into smaller, more focused modules?**
  _Cohesion score 0.12624584717607973 - nodes in this community are weakly interconnected._
- **Why does `formatSize()` connect `file.js` to `LessonEditor`, `LessonEditor.tsx`?**
  _High betweenness centrality (0.103) - this node is a cross-community bridge._
- **Should `DB Course Schema` be split into smaller, more focused modules?**
  _Cohesion score 0.06802721088435375 - nodes in this community are weakly interconnected._
- **Should `Spec: lesson protection, question bank fixes, question images, upload limit, student cap` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._