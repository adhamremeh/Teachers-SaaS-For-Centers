type Pushable = { push: (href: string) => void };

type VTDocument = Document & { startViewTransition?: (cb: () => void) => unknown };

/** router.push wrapped in a View Transition where supported (Chromium); plain push otherwise. */
export function navigate(router: Pushable, href: string) {
  const doc = document as VTDocument;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (doc.startViewTransition && !reduced) {
    doc.startViewTransition(() => router.push(href));
  } else {
    router.push(href);
  }
}
