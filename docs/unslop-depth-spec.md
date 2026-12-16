# Unslop + depth spec (both apps)

Spec for an implementing agent (Sonnet). Read all of it before touching code.

Goal: run the unslop skill across the whole product, starting from the shared layer, and give the flat backgrounds real depth. Most of the visible change must come from two places per app: `src/app/globals.css` and `src/core/components/`. Screens inherit from those. Screen-level edits come last and stay small.

Apps in scope:

- `teachers-saas` — student app (53 `.tsx` files)
- `teachers-saas-dashboard` — teacher/admin app (69 `.tsx` files)

Both use Next 16, React 19, Tailwind v4 (`@theme inline` in `globals.css`), lucide-react, `next-intl` with locales `en` and `ar`, fonts Geist + Geist Mono + IBM Plex Sans Arabic (`--font-arabic`). Dark mode is class-based (`.dark`).

---

## 0. Ground rules

1. **Graph first.** This rule is copied from `CLAUDE.md` and applies to you:
   > When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to.
   After each phase run `graphify update .`.
2. **No commits, no pushes.** Leave all changes in the working tree.
3. **No new npm dependencies.** 21st results are references: copy structure into CSS or Tailwind, never install their packages (no framer-motion, no shadcn init).
4. **Keep the student app's dark override block.** `teachers-saas/src/app/globals.css` has ~47 rules like `.dark .bg-white { … }`. The user decided to keep them. Do not delete the block. Do not mass-rename `bg-white`, `bg-slate-*`, `text-slate-*`, `border-slate-*` on screens, because those names are what the overrides match. You may retune override values so they match the new dark ramp (section 3).
5. **Keep existing token names.** `primary-*`, `stats-*`, `wave-*`, `surface`, `footer-dark`, `background`, `foreground` are used across all screens. Retune values only. Add new names only for what is missing (surface levels, ink roles, hairline, shadows, radius).
6. **One token block, two files.** The `:root`, `.dark` and `@theme inline` token sections must be byte-identical in both `globals.css` files. They already drift (dark `--foreground` is `#f1f5f9` in one, `#e2e8f0` in the other). Fix the drift.
7. **Keep features, content, routes and section order.** Unslop changes how things look and read, not what the product does.
8. **RTL is first class.** Every change must hold in `ar`. Unslop's `references/rtl.md` wins over its other passes where they differ.

---

## 1. Direction (set from the user's "Calm academic" choice — do not stop to ask again)

Unslop step 4 says to stop and wait after the direction. The user approved it before this run. Present the audit once per app in your report, then continue without waiting. Run screens in **polish mode** (fix what the audit finds, keep the brand), not a full redesign.

- **Product.** A course platform where teachers build lessons, quizzes and homework, and students work through them and see their progress. Bilingual English/Arabic.
- **Character.** Calm, exact, encouraging.
- **World.** A well-kept classroom notebook: ink on paper, ruled lines, a blue pen.
- **Moments.** (1) Progress and statistics charts, where color carries meaning per series. (2) The course card cover color from `courseColor`. Everything else is quiet chrome.
- **Signature.** A faint ruled/dot-grid paper texture on the page background, plus the blue pen accent used only for the primary action, the current selection and the one key figure on a screen.

Brand: keep the existing blue `#155dfc` as the accent. Surfaces are the **ink** neutral ramp (cool grey, very low saturation). Fonts stay: Geist for Latin UI, Geist Mono for figures, IBM Plex Sans Arabic for Arabic.

---

## 2. Phase 0 — read before editing

Read these from the unslop skill folder (`~/.claude/plugins/marketplaces/heydamir/skills/unslop/`):

- `SKILL.md` (whole file, all nine passes and the checklist)
- `references/tokens.md`
- `references/signs.md`
- `references/rtl.md`
- `references/visuals.md`

Then open both apps in the browser (light, dark, `ar`) and take baseline screenshots of: login, dashboard home tabs (courses, statistics, students, assessments, settings), a course page, an assessment page, student home, a student lesson. Keep them for comparison. Dev scripts are in each app's `package.json`.

Write the audit (unslop step 2) for each app as a short list in your working notes. You report it at the end.

---

## 3. Phase 1 — tokens in `globals.css` (both apps)

Replace the current `:root`, `.dark` and `@theme inline` sections in **both** files with the block below. Keep everything after them (keyframes, `.bidi-numeric`, motion helpers, `.no-scrollbar`, and the student app's dark override block).

```css
:root {
  /* Ink ramp, light */
  --background: #f5f7fa;          /* page */
  --foreground: #111827;          /* ink, primary text */
  --card: #ffffff;                /* card surface */
  --raised: #eceff4;              /* active row, input, hover */
  --sunken: #eef1f5;              /* sidebar, table header, wells */
  --ink-2: #4b5565;               /* secondary text */
  --ink-3: #6b7487;               /* muted text, icons */
  --hairline: rgb(17 24 39 / 0.08);
  --hairline-strong: rgb(17 24 39 / 0.14);
  --paper-dot: rgb(17 24 39 / 0.06);

  --sh-xs: 0 1px 2px rgb(15 23 42 / 0.05);
  --sh-card: 0 1px 2px rgb(15 23 42 / 0.04), 0 2px 8px rgb(15 23 42 / 0.04);
  --sh-float: 0 2px 6px rgb(15 23 42 / 0.04), 0 12px 32px rgb(15 23 42 / 0.08);
  --sh-inset: inset 0 1px 0 rgb(255 255 255 / 0.6);
}

.dark {
  /* Ink ramp, dark. card/raised match the student override values on purpose */
  --background: #0a0f1c;
  --foreground: #eef0f5;
  --card: #0f172a;
  --raised: #1e293b;
  --sunken: #080c17;
  --ink-2: #a3a9b8;
  --ink-3: #7a8296;
  --hairline: rgb(238 240 245 / 0.08);
  --hairline-strong: rgb(238 240 245 / 0.14);
  --paper-dot: rgb(238 240 245 / 0.05);

  /* Dark depth = surface steps + hairlines, not shadows */
  --sh-xs: 0 0 #0000;            /* not "none": Tailwind joins shadows with rings in one list */
  --sh-card: inset 0 1px 0 rgb(255 255 255 / 0.04);
  --sh-float: 0 16px 40px rgb(0 0 0 / 0.45), inset 0 1px 0 rgb(255 255 255 / 0.06);
  --sh-inset: inset 0 1px 0 rgb(255 255 255 / 0.08);
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-raised: var(--raised);
  --color-sunken: var(--sunken);
  --color-ink: var(--foreground);
  --color-ink-2: var(--ink-2);
  --color-ink-3: var(--ink-3);
  --color-hairline: var(--hairline);
  --color-hairline-strong: var(--hairline-strong);

  --font-sans: var(--font-geist-sans), var(--font-arabic), system-ui, sans-serif;
  --font-mono: var(--font-geist-mono);

  /* Radius: control (inputs, buttons, rows), card, panel (modals, big sections) */
  --radius-control: 0.625rem;  /* 10px */
  --radius-card: 1rem;         /* 16px */
  --radius-panel: 1.25rem;     /* 20px */

  --shadow-xs: var(--sh-xs);
  --shadow-card: var(--sh-card);
  --shadow-float: var(--sh-float);
  --shadow-inset: var(--sh-inset);

  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);

  /* Primary – Blue (brand accent). Names unchanged */
  --color-primary: #155dfc;
  --color-primary-light: #e0edfe;
  --color-primary-border: #d9eaff;
  --color-primary-dark: #1e47e7;
  --color-primary-darkest: #1e3a8a;
  --color-primary-bg: #eff6ff;
  --color-primary-bg-alt: #e6f0fd;
  --color-primary-fill: #dbeafe;

  /* Semantic. Names unchanged, toned to sit in the ramp */
  --color-stats-success: #16a34a;
  --color-stats-success-light: #dcfce7;

  /* Chart series only (see decisions, section 7) */
  --color-stats-purple: #7c3aed;
  --color-stats-purple-light: #ede9fe;

  /* Waves: chart/progress fills only */
  --color-wave-100: #bae6fd;
  --color-wave-200: #7dd3fc;
  --color-wave-300: #60a5fa;
  --color-wave-400: #3b82f6;
  --color-wave-500: #2563eb;

  /* Legacy neutral names, now mapped to the ramp */
  --color-surface: var(--sunken);
  --color-footer-dark: #0a0f1c;
}
```

Notes:

- Tailwind v4 turns these into utilities: `bg-card`, `bg-raised`, `bg-sunken`, `text-ink`, `text-ink-2`, `text-ink-3`, `border-hairline`, `rounded-control`, `rounded-card`, `rounded-panel`, `shadow-card`, `shadow-float`, `ease-out`. Verify each one generates (grep the built CSS or inspect in the browser).
- `--color-surface` now resolves through a variable. The student override `.dark .bg-surface` stays and wins in dark; that is fine.
- Retune the student override block so its values use the same ramp: `bg-white` → `#0f172a` (unchanged), `bg-slate-50` → `#131c31` stays, `border-slate-200` → use `rgb(238 240 245 / 0.10)` instead of solid `#334155`, `border-slate-100` → `rgb(238 240 245 / 0.06)`. Change values only, never selectors.
- Add to both files, after the body rules: `body { -webkit-font-smoothing: antialiased; }` and `[dir="rtl"] body { letter-spacing: 0; line-height: 1.6; }`.
- Add `[dir="rtl"] .tracking-wide, [dir="rtl"] .tracking-wider, [dir="rtl"] .tracking-widest { letter-spacing: 0; }` (Arabic must never be tracked).

**Check after Phase 1:** both apps build, nothing visibly broken, page background is now off-white `#f5f7fa` and white cards lift off it. Screenshot light + dark + `ar`.

---

## 4. Phase 2 — the page depth layer (globals.css, once)

The user picked **layered surfaces**: page / card / raised levels, soft layered shadows on light, and a faint paper texture on the page. No glow blobs, no hue gradients, no animated backgrounds.

### 4.1 Use 21st as reference only

Call the 21st `find` tool with plain queries, one at a time: `dot grid background`, `grid pattern background`, `noise texture background`. From the results keep only those that are **static, neutral, and fade at the edges**. Reject anything with glow, beams, blobs, aurora, meteors, spotlight, animated movement, or color. Take the structure (pattern size, mask shape), never their colors. Link what you used in your report. If nothing passes, use the fallback below as is.

### 4.2 Implement once on the page

Add to both `globals.css` (adjust pattern size/mask from the 21st reference if you found a good one):

```css
/* Paper texture: faint dot grid, fades toward the bottom. Page only, never on cards */
body::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image: radial-gradient(var(--paper-dot) 1px, transparent 1px);
  background-size: 22px 22px;
  mask-image: linear-gradient(to bottom, black 0%, black 35%, transparent 85%);
}
```

Verify the texture is visible but quiet in light and dark, does not show through cards (cards use `bg-card`/`bg-white`, opaque), does not catch clicks, and does not scroll-jank. If `body::before` sits behind the body background in practice, move the background to `html` and keep `body` transparent; confirm with a screenshot either way.

### 4.3 Surface levels — the rule every component follows

| Level | Class | Used for |
| --- | --- | --- |
| Sunken | `bg-sunken` | sidebar, table header, inset wells, footer |
| Page | `bg-background` (body) | the page itself, with texture |
| Card | `bg-card` + `border border-hairline` + `shadow-card` | cards, panels, list containers |
| Raised | `bg-raised` | active row, input fill, hover, selected tab |
| Float | `bg-card` + `shadow-float` + `border-hairline` | modals, menus, toasts, popovers |

Depth comes from the step between levels plus a hairline. Never stack two shadows of different families on one element. No colored shadows (`shadow-primary`, `shadow-[…rgba(21,93,252,…)]` go away).

### 4.4 Login screen (`teachers-saas-dashboard/src/feature/login/page/page.tsx`)

This is the loudest slop in the product. Remove the two `animate-float-slow` / `animate-float-slower` blur blobs, the `bg-gradient-to-br` page wash, the pulsing cyan dot, `backdrop-blur` on cards, the blue-tinted shadow, and the gradient icon tile. The page gets the normal background + texture; the form is a Float-level card with `rounded-panel`. Remove the now-unused `float-slow`, `float-slower` keyframes and classes from globals.css after confirming nothing else uses them (`graphify callers` / grep).

**Check after Phase 2:** screenshots light/dark/`ar` of login, dashboard home, student home.

---

## 5. Phase 3 — `src/core/components` (both apps)

Apply unslop passes 1–9 to each shared component, using the tokens. New and edited shared components use token classes (`bg-card`, `text-ink-2`, `border-hairline`, `rounded-control`, …) instead of `bg-white` + `dark:bg-slate-900` pairs; remove the `dark:` variants a token now makes redundant. Keep each component's props API unchanged so no caller breaks; check callers with `graphify callers <Name>`.

Order (biggest reach first):

1. **Buttons** — `primarybutton.tsx` (both), `secondarybutton.tsx` (dashboard). Primary: `bg-primary text-white rounded-control`, 40px tall default, `px-4`, weight 500, `shadow-xs`, hover `bg-primary-dark`, press `scale-[0.98]`, `transition` 150ms `ease-out`. Secondary: `bg-card border border-hairline-strong text-ink`, hover `bg-raised`. Keep the `px`/`py`/`fontsize` props working but change their defaults. Change `text-md` (not a Tailwind class) to `text-sm`.
2. **header.tsx** (both) — Card level on scroll or sunken, hairline bottom border, no blur glass, nav rows 32–36px, icons 16–18px stroke 1.5 in `text-ink-3`, active item `bg-raised text-ink`, accent only on the active indicator.
3. **footer.tsx** (both) — Sunken level, hairline top, `text-ink-3`.
4. **AdminModal.tsx** — Float level, `rounded-panel`, backdrop `bg-black/40` (no blur), header/footer separated by hairlines.
5. **SectionBanner.tsx** (both) — No hue gradients. Card level or sunken with hairline; title `text-ink` weight 500, subtitle `text-ink-2`.
6. **EmptyState.tsx** (both) + `illustrations/` — illustrations in ink ramp + one accent stroke; title sentence case, no exclamation marks.
7. **StatusBadge, UnsavedBadge, VisibilitySwitch** — status = small dot + text in `text-ink-2`; semantic color only on the dot. No uppercase tracked text.
8. **SearchFilterBar** — inputs `bg-raised` or `bg-card` + hairline, `rounded-control`, 36–40px tall, short placeholder ("Search", "بحث").
9. **Toast** — Float level, icon + text, no colored background fill.
10. **LoadingSkeleton / LessonSkeleton** — `bg-raised` blocks, keep `.shimmer`.
11. **ConfirmDeleteByName, ThemeToggle, ErrorBox, BlockedAccountPopup, Reveal, Confetti** — tokens + passes; Confetti stays (it is a real moment) but uses brand blue, success green and ink, no rainbow.

**Check after Phase 3:** both apps build and lint; run 21st `check` on every changed file and fix what applies; screenshots light/dark/`ar`; `graphify update .`.

---

## 6. Phase 4 — screens (polish mode)

Enumerate screens with `graphify query "pages and tab components"` or by listing `src/feature/**`. Go app by app, dashboard first. For each screen run the unslop audit and apply only what it finds, in pass order. Keep edits small: the shared layer already did the heavy lifting.

Must-do on every screen:

- Card containers: keep `bg-white` on screens (the dark override depends on it) and add `border border-hairline shadow-card`; drop ad-hoc shadows. Only `src/core/components` switches to token classes like `bg-card`.
- Radius: `rounded-[20px]`, `rounded-[22px]`, `rounded-[24px]`, `rounded-[28px]` → `rounded-panel`; card-level `rounded-2xl` → `rounded-card`. Leave `rounded-xl` on inputs/rows unless the pass touches that element.
- Spacing on the 4px grid; remove one-off `-[13px]` style values.
- Weights: `font-bold`/`font-extrabold`/`font-black` → 500 (600 only for rare emphasis). Hierarchy by size and `text-ink`/`ink-2`/`ink-3`.
- Uppercase tracked labels → sentence case (Latin); in Arabic just remove tracking.
- Remove: gradient text, hue gradients on surfaces, `shadow-primary`, glows, `animate-pulse` decorations, emoji used as icons, exclamation marks in UI copy, greeting headlines.
- Numbers: `tabular-nums`, signed changes wrapped for bidi (`.bidi-numeric` already exists).
- Copy edits must be made in both `en` and `ar` message files, one register (Modern Standard Arabic).

Do not refactor logic, rename components, or move files.

**Check after each app:** build + lint, 21st `check` on changed files, screenshots light/dark/`ar` compared to the Phase 0 baseline, `graphify update .`.

---

## 7. Decisions already made

- **Purple (`stats-purple`)**: chart/statistics series color only. Allowed in `AdminStatisticsTab.tsx` and `StudentStatisticsTab.tsx`. Remove it from `CourseCard.tsx` and `LessonsCard.tsx` (use ink or the course color instead).
- **Wave colors**: progress bars and chart fills only. Not on page or card backgrounds.
- **Dark override block**: kept (section 0, rule 4).
- **Course color** (`core/utils/courseColor`): stays as the per-course moment; do not neutralize it.
- **Fonts**: unchanged.

---

## 8. Out of scope

- New features, new pages, new copy facts.
- Backend, API, data models.
- Replacing the dark override system with semantic tokens on screens.
- Generated hero images.
- Unslop's story video.

---

## 9. Done when

- Both `globals.css` token blocks are identical and every new utility generates.
- Page / card / raised / float levels are visible in light and dark on every main screen; page texture visible and quiet.
- No glow blobs, hue gradients on surfaces, colored shadows, gradient text, uppercase tracked labels or emoji icons remain (grep `blur-3xl`, `bg-gradient-to`, `bg-linear-to`, `shadow-primary`, `uppercase tracking`, `animate-pulse` and justify each remaining hit).
- `ar` screens: no letter spacing, correct mirroring, no clipped diacritics.
- Both apps build and lint clean; 21st `check` clean or each remaining finding explained.
- `graphify update .` run.
- Final report: the audit per app, the direction, a few lines per pass about what changed, which 21st references were used (with links), and anything skipped.
