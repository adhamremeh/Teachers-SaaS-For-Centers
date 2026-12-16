const statisticsPaths = {
  "/statistics": {
    get: {
      tags: ["Statistics"],
      summary: "Platform assessment statistics (Teacher/Admin)",
      description: "Completion rate of closed assessments and the number of attempts awaiting grading.",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      responses: {
        200: { description: "Statistics retrieved" },
        403: { description: "Teacher privileges required" },
      },
    },
  },
  "/statistics/me": {
    get: {
      tags: ["Statistics"],
      summary: "My academic statistics (Student)",
      description:
        "Lessons completed, homework/quiz average percent, recent graded results (max 6) and upcoming deadlines (max 6). " +
        "Only grades the student can see on the result page are counted (submitted, graded, assessment visible and `showGrades`). " +
        "`homework.percent` / `quizzes.percent` are `null` when there is no graded attempt.",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      responses: {
        200: {
          description: "Statistics retrieved",
          content: {
            "application/json": {
              example: {
                success: true,
                data: {
                  lessons: { completed: 2, total: 5, percent: 40 },
                  homework: { percent: 75, gradedCount: 1 },
                  quizzes: { percent: 62, gradedCount: 2 },
                  recentResults: [
                    { id: "uuid", kind: "quiz", name: "Quiz 1", courseName: "Course", submittedAt: "2026-01-01T10:00:00.000Z", totalGrade: 8, maxTotal: 10, percent: 80 },
                  ],
                  upcoming: [
                    { id: "uuid", kind: "homework", name: "Homework 2", courseName: "Course", openAt: null, closeAt: "2026-01-10T10:00:00.000Z", status: "open" },
                  ],
                },
              },
            },
          },
        },
        403: { description: "Student access only" },
      },
    },
  },
};

module.exports = { statisticsPaths };
