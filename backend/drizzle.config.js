const path = require("path");
const fs = require("fs");
const dotenv = require("dotenv");

[path.resolve(__dirname, "../.env"), path.resolve(__dirname, ".env")].forEach((p) => {
  if (fs.existsSync(p)) dotenv.config({ path: p });
});

/** @type { import("drizzle-kit").Config } */
module.exports = {
  schema: "./src/models/index.js",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5435/teachers_saas_for_centers",
  },
};
