const crypto = require("node:crypto");
const path = require("node:path");
const { env } = require("../../config/env");
const {
  ensureBucketExists,
  createPresignedUploadUrl,
  createPresignedDownloadUrl,
} = require("../../config/s3");
const { AppError } = require("../../errors/AppError");

function sanitizeFilename(filename) {
  const base = path.basename(filename);
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_");
  return cleaned || "file";
}

const MB = 1024 * 1024;
const MAX_BYTES = { lessons: 20 * MB, materials: 20 * MB, homework: 20 * MB, questions: 5 * MB };

/**
 * Generates a presigned PUT URL for direct-to-MinIO uploads (15-min expiry).
 */
async function generateUploadUrl({ filename, contentType, fileSize, folder = "lessons" }) {
  if (folder === "questions" && !contentType.startsWith("image/")) {
    throw new AppError("INVALID_FILE_TYPE", "Only images are allowed for questions.", 400);
  }
  if (fileSize > MAX_BYTES[folder]) {
    throw new AppError("FILE_TOO_LARGE", "File is too large.", 413);
  }
  await ensureBucketExists(env.MINIO_BUCKET);

  const safeName = sanitizeFilename(filename);
  const fileKey = `${folder}/${crypto.randomUUID()}-${safeName}`;
  const expiresIn = 900;

  const uploadUrl = await createPresignedUploadUrl(
    fileKey,
    contentType,
    fileSize,
    env.MINIO_BUCKET,
    expiresIn
  );

  return {
    uploadUrl,
    fileKey,
    bucket: env.MINIO_BUCKET,
    expiresIn,
  };
}

/**
 * Generates a presigned GET URL for downloading/viewing a file from MinIO (15-min expiry).
 */
async function generateDownloadUrl(fileKey) {
  if (fileKey.startsWith("/") || fileKey.includes("..")) {
    throw new AppError("INVALID_FILE_KEY", "Invalid file key path.", 400);
  }

  await ensureBucketExists(env.MINIO_BUCKET);

  const expiresIn = 900;
  const downloadUrl = await createPresignedDownloadUrl(fileKey, env.MINIO_BUCKET, expiresIn);

  return {
    downloadUrl,
    fileKey,
    expiresIn,
  };
}

module.exports = {
  generateUploadUrl,
  generateDownloadUrl,
};
