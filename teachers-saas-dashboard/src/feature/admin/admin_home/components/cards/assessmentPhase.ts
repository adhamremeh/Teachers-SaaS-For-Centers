export type AssessmentPhase = "draft" | "scheduled" | "open" | "closed" | "graded";

type PhaseInput = {
  isVisible: boolean;
  openAt?: string | null;
  closeAt: string | null;
  submittedCount: number;
  pendingGradingCount: number;
};

/** Lifecycle phase of a quiz/homework at time `now` (ms). */
export function assessmentPhase(a: PhaseInput, now: number): AssessmentPhase {
  if (!a.isVisible) return "draft";
  if (a.openAt && Date.parse(a.openAt) > now) return "scheduled";
  if (!a.closeAt || Date.parse(a.closeAt) > now) return "open";
  return a.submittedCount > 0 && a.pendingGradingCount === 0 ? "graded" : "closed";
}

/** Timeline stage index: draft and scheduled share the first segment. */
export const PHASE_STAGE: Record<AssessmentPhase, number> = { draft: 0, scheduled: 0, open: 1, closed: 2, graded: 3 };
