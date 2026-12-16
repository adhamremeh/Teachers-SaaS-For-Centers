const schemas = {
  ErrorResponse: {
    type: "object",
    properties: {
      success: { type: "boolean", example: false },
      code: { type: "string", example: "VALIDATION_ERROR" },
      message: { type: "string", example: "Validation failed" },
      details: { type: "object", nullable: true, example: null },
    },
  },
  User: {
    type: "object",
    properties: {
      id: { type: "string", format: "uuid", example: "a1fcd84d-3b98-480b-b4d5-e8b1624c2f84" },
      name: { type: "string", example: "Prof. Adham Remeh" },
      phone: { type: "string", example: "01001234567" },
      email: { type: "string", format: "email", nullable: true, example: "teacher@learnflow.edu" },
      role: { type: "string", enum: ["student", "teacher"], example: "teacher" },
      level: { type: "string", nullable: true, example: "1st Secondary" },
      lastLoginAt: { type: "string", format: "date-time", nullable: true },
      createdAt: { type: "string", format: "date-time" },
    },
  },
  LoginRequest: {
    type: "object",
    required: ["phone", "password"],
    properties: {
      phone: {
        type: "string",
        example: "01001234567",
        description: "Phone number (also accepts `number` field alias and normalizes +201... -> 01...).",
      },
      password: { type: "string", format: "password", example: "password123" },
    },
  },
  SignupRequest: {
    type: "object",
    required: ["name", "phone", "password"],
    properties: {
      name: { type: "string", minLength: 2, example: "Omar Khaled" },
      phone: { type: "string", example: "01112345678" },
      email: { type: "string", format: "email", nullable: true, example: "omar@student.edu" },
      password: { type: "string", format: "password", minLength: 6, example: "password123" },
      level: {
        type: "string",
        nullable: true,
        example: "1st Secondary",
        description: "Students are automatically enrolled in active courses matching this level (Arabic or English).",
      },
      role: {
        type: "string",
        enum: ["student", "teacher"],
        default: "student",
        description:
          "Defaults to 'student'. Creating 'teacher' requires initial bootstrap (0 teachers in DB) or an authenticated teacher session.",
      },
    },
  },
  AdminResetPasswordRequest: {
    type: "object",
    required: ["newPassword"],
    description: "Provide userId, phone, or email along with the newPassword.",
    properties: {
      userId: { type: "string", format: "uuid", example: "bb3b856a-f31f-4fb1-9586-4a28648d0d9e" },
      phone: { type: "string", example: "+201112345678" },
      email: { type: "string", format: "email", example: "omar@student.edu" },
      newPassword: { type: "string", format: "password", minLength: 6, example: "newPass123" },
    },
  },
  ChangePasswordRequest: {
    type: "object",
    required: ["currentPassword", "newPassword"],
    properties: {
      currentPassword: { type: "string", format: "password", example: "oldPass123" },
      newPassword: { type: "string", format: "password", minLength: 6, example: "newPass123" },
    },
  },
  UpdateProfileRequest: {
    type: "object",
    properties: {
      name: { type: "string", minLength: 2, example: "Omar Khaled" },
      phone: { type: "string", example: "+201112345678" },
      email: { type: "string", format: "email", nullable: true, example: "omar@student.edu" },
      level: { type: "string", nullable: true, example: "Grade 12" },
    },
  },
  CreateCourseRequest: {
    type: "object",
    required: ["name", "level"],
    properties: {
      name: { type: "string", minLength: 2, example: "Calculus & Differentiation" },
      level: { type: "string", example: "Grade 12" },
      description: { type: "string", example: "Complete Grade 12 Calculus curriculum with weekly drills." },
    },
  },
  UpdateCourseRequest: {
    type: "object",
    properties: {
      name: { type: "string", minLength: 2, example: "Advanced Calculus" },
      level: { type: "string", example: "Grade 12" },
      description: { type: "string", example: "Updated course syllabus." },
    },
  },
  EnrollStudentRequest: {
    type: "object",
    required: ["studentId"],
    properties: {
      studentId: { type: "string", format: "uuid", example: "bb3b856a-f31f-4fb1-9586-4a28648d0d9e" },
    },
  },
  CreateLessonRequest: {
    type: "object",
    required: ["name"],
    properties: {
      name: { type: "string", minLength: 2, example: "The Chain Rule and Implicit Differentiation" },
      order: { type: "integer", minimum: 1, default: 1, example: 1 },
      isVisible: { type: "boolean", default: true, example: true },
      sections: {
        type: "object",
        example: {
          intro: {
            title: "Lesson Summary & Video",
            content: { type: "video", title: "Chain Rule Explained", url: "lessons/chain-rule.mp4" },
          },
        },
      },
      miniQuiz: {
        type: "array",
        maxItems: 3,
        description: "Self-check questions (mcq / trueFalse only). Not graded or stored per student.",
        items: {
          type: "object",
          required: ["id", "type", "name", "choices", "correctAnswer"],
          properties: {
            id: { type: "string", example: "q1" },
            type: { type: "string", enum: ["mcq", "trueFalse"] },
            name: { type: "string", example: "What is i^2?" },
            choices: { type: "array", items: { type: "string" }, example: ["1", "-1", "i", "0"] },
            imageKey: { type: "string", nullable: true, example: "questions/uuid-figure.png" },
            choiceImages: { type: "array", nullable: true, items: { type: "string", nullable: true } },
            correctAnswer: { type: "string", example: "-1" },
          },
        },
      },
    },
  },
  UpdateLessonRequest: {
    type: "object",
    properties: {
      name: { type: "string", minLength: 2, example: "Updated Lesson Name" },
      order: { type: "integer", minimum: 1, example: 2 },
      isVisible: { type: "boolean", example: true },
      sections: { type: "object" },
      miniQuiz: {
        type: "array",
        maxItems: 3,
        description: "Self-check questions (mcq / trueFalse only). Not graded or stored per student.",
        items: {
          type: "object",
          required: ["id", "type", "name", "choices", "correctAnswer"],
          properties: {
            id: { type: "string", example: "q1" },
            type: { type: "string", enum: ["mcq", "trueFalse"] },
            name: { type: "string", example: "What is i^2?" },
            choices: { type: "array", items: { type: "string" }, example: ["1", "-1", "i", "0"] },
            imageKey: { type: "string", nullable: true, example: "questions/uuid-figure.png" },
            choiceImages: { type: "array", nullable: true, items: { type: "string", nullable: true } },
            correctAnswer: { type: "string", example: "-1" },
          },
        },
      },
    },
  },
  UploadUrlRequest: {
    type: "object",
    required: ["filename", "contentType", "fileSize"],
    properties: {
      filename: { type: "string", example: "chain-rule-practice-drill.pdf" },
      contentType: { type: "string", example: "application/pdf" },
      fileSize: { type: "integer", description: "Bytes. Max 20 MB (5 MB, images only, for questions).", example: 1048576 },
      folder: { type: "string", enum: ["lessons", "materials", "homework", "questions"], default: "lessons" },
    },
  },
  Level: {
    type: "object",
    properties: {
      id: { type: "string", format: "uuid" },
      nameEn: { type: "string", example: "1st Secondary" },
      nameAr: { type: "string", example: "أولى ثانوي" },
      order: { type: "integer", example: 1 },
      createdAt: { type: "string", format: "date-time" },
      updatedAt: { type: "string", format: "date-time" },
    },
  },
  CreateLevelRequest: {
    type: "object",
    required: ["nameEn", "nameAr"],
    properties: {
      nameEn: { type: "string", example: "1st Secondary" },
      nameAr: { type: "string", example: "أولى ثانوي" },
      order: { type: "integer", minimum: 1, default: 1, example: 1 },
    },
  },
  UpdateLevelRequest: {
    type: "object",
    properties: {
      nameEn: { type: "string", example: "1st Secondary" },
      nameAr: { type: "string", example: "أولى ثانوي" },
      order: { type: "integer", minimum: 1, example: 1 },
    },
  },
};

module.exports = { schemas };
