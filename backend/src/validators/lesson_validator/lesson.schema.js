const { z } = require("zod");

const lessonSectionSchema = z.lazy(() =>
  z
    .object({
      title: z.string().trim().min(1, "Section title is required"),
      content: z.any().optional(),
      materials: z.array(z.any()).optional(),
      subsections: z.record(lessonSectionSchema).optional(),
    })
    .passthrough()
);

const lessonSectionsSchema = z.record(lessonSectionSchema);

const miniQuizQuestionSchema = z.object({
  id: z.string().min(1).max(50),
  type: z.enum(["mcq", "trueFalse"]),
  name: z.string().trim().min(1).max(1000),
  choices: z.array(z.string()),
  correctAnswer: z.string(),
});

const miniQuizSchema = z
  .array(miniQuizQuestionSchema)
  .max(3, "A lesson mini-quiz can have at most 3 questions")
  .superRefine((items, ctx) => {
    items.forEach((q, i) => {
      const issue = (key, message) => ctx.addIssue({ code: "custom", path: [i, key], message });
      if (q.type === "mcq") {
        const choices = q.choices.map((c) => c.trim());
        if (choices.length < 2 || choices.length > 6) issue("choices", "MCQ needs 2 to 6 choices");
        if (choices.some((c) => !c)) issue("choices", "Choices cannot be empty");
        if (new Set(choices).size !== choices.length) issue("choices", "Choices must be unique");
      } else if (q.choices.length !== 2 || q.choices[0] !== "True" || q.choices[1] !== "False") {
        issue("choices", 'True/False choices must be ["True","False"]');
      }
      if (!q.choices.includes(q.correctAnswer)) issue("correctAnswer", "Correct answer must be one of the choices");
    });
  });

const courseIdParamSchema = z.object({
  courseId: z.string().uuid("Invalid course ID format"),
});

const lessonIdParamSchema = z.object({
  id: z.string().uuid("Invalid lesson ID format"),
});

const createLessonSchema = z.object({
  name: z.string().trim().min(2, "Lesson name must be at least 2 characters").max(255),
  order: z.coerce.number().int().min(1).optional().default(1),
  isVisible: z.boolean().optional().default(true),
  sections: lessonSectionsSchema.optional().default({}),
  miniQuiz: miniQuizSchema.optional(),
});

const updateLessonSchema = z.object({
  name: z.string().trim().min(2).max(255).optional(),
  order: z.coerce.number().int().min(1).optional(),
  isVisible: z.boolean().optional(),
  sections: lessonSectionsSchema.optional(),
  miniQuiz: miniQuizSchema.optional(),
});

module.exports = {
  courseIdParamSchema,
  lessonIdParamSchema,
  createLessonSchema,
  updateLessonSchema,
};
