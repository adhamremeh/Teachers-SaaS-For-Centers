const coursePaths = {
  "/courses": {
    get: {
      tags: ["Courses & Enrollments"],
      summary: "List courses (role-aware)",
      description:
        "Teachers see all active courses. Students see ONLY courses they are enrolled in.",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "page", in: "query", schema: { type: "integer", default: 1 } },
        { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
        { name: "search", in: "query", schema: { type: "string" } },
        { name: "level", in: "query", schema: { type: "string", example: "Grade 12" } },
      ],
      responses: {
        200: { description: "Courses retrieved" },
        401: { description: "Not authenticated" },
      },
    },
    post: {
      tags: ["Courses & Enrollments"],
      summary: "Create a new course (Teacher/Admin)",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/CreateCourseRequest" },
          },
        },
      },
      responses: {
        201: { description: "Course created successfully" },
        403: { description: "Teacher privileges required" },
      },
    },
  },
  "/courses/{id}": {
    get: {
      tags: ["Courses & Enrollments"],
      summary: "Get course details",
      description: "Students must be enrolled in the course to access its details.",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        200: { description: "Course retrieved" },
        403: { description: "Not enrolled in this course" },
        404: { description: "Course not found" },
      },
    },
    patch: {
      tags: ["Courses & Enrollments"],
      summary: "Update course (Teacher/Admin)",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/UpdateCourseRequest" },
          },
        },
      },
      responses: {
        200: { description: "Course updated" },
        403: { description: "Teacher privileges required" },
        404: { description: "Course not found" },
      },
    },
    delete: {
      tags: ["Courses & Enrollments"],
      summary: "Soft-delete course (Teacher/Admin)",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        200: { description: "Course deleted" },
        403: { description: "Teacher privileges required" },
      },
    },
  },
  "/courses/{id}/students": {
    get: {
      tags: ["Courses & Enrollments"],
      summary: "List students enrolled in a course (Teacher/Admin)",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        200: { description: "Enrolled students list" },
        403: { description: "Teacher privileges required" },
      },
    },
  },
  "/courses/{id}/enroll": {
    post: {
      tags: ["Courses & Enrollments"],
      summary: "Enroll a student into a course (Teacher/Admin)",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/EnrollStudentRequest" },
          },
        },
      },
      responses: {
        201: { description: "Student enrolled successfully" },
        404: { description: "Course or student not found" },
        409: { description: "Student already enrolled" },
      },
    },
  },
  "/courses/{id}/enroll/{studentId}": {
    delete: {
      tags: ["Courses & Enrollments"],
      summary: "Remove a student from a course (Teacher/Admin)",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        { name: "studentId", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        200: { description: "Student unenrolled successfully" },
        404: { description: "Course or enrollment not found" },
      },
    },
  },
};

module.exports = { coursePaths };
