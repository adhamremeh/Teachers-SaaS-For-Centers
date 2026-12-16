const {
  resetPasswordByTeacher,
  changeOwnPassword,
  updateUserProfile,
} = require("../../services/auth_service/configrations");
const { sendSuccess } = require("../../utils/response");
const { setAuthCookie, signAuthToken } = require("../../utils/authHelpers");

/**
 * POST /api/auth/reset-password
 */
async function adminResetPassword(req, res) {
  const result = await resetPasswordByTeacher(req.body, req.user);
  return sendSuccess(res, result);
}

/**
 * PUT /api/auth/change-password
 */
async function changePassword(req, res) {
  // Password change revokes all sessions; keep this one alive with a fresh token.
  const { message, user } = await changeOwnPassword(req.user.id, req.body);
  setAuthCookie(res, signAuthToken(user), user.role);
  return sendSuccess(res, { message });
}

/**
 * PATCH /api/auth/profile
 */
async function updateProfile(req, res) {
  const user = await updateUserProfile(req.user.id, req.user.role, req.body);
  return sendSuccess(res, { user });
}

module.exports = {
  adminResetPassword,
  changePassword,
  updateProfile,
};
