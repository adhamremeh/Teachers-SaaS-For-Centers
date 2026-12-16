// Run: node --experimental-strip-types src/feature/admin/admin_home/components/cards/assessmentPhase.check.ts
import assert from "node:assert/strict";
import { assessmentPhase } from "./assessmentPhase.ts";

const now = Date.parse("2026-06-15T12:00:00Z");
const past = "2026-06-01T00:00:00Z";
const future = "2026-07-01T00:00:00Z";
const base = { isVisible: true, openAt: past, closeAt: future, submittedCount: 0, pendingGradingCount: 0 };

assert.equal(assessmentPhase({ ...base, isVisible: false }, now), "draft");
assert.equal(assessmentPhase({ ...base, openAt: future }, now), "scheduled");
assert.equal(assessmentPhase(base, now), "open");
assert.equal(assessmentPhase({ ...base, openAt: undefined, closeAt: null }, now), "open"); // homework, no deadline
assert.equal(assessmentPhase({ ...base, closeAt: past, submittedCount: 3, pendingGradingCount: 1 }, now), "closed");
assert.equal(assessmentPhase({ ...base, closeAt: past, submittedCount: 0 }, now), "closed");
assert.equal(assessmentPhase({ ...base, closeAt: past, submittedCount: 3, pendingGradingCount: 0 }, now), "graded");
console.log("assessmentPhase: all checks passed");
