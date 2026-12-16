"use client";

import { useEffect } from "react";

/**
 * Deterrent only: makes casual copying/inspecting harder on the page that calls it.
 * It cannot stop screenshots, screen recording or DevTools opened from the browser menu.
 * Listeners are removed on unmount.
 */
export function useContentProtection() {
  useEffect(() => {
    const block = (e: Event) => e.preventDefault();

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      const devtools =
        ((e.ctrlKey && e.shiftKey) || (e.metaKey && e.altKey)) &&
        (["i", "j", "c"].includes(k) || ["KeyI", "KeyJ", "KeyC"].includes(e.code));
      const shortcut = mod && !e.shiftKey && ["u", "s", "p"].includes(k);
      if (e.key === "F12" || e.key === "PrintScreen" || devtools || shortcut) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    // Browsers often report PrintScreen only on keyup; overwrite the clipboard where allowed.
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key !== "PrintScreen") return;
      try {
        navigator.clipboard.writeText("").catch(() => {});
      } catch {
        /* clipboard unavailable */
      }
    };

    document.addEventListener("contextmenu", block);
    document.addEventListener("copy", block);
    document.addEventListener("cut", block);
    document.addEventListener("dragstart", block);
    window.addEventListener("keydown", onKeyDown, { capture: true });
    window.addEventListener("keyup", onKeyUp);
    return () => {
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("copy", block);
      document.removeEventListener("cut", block);
      document.removeEventListener("dragstart", block);
      window.removeEventListener("keydown", onKeyDown, { capture: true });
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);
}
