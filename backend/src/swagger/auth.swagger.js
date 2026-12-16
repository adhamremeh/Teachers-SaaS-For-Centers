const authPaths = {
  "/auth/signup": {
    post: {
      tags: ["Auth"],
      summary: "Register a new student or teacher account",
      description:
        "Publicly registers a `student` account and sets an `httpOnly` JWT cookie. Creating a `teacher` account is allowed on initial system setup (0 teachers) or by an authenticated `teacher`.",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/SignupRequest" },
          },
        },
      },
      responses: {
        201: {
          description: "Account created successfully",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  success: { type: "boolean", example: true },
                  data: {
                    type: "object",
                    properties: { user: { $ref: "#/components/schemas/User" } },
                  },
                },
              },
            },
          },
        },
        400: {
          description: "Validation error",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
        403: {
          description: "Insufficient permissions to create teacher account",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
        409: {
          description: "Phone number or email already exists",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
      },
    },
  },
  "/auth/login": {
    post: {
      tags: ["Auth"],
      summary: "Login with phone number and password",
      description:
        "Authenticates either a `student` or `teacher` using phone number (`phone` or `number`) & password and sets the `token` `httpOnly` cookie.",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/LoginRequest" },
          },
        },
      },
      responses: {
        200: {
          description: "Login successful (sets httpOnly cookie `token`)",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  success: { type: "boolean", example: true },
                  data: {
                    type: "object",
                    properties: { user: { $ref: "#/components/schemas/User" } },
                  },
                },
              },
            },
          },
        },
        401: {
          description: "Invalid phone number or password",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
      },
    },
  },
  "/auth/logout": {
    post: {
      tags: ["Auth"],
      summary: "Logout current session",
      description: "Clears the `token` `httpOnly` authentication cookie.",
      responses: {
        200: {
          description: "Logged out successfully",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  success: { type: "boolean", example: true },
                  data: {
                    type: "object",
                    properties: { message: { type: "string", example: "Logged out successfully" } },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  "/auth/me": {
    get: {
      tags: ["Auth"],
      summary: "Get current authenticated user",
      description: "Reads the `httpOnly` JWT cookie and returns the active user profile.",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      responses: {
        200: {
          description: "Current user profile",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  success: { type: "boolean", example: true },
                  data: {
                    type: "object",
                    properties: { user: { $ref: "#/components/schemas/User" } },
                  },
                },
              },
            },
          },
        },
        401: {
          description: "Not authenticated",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
      },
    },
  },
  "/auth/reset-password": {
    post: {
      tags: ["Auth & Configurations"],
      summary: "Teacher (Admin) resets any user's password",
      description:
        "Protected endpoint (`role === 'teacher'`). Directly resets a target user's password by `userId`, `phone`, or `email` and writes an entry to `audit_logs`.",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/AdminResetPasswordRequest" },
          },
        },
      },
      responses: {
        200: {
          description: "Password reset successfully",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  success: { type: "boolean", example: true },
                  data: {
                    type: "object",
                    properties: {
                      message: { type: "string", example: "Password reset successfully" },
                      userId: { type: "string", format: "uuid" },
                    },
                  },
                },
              },
            },
          },
        },
        401: { description: "Not authenticated" },
        403: { description: "Teacher privileges required" },
        404: { description: "Target user not found" },
      },
    },
  },
  "/auth/change-password": {
    put: {
      tags: ["Auth & Configurations"],
      summary: "Change personal password",
      description: "Allows an authenticated `student` or `teacher` to change their own password.",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ChangePasswordRequest" },
          },
        },
      },
      responses: {
        200: { description: "Password changed successfully" },
        401: { description: "Current password is incorrect or unauthenticated" },
      },
    },
  },
  "/auth/profile": {
    patch: {
      tags: ["Auth & Configurations"],
      summary: "Update own profile",
      description: "Updates allowed profile fields (`name`, `phone`, and `level` for `student`).",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/UpdateProfileRequest" },
          },
        },
      },
      responses: {
        200: { description: "Profile updated successfully" },
        401: { description: "Not authenticated" },
      },
    },
  },
};

module.exports = { authPaths };
