const healthPaths = {
  "/health": {
    get: {
      tags: ["System"],
      summary: "Health Check",
      description: "Returns backend service status and PostgreSQL connection health.",
      responses: {
        200: {
          description: "Service is healthy",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  success: { type: "boolean", example: true },
                  data: {
                    type: "object",
                    properties: {
                      status: { type: "string", example: "healthy" },
                      service: { type: "string", example: "teachers-saas-backend" },
                      database: { type: "string", example: "healthy" },
                      port: { type: "integer", example: 4000 },
                      timestamp: { type: "string", format: "date-time" },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};

module.exports = { healthPaths };
