const levelPaths = {
  "/levels": {
    get: {
      tags: ["Levels (Settings)"],
      summary: "List bilingual study levels",
      description:
        "Returns all configured academic levels ordered by `order` (Arabic & English names).",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      responses: {
        200: { description: "Levels retrieved successfully" },
        401: { description: "Not authenticated" },
      },
    },
    post: {
      tags: ["Levels (Settings)"],
      summary: "Create a new bilingual level (Teacher/Admin)",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/CreateLevelRequest" },
          },
        },
      },
      responses: {
        201: { description: "Level created successfully" },
        403: { description: "Teacher privileges required" },
      },
    },
  },
  "/levels/{id}": {
    patch: {
      tags: ["Levels (Settings)"],
      summary: "Update a level (Teacher/Admin)",
      description:
        "Updates Arabic/English names or display order. Updating `nameEn` also syncs matching courses and students.",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/UpdateLevelRequest" },
          },
        },
      },
      responses: {
        200: { description: "Level updated successfully" },
        403: { description: "Teacher privileges required" },
        404: { description: "Level not found" },
      },
    },
    delete: {
      tags: ["Levels (Settings)"],
      summary: "Delete a level (Teacher/Admin)",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        200: { description: "Level deleted successfully" },
        403: { description: "Teacher privileges required" },
        404: { description: "Level not found" },
      },
    },
  },
};

module.exports = { levelPaths };
