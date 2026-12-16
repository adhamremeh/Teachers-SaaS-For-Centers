const { Router } = require("express");
const { asyncHandler } = require("../middleware/asyncHandler");
const { validate } = require("../middleware/validate");
const { authenticate, requireTeacher } = require("../middleware/authMiddleware");
const {
  listStudentsQuerySchema,
  studentIdParamSchema,
  updateStudentSchema,
} = require("../validators/student_validator/student.schema");
const {
  listStudents,
  getStudent,
  updateStudent,
  deleteStudent,
  blockStudent,
  unblockStudent,
} = require("../controllers/student_controller/student_controller");

const router = Router();

// All student management endpoints require Teacher (Admin) privileges
router.use(authenticate, requireTeacher);

router.get("/", validate({ query: listStudentsQuerySchema }), asyncHandler(listStudents));
router.get("/:id", validate({ params: studentIdParamSchema }), asyncHandler(getStudent));
router.patch(
  "/:id",
  validate({ params: studentIdParamSchema, body: updateStudentSchema }),
  asyncHandler(updateStudent)
);
router.delete("/:id", validate({ params: studentIdParamSchema }), asyncHandler(deleteStudent));

router.post("/:id/block", validate({ params: studentIdParamSchema }), asyncHandler(blockStudent));
router.post("/:id/unblock", validate({ params: studentIdParamSchema }), asyncHandler(unblockStudent));

module.exports = router;
