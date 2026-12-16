const sec = [{ cookieAuth: [] }, { bearerAuth: [] }];
const uuidParam = (name) => ({ name, in: "path", required: true, schema: { type: "string", format: "uuid" } });
const body = (desc) => ({
  required: true,
  content: { "application/json": { schema: { type: "object", description: desc } } },
});

function pathsFor(base, tag, label, createDesc) {
  const id = [uuidParam("id")];
  return {
    [`/courses/{courseId}/${base}`]: {
      get: {
        tags: [tag],
        summary: `List ${label}s of a course (role-aware)`,
        description: "Teacher: all rows with counts. Student: visible rows with `myStatus`/`myAttempt`; never `password`.",
        security: sec,
        parameters: [uuidParam("courseId")],
        responses: { 200: { description: "List" }, 403: { description: "Not enrolled" } },
      },
      post: {
        tags: [tag],
        summary: `Create a ${label} (Teacher)`,
        security: sec,
        parameters: [uuidParam("courseId")],
        requestBody: body(createDesc),
        responses: { 201: { description: "Created" } },
      },
    },
    [`/${base}/{id}`]: {
      get: {
        tags: [tag],
        summary: `Get a ${label} (teacher: full + questions; student: safe meta)`,
        security: sec,
        parameters: id,
        responses: { 200: { description: "OK" }, 404: { description: "Not found / hidden" } },
      },
      patch: {
        tags: [tag],
        summary: `Update ${label} metadata (Teacher)`,
        security: sec,
        parameters: id,
        requestBody: body("Partial create body"),
        responses: { 200: { description: "Updated" } },
      },
      delete: {
        tags: [tag],
        summary: `Delete a ${label} (Teacher, cascades)`,
        security: sec,
        parameters: id,
        responses: { 200: { description: "{ id }" } },
      },
    },
    [`/${base}/{id}/questions`]: {
      put: {
        tags: [tag],
        summary: `Replace the ${label}'s question set (Teacher)`,
        security: sec,
        parameters: id,
        requestBody: body("{ questions: [{ questionId, order, maxPoints }] }"),
        responses: { 200: { description: "Updated detail" }, 409: { description: "ASSESSMENT_HAS_ATTEMPTS" } },
      },
    },
    [`/${base}/{id}/submissions`]: {
      get: {
        tags: [tag],
        summary: "List submissions (Teacher)",
        security: sec,
        parameters: id,
        responses: { 200: { description: "Submission rows" } },
      },
    },
    [`/${base}/{id}/submissions/{attemptId}`]: {
      get: {
        tags: [tag],
        summary: "Submission detail with answers (Teacher)",
        security: sec,
        parameters: [...id, uuidParam("attemptId")],
        responses: { 200: { description: "Detail" } },
      },
    },
    [`/${base}/{id}/submissions/{attemptId}/grades`]: {
      patch: {
        tags: [tag],
        summary: "Save grades/feedback (Teacher)",
        security: sec,
        parameters: [...id, uuidParam("attemptId")],
        requestBody: body("{ grades: [{ questionId, grade, feedback? }] }"),
        responses: { 200: { description: "Updated detail" }, 400: { description: "GRADE_OUT_OF_RANGE" }, 409: { description: "NOT_SUBMITTED" } },
      },
    },
    [`/${base}/{id}/start`]: {
      post: {
        tags: [tag],
        summary: "Start or resume the attempt (Student)",
        security: sec,
        parameters: id,
        requestBody: body("{ password? }"),
        responses: {
          200: { description: "{ attemptId, startedAt, deadline, serverNow, questions, answers }" },
          403: { description: "NOT_OPEN_YET | CLOSED | INVALID_PASSWORD" },
          409: { description: "ALREADY_SUBMITTED | NO_QUESTIONS" },
        },
      },
    },
    [`/${base}/{id}/answers`]: {
      put: {
        tags: [tag],
        summary: "Autosave draft answers (Student)",
        security: sec,
        parameters: id,
        requestBody: body("{ answers: { [questionId]: string } }"),
        responses: { 200: { description: "Saved" }, 409: { description: "ALREADY_SUBMITTED | TIME_EXPIRED" } },
      },
    },
    [`/${base}/{id}/submit`]: {
      post: {
        tags: [tag],
        summary: "Submit the attempt (Student)",
        security: sec,
        parameters: id,
        requestBody: body("{ answers }"),
        responses: { 200: { description: "Result object" }, 409: { description: "ALREADY_SUBMITTED" } },
      },
    },
    [`/${base}/{id}/result`]: {
      get: {
        tags: [tag],
        summary: "My result (Student)",
        description: "`in_progress` | `submitted` | `awaiting_grading` | `graded` (with per-question detail).",
        security: sec,
        parameters: id,
        responses: { 200: { description: "Result" }, 404: { description: "NO_ATTEMPT" } },
      },
    },
  };
}

const assessmentPaths = {
  ...pathsFor("quizzes", "Quizzes", "quiz", "{ name, isVisible?, openAt?, closeAt?, duration, password?, showGrades? }"),
  ...pathsFor("homeworks", "Homeworks", "homework", "{ name, isVisible?, closeAt?, allowLateSubmission?, showGrades? }"),
};

module.exports = { assessmentPaths };
