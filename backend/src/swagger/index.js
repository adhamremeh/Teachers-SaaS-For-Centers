const swaggerUi = require("swagger-ui-express");
const { env } = require("../config/env");
const { schemas } = require("./schemas");
const { healthPaths } = require("./health.swagger");
const { authPaths } = require("./auth.swagger");
const { studentPaths } = require("./students.swagger");
const { coursePaths } = require("./courses.swagger");
const { lessonPaths } = require("./lessons.swagger");
const { filePaths } = require("./files.swagger");
const { levelPaths } = require("./levels.swagger");
const { questionPaths } = require("./questions.swagger");
const { assessmentPaths } = require("./assessments.swagger");
const { statisticsPaths } = require("./statistics.swagger");

const swaggerSpec = {
  openapi: "3.0.0",
  info: {
    title: "Teachers-SaaS Backend API",
    version: "1.0.0",
    description: [
      "REST API documentation for the **Teachers-SaaS** platform.",
      "### Authentication (`httpOnly` Cookie & Swagger Testing)",
      "- **Method 1 (Automatic Cookie):** Call `POST /api/auth/login` directly in Swagger UI — your browser automatically stores the `token` `httpOnly` cookie and sends it on every subsequent request.",
      "- **Method 2 (Authorize Button):** Run `npm run dev:token` in the terminal, click **Authorize** (`bearerAuth`) above, and paste the JWT token.",
      "- Roles: `student` and `teacher` (admin privileges).",
    ].join("\n\n"),
  },
  servers: [
    {
      url: `http://localhost:${env.PORT}/api`,
      description: "Local Development Server",
    },
  ],
  tags: [
    { name: "System", description: "Health & system status" },
    { name: "Auth", description: "Login, Signup, Logout, and Current Session" },
    { name: "Auth & Configurations", description: "Password reset (Teacher/Admin) and profile settings" },
    { name: "Students (Teacher/Admin)", description: "Student directory & management" },
    { name: "Courses & Enrollments", description: "Courses CRUD & teacher-managed student enrollments" },
    { name: "Lessons", description: "Lessons CRUD and completion" },
    { name: "MinIO Files (S3 Presigned URLs)", description: "Direct-to-MinIO upload & download URLs" },
    { name: "Levels (Settings)", description: "Bilingual academic levels (Arabic & English) for courses and students" },
    { name: "Question Bank (Teacher/Admin)", description: "Global reusable question bank" },
    { name: "Quizzes", description: "Timed quizzes: teacher management, grading, student attempts" },
    { name: "Homeworks", description: "Homework: teacher management, grading, student submissions" },
    { name: "Statistics", description: "Teacher platform statistics and student academic statistics" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Paste a test JWT token (generated via `npm run dev:token`) here.",
      },
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: "token",
        description: "httpOnly JWT cookie set automatically by browser upon POST /api/auth/login.",
      },
    },
    schemas,
  },
  paths: {
    ...healthPaths,
    ...authPaths,
    ...studentPaths,
    ...coursePaths,
    ...lessonPaths,
    ...filePaths,
    ...levelPaths,
    ...questionPaths,
    ...assessmentPaths,
    ...statisticsPaths,
  },
};

function setupSwagger(app) {
  app.get("/api-docs.json", (_req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerSpec);
  });

  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      customSiteTitle: "Teachers-SaaS API Docs",
      swaggerOptions: {
        persistAuthorization: true,
        withCredentials: true,
      },
    })
  );
}

module.exports = { setupSwagger };
