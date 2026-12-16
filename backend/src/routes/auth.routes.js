const { Router } = require("express");
const { asyncHandler } = require("../middleware/asyncHandler");
const { validate } = require("../middleware/validate");
const { loginRateLimit } = require("../middleware/loginRateLimit");
const { authenticate, optionalAuth, requireTeacher } = require("../middleware/authMiddleware");
const { loginSchema } = require("../validators/auth_validator/login.schema");
const { signupSchema } = require("../validators/auth_validator/signup.schema");
const {
  adminResetPasswordSchema,
  changePasswordSchema,
  updateProfileSchema,
  staffIdParamSchema,
} = require("../validators/auth_validator/config.schema");
const { listStaff, deleteStaff } = require("../controllers/auth_controller/staff_controller");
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
router.post("/signup", optionalAuth, validate({ body: signupSchema }), asyncHandler(signup));

// Authenticated Session & Profile Routes ('student' and 'teacher')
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

// Teacher (Admin) Protected Routes
router.post(
  "/reset-password",
  authenticate,
  requireTeacher,
  validate({ body: adminResetPasswordSchema }),
  asyncHandler(adminResetPassword)
);

router.get("/staff", authenticate, requireTeacher, asyncHandler(listStaff));
router.delete(
  "/staff/:id",
  authenticate,
  requireTeacher,
  validate({ params: staffIdParamSchema }),
  asyncHandler(deleteStaff)
);

module.exports = router;
