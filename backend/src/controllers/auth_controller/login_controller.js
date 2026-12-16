const { authenticateUser, revokeTokens } = require("../../services/auth_service/login");
const { setAuthCookie, clearAuthCookie, readAppAuthCookies } = require("../../utils/authHelpers");
const { sendSuccess } = require("../../utils/response");

/**
 * POST /api/auth/login
 */
async function login(req, res) {
  const { user, token } = await authenticateUser(req.body);
  setAuthCookie(res, token, user.role);
  return sendSuccess(res, { user });
}

/**
 * POST /api/auth/logout
 */
async function logout(req, res) {
  await revokeTokens(readAppAuthCookies(req));
  clearAuthCookie(req, res);
  return sendSuccess(res, { message: "Logged out successfully" });
}

/**
 * GET /api/auth/me
 */
function getMe(req, res) {
  return sendSuccess(res, { user: req.user });
}

module.exports = {
  login,
  logout,
  getMe,
};
