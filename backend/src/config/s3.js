const {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  CreateBucketCommand,
} = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { env } = require("./env");
const { logger } = require("../utils/logger");

const s3Client = new S3Client({
  region: "us-east-1",
  endpoint: env.MINIO_ENDPOINT,
  credentials: {
    accessKeyId: env.MINIO_ACCESS_KEY,
    secretAccessKey: env.MINIO_SECRET_KEY,
  },
  forcePathStyle: true, // Required for MinIO
});

/**
 * Ensures the configured MinIO storage bucket exists.
 */
async function ensureBucketExists(bucket = env.MINIO_BUCKET) {
  try {
    await s3Client.send(new HeadBucketCommand({ Bucket: bucket }));
  } catch (err) {
    const status = err?.$metadata?.httpStatusCode;
    if (status === 404 || err?.name === "NotFound") {
      await s3Client.send(new CreateBucketCommand({ Bucket: bucket }));
      logger.info({ bucket }, "Created MinIO storage bucket");
    } else {
      throw err;
    }
  }
}

/**
 * Generates a presigned PUT URL for direct-to-MinIO uploads.
 */
async function createPresignedUploadUrl(
  key,
  contentType,
  fileSize,
  bucket = env.MINIO_BUCKET,
  expiresIn = 900
) {
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
    ContentLength: fileSize,
  });
  return getSignedUrl(s3Client, command, { expiresIn });
}

/**
 * Generates a presigned GET URL for downloading/viewing stored objects.
 */
async function createPresignedDownloadUrl(
  key,
  bucket = env.MINIO_BUCKET,
  expiresIn = 900
) {
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
  });
  return getSignedUrl(s3Client, command, { expiresIn });
}

module.exports = {
  s3Client,
  ensureBucketExists,
  createPresignedUploadUrl,
  createPresignedDownloadUrl,
};
