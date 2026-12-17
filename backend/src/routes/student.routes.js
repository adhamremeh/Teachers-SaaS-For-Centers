const { Router } = require("express");
const { asyncHandler } = require("../middleware/asyncHandler");
const { validate } = require("../middleware/validate");
const {
  authenticate,
  requireTeacher,
  requireCenter,
  requireStaffOrCenter,
} = require("../middleware/authMiddleware");
const {
  listStudentsQuerySchema,
  studentIdParamSchema,
  updateStudentSchema,
  studentTeachersSchema,
} = require("../validators/student_validator/student.schema");
const {
  listStudents,
  getStudent,
  updateStudent,
  deleteStudent,
  blockStudent,
  unblockStudent,
  unlinkStudent,
  updateStudentTeachers,
} = require("../controllers/student_controller/student_controller");

const router = Router();

// Staff see/edit their teacher's linked students; the center manages every student.
router.use(authenticate);

router.get("/", requireStaffOrCenter, validate({ query: listStudentsQuerySchema }), asyncHandler(listStudents));
router.get("/:id", requireStaffOrCenter, validate({ params: studentIdParamSchema }), asyncHandler(getStudent));
router.patch(
  "/:id",
  requireStaffOrCenter,
  validate({ params: studentIdParamSchema, body: updateStudentSchema }),
  asyncHandler(updateStudent)
);
router.delete("/:id/link", requireTeacher, validate({ params: studentIdParamSchema }), asyncHandler(unlinkStudent));

// Center only: affects the student for every teacher.
router.delete("/:id", requireCenter, validate({ params: studentIdParamSchema }), asyncHandler(deleteStudent));
router.post("/:id/block", requireCenter, validate({ params: studentIdParamSchema }), asyncHandler(blockStudent));
router.post("/:id/unblock", requireCenter, validate({ params: studentIdParamSchema }), asyncHandler(unblockStudent));
router.put(
  "/:id/teachers",
  requireCenter,
  validate({ params: studentIdParamSchema, body: studentTeachersSchema }),
  asyncHandler(updateStudentTeachers)
);

module.exports = router;
