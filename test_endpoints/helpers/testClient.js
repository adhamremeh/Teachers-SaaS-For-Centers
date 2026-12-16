const path = require("node:path");
const assert = require("node:assert");

// Allow resolving backend/node_modules cleanly inside testClient
const backendNodeModules = path.resolve(__dirname, "../../backend/node_modules");
if (!module.paths.includes(backendNodeModules)) {
  module.paths.push(backendNodeModules);
}

// Load backend/.env so env.js and db.js work regardless of cwd
require("dotenv").config({ path: path.resolve(__dirname, "../../backend/.env") });

const { inArray } = require("drizzle-orm");
const { DeleteObjectCommand } = require("@aws-sdk/client-s3");
const { createApp } = require("../../backend/src/server");
const { pool, db } = require("../../backend/src/config/db");
const { env } = require("../../backend/src/config/env");
const { s3Client } = require("../../backend/src/config/s3");
const { users, courses, auditLogs } = require("../../backend/src/models");
const { signAuthToken } = require("../../backend/src/utils/authHelpers");

class TestRunner {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.passed = 0;
    this.failed = 0;
  }

  async test(name, fn) {
    try {
      await fn();
      this.passed += 1;
      console.log(`  \x1b[32m✓\x1b[0m ${name}`);
    } catch (err) {
      this.failed += 1;
      console.error(`  \x1b[31m✗\x1b[0m ${name}`);
      console.error(`    \x1b[31m${err.stack || err.message}\x1b[0m`);
    }
  }

  async request(endpoint, { method = "GET", body, cookie, bearer, headers = {} } = {}) {
    const reqHeaders = { ...headers };
    if (body !== undefined && !reqHeaders["Content-Type"]) {
      reqHeaders["Content-Type"] = "application/json";
    }
    if (cookie) {
      reqHeaders.Cookie = cookie;
    }
    if (bearer) {
      reqHeaders.Authorization = `Bearer ${bearer}`;
    }

    const res = await fetch(`${this.baseUrl}${endpoint}`, {
      method,
      headers: reqHeaders,
      body:
        body === undefined
          ? undefined
          : typeof body === "string"
            ? body
            : JSON.stringify(body),
    });

    const contentType = res.headers.get("content-type") || "";
    const data = contentType.includes("application/json") ? await res.json() : await res.text();
    const rawSetCookie = res.headers.get("set-cookie");
    const authCookie = rawSetCookie ? rawSetCookie.split(";")[0] : null;

    return { status: res.status, data, headers: res.headers, rawSetCookie, authCookie };
  }
}

async function cleanupTestArtifacts({
  trackFileKeys = [],
  trackCourseIds = [],
  trackPhones = [],
}) {
  for (const fileKey of trackFileKeys) {
    await s3Client
      .send(new DeleteObjectCommand({ Bucket: env.MINIO_BUCKET, Key: fileKey }))
      .catch(() => {});
  }
  if (trackCourseIds.length > 0) {
    await db.delete(courses).where(inArray(courses.id, trackCourseIds)).catch(() => {});
  }
  if (trackPhones.length > 0) {
    await db.delete(users).where(inArray(users.phone, trackPhones)).catch(() => {});
  }
  await db.delete(auditLogs).catch(() => {});
}

module.exports = {
  assert,
  TestRunner,
  createApp,
  pool,
  signAuthToken,
  cleanupTestArtifacts,
};
