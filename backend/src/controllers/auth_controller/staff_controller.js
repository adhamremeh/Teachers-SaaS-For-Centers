const svc = require("../../services/auth_service/staff");
const { sendSuccess } = require("../../utils/response");

/** GET /api/auth/staff (center) */
async function listStaff(req, res) {
  return sendSuccess(res, await svc.listStaff());
}

/** PATCH /api/auth/staff/:id (center) */
async function updateStaff(req, res) {
  return sendSuccess(res, await svc.updateStaff(req.params.id, req.body, req.user));
}

/** POST /api/auth/staff/:id/block (center) */
async function blockStaff(req, res) {
  return sendSuccess(res, await svc.setStaffBlocked(req.params.id, true, req.user));
}

/** POST /api/auth/staff/:id/unblock (center) */
async function unblockStaff(req, res) {
  return sendSuccess(res, await svc.setStaffBlocked(req.params.id, false, req.user));
}

/** DELETE /api/auth/staff/:id (center) */
async function deleteStaff(req, res) {
  return sendSuccess(res, await svc.deleteStaff(req.params.id, req.user));
}

/** PUT /api/auth/staff/:id/teachers (center) */
async function setAssistantTeachers(req, res) {
  return sendSuccess(res, await svc.setAssistantTeachers(req.params.id, req.body.teacherIds, req.user));
}

module.exports = { listStaff, updateStaff, blockStaff, unblockStaff, deleteStaff, setAssistantTeachers };
