const { Router } = require("express");
const { asyncHandler } = require("../middleware/asyncHandler");
const { validate } = require("../middleware/validate");
const { authenticate, denyCenter, requireTeacher } = require("../middleware/authMiddleware");
const {
  listCoursesQuerySchema,
  courseIdParamSchema,
  courseEnrollmentParamsSchema,
  createCourseSchema,
  updateCourseSchema,
  enrollStudentSchema,
} = require("../validators/course_validator/course.schema");
const {
  listCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
} = require("../controllers/course_controller/course_controller");
const {
  listCourseStudents,
  enrollStudent,
  unenrollStudent,
} = require("../controllers/course_controller/enrollment_controller");
const {
  courseIdParamSchema: lessonCourseIdParamSchema,
  createLessonSchema,
} = require("../validators/lesson_validator/lesson.schema");
const {
  listCourseLessons,
  createLesson,
} = require("../controllers/lesson_controller/lesson_controller");

const {
  courseIdParamSchema: assessmentCourseIdParamSchema,
  createQuizSchema,
  createHomeworkSchema,
} = require("../validators/assessment_validator/assessment.schema");
const { makeAssessmentController } = require("../controllers/assessment_controller/assessment_controller");

const quizController = makeAssessmentController("quiz");
const homeworkController = makeAssessmentController("homework");

const router = Router();

router.use(authenticate, denyCenter);

// Shared Course Endpoints (Role-aware: Teacher sees all, Student sees enrolled only)
router.get("/", validate({ query: listCoursesQuerySchema }), asyncHandler(listCourses));
router.get("/:id", validate({ params: courseIdParamSchema }), asyncHandler(getCourse));

// Teacher (Admin) Course Management
router.post("/", requireTeacher, validate({ body: createCourseSchema }), asyncHandler(createCourse));
router.patch(
  "/:id",
  requireTeacher,
  validate({ params: courseIdParamSchema, body: updateCourseSchema }),
  asyncHandler(updateCourse)
);
router.delete(
  "/:id",
  requireTeacher,
  validate({ params: courseIdParamSchema }),
  asyncHandler(deleteCourse)
);

// Teacher (Admin) Course Enrollment Management
router.get(
  "/:id/students",
  requireTeacher,
  validate({ params: courseIdParamSchema }),
  asyncHandler(listCourseStudents)
);
router.post(
  "/:id/enroll",
  requireTeacher,
  validate({ params: courseIdParamSchema, body: enrollStudentSchema }),
  asyncHandler(enrollStudent)
);
router.delete(
  "/:id/enroll/:studentId",
  requireTeacher,
  validate({ params: courseEnrollmentParamsSchema }),
  asyncHandler(unenrollStudent)
);

// Nested Course Lessons Endpoints
router.get(
  "/:courseId/lessons",
  validate({ params: lessonCourseIdParamSchema }),
  asyncHandler(listCourseLessons)
);
router.post(
  "/:courseId/lessons",
  requireTeacher,
  validate({ params: lessonCourseIdParamSchema, body: createLessonSchema }),
  asyncHandler(createLesson)
);

// Nested Course Quizzes & Homeworks Endpoints
for (const [path, controller, createSchema] of [
  ["quizzes", quizController, createQuizSchema],
  ["homeworks", homeworkController, createHomeworkSchema],
]) {
  router.get(
    `/:courseId/${path}`,
    validate({ params: assessmentCourseIdParamSchema }),
    asyncHandler(controller.listCourse)
  );
  router.post(
    `/:courseId/${path}`,
    requireTeacher,
    validate({ params: assessmentCourseIdParamSchema, body: createSchema }),
    asyncHandler(controller.create)
  );
}

module.exports = router;
