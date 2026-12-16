const { getPlatformStatistics, getStudentStatistics } = require("../../services/statistics_service/statistics");
const { sendSuccess } = require("../../utils/response");

/**
 * GET /api/statistics
 */
async function getStatistics(req, res) {
  return sendSuccess(res, await getPlatformStatistics());
}

/**
 * GET /api/statistics/me
 */
async function getMyStatistics(req, res) {
  return sendSuccess(res, await getStudentStatistics(req.user.id));
}

module.exports = { getStatistics, getMyStatistics };
