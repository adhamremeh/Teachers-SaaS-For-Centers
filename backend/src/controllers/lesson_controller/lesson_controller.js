const {
  listCourseLessons: listCourseLessonsService,
  getLessonById,
  createLesson: createLessonService,
  updateLesson: updateLessonService,
  deleteLesson: deleteLessonService,
  markLessonCompleted: markLessonCompletedService,
} = require("../../services/lesson_service/lesson");
const { sendSuccess } = require("../../utils/response");

/**
 * GET /api/courses/:courseId/lessons
 */
async function listCourseLessons(req, res) {
  const lessons = await listCourseLessonsService(req.params.courseId, req.user);
  return sendSuccess(res, lessons);
}

/**
 * POST /api/courses/:courseId/lessons
 */
async function createLesson(req, res) {
  const lesson = await createLessonService(req.params.courseId, req.body, req.user);
  return sendSuccess(res, lesson, 201);
}

/**
 * GET /api/lessons/:id
 */
async function getLesson(req, res) {
  const lesson = await getLessonById(req.params.id, req.user);
  return sendSuccess(res, lesson);
}

/**
 * PATCH /api/lessons/:id
 */
async function updateLesson(req, res) {
  const lesson = await updateLessonService(req.params.id, req.body, req.user);
  return sendSuccess(res, lesson);
}

/**
 * DELETE /api/lessons/:id
 */
async function deleteLesson(req, res) {
  const result = await deleteLessonService(req.params.id, req.user);
  return sendSuccess(res, result);
}

/**
 * POST /api/lessons/:id/complete
 */
async function markLessonCompleted(req, res) {
  const result = await markLessonCompletedService(req.params.id, req.user);
  return sendSuccess(res, result);
}

module.exports = {
  listCourseLessons,
  createLesson,
  getLesson,
  updateLesson,
  deleteLesson,
  markLessonCompleted,
};
