const { Router } = require("express");
const { asyncHandler } = require("../middleware/asyncHandler");
const { validate } = require("../middleware/validate");
const { authenticate, denyCenter, requireTeacher, requireStudent } = require("../middleware/authMiddleware");
const { makeAssessmentController } = require("../controllers/assessment_controller/assessment_controller");
const v = require("../validators/assessment_validator/assessment.schema");

/** Shared router for /quizzes and /homeworks. */
function makeAssessmentRouter(kind, updateSchema) {
  const c = makeAssessmentController(kind);
  const w = asyncHandler;
  const router = Router();
  router.use(authenticate, denyCenter);

  // Both roles (controller is role-aware)
  router.get("/:id", validate({ params: v.idParamSchema }), w(c.get));

  // Teacher
  router.patch("/:id", requireTeacher, validate({ params: v.idParamSchema, body: updateSchema }), w(c.update));
  router.delete("/:id", requireTeacher, validate({ params: v.idParamSchema }), w(c.remove));
  router.put(
    "/:id/questions",
    requireTeacher,
    validate({ params: v.idParamSchema, body: v.setQuestionsSchema }),
    w(c.setQuestions)
  );
  router.get("/:id/submissions", requireTeacher, validate({ params: v.idParamSchema }), w(c.listSubmissions));
  router.get(
    "/:id/submissions/:attemptId",
    requireTeacher,
    validate({ params: v.attemptParamSchema }),
    w(c.getSubmission)
  );
  router.patch(
    "/:id/submissions/:attemptId/grades",
    requireTeacher,
    validate({ params: v.attemptParamSchema, body: v.gradesSchema }),
    w(c.saveGrades)
  );

  // Student
  router.post("/:id/start", requireStudent, validate({ params: v.idParamSchema, body: v.startSchema }), w(c.start));
  router.put(
    "/:id/answers",
    requireStudent,
    validate({ params: v.idParamSchema, body: v.saveAnswersSchema }),
    w(c.saveDraft)
  );
  router.post(
    "/:id/submit",
    requireStudent,
    validate({ params: v.idParamSchema, body: v.submitSchema }),
    w(c.submit)
  );
  router.get("/:id/result", requireStudent, validate({ params: v.idParamSchema }), w(c.result));

  return router;
}

module.exports = { makeAssessmentRouter };
