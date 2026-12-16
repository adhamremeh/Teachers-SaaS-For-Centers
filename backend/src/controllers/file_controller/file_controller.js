const {
  generateUploadUrl,
  generateDownloadUrl,
} = require("../../services/file_service/file");
const { sendSuccess } = require("../../utils/response");

/**
 * POST /api/files/upload-url
 */
async function getUploadUrl(req, res) {
  const data = await generateUploadUrl(req.body);
  return sendSuccess(res, data);
}

/**
 * GET /api/files/download-url
 */
async function getDownloadUrl(req, res) {
  const data = await generateDownloadUrl(req.query.fileKey);
  return sendSuccess(res, data);
}

module.exports = {
  getUploadUrl,
  getDownloadUrl,
};
