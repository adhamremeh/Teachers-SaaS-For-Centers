const {
  listCourses: listCoursesService,
  getCourseById,
  createCourse: createCourseService,
  updateCourse: updateCourseService,
  deleteCourse: deleteCourseService,
} = require("../../services/course_service/course");
const { sendSuccess } = require("../../utils/response");

/**
 * GET /api/courses
 */
async function listCourses(req, res) {
  const { courses, meta } = await listCoursesService(req.user, req.query);
  return sendSuccess(res, courses, 200, meta);
}

/**
 * GET /api/courses/:id
 */
async function getCourse(req, res) {
  const course = await getCourseById(req.params.id, req.user);
  return sendSuccess(res, course);
}

/**
 * POST /api/courses
 */
async function createCourse(req, res) {
  const course = await createCourseService(req.body, req.user);
  return sendSuccess(res, course, 201);
}

/**
 * PATCH /api/courses/:id
 */
async function updateCourse(req, res) {
  const course = await updateCourseService(req.params.id, req.body, req.user);
  return sendSuccess(res, course);
}

/**
 * DELETE /api/courses/:id
 */
async function deleteCourse(req, res) {
  const result = await deleteCourseService(req.params.id, req.user);
  return sendSuccess(res, result);
}

module.exports = {
  listCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
};
