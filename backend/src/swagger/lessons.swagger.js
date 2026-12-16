const lessonPaths = {
  "/courses/{courseId}/lessons": {
    get: {
      tags: ["Lessons"],
      summary: "List lessons in a course (role-aware)",
      description:
        "Teachers receive all lessons with full sections. Enrolled students receive visible lessons with `{ isCompleted, contentTypes, hasMiniQuiz }` and WITHOUT `sections`/`miniQuiz` until opened individually.",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "courseId", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        200: { description: "Lessons list retrieved" },
        403: { description: "Student not enrolled in this course" },
        404: { description: "Course not found" },
      },
    },
    post: {
      tags: ["Lessons"],
      summary: "Create a new lesson in a course (Teacher/Admin)",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "courseId", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/CreateLessonRequest" },
          },
        },
      },
      responses: {
        201: { description: "Lesson created successfully" },
        403: { description: "Teacher privileges required" },
      },
    },
  },
  "/lessons/{id}": {
    get: {
      tags: ["Lessons"],
      summary: "Get single lesson details & sections",
      description:
        "Students must be enrolled in the course and the lesson must be visible.",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        200: { description: "Full lesson retrieved" },
        403: { description: "Not enrolled" },
        404: { description: "Lesson not found" },
      },
    },
    patch: {
      tags: ["Lessons"],
      summary: "Update a lesson (Teacher/Admin)",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/UpdateLessonRequest" },
          },
        },
      },
      responses: {
        200: { description: "Lesson updated" },
        403: { description: "Teacher privileges required" },
        404: { description: "Lesson not found" },
      },
    },
    delete: {
      tags: ["Lessons"],
      summary: "Delete a lesson (Teacher/Admin)",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        200: { description: "Lesson deleted" },
        403: { description: "Teacher privileges required" },
      },
    },
  },
  "/lessons/{id}/complete": {
    post: {
      tags: ["Lessons"],
      summary: "Mark a lesson as completed (Student)",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        200: { description: "Lesson marked as completed" },
        403: { description: "Not enrolled" },
      },
    },
  },
};

module.exports = { lessonPaths };
