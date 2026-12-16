const { z } = require("zod");

const uuid = (label) => z.string().uuid(`Invalid ${label} format`);

const courseIdParamSchema = z.object({ courseId: uuid("course ID") });
const idParamSchema = z.object({ id: uuid("ID") });
const attemptParamSchema = z.object({ id: uuid("ID"), attemptId: uuid("attempt ID") });

const isoDate = z
  .string()
  .datetime({ offset: true, message: "Invalid date" })
  .transform((s) => new Date(s));

const name = z.string().trim().min(1, "Name is required").max(255);
const password = z
  .string()
  .max(255)
  .nullable()
  .optional()
  .transform((v) => (v === undefined ? undefined : v && v.trim() ? v : null));

const openBeforeClose = (v, ctx) => {
  if (v.openAt && v.closeAt && v.openAt >= v.closeAt) {
    ctx.addIssue({ code: "custom", path: ["closeAt"], message: "Close time must be after open time" });
  }
};

const quizShape = {
  name,
  isVisible: z.boolean().optional(),
  showGrades: z.boolean().optional(),
  openAt: isoDate.nullable().optional(),
  closeAt: isoDate.nullable().optional(),
  duration: z.coerce.number().int().min(1).max(600).optional(),
  password,
};
const homeworkShape = {
  name,
  isVisible: z.boolean().optional(),
  showGrades: z.boolean().optional(),
  closeAt: isoDate.nullable().optional(),
  allowLateSubmission: z.boolean().optional(),
};

const createQuizSchema = z.object(quizShape).superRefine(openBeforeClose);
const updateQuizSchema = z.object(quizShape).partial().superRefine(openBeforeClose);
const createHomeworkSchema = z.object(homeworkShape);
const updateHomeworkSchema = z.object(homeworkShape).partial();

const setQuestionsSchema = z.object({
  questions: z
    .array(
      z.object({
        questionId: uuid("question ID"),
        order: z.coerce.number().int().min(1),
        maxPoints: z.coerce.number().min(0.25).max(100),
      })
    )
    .max(200),
});

const gradesSchema = z.object({
  grades: z
    .array(
      z.object({
        questionId: uuid("question ID"),
        grade: z.coerce.number().min(0),
        feedback: z.string().max(5000).nullable().optional(),
      })
    )
    .min(1),
});

const answersMap = z.record(z.string().uuid(), z.string().max(20000).nullable());
const saveAnswersSchema = z.object({ answers: answersMap });
const submitSchema = z.object({ answers: answersMap.optional() });
const startSchema = z.object({ password: z.string().max(255).optional() }).default({});

module.exports = {
  courseIdParamSchema,
  idParamSchema,
  attemptParamSchema,
  createQuizSchema,
  updateQuizSchema,
  createHomeworkSchema,
  updateHomeworkSchema,
  setQuestionsSchema,
  gradesSchema,
  saveAnswersSchema,
  submitSchema,
  startSchema,
};
