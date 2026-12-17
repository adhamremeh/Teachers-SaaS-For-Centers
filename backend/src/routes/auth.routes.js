const { Router } = require("express");
const { asyncHandler } = require("../middleware/asyncHandler");
const { validate } = require("../middleware/validate");
const { loginRateLimit } = require("../middleware/loginRateLimit");
const { authenticate, requireCenter, requireStaffOrCenter } = require("../middleware/authMiddleware");
const { loginSchema } = require("../validators/auth_validator/login.schema");
const { signupSchema } = require("../validators/auth_validator/signup.schema");
const {
  adminResetPasswordSchema,
  changePasswordSchema,
  updateProfileSchema,
  staffIdParamSchema,
  updateStaffSchema,
  teacherIdsSchema,
} = require("../validators/auth_validator/config.schema");
const staff = require("../controllers/auth_controller/staff_controller");
const { login, logout, getMe } = require("../controllers/auth_controller/login_controller");
const { signup } = require("../controllers/auth_controller/signup_controller");
const {
  adminResetPassword,
  changePassword,
  updateProfile,
} = require("../controllers/auth_controller/configrations_controller");

const router = Router();

// Public Auth Routes
router.post("/login", validate({ body: loginSchema }), loginRateLimit, asyncHandler(login));
router.post("/logout", asyncHandler(logout));
// No public self-signup: the center, teachers and assistants create accounts.
router.post("/signup", authenticate, requireStaffOrCenter, validate({ body: signupSchema }), asyncHandler(signup));

// Authenticated Session & Profile Routes (every role)
router.get("/me", authenticate, getMe);
router.put(
  "/change-password",
  authenticate,
  validate({ body: changePasswordSchema }),
  asyncHandler(changePassword)
);
router.patch(
  "/profile",
  authenticate,
  validate({ body: updateProfileSchema }),
  asyncHandler(updateProfile)
);

// Center: any user. Teacher/assistant: their linked students only.
router.post(
  "/reset-password",
  authenticate,
  requireStaffOrCenter,
  validate({ body: adminResetPasswordSchema }),
  asyncHandler(adminResetPassword)
);

// Center: teachers & assistants management
const idParam = validate({ params: staffIdParamSchema });
router.get("/staff", authenticate, requireCenter, asyncHandler(staff.listStaff));
router.patch(
  "/staff/:id",
  authenticate,
  requireCenter,
  validate({ params: staffIdParamSchema, body: updateStaffSchema }),
  asyncHandler(staff.updateStaff)
);
router.post("/staff/:id/block", authenticate, requireCenter, idParam, asyncHandler(staff.blockStaff));
router.post("/staff/:id/unblock", authenticate, requireCenter, idParam, asyncHandler(staff.unblockStaff));
router.delete("/staff/:id", authenticate, requireCenter, idParam, asyncHandler(staff.deleteStaff));
router.put(
  "/staff/:id/teachers",
  authenticate,
  requireCenter,
  validate({ params: staffIdParamSchema, body: teacherIdsSchema }),
  asyncHandler(staff.setAssistantTeachers)
);

module.exports = router;
