const { z } = require("zod");
const { questionTypes } = require("../../models/questions");

const questionIdParamSchema = z.object({
  id: z.string().uuid("Invalid question ID format"),
});

const listQuestionsQuerySchema = z.object({
  search: z.string().trim().optional(),
  type: z.enum(questionTypes).optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

const baseShape = {
  type: z.enum(questionTypes),
  name: z.string().trim().min(1, "Question text is required").max(5000),
  choices: z.array(z.string()).nullable().optional(),
  correctAnswer: z.string().trim().nullable().optional(),
  imageKey: z.string().trim().max(500).nullable().optional(),
  choiceImages: z.array(z.string().trim().max(500).nullable()).nullable().optional(),
};

/**
 * Validates a full question (type + choices + correctAnswer coherence).
 * Mutates nothing; use normalizeQuestion() afterwards to get stored values.
 */
function refineQuestion(q, ctx) {
  const issue = (path, message) => ctx.addIssue({ code: "custom", path: [path], message });
  const hasChoices = Array.isArray(q.choices) && q.choices.length > 0;
  const hasCorrect = q.correctAnswer !== undefined && q.correctAnswer !== null && q.correctAnswer !== "";

  if (q.type === "mcq") {
    const choices = (q.choices || []).map((c) => c.trim());
    if (choices.length < 2 || choices.length > 10) issue("choices", "MCQ needs 2 to 10 choices");
    if (choices.some((c) => !c)) issue("choices", "Choices cannot be empty");
    if (new Set(choices).size !== choices.length) issue("choices", "Choices must be unique");
    if (!hasCorrect) issue("correctAnswer", "Correct answer is required");
    else if (!choices.includes(q.correctAnswer)) issue("correctAnswer", "Correct answer must be one of the choices");
  } else if (q.type === "trueFalse") {
    if (!hasCorrect || !["True", "False"].includes(q.correctAnswer)) {
      issue("correctAnswer", "Correct answer must be True or False");
    }
  } else if (hasChoices) {
    issue("choices", "Choices are not allowed for this question type");
  }
  if (q.choiceImages) {
    if (q.type !== "mcq" || q.choiceImages.length !== (q.choices || []).length) {
      issue("choiceImages", "choiceImages must be an array parallel to the MCQ choices");
    }
  }
  for (const key of [q.imageKey, ...(q.choiceImages || [])]) {
    if (key && (!key.startsWith("questions/") || key.includes(".."))) {
      issue("imageKey", "Image key must be inside the questions/ folder");
    }
  }
  if (q.type === "essay" && hasCorrect) issue("correctAnswer", "Essay questions have no correct answer");
}

const createQuestionSchema = z.object(baseShape).superRefine(refineQuestion);

// Partial update: type-dependent checks run in the service against the merged row.
const updateQuestionSchema = z.object({
  type: baseShape.type.optional(),
  name: baseShape.name.optional(),
  choices: baseShape.choices,
  correctAnswer: baseShape.correctAnswer,
  imageKey: baseShape.imageKey,
  choiceImages: baseShape.choiceImages,
});

module.exports = {
  questionIdParamSchema,
  listQuestionsQuerySchema,
  createQuestionSchema,
  updateQuestionSchema,
};
