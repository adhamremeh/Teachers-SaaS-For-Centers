const { registerUser } = require("../../services/auth_service/signup");
const { sendSuccess } = require("../../utils/response");

/**
 * POST /api/auth/signup (center, teacher or assistant only; no public self-signup)
 */
async function signup(req, res) {
  const { user, autoEnrolledCourses, linkedExisting } = await registerUser(req.body, req.user);
  return sendSuccess(res, { user, autoEnrolledCourses, linkedExisting }, linkedExisting ? 200 : 201);
}

module.exports = { signup };
