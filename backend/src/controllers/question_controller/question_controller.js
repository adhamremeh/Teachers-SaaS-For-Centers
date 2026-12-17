const svc = require("../../services/question_service/question");
const { sendSuccess } = require("../../utils/response");

async function listQuestions(req, res) {
  const { questions, meta } = await svc.listQuestions(req.query, req.user);
  return sendSuccess(res, questions, 200, meta);
}

async function createQuestion(req, res) {
  return sendSuccess(res, await svc.createQuestion(req.body, req.user), 201);
}

async function updateQuestion(req, res) {
  return sendSuccess(res, await svc.updateQuestion(req.params.id, req.body, req.user));
}

async function deleteQuestion(req, res) {
  return sendSuccess(res, await svc.deleteQuestion(req.params.id, req.user));
}

module.exports = { listQuestions, createQuestion, updateQuestion, deleteQuestion };
