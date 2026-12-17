const {
  getPlatformStatistics,
  getStudentStatistics,
  getCenterOverview,
} = require("../../services/statistics_service/statistics");
const { sendSuccess } = require("../../utils/response");

/**
 * GET /api/statistics (teacher/assistant: their teacher's courses)
 */
async function getStatistics(req, res) {
  return sendSuccess(res, await getPlatformStatistics(req.user.teacherId));
}

/**
 * GET /api/statistics/center (center overview & KPIs)
 */
async function getCenterStatistics(req, res) {
  return sendSuccess(res, await getCenterOverview());
}

/**
 * GET /api/statistics/me
 */
async function getMyStatistics(req, res) {
  return sendSuccess(res, await getStudentStatistics(req.user.id));
}

module.exports = { getStatistics, getCenterStatistics, getMyStatistics };
