const { registerUser } = require("../../services/auth_service/signup");
const { setAuthCookie } = require("../../utils/authHelpers");
const { sendSuccess } = require("../../utils/response");

/**
 * POST /api/auth/signup
 */
async function signup(req, res) {
  const { user, autoEnrolledCourses, token, isSelfSignup } = await registerUser(req.body, req.user);

  if (isSelfSignup && token) {
    setAuthCookie(res, token);
  }

  return sendSuccess(res, { user, autoEnrolledCourses }, 201);
}

module.exports = { signup };
