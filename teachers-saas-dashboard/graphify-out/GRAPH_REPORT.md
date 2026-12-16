# Graph Report - teachers-saas-dashboard  (2026-12-13)

## Corpus Check
- 104 files · ~37,846 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 595 nodes · 1975 edges · 17 communities (13 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `88603fd6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- apiFetch
- GradingPage.tsx
- LessonEditor.tsx
- types.ts
- next
- AdminQuestionsTab.tsx
- useTranslations
- Toast.tsx
- package.json
- compilerOptions
- motion.ts
- StudentCardProps
- README.md
- constants/index.ts
- SearchFilterBarProps
- CourseCardProps
- AGENTS.md

## God Nodes (most connected - your core abstractions)
1. `useTranslations()` - 90 edges
2. `apiFetch()` - 59 edges
3. `react` - 49 edges
4. `SecondaryButton()` - 39 edges
5. `lucide-react` - 38 edges
6. `PrimaryButton()` - 37 edges
7. `useToast()` - 33 edges
8. `GradingPage()` - 33 edges
9. `LessonEditor()` - 31 edges
10. `AdminModal()` - 30 edges

## Surprising Connections (you probably didn't know these)
- `SubmissionAnswer` --references--> `QuestionType`  [EXTRACTED]
  src/feature/admin/admin_assessment/services/assessmentService.ts → src/feature/admin/admin_questions/services/questionService.ts
- `AdminTabBar()` --calls--> `useTranslations()`  [EXTRACTED]
  src/feature/admin/admin_home/components/AdminTabBar.tsx → src/i18n/use-translations.ts
- `AdminHomeTabPage()` --calls--> `AdminHomePage()`  [EXTRACTED]
  src/app/[locale]/admin/[tab]/page.tsx → src/feature/admin/admin_home/page/AdminHomePage.tsx
- `AdminCourseRoutePage()` --calls--> `AdminCoursePage()`  [EXTRACTED]
  src/app/[locale]/admin/course/[courseId]/page.tsx → src/feature/admin/admin_course_page/page/page.tsx
- `AdminLessonRoutePage()` --calls--> `AdminLessonPage()`  [EXTRACTED]
  src/app/[locale]/admin/lesson/[lessonId]/page.tsx → src/feature/admin/admin_lesson_page/page/page.tsx

## Import Cycles
- None detected.

## Communities (17 total, 4 thin omitted)

### Community 0 - "apiFetch"
Cohesion: 0.07
Nodes (81): lucide-react, react, AdminModal(), AdminModalProps, ModalDirtyContext, noopSubscribe(), openStack, ConfirmDeleteByName() (+73 more)

### Community 1 - "GradingPage.tsx"
Cohesion: 0.06
Nodes (68): AdminHomeworkRoutePage(), HomeworkRoute(), AdminHomeworkSubmissionRoutePage(), HomeworkGradingRoute(), AdminQuizRoutePage(), QuizRoute(), AdminQuizSubmissionRoutePage(), QuizGradingRoute() (+60 more)

### Community 2 - "LessonEditor.tsx"
Cohesion: 0.06
Nodes (51): NoLessons(), UnsavedBadge(), useDebounced(), GRADING_CHANGED, PendingGrading, useUnsavedChangesGuard(), LessonContentType, LessonMiniQuizQuestion (+43 more)

### Community 3 - "types.ts"
Cohesion: 0.05
Nodes (53): mockCourse, mockCourses, mockCourseStudent, mockCourseStudents, mockHomework, mockHomeworkAnswers, mockHomeworkQuestions, mockHomeworks (+45 more)

### Community 4 - "next"
Cohesion: 0.07
Nodes (33): nextConfig, next, AdminCourseRoutePage(), AdminLessonRoutePage(), AdminHomeTabPage(), Home(), Footer(), Header() (+25 more)

### Community 5 - "AdminQuestionsTab.tsx"
Cohesion: 0.10
Nodes (28): NoQuizzes(), NoResults(), useToast(), AssessmentQuestionsSection(), handleSave(), Props, PickerBody(), Props (+20 more)

### Community 6 - "useTranslations"
Cohesion: 0.08
Nodes (27): Reveal(), VisibilitySwitch(), useInView(), LessonContentItem, LessonSection, CourseColor, courseColor(), PALETTE (+19 more)

### Community 7 - "Toast.tsx"
Cohesion: 0.08
Nodes (23): geistMono, geistSans, LocaleLayout(), metadata, plexArabic, DURATION, ToastAction, ToastApi (+15 more)

### Community 8 - "package.json"
Cohesion: 0.08
Nodes (32): eslintConfig, dependencies, lucide-react@^1.79.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9 (+24 more)

### Community 9 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+11 more)

### Community 10 - "motion.ts"
Cohesion: 0.60
Nodes (4): subscribeRM(), useCountUp(), useNow(), useReducedMotion()

### Community 12 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 13 - "constants/index.ts"
Cohesion: 0.50
Nodes (3): ADMIN_TABS, AdminTabSlug, API_BASE_URL

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useTranslations()` connect `useTranslations` to `apiFetch`, `GradingPage.tsx`, `LessonEditor.tsx`, `types.ts`, `next`, `AdminQuestionsTab.tsx`, `Toast.tsx`?**
  _High betweenness centrality (0.159) - this node is a cross-community bridge._
- **Should `apiFetch` be split into smaller, more focused modules?**
  _Cohesion score 0.06526610644257703 - nodes in this community are weakly interconnected._
- **Why does `react` connect `apiFetch` to `GradingPage.tsx`, `LessonEditor.tsx`, `next`, `AdminQuestionsTab.tsx`, `useTranslations`, `Toast.tsx`, `package.json`, `motion.ts`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Should `GradingPage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.056179775280898875 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `apiFetch`, `GradingPage.tsx`, `useTranslations`, `Toast.tsx`, `package.json`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Should `LessonEditor.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06299603174603174 - nodes in this community are weakly interconnected._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05021173623714459 - nodes in this community are weakly interconnected._