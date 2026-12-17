const {
  listCourseStudents: listCourseStudentsService,
  enrollStudent: enrollStudentService,
  unenrollStudent: unenrollStudentService,
} = require("../../services/course_service/enrollment");
const { sendSuccess } = require("../../utils/response");

/**
 * GET /api/courses/:id/students
 */
async function listCourseStudents(req, res) {
  const enrollments = await listCourseStudentsService(req.params.id, req.user);
  return sendSuccess(res, enrollments);
}

/**
 * POST /api/courses/:id/enroll
 */
async function enrollStudent(req, res) {
  const enrollment = await enrollStudentService(
    req.params.id,
    req.body.studentId,
    req.user
  );
  return sendSuccess(res, enrollment, 201);
}

/**
 * DELETE /api/courses/:id/enroll/:studentId
 */
async function unenrollStudent(req, res) {
  const result = await unenrollStudentService(
    req.params.id,
    req.params.studentId,
    req.user
  );
  return sendSuccess(res, result);
}

module.exports = {
  listCourseStudents,
  enrollStudent,
  unenrollStudent,
};
