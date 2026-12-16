# Page background depth spec (both apps)

Spec for an implementing agent (Sonnet). Read all of it before touching code. This follows `docs/unslop-depth-spec.md`, which is already implemented (uncommitted) in the working tree. Do not undo any of it.

Goal: page backgrounds in both apps still read as one flat color. Give them noticeable but calm depth, using two 21st components as the reference, rebuilt as plain CSS in `globals.css`.

Scope: **page backgrounds only**: the area behind cards on every screen. Cards, panels, headers and banners are out of scope.

Apps: `teachers-saas` (student) and `teachers-saas-dashboard` (teacher/admin). Next 16, React 19, Tailwind v4, class-based dark mode, locales `en` and `ar`.

---

## 0. Ground rules

1. **Graph first.** This rule is copied from `CLAUDE.md` and applies to you:
   > When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to.
   Run `graphify update .` when done.
2. **No commits or pushes.**
3. **No new npm dependencies and no new React components.** The background is pure CSS on `body`, written once in each `globals.css`.
4. **Identical in both apps.** The background CSS block must be byte-identical in both `globals.css` files.
5. **Static.** No animation, no JS, no canvas, no mouse tracking.
6. **Keep the student app's `.dark .bg-*` override block** (selectors untouched).

---

## 1. Why it still looks flat (root cause — fix this first)

`body::before` already draws a dot grid, but every page root paints an opaque background over it, so the texture only shows on login and the student landing page. These wrappers hide it:

| File | Line | Opaque classes to remove |
| --- | --- | --- |
| `teachers-saas-dashboard/src/feature/admin/admin_home/page/AdminHomePage.tsx` | ~41 | `bg-surface`, `dark:bg-slate-950` |
| `teachers-saas-dashboard/src/feature/admin/admin_course_page/page/page.tsx` | ~30 | `bg-surface`, `dark:bg-slate-950` |
| `teachers-saas-dashboard/src/feature/admin/admin_lesson_page/page/page.tsx` | ~30 | `bg-surface`, `dark:bg-slate-950` |
| `teachers-saas-dashboard/src/feature/admin/admin_assessment/page/AssessmentPage.tsx` | ~48 | `bg-surface`, `dark:bg-slate-950` |
| `teachers-saas-dashboard/src/feature/admin/admin_assessment/page/GradingPage.tsx` | ~204 | `bg-surface`, `dark:bg-slate-950` |
| `teachers-saas/src/feature/student/student_home/page/StudentHomePage.tsx` | ~34 | `bg-white`, `dark:bg-slate-950` |
| `teachers-saas/src/feature/student/student_lesson_page/page/page.tsx` | ~200 | `bg-white`, `dark:bg-slate-950` |
| `teachers-saas/src/feature/student/student_assessment/page/AssessmentPage.tsx` | ~453 | `bg-slate-50`, `dark:bg-slate-950` |

Line numbers are approximate; confirm each with `graphify outline <file>`. Remove only the background classes on the page-root element, keep everything else on it.

Then sweep for any other full-page or full-width wrapper that paints an opaque background between `body` and the cards: `min-h-screen`, `min-h-dvh`, `h-full` or `flex-1` wrappers in `src/app/**/layout.tsx`, `src/app/**/page.tsx` and `src/feature/**/page/**`, with `bg-white`, `bg-slate-50`, `bg-surface`, `bg-background` or `dark:bg-slate-9xx`/`dark:bg-slate-950`. Remove those backgrounds too, and list each one in the report. Do not touch backgrounds on cards, headers, modals, inputs or sidebars.

---

## 2. Use 21st (exactly two code fetches)

The account has **2 free 21st code fetches per day**. Use them on these two components, nothing else:

1. **Grid Pattern (Magic UI)**: `find({ id: "1412" })`, https://21st.dev/@dillionverma/components/grid-pattern. Take the structure: SVG `<pattern>` line grid, edge-fade mask.
2. **Background snippets (ibelick)**: `find({ id: "6678" })`, https://21st.dev/@ibelick/components/background-snippets. Take the structure: CSS-only grid lines and the soft radial top wash, no extra markup.

Take structure only: pattern geometry, mask shapes, layering order. Never their colors, sizes or animation. Rebuild as CSS on `body` / `body::before` / `body::after`. If a fetch fails or the result is unusable, use the fallback in section 3 as is, and say so in the report. Do not spend a fetch on anything else.

---

## 3. The background (direction: notebook graph paper + a faint blue pen wash)

Three static layers, back to front:

1. **Base**: `--background` (already set: `#f5f7fa` light, `#0a0f1c` dark).
2. **Blue wash**: a soft brand-blue radial glow at the top center of the page, like light from a window on the page. Faint and static. It fades out before the middle of the viewport.
3. **Graph paper**: a fine 24px line grid with a slightly stronger major line every 96px, neutral ink color, fading out toward the bottom and the sides.

Replace the existing `body::before` dot-grid rule and the `--paper-dot` variable with the following, in both files. Add the new variables to the existing `:root` and `.dark` blocks; keep all other tokens unchanged.

```css
:root {
  /* page depth */
  --page-wash: rgb(21 93 252 / 0.07);          /* brand blue #155dfc */
  --grid-minor: rgb(17 24 39 / 0.045);
  --grid-major: rgb(17 24 39 / 0.07);
}

.dark {
  --page-wash: rgb(59 130 246 / 0.12);
  --grid-minor: rgb(238 240 245 / 0.035);
  --grid-major: rgb(238 240 245 / 0.06);
}

/* Page depth: blue wash + graph paper. Static, page only, never on cards */
body {
  background-color: var(--background);
  background-image: radial-gradient(
    ellipse 80% 50% at 50% -10%,
    var(--page-wash),
    transparent 70%
  );
  background-repeat: no-repeat;
  background-attachment: fixed;
}

body::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image:
    linear-gradient(to right, var(--grid-major) 1px, transparent 1px),
    linear-gradient(to bottom, var(--grid-major) 1px, transparent 1px),
    linear-gradient(to right, var(--grid-minor) 1px, transparent 1px),
    linear-gradient(to bottom, var(--grid-minor) 1px, transparent 1px);
  background-size: 96px 96px, 96px 96px, 24px 24px, 24px 24px;
  background-position: center top;
  mask-image: radial-gradient(ellipse 90% 75% at 50% 0%, black 30%, transparent 85%);
}

@media print {
  body { background-image: none; }
  body::before { display: none; }
}
```

Rules:

- Keep `body { color; font-family; -webkit-font-smoothing }` as they are; merge, don't duplicate the `body` rule.
- `background-position: center top` keeps the grid symmetric, so RTL needs no change. Verify in `ar`.
- If the `z-index: -1` layer renders behind the body background in practice, move `background-color` and the wash to `html` and make `body` transparent. Confirm with a screenshot either way.
- Tuning is allowed within these limits only: wash alpha 0.05–0.09 light, 0.10–0.15 dark; minor lines 0.03–0.06; major lines 0.05–0.09; grid 20–24px minor, 4× that for major. No other colors.

---

## 4. Verify

You must see the authenticated screens this time (the last pass could not log in). Both apps run against the backend in `backend/` (see `docker-compose.yml`, `seed-db.bat`, each app's `package.json`). Use test accounts from the project's seed or fixture files on localhost only. Do not create accounts elsewhere, and do not ask the user for real passwords. If no backend or seed account is available, say so in the report and verify only what you can reach.

Screenshot each of these in light, dark and `ar`:

- Dashboard: login, home (every tab), course page, lesson page, assessment page, grading page
- Student: landing page, home, lesson page, assessment page

For each, confirm:

1. The wash and grid are visible behind the cards, and gone in the lower part of the viewport.
2. Cards stay opaque; no grid shows through them.
3. Body text over the bare page keeps at least 4.5:1 contrast. Check the muted text (`text-ink-3`) on the wash area.
4. While scrolling, the background stays fixed, with no jank and no seams.
5. Nothing else changed: compare against the current tree.

Then: `next build` and `tsc --noEmit` in both apps, the 21st `check` on `globals.css` and every page file you edited, and `graphify update .`.

---

## 5. Done when

- No page root or full-page wrapper paints an opaque background over `body`.
- The background block is identical in both `globals.css` files, and the old dot grid and `--paper-dot` are gone.
- The wash and graph paper show on every screen listed in section 4, in light, dark and `ar`.
- Both builds pass.
- Report: the two 21st references with what you took from each, every wrapper background you removed (`file:line`), final tuned values, screenshots checked, and anything you could not verify.
