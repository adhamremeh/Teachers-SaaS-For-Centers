const { listStaff: listStaffService, deleteStaff: deleteStaffService } = require("../../services/auth_service/staff");
const { sendSuccess } = require("../../utils/response");

/** GET /api/auth/staff */
async function listStaff(req, res) {
  return sendSuccess(res, await listStaffService());
}

/** DELETE /api/auth/staff/:id */
async function deleteStaff(req, res) {
  return sendSuccess(res, await deleteStaffService(req.params.id, req.user));
}

module.exports = { listStaff, deleteStaff };
