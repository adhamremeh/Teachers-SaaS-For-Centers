import { execSync, spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const composeFile = path.join(rootDir, "docker-compose.yml");
const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";

const services = [
  { name: "backend", dir: path.join(rootDir, "backend"), port: 4000, cmd: `${npmCmd} run dev` },
  { name: "teachers-saas", dir: path.join(rootDir, "teachers-saas"), port: 3002, cmd: `${npmCmd} run dev -- -p 3002` },
  { name: "teachers-saas-dashboard", dir: path.join(rootDir, "teachers-saas-dashboard"), port: 3003, cmd: `${npmCmd} run dev -- -p 3003` },
];

// 1. Auto-check and install node_modules if missing
for (const svc of services) {
  const pkgPath = path.join(svc.dir, "package.json");
  if (!fs.existsSync(pkgPath)) continue;

  const nmPath = path.join(svc.dir, "node_modules");
  if (!fs.existsSync(nmPath)) {
    process.stdout.write(`Missing node_modules for [${svc.name}]. Installing dependencies...\n`);
    execSync(`${npmCmd} install`, { cwd: svc.dir, stdio: "inherit" });
  }
}

function waitMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForContainerHealthy(containerName, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const status = execSync(
        `docker inspect --format "{{.State.Health.Status}}" ${containerName}`,
        { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
      ).trim();
      if (status === "healthy") return;
    } catch {
      // Container still starting
    }
    await waitMs(1500);
  }
}

function pipeWithPrefix(stream, prefix, target) {
  let buffer = "";
  stream.on("data", (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (line.length > 0) {
        target.write(`${prefix} ${line}\n`);
      }
    }
  });
  stream.on("end", () => {
    if (buffer.length > 0) {
      target.write(`${prefix} ${buffer}\n`);
    }
  });
}

const children = [];
let shuttingDown = false;

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.pid) continue;
    if (process.platform === "win32") {
      spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    } else {
      child.kill("SIGTERM");
    }
  }
  setTimeout(() => process.exit(exitCode), 300);
}

async function main() {
  process.stdout.write("\n🚀 Starting Docker infrastructure (PostgreSQL:5435 + MinIO:9004)...\n");

  try {
    execSync(`docker compose -f "${composeFile}" up -d db minio`, {
      stdio: "inherit",
      cwd: rootDir,
    });
    await Promise.all([
      waitForContainerHealthy("teachers_saas_for_centers-db"),
      waitForContainerHealthy("teachers_saas_for_centers-minio"),
    ]);
  } catch (err) {
    process.stderr.write(
      `Failed to start Docker infrastructure. Ensure Docker Desktop is running.\n${err.message}\n`
    );
    process.exit(1);
  }

  process.stdout.write("✅ Docker infrastructure healthy (teachers_saas_for_centers-db + teachers_saas_for_centers-minio).\n\n");

  // Push DB schema
  try {
    process.stdout.write("Syncing PostgreSQL schema with Drizzle...\n");
    execSync(`${npxCmd} drizzle-kit push`, {
      cwd: path.join(rootDir, "backend"),
      stdio: "inherit",
    });
  } catch {
    // Continue even if schema push has notice
  }

  process.stdout.write(
    "\nTeachers-SaaS Platform Dev Mode Ready:\n" +
      "  - PostgreSQL 16 (Docker): localhost:5435\n" +
      "  - MinIO Storage (Docker): http://localhost:9004 (Console: http://localhost:9005)\n" +
      "  - Backend API (local):    http://localhost:4000\n" +
      "  - Swagger Docs (local):   http://localhost:4000/api-docs\n" +
      "  - Teachers Portal (local):http://localhost:3002\n" +
      "  - Dashboard (local):      http://localhost:3003\n\n"
  );

  for (const svc of services) {
    const child = spawn(svc.cmd, {
      cwd: svc.dir,
      shell: true,
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"],
    });

    const label = `[${svc.name}]`;
    pipeWithPrefix(child.stdout, label, process.stdout);
    pipeWithPrefix(child.stderr, label, process.stderr);

    child.on("exit", (code) => {
      if (!shuttingDown && code !== 0) {
        process.stderr.write(`[${svc.name}] exited with code ${code ?? 0}\n`);
      }
    });

    children.push(child);
  }

  process.on("SIGINT", () => shutdown(0));
  process.on("SIGTERM", () => shutdown(0));
}

main().catch((err) => {
  process.stderr.write(`${err.stack || err.message}\n`);
  process.exit(1);
});
