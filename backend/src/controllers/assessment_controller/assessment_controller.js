const svc = require("../../services/assessment_service/assessment");
const { sendSuccess } = require("../../utils/response");

/** Builds the HTTP handlers for one assessment kind ("quiz" | "homework"). */
function makeAssessmentController(kind) {
  return {
    listCourse: async (req, res) =>
      sendSuccess(res, await svc.listCourseAssessments(kind, req.params.courseId, req.user)),
    create: async (req, res) =>
      sendSuccess(res, await svc.createAssessment(kind, req.params.courseId, req.body, req.user), 201),
    get: async (req, res) => sendSuccess(res, await svc.getAssessment(kind, req.params.id, req.user)),
    update: async (req, res) =>
      sendSuccess(res, await svc.updateAssessment(kind, req.params.id, req.body, req.user)),
    remove: async (req, res) => sendSuccess(res, await svc.deleteAssessment(kind, req.params.id, req.user)),
    setQuestions: async (req, res) =>
      sendSuccess(res, await svc.setQuestions(kind, req.params.id, req.body, req.user)),
    listSubmissions: async (req, res) => sendSuccess(res, await svc.listSubmissions(kind, req.params.id, req.user)),
    getSubmission: async (req, res) =>
      sendSuccess(res, await svc.getSubmission(kind, req.params.id, req.params.attemptId, req.user)),
    saveGrades: async (req, res) =>
      sendSuccess(res, await svc.saveGrades(kind, req.params.id, req.params.attemptId, req.body, req.user)),
    start: async (req, res) => sendSuccess(res, await svc.startAssessment(kind, req.params.id, req.body, req.user)),
    saveDraft: async (req, res) => sendSuccess(res, await svc.saveDraft(kind, req.params.id, req.body, req.user)),
    submit: async (req, res) => sendSuccess(res, await svc.submitAssessment(kind, req.params.id, req.body, req.user)),
    result: async (req, res) => sendSuccess(res, await svc.getResult(kind, req.params.id, req.user)),
  };
}

module.exports = { makeAssessmentController };
