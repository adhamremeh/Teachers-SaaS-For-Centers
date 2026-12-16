// Lets header controls (language switch, logout) ask an active quiz to confirm before navigating away.
type Guard = (proceed: () => void) => void;

let guard: Guard | null = null;
let disabled = false;

export function setLeaveGuard(fn: Guard | null) {
  guard = fn;
}

/** Runs `proceed` right away, or after the active guard's confirmation. */
export function runLeaveGuard(proceed: () => void) {
  if (guard) guard(proceed);
  else proceed();
}

/** Clears the guard for good (e.g. the account was blocked) so no leave prompt fires. */
export function disableLeaveGuards() {
  guard = null;
  disabled = true;
}

export const leaveGuardsDisabled = () => disabled;
