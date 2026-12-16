/** True the first time `key` is seen (persisted in localStorage); false afterwards. Storage failures count as "seen". */
export function claimCelebration(key: string): boolean {
  try {
    const k = `celebrated:${key}`;
    if (localStorage.getItem(k)) return false;
    localStorage.setItem(k, "1");
    return true;
  } catch {
    return false;
  }
}
