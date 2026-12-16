const { eq, isNull } = require("drizzle-orm");
const { db, pool } = require("../config/db");
const { users } = require("../models");
const { signAuthToken } = require("../utils/authHelpers");

async function printDevTokens() {
  const activeUsers = await db
    .select()
    .from(users)
    .where(isNull(users.deletedAt));

  if (activeUsers.length === 0) {
    console.log("No users found in DB. Run `npm run db:seed` first.");
    return;
  }

  console.log("\n🔑 Dev JWT Tokens (Paste any token into Swagger -> Authorize -> bearerAuth):\n");
  for (const user of activeUsers) {
    const token = signAuthToken(user);
    console.log(`[${user.role.toUpperCase()}] ${user.name} (phone: ${user.phone})`);
    console.log(`${token}\n`);
  }
}

printDevTokens()
  .catch((err) => {
    console.error("Failed to generate dev tokens:", err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
