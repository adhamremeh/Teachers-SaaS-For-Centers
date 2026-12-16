const {
  listStudents: listStudentsService,
  getStudentById,
  updateStudent: updateStudentService,
  deleteStudent: deleteStudentService,
  setStudentBlocked,
} = require("../../services/student_service/student");
const { sendSuccess } = require("../../utils/response");

/**
 * GET /api/students
 */
async function listStudents(req, res) {
  const { students, meta } = await listStudentsService(req.query);
  return sendSuccess(res, students, 200, meta);
}

/**
 * GET /api/students/:id
 */
async function getStudent(req, res) {
  const student = await getStudentById(req.params.id);
  return sendSuccess(res, student);
}

/**
 * PATCH /api/students/:id
 */
async function updateStudent(req, res) {
  const student = await updateStudentService(req.params.id, req.body);
  return sendSuccess(res, student);
}

/**
 * DELETE /api/students/:id
 */
async function deleteStudent(req, res) {
  const result = await deleteStudentService(req.params.id, req.user);
  return sendSuccess(res, result);
}

/**
 * POST /api/students/:id/block
 */
async function blockStudent(req, res) {
  return sendSuccess(res, await setStudentBlocked(req.params.id, true, req.user));
}

/**
 * POST /api/students/:id/unblock
 */
async function unblockStudent(req, res) {
  return sendSuccess(res, await setStudentBlocked(req.params.id, false, req.user));
}

module.exports = {
  blockStudent,
  unblockStudent,
  listStudents,
  getStudent,
  updateStudent,
  deleteStudent,
};
