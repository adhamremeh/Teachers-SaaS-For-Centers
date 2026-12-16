const studentPaths = {
  "/students": {
    get: {
      tags: ["Students (Teacher/Admin)"],
      summary: "List all active students",
      description: "Paginated list of students with optional search (name, email, phone) and level filter.",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "page", in: "query", schema: { type: "integer", default: 1 } },
        { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
        { name: "search", in: "query", schema: { type: "string" } },
        { name: "level", in: "query", schema: { type: "string", example: "Grade 12" } },
        { name: "levelId", in: "query", schema: { type: "string", format: "uuid" }, description: "Matches students whose level text equals the level's English or Arabic name." },
        { name: "courseId", in: "query", schema: { type: "string", description: "Course UUID, or `none` for students not enrolled in any active course." } },
        { name: "status", in: "query", schema: { type: "string", enum: ["active", "blocked"] } },
      ],
      responses: {
        200: { description: "Students list retrieved" },
        401: { description: "Not authenticated" },
        403: { description: "Teacher privileges required" },
      },
    },
  },
  "/students/{id}": {
    get: {
      tags: ["Students (Teacher/Admin)"],
      summary: "Get student details & enrollments",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        200: { description: "Student details retrieved" },
        404: { description: "Student not found" },
      },
    },
    delete: {
      tags: ["Students (Teacher/Admin)"],
      summary: "Soft-delete a student account",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        200: { description: "Student deleted successfully" },
        404: { description: "Student not found" },
      },
    },
  },
  "/students/{id}/block": {
    post: {
      tags: ["Students (Teacher/Admin)"],
      summary: "Block a student (cannot log in until unblocked)",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        200: { description: "Updated student" },
        404: { description: "Student not found" },
      },
    },
  },
  "/students/{id}/unblock": {
    post: {
      tags: ["Students (Teacher/Admin)"],
      summary: "Unblock a student",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        200: { description: "Updated student" },
        404: { description: "Student not found" },
      },
    },
  },
};

module.exports = { studentPaths };
