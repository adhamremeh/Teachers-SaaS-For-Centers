const { Router } = require("express");
const { asyncHandler } = require("../middleware/asyncHandler");
const { validate } = require("../middleware/validate");
const { authenticate, requireTeacher } = require("../middleware/authMiddleware");
const {
  questionIdParamSchema,
  listQuestionsQuerySchema,
  createQuestionSchema,
  updateQuestionSchema,
} = require("../validators/question_validator/question.schema");
const {
  listQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
} = require("../controllers/question_controller/question_controller");

const router = Router();

router.use(authenticate, requireTeacher);

router.get("/", validate({ query: listQuestionsQuerySchema }), asyncHandler(listQuestions));
router.post("/", validate({ body: createQuestionSchema }), asyncHandler(createQuestion));
router.patch(
  "/:id",
  validate({ params: questionIdParamSchema, body: updateQuestionSchema }),
  asyncHandler(updateQuestion)
);
router.delete("/:id", validate({ params: questionIdParamSchema }), asyncHandler(deleteQuestion));

module.exports = router;
