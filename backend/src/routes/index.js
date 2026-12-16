const { Router } = require("express");
const healthRoutes = require("./health.routes");
const authRoutes = require("./auth.routes");
const studentRoutes = require("./student.routes");
const courseRoutes = require("./course.routes");
const lessonRoutes = require("./lesson.routes");
const fileRoutes = require("./file.routes");
const levelRoutes = require("./level.routes");
const questionRoutes = require("./question.routes");
const quizRoutes = require("./quiz.routes");
const homeworkRoutes = require("./homework.routes");
const statisticsRoutes = require("./statistics.routes");

const apiRouter = Router();

apiRouter.use("/health", healthRoutes);
apiRouter.use("/auth", authRoutes);
apiRouter.use("/students", studentRoutes);
apiRouter.use("/courses", courseRoutes);
apiRouter.use("/lessons", lessonRoutes);
apiRouter.use("/files", fileRoutes);
apiRouter.use("/levels", levelRoutes);
apiRouter.use("/questions", questionRoutes);
apiRouter.use("/quizzes", quizRoutes);
apiRouter.use("/homeworks", homeworkRoutes);
apiRouter.use("/statistics", statisticsRoutes);

module.exports = apiRouter;
