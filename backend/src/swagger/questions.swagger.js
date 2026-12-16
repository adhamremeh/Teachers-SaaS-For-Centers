const sec = [{ cookieAuth: [] }, { bearerAuth: [] }];
const TAG = "Question Bank (Teacher/Admin)";
const idParam = { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } };
const body = (desc) => ({
  required: true,
  content: { "application/json": { schema: { type: "object", description: desc } } },
});

const questionPaths = {
  "/questions": {
    get: {
      tags: [TAG],
      summary: "List bank questions (paginated, with usageCount)",
      security: sec,
      parameters: [
        { name: "search", in: "query", schema: { type: "string" } },
        { name: "type", in: "query", schema: { type: "string", enum: ["mcq", "trueFalse", "complete", "essay"] } },
        { name: "page", in: "query", schema: { type: "integer", default: 1 } },
        { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
      ],
      responses: { 200: { description: "Questions list with meta" }, 403: { description: "Teacher only" } },
    },
    post: {
      tags: [TAG],
      summary: "Create a question",
      description:
        "`mcq`: 2-10 unique `choices` + `correctAnswer` among them. `trueFalse`: `correctAnswer` True|False (choices forced). `complete`: optional reference `correctAnswer`. `essay`: neither. `imageKey`: optional `questions/...` MinIO key of a stem image. `choiceImages`: optional array parallel to `choices` (key or null), mcq only.",
      security: sec,
      requestBody: body("{ type, name, choices?, correctAnswer?, imageKey?, choiceImages? }"),
      responses: { 201: { description: "Created" }, 400: { description: "Validation error" } },
    },
  },
  "/questions/{id}": {
    patch: {
      tags: [TAG],
      summary: "Update a question",
      security: sec,
      parameters: [idParam],
      requestBody: body("Partial question"),
      responses: { 200: { description: "Updated" }, 409: { description: "QUESTION_LOCKED (used by an assessment with attempts)" } },
    },
    delete: {
      tags: [TAG],
      summary: "Delete a question",
      security: sec,
      parameters: [idParam],
      responses: { 200: { description: "Deleted" }, 409: { description: "QUESTION_IN_USE" } },
    },
  },
};

module.exports = { questionPaths };
