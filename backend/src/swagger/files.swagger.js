const filePaths = {
  "/files/upload-url": {
    post: {
      tags: ["MinIO Files (S3 Presigned URLs)"],
      summary: "Generate a Presigned PUT URL for direct upload to MinIO (Teacher/Admin)",
      description:
        "Returns a temporary signed URL (`uploadUrl`) valid for 15 minutes. Upload the raw file directly with `HTTP PUT` to `uploadUrl`, and store `fileKey` inside lesson `sections`.",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/UploadUrlRequest" },
          },
        },
      },
      responses: {
        200: { description: "Presigned upload URL generated" },
        403: { description: "Teacher privileges required" },
      },
    },
  },
  "/files/download-url": {
    get: {
      tags: ["MinIO Files (S3 Presigned URLs)"],
      summary: "Generate a Presigned GET URL for viewing/downloading a file from MinIO",
      security: [{ cookieAuth: [] }, { bearerAuth: [] }],
      parameters: [
        {
          name: "fileKey",
          in: "query",
          required: true,
          schema: { type: "string", example: "lessons/1234-chain-rule.pdf" },
        },
      ],
      responses: {
        200: { description: "Presigned download URL generated" },
        400: { description: "Invalid fileKey" },
        401: { description: "Not authenticated" },
      },
    },
  },
};

module.exports = { filePaths };
