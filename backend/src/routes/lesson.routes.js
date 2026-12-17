const { Router } = require("express");
const { asyncHandler } = require("../middleware/asyncHandler");
const { validate } = require("../middleware/validate");
const { authenticate, denyCenter, requireTeacher } = require("../middleware/authMiddleware");
const {
  lessonIdParamSchema,
  updateLessonSchema,
} = require("../validators/lesson_validator/lesson.schema");
const {
  getLesson,
  updateLesson,
  deleteLesson,
  markLessonCompleted,
} = require("../controllers/lesson_controller/lesson_controller");

const router = Router();

router.use(authenticate, denyCenter);

// Student & Teacher Lesson View (students must be enrolled)
router.get("/:id", validate({ params: lessonIdParamSchema }), asyncHandler(getLesson));
router.post("/:id/complete", validate({ params: lessonIdParamSchema }), asyncHandler(markLessonCompleted));

// Teacher (Admin) Lesson Management
router.patch(
  "/:id",
  requireTeacher,
  validate({ params: lessonIdParamSchema, body: updateLessonSchema }),
  asyncHandler(updateLesson)
);
router.delete(
  "/:id",
  requireTeacher,
  validate({ params: lessonIdParamSchema }),
  asyncHandler(deleteLesson)
);

module.exports = router;
