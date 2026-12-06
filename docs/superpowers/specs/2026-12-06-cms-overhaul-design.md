# Axia Zone ID CMS Studio & 1:1 Live Preview Overhaul Design

> **Design Read (`R-37`):** Reading this as: editorial and event-production CMS studio for Axia Zone ID curators (`Raitoklaus`, `Wibu_Baleendah`, `Hayu UtaOdo`), in a crisp Axia Studio x Project SEKAI utility language, dial **ENERGY 2 / RHYTHM 2 / MOTION 1**.

## 1. Intent, Why, Scope & Constraints

### Intent & Why
Axia Zone ID (`https://axia.zone.id/`) is curated across desktop and mobile through dual Git-based CMSes (Sveltia CMS 5.0.2 at `/admin/` and Pages CMS at `app.pagescms.org`) alongside local Astro development (`pnpm studio`). Today, authoring suffers from four compounding problems:

1. **Preview drift and blocked live views**: Sveltia's `Live Draft` tab relies on hand-coded React mock cards (`public/admin/wp-preview.css`) that omit all 12 Edition microsite modules, dual sidebars, `WikiInfobox` metadata, backlinks, and performer lineup avatars. Meanwhile, `Published Site (1:1)` iframes the deployed `https://axia.zone.id/` URL, showing zero unsaved edits, failing on new drafts, and getting blocked by `AxiaLoadingScreen` and `AxiaPasswordGate`.
2. **Severe schema & parity gaps**: `.pages.yml` omits all 13 Edition microsite module objects/arrays (`tbaNotes`, `mascot`, `news`, `guests`, `rundown`, `tickets`, `registrations`, `floorMap`, `tenants`, `merch`, `access`, `partners`, `faq`) plus `surfaceTint`, `heroMobileImage`, and `heroPosition`. Both CMS configs omit `src/content/spec/friends.mdx`, `editions.access.mapsEmbedUrl`, and `sponsor.methods` / `sponsor.sponsors`. `dynamic.published` strips time-of-day, `posts` / `projects` default `lang` to `"en"` instead of `""`, Markdown `body` fields lack `required: false`, optional enum selects lack a clear `""` option, `scripts/new-post.js` scaffolds `.md` while both CMSes target `.mdx`, and `pnpm studio` crashes with `500 ENOENT` reading deleted `src/data/siteSettings.json`.
3. **High authoring friction on desktop & mobile**: `editions` exposes 43 top-level fields (29 ungrouped flat fields before collapsed modules), `events` exposes 24 flat fields, and `posts` exposes 21 flat fields. Authors must memorize Iconify prefixes, CSS `object-position` percentages (`"62% 28%"`), and `[[Wiki Link]]` slugs, or switch to raw mode for Firefly MDX components (`<Badge>`, `<Steps>`, `<Timeline>`, `<TabGroup>`). Meanwhile, the Sticky Jumpbar injects sibling nodes inside Sveltia's `.fields` container, misses `pages` sub-routes, and triggers `MutationObserver` callbacks on every keystroke.
4. **Accessibility, contrast, and slop defects**: Automated `contrast-check.py` auditing across 141 pairs found **33 WCAG 2.x AA contrast failures** (17 in `wp-theme.css`, 16 in `wp-preview.css`). Mobile coarse-pointer tap targets drop to `31px-38px` (`< 44px`, violating `R-03`), third-party CDN scripts block initial parsing without `defer` (`R-40`), `devGateEnabled` hints leak a plaintext password in public config files, and legacy starter files contain `Lorem ipsum` filler (`R-38`).

### Goals
1. **True 1:1 Fake Live View (`< 50ms` update latency, zero rebuild wait)**: Compile real Astro 7 static preview shells under `/admin-preview/*` paired with a build-time relational index (`/admin-preview/context.json`) and hydrate unsaved CMS drafts in place via strict same-origin `postMessage`, including bi-directional **Click-to-Focus Field** navigation.
2. **Sveltia Studio Productivity & Preview Stage Suite**: Ship a multi-viewport Preview Stage Dock (`1:1 Live View` / `Focus Card` / `Published Site`, `Fit` / `Desktop 1280` / `Tablet 820` / `Mobile 390`, `Light` / `Dark` sync) and an external Studio Dock (mounted outside `.fields`) featuring Command Palette (`Ctrl+K` / `Cmd+K`), upgraded Sticky Jumpbar (`Alt+J`), non-destructive **Quick Focus Mode (`Essentials` vs `All Fields`)**, honest Starter Presets, Smart `[[Wiki Link]]` Search & Insert Modal, Iconify Visual Preset Picker (scoped to the 7 bundled icon sets + URL auto-detection), Hero/Banner Focal Point Picker, Firefly MDX block inserters, and a **Live Readiness & Em-Dash (`U+2014`) Assistant**.
3. **100% Schema, Content & `pnpm studio` Parity**: Align `public/admin/config.yml`, `.pages.yml`, `src/content.config.ts`, `scripts/new-post.js`, `src/config/sponsorConfig.ts`, `src/data/settings/profile-sponsor.json`, `src/pages/events/[slug].astro` (`mapsEmbedUrl`), real Bahasa Indonesia copy in `friends.mdx` / `axia-zone-wiki.md` / `2026-11-26-welcome.md`, and `pnpm studio` (`start-studio.bat` + Vite dev redirect `/__studio/*` -> `/admin/`, retiring the broken 4,500-line `studio/` folder).
4. **WCAG 2.x AA & Antislop Craftsmanship**: Fix all 33 contrast failures (`R-25`), enforce `>= 44x44px` coarse-pointer tap targets (`R-03`), container queries, native `<dialog closedby="any">` + Safari light-dismiss fallback, accessible ARIA tabs/toolbars/popovers, explicit empty/loading/error states (`R-27`), `defer` on CDN scripts (`R-40`), comment hygiene (`antislop-code`), and zero `U+2014` em dashes (`R-02`).

### Non-Goals
- Deploying an external OAuth backend server (GitHub PAT and Sveltia's built-in localhost File System Access API remain the authentication flows).
- Exposing `src/data/settings/sidebar.json` in CMS configs (`AGENTS.md` designates `sidebar.json` as code-managed).
- Multi-user real-time CRDT co-editing.

### Anti-Goals (Failure Conditions Even If Functional)
- **YAML Nesting Regression**: Wrapping any existing top-level frontmatter field inside `widget: object` in `public/admin/config.yml` or `.pages.yml`. Changing top-level YAML key paths would break `src/content.config.ts` and existing Markdown entries. All grouping of flat fields MUST be purely visual in DOM/CSS without altering YAML key paths.
- **Svelte 5 DOM Reconciliation Collision**: Injecting sibling DOM nodes inside Sveltia's `.fields` container. All custom toolbars, jumpbars, drawers, and modals MUST mount outside `.fields` (on `.content-editor` chrome or `document.body`), while visual section dividers on top-level fields MUST use `data-axia-sec-start` attributes styled via CSS `::before`.
- **SEO, Search, or Link-Check Contamination**: Allowing `/admin-preview/*` routes into `sitemap-index.xml`, `robots.txt` allowlist, Pagefind search index, or causing `pnpm check:links` failures.
- **Overlay Lockout in Preview**: Rendering `AxiaLoadingScreen` or `AxiaPasswordGate` inside `/admin-preview/*` shells.
- **AI Slop & Dishonest Placeholders**: Shipping `Lorem ipsum`, invented metrics, decorative pulsing dots, dead controls, or any literal `U+2014` em dash in UI or copy.

### Global Constraints
- **Static Hosting Compatibility**: Must compile cleanly under Astro 7 static build (`output: "static"`, `trailingSlash: "always"`, `build: { inlineStylesheets: "auto" }`) for GitHub Pages (`https://axia.zone.id/`).
- **Zero New Runtime Dependencies**: Built entirely with existing repo packages (`astro`, `svelte`, `@sveltia/cms@5.0.2`, `marked`, `dompurify`, `katex`, `mermaid`) and native Web Platform APIs.
- **Strict Quality Gates**: `pnpm check`, `pnpm type-check` (`tsc --noEmit --isolatedDeclarations`), `pnpm lint` / `pnpm format` (Biome: tabs for indentation, double quotes for JS/TS strings), `pnpm build`, and `pnpm check:links` must pass with 0 errors.
- **Hybrid Language & Punctuation Rule**: Clean English UI chrome in Studio paired with natural Bahasa Indonesia editorial prose in site content; zero `U+2014` em dashes anywhere in UI chrome, hints, starter presets, or authored content (`R-02`, `AGENTS.md`).

---

## 2. Approaches Considered

| Criterion | Approach 1 (Selected): Astro Static Preview Shells (`/admin-preview/*`) + Build-Time `context.json` + Same-Origin `postMessage` | Approach 2: Expanded React/CSS Simulation in `wp-editor.js` + `wp-preview.css` | Approach 3: In-Browser WASM Astro/MDX Compiler Inside Service Worker |
| :--- | :--- | :--- | :--- |
| **Visual & CSS Fidelity** | **True 1:1**: Uses real `MainGridLayout.astro`, `EventPortalLayout.astro`, Tailwind v4, `axia-theme.css`, `event-portal.css`, `variables.styl`, and `markdown-extend.styl`. | **Low-Medium**: Hand-maintained CSS clone; drifts whenever site components or PJSekai styles evolve. | **High** for prose, **Fragile** for Astro server components, `astro-icon`, and Vite image imports. |
| **Update Latency** | **`< 16-40ms`**: Instant in-memory DOM/CSS variable patching over same-origin `postMessage`. | **`< 20ms`**: React virtual DOM re-render, but lacks real layout shell. | **`400-2,500ms`**: Heavy client bundling and AST compilation on mobile CPUs. |
| **Relational Accuracy** | **100%**: Build-time `/admin-preview/context.json` resolves real performer avatars/roles, `[[Wiki Link]]` cards, appearances, backlinks, gallery photo counts, and Vite `/_astro/*` assets. | **Partial**: Currently shows raw slug strings and 404s on `assets/images/*` paths. | **Complex**: Requires replicating `astro:content` collection loaders in browser memory. |
| **Static GitHub Pages Fit** | **Native**: Shells and `context.json` are pre-rendered once during `astro build` and work identically on `https://axia.zone.id/admin/` and `localhost:4321/admin/`. | **Native**: Static JS/CSS in `public/admin/`, but duplicates 2,000+ lines of template markup. | **Poor**: Adds multi-MB WASM/bundler payloads to `/admin/` and fails strict CSP/SRI expectations. |
| **Maintenance Cost** | **Low**: Shared root layouts and real CSS classes stay automatically aligned with site styling; `Focus Card` remains only as a lightweight fallback tab. | **Very High**: Every new Edition module or Firefly card requires rewriting parallel React + CSS mocks. | **Very High**: Custom browser compiler shims break across Astro 7 minor upgrades. |

**Decision (Architect Call):** Select **Approach 1**. Pre-rendering compact, `noindex` Astro shells under `/admin-preview/*` alongside `/admin-preview/context.json` delivers authentic 1:1 layout, typography, theme variables, dual sidebars, and all 12 Edition microsite modules on static GitHub Pages with sub-frame keystroke updates, zero server runtime, and zero extra npm packages.

---

## 3. Antislop Design System, `R-31` Decisions & WCAG 2.x AA Audit Fixes

### `R-31` One-Line Reasons for Every Visual Decision
- **Why this color palette (`#0f172a` slate base, `#f4f7fb` cool canvas, `#0369a1` / `#38bdf8` Axia cyan accent, `#c22774` portal secondary)**: Anchors the authoring workspace in Axia Zone ID's cool stage-cyan brand identity (`--hue: 244`) while keeping form surfaces calm and high-contrast during long editing sessions (`R-01`, `R-29`).
- **Why this layout (3-zone responsive workspace: dark collection rail + container-queried editor pane with external Sticky Studio Dock + multi-viewport 1:1 Preview Stage)**: Separates navigation, structured form entry, and full-bleed visual verification so curators make editing decisions beside the real page output rather than guessing from raw YAML (`R-05`, `R-20`, `C-3`).
- **Why this typography (system UI sans stack for Studio controls, real site Montserrat/Noto Sans inside `/admin-preview/*`, monospace restricted to keyboard hints, slugs, and raw Markdown)**: Maximizes form-label legibility at 12-16px across Windows/Android/iOS while letting the preview shell display the exact editorial typefaces readers see (`R-06`).
- **Why this spacing (compact 10-14px field cards, 6-8px control gaps, reduced mobile chrome padding, `scroll-padding-top` / `scroll-padding-bottom`)**: Fits dense 20-43 field schemas onto laptop and phone viewports without desert gaps while preserving >= 6px separation between 44px touch targets (`R-03`, `R-05`).
- **Why use cards on top-level fields only**: Visually groups each frontmatter field with its label and hint on the cool secondary canvas while flattening nested sub-fields so object/list widgets never suffer box-in-box inflation (`R-14`).
- **Why use these icons (curated SVG glyphs in Studio controls; 7 bundled Iconify sets in picker)**: Every Studio icon maps to a literal authoring action (search, link, viewport, focal crosshair, readiness check) with zero sparkle/robot/orb tropes, and the picker restricts choices to the 7 sets actually compiled by `astro-icon` (`R-04`).
- **Why use these radius, shadow, glass, and glow caps (`6-10px` structural radii, pill `999px` only on filter/jump chips, backdrop-blur capped to Sticky Studio Dock only, zero decorative glow)**: Differentiates inputs, cards, and filter chips by shape while respecting strict glass/shadow/glow dose caps (`R-10`, `R-11`, `R-12`, `R-13`).
- **Why this motion (`MOTION 1`: 120-150ms hover/focus transitions and one-shot 1.2s field-locate highlight, disabled under `prefers-reduced-motion: reduce`)**: Gives crisp tactile confirmation when jumping to fields or switching viewports without endless loops competing with editorial reading (`R-19`, `R-39`).

### Removal of Existing Slop & Anti-Patterns (`#7`)
1. **Delete `.axia-brand-dot`**: Remove the decorative colored dot in the preview topbar (`wp-editor.js:917`, `wp-preview.css:162-168`) that marks no live state (`R-31`).
2. **Eliminate decorative `border-left: 4px solid` stripes**: Replace `.axia-cms-section-banner` and `.axia-wiki-card` decorative left stripes with clean structural top dividers and typographic hierarchy; keep colored status borders strictly on semantic callouts (`note`, `tip`, `important`, `warning`, `caution`) and validation alerts where color + icon + label encode real state (`R-01`, `R-31`).
3. **Remove dead controls & pseudo-buttons**: Remove the non-functional `Columns (Preview)` dropdown from `image-grid` (`remark-image-grid.js` computes columns automatically from image count `1..4`), and replace `<span class="axia-btn">` pseudo-buttons in Focus Card views with real links/buttons or plain metadata pills (`R-26`, `C-2`).
4. **Non-blocking CDN scripts (`R-40`)**: Add `defer` to Sveltia CMS, Marked, DOMPurify, KaTeX, Mermaid, and Studio scripts in `public/admin/index.html` (keeping inline `window.CMS_MANUAL_INIT = true;` first) so HTML5 executes all scripts in deterministic document order without blocking initial stylesheet rendering.

### Verified WCAG 2.x AA Token & Selector Fixes (All 33 Failures Resolved)
Every replacement pairing below was verified via `contrast-check.py` against **4.5:1** for normal text and **3.0:1** for large text and interactive UI boundaries (`R-25`, `R-34`).

#### A. `public/admin/wp-theme.css` Fixes (17 Failures + 1 Near-Threshold Fixed)

| Theme | Target Token / Selector | Old Pairing & Ratio | New Pairing | Verified Ratio |
| :--- | :--- | :--- | :--- | :--- |
| **Both** | `.primary-sidebar [aria-current="page"], [aria-selected="true"], .selected` | `#ffffff` on `#0e90cc` (`3.57:1` FAIL) | `linear-gradient(90deg, #0369a1, #075985)` with `#ffffff` text + `inset 3px 0 0 #7dd3fc` | **`5.93:1` - `7.56:1` PASS** |
| **Both** | `.primary-sidebar hr, .primary-sidebar [role="separator"]` | `#273044` on `#0f172a` (`1.35:1` FAIL) | `border-color: #64748b` on `#0f172a` | **`3.75:1` PASS (3:1 UI)** |
| **Both** | `.primary-sidebar :focus-visible` & global `:root` `--sui-focus-ring-offset` | `#0369a1` on `#0f172a` (`3.01:1`); `:root` `--sui-focus-ring-offset: 1px` (`1.91:1` adjacent button fail) | Set global `:root { --sui-focus-ring-offset: 2px; }` (`wp-theme.css:15`) and `.primary-sidebar :focus-visible { outline: 2px solid #38bdf8; outline-offset: 2px; }` | **`8.33:1` PASS (3:1 UI)** |
| **Light** | `--sui-tertiary-foreground-color` & `.axia-cms-kbd-hint` & `.axia-cms-section-sub` | `#64748b` on `#f4f7fb` / `#eef3f8` / `#f1f5f9` (`4.26-4.43:1` FAIL) | `--sui-tertiary-foreground-color: #475569` | **`6.79:1` - `7.58:1` PASS** |
| **Light** | `--sui-primary-accent-color-light` (`wp-theme.css:29`) & `--sui-primary-accent-color-text` | `#0284c7` on `#ffffff` (`4.10:1` FAIL) | Set both `--sui-primary-accent-color-light: #0369a1` and `--sui-primary-accent-color-text: #0369a1`; hover text `#075985` on `#e0f2fe` | **`5.93:1` / `6.59:1` PASS** |
| **Light** | `--sui-textbox-border-color`, `--sui-primary-border-color`, interactive pills/buttons/inputs | `#cbd5e1` / `#e2e8f0` on `#ffffff` (`1.23-1.48:1` FAIL) | `--sui-textbox-border-color: #64748b`; `--sui-primary-border-color: #64748b`; keep `--sui-secondary-border-color: #cbd5e1` strictly for passive card dividers | **`4.34:1` - `4.76:1` PASS (3:1 UI)** |
| **Dark** | `--sui-button-primary-background-color` & `--axia-pill-active-bg` (`wp-theme.css:83,91`) | `#ffffff` on `#0284c7` (`4.10:1` FAIL) | Set both `--sui-button-primary-background-color: #0369a1` and `--axia-pill-active-bg: #0369a1` with `#ffffff` text | **`5.93:1` PASS** |
| **Dark** | `--sui-button-primary-background-color-focus` | `#ffffff` on `#38bdf8` (`2.14:1` FAIL) | `#075985` background with `#ffffff` text + `outline: 2px solid #38bdf8; outline-offset: 2px` | **`7.56:1` text / `7.95:1` ring PASS** |
| **Dark** | `--sui-textbox-border-color`, `--sui-primary-border-color`, interactive pills/buttons | `#334155` / `#1e293b` on `#0f172a` / `#131c2e` (`1.16-1.72:1` FAIL) | `--sui-textbox-border-color: #78859b`; `--sui-primary-border-color: #78859b` (`#64748b` min on `#0f172a`), plus explicit `--sui-button-secondary-background-color: #1e293b`, `--sui-button-secondary-border-color: #7dd3fc`, `--sui-button-secondary-foreground-color: #7dd3fc` | **`3.75:1` - `8.77:1` PASS** |

#### B. `public/admin/wp-preview.css` Fixes (16 Failures + Dark-Mode Selector Unification)

| Theme | Target Token / Selector | Old Pairing & Ratio | New Pairing | Verified Ratio |
| :--- | :--- | :--- | :--- | :--- |
| **Light** | `.axia-btn-primary` & `.axia-step-num` | `#0b1915` on `#1277b7` (`3.74:1` FAIL) | `--primary-btn-bg: #0369a1; --on-primary: #ffffff` (Dark: `--primary-btn-bg: #55b6ff; --on-primary: #090d1a`) | **`5.93:1` Light / `8.78:1` Dark PASS** |
| **Light** | `.axia-inline-link` on `--surface-subtle` (`#f1f6fa`) | `#1277b7` on `#f1f6fa` (`4.44:1` FAIL) | `--primary-text: #005a92` | **`6.71:1` PASS** |
| **Light** | `.axia-wiki-inline` on `--btn-regular-bg` (`#deeefb`) | `#1277b7` on `#deeefb` (`4.08:1` FAIL) | `color: #004c7e` (`--btn-content`) | **`7.59:1` PASS** |
| **Light** | `.axia-callout-{note,tip,important,warning,caution}` & `.axia-mdx-badge-*` & status stripes | `#0074ca`, `#008a75`, `#8e51b6`, `#b16600`, `#eab308`, `#10b981` (`1.76-4.44:1` FAIL) | `--admonition-note: #00589c`, `--admonition-tip: #006857`, `--admonition-important: #6d3791`, `--admonition-warning: #8a4d00`, `--admonition-caution: #a81c22` (used for both titles, badges, and callout borders) | **`5.64:1` - `6.80:1` PASS** |
| **Both** | `--control-border` on interactive preview dock buttons, tabs, viewport switchers | `rgba(0,0,0,0.10)` / `rgba(255,255,255,0.10)` (`1.25-1.34:1` FAIL) | `--control-border: #64748b` (Light on `#ffffff`) / `#788591` (Dark on `#171e24`) | **`4.76:1` / `4.46:1` PASS (3:1 UI)** |
| **Both** | Hero scrim & badge borders on hero photos | Unscrimmed light photo spots / low-alpha interactive borders | Always enforce dark gradient scrim `linear-gradient(180deg, rgba(9,13,26,0.58), rgba(9,13,26,0.82))` behind white hero text + `rgba(255,255,255,0.48)` border on hero buttons; unify dark selector to `:root[data-preview-theme="dark"]` (always explicitly set by `PreviewStageDock`) | **`>= 7.5:1` text / `>= 3.2:1` border PASS** |

### Container Queries, Mobile Ergonomics & Accessible Web Primitives (`#6`)
1. **Container Queries (`size-aware-styling`)**:
   - Declare `container: editor-pane / inline-size` on the Sveltia editor pane wrapper and `container: preview-pane / inline-size` on `.axia-preview-stage`.
   - Replace viewport `@media (max-width: 760px)` / `560px` rules inside preview and dock styles with `@container preview-pane (inline-size < 720px)` and `@container editor-pane (inline-size < 640px)` so split-screen panes adapt accurately to their actual pane width.
2. **Coarse-Pointer Tap Targets & Mobile Keyboard Safety (`R-03`, WCAG 1.4.4, 2.4.11)**:
   - Under `@media (max-width: 767px), (pointer: coarse)`, enforce `min-block-size: 44px; min-inline-size: 44px` with `>= 6px` gap on `.axia-cms-jump-pill`, `.axia-cms-toggle-all`, `.axia-studio-btn`, `.axia-mode-tab`, `.axia-viewport-btn`, `.axia-theme-toggle`, and dialog close/action buttons.
   - Set `font-size: max(1rem, 1em)` on `<input>`, `<select>`, and `<textarea>` under `(pointer: coarse)` to prevent iOS Safari auto-zoom on focus.
   - Set `scroll-padding-top: var(--axia-dock-height, 108px)` and `scroll-padding-bottom: calc(2.5rem + env(safe-area-inset-bottom, 0px))` on scrolling editor containers; never apply `overflow-x: hidden` on `<html>`/`<body>` or `100vw` widths, and keep `public/admin/index.html` viewport meta free of `maximum-scale=1` or `user-scalable=no`.
   - Use `color-mix(in oklab, ...)` rather than `in oklch` whenever mixing with neutrals to avoid Chromium low-chroma pink hue shifts.
3. **Native Modal `<dialog closedby="any">` (`dialog`, `light-dismiss-a-dialog`)**:
   - Command Palette, `[[Wiki Link]]` Search & Insert, Iconify Visual Picker, and Focal Point Picker use native `<dialog class="axia-dialog" closedby="any" aria-labelledby="...">` appended to `document.body` and opened exclusively via `dialog.showModal()`.
   - Do NOT add redundant `role="dialog"`, `aria-modal="true"`, manual focus traps, or root `overflow: hidden`. Style scroll containment via:
     ```css
     dialog.axia-dialog:modal { overscroll-behavior: contain; }
     dialog.axia-dialog::backdrop { overflow: hidden; overscroll-behavior: contain; background: rgba(9, 13, 26, 0.56); }
     ```
   - Include `autofocus` on the primary search/control input, a visible `<button type="button" class="axia-dialog-close" aria-label="Close dialog">`, `dialog.returnValue = ""` reset on `close`, `!e.isComposing` guard on `Enter` key handlers (IME safety), `e.stopPropagation()` when closing an inner popup via `Escape`, and the Safari fallback (`if (!("closedBy" in HTMLDialogElement.prototype))`) checking `pointerdown` + `pointerup` outside `dialog.getBoundingClientRect()`.
4. **Accessible Tabs, Toolbars & Popovers (`tabs`, `toolbar`, `menu`)**:
   - Preview Mode tabs (`1:1 Live View`, `Focus Card`, `Published Site`) use `role="tablist"` + `role="tab"` with roving `tabindex="0"` / `"-1"`, `ArrowLeft`/`ArrowRight`/`Home`/`End` keyboard navigation, no `aria-controls`, `hidden` on inactive `role="tabpanel"` wrappers, single-row horizontal scroll (`flex-wrap: nowrap; overflow-x: auto`), and a structural `::after` 3px bottom bar indicator so selection remains unmistakable under `forced-colors: active` (`WCAG 1.4.1`).
   - Viewport switcher (`Fit`, `Desktop 1280`, `Tablet 820`, `Mobile 390`) and Quick Focus (`Essentials`, `All Fields`) use `role="toolbar"` with roving `tabindex` and `aria-pressed="true|false"` stateful buttons (keeping button labels static when toggled).
   - Popover flyouts (Starter Presets, Readiness Assistant) use `<div id="..." popover="auto">` gated with `@supports (position-area: block-end)` and a `toggle` (`newState === "open"`) viewport-clamped `position: fixed` fallback for browsers without CSS Anchor Positioning.
   - Include base pointer affordances (`cursor: pointer` on enabled interactive controls; `cursor: not-allowed` on `:disabled, [aria-disabled="true"]`) and a persistent `<p id="axia-studio-live-status" role="status" aria-live="polite" class="sr-only">` announcer for non-visual actions (copied links, applied presets, readiness fixes).

---

## 4. Exact 1:1 Fake Live View Architecture

### 4.1 Static Astro Preview Shell Routes (`src/pages/admin-preview/*`)
All 11 preview shells are static `.astro` pages (`prerender = true`) compiled during `astro build` with zero fake mock chrome:

| Shell Route | Root Layout | `postSlug` Prop |CMS Targets Served | Key Real Components & Dynamic Regions |
| :--- | :--- | :--- | :--- | :--- |
| `/admin-preview/post/` | `MainGridLayout` | `"preview"` (**ONLY** shell passing `postSlug`) | `posts` | `BannerPostMetaOverlay`, `#post-container` with toggleable Cover Overlay header (`h-48 md:h-64`) vs Standard header, `SeriesNav`, `EncryptedPost` preview banner, `.markdown-content`, Sponsor CTA, `License`, `#outdated-card`. |
| `/admin-preview/event/` | `MainGridLayout` | *omitted* | `events` | `.axia-split-bar` (`data-cat-tone`), breadcrumbs, `<h2>` + status pill + Asia/Jakarta `H-X` countdown pill, `eventType` + `getAdmissionMeta(entryType, htm)`, 4-cell `<dl>` (`Date & Hours`, `Venue & Region`, `Admission`, `Organizer & Links`), `highlights`, `#tags`, action bar, poster `<img>`, `Lineup (N)` performer cards (from `context.json`), `.markdown-content`. |
| `/admin-preview/edition/` | `EventPortalLayout` | N/A | `editions` | `PortalHeader` (top-5 active module jump links, `headerBrandDisplay`), `PortalFullscreenHero` (`split` vs `centerpiece`, `fullbleed` vs `render` vs `medallion`, `heroPosition`, `.ep-highlight-ribbon`), **all 12 modules in exact order** (`#registration`, `#lineup` merging `guests[]` + `wikiLineup[]` via `context.json`, `#floormap` interactive tabs + zones, `#mascot` + YouTube nocookie embed, `#rundown` day/stage filterable timetable, `#tickets` external tiers or `EditionTicketingCheckout` summary, `#tenants` searchable catalog, `#merch`, `#news`, `#access` with `mapsEmbedUrl` iframe + rules, `#partners` grouped matte plates, `#faq` `<details class="ep-faq-item">`), `EditionTbaCard` per-module fallback via `tbaNotes.<key>`, optional Markdown `.axia-sekai-card`, `PortalFooter`. |
| `/admin-preview/wiki/` | `MainGridLayout` | *omitted* | `wiki` | `.axia-split-bar`, header + `WikiInfobox` `<aside>` (`image` or initials, `summary`, `<dl>` rows, `links[]`), `.markdown-content`, live `WikiBacklinks` (`Referenced By (N)` computed from `context.json`). |
| `/admin-preview/performer/` | `MainGridLayout` | *omitted* | `performers` | `.axia-split-bar`, header + `WikiInfobox` (`avatar` or initials, `role`, `category`, `aliases`, `city`, `activeYears`, `affiliation`, `status`, `infobox[]`, `socials[]`), `.markdown-content`, 2-col `Event Appearances` (`Upcoming` & `Past` scanning `events.lineup`, `editions.wikiLineup`, `editions.guests[].wikiSlug`), live `WikiBacklinks`. |
| `/admin-preview/dynamic/` | `MainGridLayout` | *omitted* | `dynamic` | `<dynamic-entry class="page-entry card-base">` with `profileConfig` avatar/name, `published` full timestamp, `location`, `pinned` badge, `.page-content.custom-md`, and `DynamicGallery` image grid. |
| `/admin-preview/project/` | `MainGridLayout` | *omitted* | `projects` | `#post-container.card-base` with `getProjectStatusMeta(status)` pill, `published`, `tags`, `link[]` action buttons, cover `<img>`, `.markdown-content`. |
| `/admin-preview/spec/` | `MainGridLayout` | *omitted* | `about`, `guestbook`, `friends` | `.card-base` with `.page-heading` (`guestbook` / `friends`), live `.friends-grid` when `fileName === "friends"`, and `.markdown-content`. |
| `/admin-preview/settings-home/` | `MainGridLayout` (`previewAsHome={true}`) | *omitted* | `settings_site`, `settings_banner`, `settings_music`, `settings_profile_sponsor` | Passes `previewAsHome={true}` through `MainGridLayout.astro` -> `Layout.astro` (`const isHomePageCheck = previewAsHome \|\| isHomePage(Astro.url.pathname)`, keeping homepage JSON-LD gated behind `!isAdminPreview`) so `body.is-home`, `BANNER_HEIGHT_HOME`, and `.banner-home-text-overlay` (`.banner-title`, `#banner-subtitle`) render natively! Live-updates CSS vars (`--hue`, `--page-width`), `.dark`, `#navbar` brand, `#wallpaper-wrapper` (`img` via `assetMap`, `object-position`, `#banner-dim-container`, `#header-waves`), `Profile` sidebar widget, `Announcement` widget, `Music` visibility, `UpcomingEventSchedule` / `WikiSpotlightSection` visibility, plus live **Sponsor Page Preview Card** (`methods[]`, `sponsors[]`, `usage`) when `fileName === "settings_profile_sponsor"`. |
| `/admin-preview/event-portal/` | `EventPortalLayout` | N/A | `settings_event_portal` | Mirrors `src/pages/events/index.astro`: `--ep-accent`, `--ep-secondary`, `data-ep-theme`, `brandName`, `tagline`, `featuredEditionSlug` hero lookup from `context.json`, `announcements[]`, `#concept` mascot spotlight, `socials[]`, footer. |
| `/admin-preview/directory/` | `MainGridLayout` | *omitted* | `settings_friends`, `settings_booknav`, `settings_gallery` | Switches cleanly between `.friends-grid > .friend-card`, `.booknav-groups > .booknav-grid > .booknav-card`, and `.card-grid` gallery albums (hydrated with `galleryAlbums[id].photoCount` and auto-cover fallback from `context.json`). |

### 4.2 Build-Time `/admin-preview/context.json` (`src/pages/admin-preview/context.json.ts`)
Pre-rendered static JSON endpoint (`export const prerender = true;`) exposing typed relational summaries so client-side hydration and Studio pickers work with zero rebuilds:

```ts
export interface AdminPreviewContext {
	generatedAt: string;
	bundledIconSets: readonly string[];
	assetMap: Record<string, string>;
	performers: Record<string, {
		slug: string;
		href: string;
		name: string;
		role: string;
		category: string;
		bio: string;
		avatar: string;
		initials: string;
		city: string;
		status: string;
		socials: Array<{ label: string; url: string; icon?: string }>;
		bodyTargets: string[];
	}>;
	wiki: Record<string, {
		slug: string;
		href: string;
		title: string;
		category: string;
		summary: string;
		city: string;
		status: string;
		image: string;
		updatedYmd: string;
		featured: boolean;
		tags: string[];
		bodyTargets: string[];
	}>;
	events: Record<string, {
		slug: string;
		href: string;
		title: string;
		description: string;
		startYmd: string;
		endYmd: string;
		dateRange: string;
		venue: string;
		city: string;
		region: string;
		eventType: string;
		entryType: string;
		htm: string;
		admissionLabel: string;
		admissionClass: string;
		time: string;
		timezone: string;
		status: string;
		statusLabel: string;
		statusClass: string;
		majorEvent: boolean;
		ticketUrl: string;
		image: string;
		tags: string[];
		lineupSlugs: string[];
		bodyTargets: string[];
	}>;
	editions: Record<string, {
		slug: string;
		urlSlug: string;
		href: string;
		title: string;
		editionCode: string;
		subtitle: string;
		description: string;
		startYmd: string;
		endYmd: string;
		dateRange: string;
		venue: string;
		city: string;
		region: string;
		eventType: string;
		entryType: string;
		htm: string;
		admissionLabel: string;
		admissionClass: string;
		time: string;
		timezone: string;
		status: string;
		statusLabel: string;
		statusClass: string;
		featured: boolean;
		syncToCalendar: boolean;
		majorEvent: boolean;
		ticketUrl: string;
		heroImage: string;
		tags: string[];
		wikiLineupSlugs: string[];
		guestWikiSlugs: string[];
		bodyTargets: string[];
	}>;
	posts: Record<string, {
		slug: string;
		href: string;
		title: string;
		publishedYmd: string;
		updatedYmd: string;
		description: string;
		category: string;
		tags: string[];
		image: string;
		useRandomCover: boolean;
		encrypted: boolean;
		series: string;
		seriesOrder?: number;
		bodyTargets: string[];
	}>;
	galleryAlbums: Record<string, {
		photoCount: number;
		photos: string[];
	}>;
}
```
- `assetMap` uses `import.meta.glob("/src/assets/images/**/*", { eager: true })` to map `"assets/images/..."`, `"/src/assets/images/..."`, and `"src/assets/images/..."` to their compiled `/_astro/...` URLs (resolving wallpapers, `axia-avatar.webp`, and `axia-lore-keyvisual.webp` cleanly in static builds).
- `resolvePreviewAssetUrl(rawPath, assetUrls, contextAssetMap)` resolves in strict priority: (1) `assetUrls[rawPath]` (`blob:` URL from Sveltia `getAsset()` for unsaved uploads), (2) `contextAssetMap[normalizedSourcePath]`, (3) direct `/uploads/...` or `/...` public paths (**never** rewriting `/uploads/...` to `/uploads/_thumbs/...` so newly uploaded assets render before post-build thumbnail generation), (4) `https?://` external URLs.

### 4.3 Build Pipeline, Theme & Motion Gotcha Safeguards (`#5` & `#6`)
1. **Robots & Sitemap Exclusions**:
   - Every `/admin-preview/*` page injects `<meta slot="head" name="robots" content="noindex, nofollow" />`.
   - `astro.config.mjs` `sitemap({ filter })`: return `false` when `pathname.startsWith("/admin-preview/")`.
   - `src/pages/robots.txt.ts`: add `Disallow: /admin-preview/`.
2. **Pagefind Exclusion**:
   - Zero `data-pagefind-body` attributes inside `/admin-preview/*`; set `data-pagefind-ignore="all"` on `<main>` / `<article>` in every preview shell so `scripts/run-pagefind.ts` indexes 0 preview shells.
3. **Loading Screen, Password Gate, Analytics & Fake OG Bypass**:
   - In `src/layouts/Layout.astro` and `src/layouts/EventPortalLayout.astro`, compute `const isAdminPreview = Astro.url.pathname.startsWith("/admin-preview/");` and skip rendering `<AxiaLoadingScreen />`, `<AxiaPasswordGate />`, homepage `@graph` JSON-LD, and third-party analytics components when `isAdminPreview` is `true`.
   - In `src/layouts/Layout.astro:144`, gate `const isGeneratedOg = !isAdminPreview && siteConfig.post.generateOgImages && (ogImagePath || postSlug);` so passing `postSlug="preview"` on `/admin-preview/post/` never emits a broken `https://axia.zone.id/og/preview.jpg` meta tag.
   - Add optional `previewAsHome?: boolean` prop to `MainGridLayout.astro` and `Layout.astro` (`const isHomePageCheck = Boolean(previewAsHome) || isHomePage(Astro.url.pathname);`) so `/admin-preview/settings-home/` renders full `BANNER_HEIGHT_HOME` and `.banner-home-text-overlay`.
   - Update `src/components/features/AxiaPasswordGate.astro` line 123 to immediately remove the gate when `path === "/admin-preview" || path.indexOf("/admin-preview/") === 0`.
4. **Swup & Link Navigation Guard**:
   - Inside `src/scripts/admin-preview-client.ts` (bundled by Astro/Vite so `scripts/minify-inline-scripts.ts` ES2018 inline rules are never violated), attach a capture-phase `click` listener on `document`: allow hash jumps (`href="#rundown"`, smooth-scrolling inside the shell) and `<summary>` / `<button>` interactions, while calling `e.preventDefault()` + `e.stopPropagation()` on page-navigating `<a href>` links so Swup never navigates the iframe away from the preview shell.
5. **Internal Link Checker (`scripts/check-internal-links.ts`)**:
   - Keep `collectHtmlFiles()` scanning `dist/admin-preview/**/index.html` so broken static shell links are caught automatically, skip `normalizedPosix === "/admin-preview" || normalizedPosix.startsWith("/admin-preview/")` in `resolveDistTarget()` as a target safeguard, and ensure all initial placeholder elements in `/admin-preview/*` use `href="#"` on `<a>` and omit `src` on hidden placeholder `<img>` tags until hydrated via `postMessage`.
6. **`EventPortalLayout` Theme & Motion Gotchas**:
   - Map `primaryColor` (Edition) / `accentColor` (Portal) to `--ep-accent` (NOT `--ep-primary`), compute `--ep-on-accent` and `--ep-on-secondary` (`#090d1a` vs `#ffffff` via WCAG relative luminance), set `--ep-custom-bg` when `surfaceTint` is non-empty (removing it when blank), and toggle both `document.documentElement.classList.toggle("dark", isDark)` and `data-ep-theme="dark|light"`.
   - Always apply `.ep-hero-shown` on `.ep-hero-stage` and `.is-shown.is-settled` on every `.ep-reveal` / `.ep-reveal-card` generated during `postMessage` updates so updated DOM never stays stuck at `opacity: 0` under `html.ep-anim-ready`.
   - Import `@rehype-callouts-theme` and `src/styles/admin-preview-prose.css` (unscoped `.steps`, `.step-item`, `.timeline`, `.timeline-item`, `.code-group`, and `[data-preview-field]` hover affordance) inside preview shells so callouts and MDX prose components match Astro scoped styles 1:1.
7. **Safari Iframe `color-scheme` Sync**:
   - Pass `?theme=dark|light` on the preview `<iframe src>` URL AND read it synchronously at shell boot (`Layout` / `admin-preview-client.ts`) to set `document.documentElement.classList.toggle("dark", isDark)`, `document.documentElement.style.colorScheme = theme`, and `data-theme="one-dark-pro|one-light"` / `data-ep-theme="dark|light"`, plus runtime `postMessage` updates whenever the user toggles Studio or Preview theme.

### 4.4 Client-Side Firefly Prose Pipeline & Sanitization (`public/admin/studio-prose.js`)
Fixes all 3 `FireflyProse` bugs identified in `#7` while preserving 1:1 DOM class parity with Astro's Remark/Rehype pipeline:
1. **Code Masking First**: Mask fenced code blocks (` ```lang ... ``` `, `~~~...~~~`) AND inline code spans (`` `...` ``) into `@@AXIA_CODE_N@@` tokens **before** running any block or inline regex transforms, preventing `` `[[performers/hana-minase]]` `` or `` `<Badge>` `` inside code spans from being corrupted into HTML tags.
2. **1:1 Custom Syntax Transforms**:
   - Strip top-level MDX `import ... from ...;` lines for preview rendering.
   - Block transforms: `$$...$$` KaTeX (`katex.renderToString(..., { displayMode: true, throwOnError: false })`), `<TabGroup labels={[...]}>` -> `.code-group` with interactive `[role="tablist"]` buttons, `<Steps>` / `<StepItem>` -> `<ol class="steps"><li class="step-item" data-type="...">`, `<Timeline>` / `<TimelineItem>` -> `<ol class="timeline"><li class="timeline-item" data-type="...">`, `[grid]...[/grid]` -> `.image-grid.grid.grid-cols-1.md:grid-cols-{1..4}.gap-4.my-4` (counting actual images), `::github{repo="owner/repo"}` -> `.card-github.no-styling`, standalone `[[target|Alias]]` -> `.card-wiki-link.no-styling` (populated with real title, description, date, category, tags, and cover from `context.json`), and `> [!TYPE] Optional Custom Title` / `:::note` -> `.callout[data-callout="..."]` (with `/m` multiline support and custom title support).
   - Inline transforms: `$...$` inline KaTeX, `<Badge type="...">` -> `.inline-flex.rounded-full...`, `:spoiler[...]` -> `<spoiler>...</spoiler>`, and inline `[[target|Alias]]` -> `<a href="...">`.
   - Run `marked.parse()`, restore masked code/Mermaid blocks, and sanitize the complete HTML output via `window.DOMPurify.sanitize(html, { ADD_TAGS: ["spoiler", "iframe"], ADD_ATTR: ["target", "rel", "data-callout", "data-type", "allow", "allowfullscreen", "loading", "referrerpolicy", "repo"] })` (further restricting `<iframe>` `src` inside a `DOMPurify.addHook("uponSanitizeElement")` check to `https://www.youtube-nocookie.com/embed/`, `https://www.youtube.com/embed/`, `https://www.google.com/maps/embed`, and `https://www.openstreetmap.org/export/embed.html`).
3. **Parent-Side Mermaid Rendering + Dual-Side HTML Sanitization**:
   - Note: `mermaid` and `DOMPurify` are loaded via CDN `<script defer>` in `public/admin/index.html` (the CMS parent window) and are NOT installed as npm client globals inside `/admin-preview/*`.
   - Therefore, `public/admin/studio-prose.js` (`renderFireflyProseAsync`) executes `await window.mermaid.render(diagramId, code)` in the CMS parent window and immediately sanitizes each generated SVG via `window.DOMPurify.sanitize(res.svg, { USE_PROFILES: { svg: true, svgFilters: true } })` before embedding it into `renderedBodyHtml` (emitting an instant sync pass first when Mermaid blocks exist, followed by the resolved `requestId`-guarded SVG update).
   - On the receiver side (`src/scripts/admin-preview-client.ts`), run a zero-dependency defense-in-depth `<template>` DOM allowlist scrubber (`scrubPreviewHtmlFragment(html: string): DocumentFragment`) that strips `<script>`, `<style>`, `<object>`, `<embed>`, `<base>`, `<link>`, `<meta>`, `<form>`, strips all `on*` event attributes and `srcdoc`, validates `href`/`src`/`xlink:href` URL schemes (`http:`, `https:`, `mailto:`, `tel:`, `blob:`, `/`, `#` only), and restricts `<iframe>` `src` to the 4 allowlisted YouTube/Maps origins before mounting into `.markdown-content`.
4. **Empty Body Honesty**: When `data.body` is empty (`""`), pass `renderedBodyHtml: ""` cleanly instead of falling back to Sveltia's `widgetFor("body")`.

### 4.5 Bi-Directional Same-Origin `postMessage` Contract
- **Origin Enforcement**: Both CMS parent (`studio-preview.js`) and preview shell (`admin-preview-client.ts`) pass `window.location.origin` as `targetOrigin` (NEVER `"*"`) and drop any message where `event.origin !== window.location.origin`.
- **Messages**:
  1. `Child -> Parent`: `{ type: "axia:preview:ready", shell: string }` sent on shell initialization so the parent flushes the latest draft payload immediately with zero race condition.
  2. `Parent -> Child`:
     ```ts
     export interface AxiaPreviewUpdateMessage {
     	type: "axia:preview:update";
     	requestId: number;
     	collection: string;
     	fileName: string;
     	slug: string;
     	theme: "light" | "dark";
     	hue: number;
     	inspectMode: boolean;
     	data: Record<string, unknown>;
     	renderedBodyHtml: string;
     	assetUrls: Record<string, string>;
     }
     ```
  3. `Child -> Parent` (**Click-to-Focus Field**): Major regions in every preview shell carry `data-preview-field="<top-level-key>"` (e.g. `title`, `subtitle`, `startDate`, `venue`, `htm`, `heroImage`, `registrations`, `guests`, `floorMap`, `mascot`, `rundown`, `tickets`, `tenants`, `merch`, `news`, `access`, `partners`, `faq`, `body`). When `inspectMode` is toggled ON in the Preview Stage Dock (or the user `Alt+Click`s any region at any time), clicking sends `{ type: "axia:preview:focus-field", fieldPath: string }`. The parent switches Quick Focus to `All Fields` if the target field is hidden, expands any collapsed parent widget (`[aria-expanded="false"]`), scrolls `[data-key-path="<fieldPath>"]` into view, focuses its first input, and applies `.is-axia-field-located` for 1.2s.

---

## 5. Complete Sveltia Studio UX & Productivity Suite

To keep files modular and enable conflict-free parallel engineering, `public/admin/` is structured into four focused scripts loaded with `defer`:
- `public/admin/studio-prose.js`: `context.json` fetcher/cache, `resolvePreviewAssetUrl`, `renderFireflyProse`, and all custom Markdown/MDX editor components.
- `public/admin/studio-preview.js`: `PreviewStageDock` (`1:1 Live View` iframe host + `Focus Card` + `Published Site` tabs, viewport switcher, theme toggle, Click-to-Focus bridge, `R-27` states) and `registerPreviewTemplate` bindings.
- `public/admin/studio-tools.js`: External `.axia-studio-dock`, Command Palette (`Ctrl+K`), Sticky Jumpbar (`Alt+J`), Quick Focus (`Essentials` / `All Fields`), Starter Presets, Smart `[[Wiki Link]]` Modal, Iconify Visual Picker, Focal Point Picker, Contextual Preset Chips, and Live Readiness & Em-Dash Assistant.
- `public/admin/wp-editor.js`: Clean ~80-line entrypoint initializing the three modules and calling `cms.init()`.

### 5.1 Preview Stage Dock (`studio-preview.js`)
```
+-----------------------------------------------------------------------------------+
| [1:1 Live View] [Focus Card] [Published Site]  | [Fit][1280][820][390] [Inspect] [Dark] |
+-----------------------------------------------------------------------------------+
|  +-----------------------------------------------------------------------------+  |
|  |  <iframe title="Live 1:1 page preview" src="/admin-preview/edition/?theme=">|  |
|  |  (Real Astro layout + instant postMessage updates + Alt+Click field jump)   |  |
|  +-----------------------------------------------------------------------------+  |
+-----------------------------------------------------------------------------------+
```
- **Three Accessible Tabs**:
  1. `1:1 Live View` (default): Hosts the matching `/admin-preview/<shell>/?theme=light|dark` iframe (`width` & `height` / flex-sized frame, scrolling enabled). Debounces `postMessage` updates via `requestAnimationFrame` (`~16ms`) for scalar fields and `90ms` for rich Markdown bodies.
  2. `Focus Card`: Fast, lightweight summary card showing key frontmatter chips, OG/cover preview ratio (`1200x630`), and rendered prose without surrounding site chrome.
  3. `Published Site`: Opens/views the deployed `https://axia.zone.id/<route>/` URL when editing an existing published entry; on unsaved new drafts (`!slug`), displays an explicit empty state explaining that the entry has not been published yet with a `Return to 1:1 Live View` button (`R-27`).
- **Viewport Switcher (`Fit`, `Desktop 1280`, `Tablet 820`, `Mobile 390`)**: Resizes the iframe stage container cleanly (scaling down proportionally via CSS transform/zoom only when a wider desktop preset is selected inside a narrow split pane, while `Mobile 390` renders at true 390px inline-size so mobile reflow is inspected honestly!).
- **Explicit `R-27` States**: Visible `Loading 1:1 preview shell...` status bar until `axia:preview:ready` arrives; `Preview shell timed out or failed to load` error card after 6s with `Retry Shell` and `Open Focus Card` buttons.

### 5.2 Studio Productivity Suite (`studio-tools.js` - Zero `.fields` DOM Collisions)
```
+-----------------------------------------------------------------------------------+
| [Identity 4/5] [Venue 3/4] [Theme & Hero] [Modules] ... | [Essentials | All (43)] |
| [+ Preset v] [ [[Wiki Link]] ] [Icons] [Focal] [Readiness: Ready] [Ctrl+K]        |
+-----------------------------------------------------------------------------------+
```
1. **DOM Mounting Safety**: `.axia-studio-dock` mounts on `fieldsParent.parentElement` **before** `fieldsParent` (never inside `.fields`). Section dividers attach `data-axia-sec-start` and `data-axia-sec-sub` directly onto each section's first `[data-key-path]` element and render via CSS `::before`. `MutationObserver` watches only route changes (`hashchange`) and `.app-shell` top-level pane swaps (debounced, disconnected from keystroke subtree mutations inside `.fields`).
2. **Command Palette (`Ctrl+K` / `Cmd+K`)**: Native `<dialog closedby="any">` listing fuzzy-filtered actions: jump to any field or section in the active entry, switch to any collection or settings file, toggle `Essentials` / `All Fields`, insert a `[[Wiki Link]]`, open Iconify Picker, open Focal Point Picker, run Em-Dash & Readiness checks, or switch Studio Light/Dark theme.
3. **Upgraded Sticky Jumpbar (`Alt+J`)**:
   - Fixes `detectEditorKey()` to unwrap both `/collections/settings/entries/<name>` AND `/collections/pages/entries/<name>` (`about`, `guestbook`, `friends`).
   - Adds complete `SECTION_MAPS` for all 7 folder collections (`editions`, `events`, `posts`, `performers`, `wiki`, `projects`, `dynamic`), all 3 spec pages (`about`, `guestbook`, `friends`), and all 8 settings files (`settings_site`, `settings_banner`, `settings_event_portal`, `settings_music`, `settings_profile_sponsor`, `settings_friends`, `settings_booknav`, `settings_gallery`).
   - Full roving `tabindex` (`ArrowLeft`, `ArrowRight`, `Home`, `End`, `Escape` restores focus to last focused editor input), live section filled-field counts (`4/6`), and safe `Expand All / Collapse All` scoped strictly to `[data-key-path] > header button[aria-expanded], [data-key-path] > [role="button"][aria-expanded]` (`:not(.sui.text-editor *)`) so rich-text toolbar menus are never clicked.
4. **Quick Focus Mode (`Essentials` vs `All Fields (+N)`)**:
   - Sets `data-axia-focus-mode="essentials" | "all"` on `.content-editor` and tags secondary `[data-key-path]` elements with `data-axia-tier="advanced"`.
   - **Smart Edition Module Sync**: In `editions`, `Essentials` mode shows Core Identity, Dates, Venue, HTM, Theme Colors, Hero Visuals, `sections` toggles, and `body`, PLUS **automatically reveals any module (`registrations`, `guests`/`wikiLineup`, `floorMap`, `mascot`, `rundown`, `tickets`, `tenants`, `merch`, `news`, `access`, `partners`, `faq`) whose `sections.<key>` checkbox is currently checked**! Unchecked modules and `tbaNotes` tuck cleanly behind `All Fields (+N)` without touching YAML structure.
   - In `events` (`24 -> 11` essential fields) and `posts` (`21 -> 9` essential fields), secondary metadata (`updated`, `series`, `seriesOrder`, `author`, `sourceLink`, `licenseName`, `licenseUrl`, `lang`, `comment`, `password`, `passwordHint`) tucks behind `All Fields (+12)` unless already populated or clicked via Jumpbar / Command Palette.
5. **Non-Destructive Starter Presets (`R-38`)**:
   - Popover menu in `.axia-studio-dock` offering structural presets per collection:
     - `events`: `Bandung Matsuri / Bunkasai` (`city: "Kota Bandung"`, `region: "Jawa Barat"`, `eventType: "Matsuri / Bunkasai"`, `timezone: "WIB"`), `Idol / Anisong Live`, `Anikura / DJ Night`, `Jabodetabek Convention`.
     - `performers`: `Chika Idol`, `Anisong Vocalist`, `Anikura DJ`, `Band / Collective`.
     - `posts`: `Liputan Event (Recap)`, `Panduan Scene ACG (Guide)`, `Pengumuman Komunitas`.
   - **Strict Non-Destructive & Honest Rule**: Only fills fields whose current value is blank/empty; never overwrites user input; scaffolds clean Bahasa Indonesia Markdown headings (`## Ringkasan Acara`, `## Jadwal & Tiket`, `## Lineup & Catatan`) with zero `Lorem ipsum` or invented facts.
6. **Smart `[[Wiki Link]]` Search & Insert Modal**:
   - Powered by `/admin-preview/context.json`, searchable by title, slug, city, role, or tag across `performers`, `events`, `editions`, `wiki`, and `posts` with collection filter tabs.
   - Lets the author choose **Inline Link** (`[[performers/hana-minase]]` or `[[performers/hana-minase|Custom Label]]`) or **Rich Summary Card** (`\n\n[[performers/hana-minase]]\n\n`), inserting directly at the active Markdown `<textarea>` / Lexical cursor (with clipboard fallback + screen-reader status announcement).
   - Upgrades the `wiki-link-card` block component regex (`fromBlock`) to match bare slugs (`[[ren-takahashi]]`) and all valid prefixes (`posts`, `performers`, `wiki/performers`, `events`, `eventcalendar`, `wiki/events`, `editions`, `portal`, `wiki`).
7. **Iconify Visual Preset Picker & URL Auto-Infer**:
   - Native `<dialog closedby="any">` + contextual helper button whenever focus enters any `icon` input (`projects.link`, `performers.socials`, `wiki.links`, `event-portal.socials`, `profile.links`, `sponsor.methods`, `booknav`).
   - Displays visual SVG tiles grouped across the **7 bundled icon sets** (`fa7-brands`, `material-symbols`, `mingcute`, `mdi`, `simple-icons`, `fa7-solid`, `fa7-regular`), warns immediately if an author types an unbundled prefix (e.g. `lucide:` or ` tabler:`), and offers 1-click **Auto-Detect from URL** mapping `instagram.com` -> `fa7-brands:instagram`, `youtube.com`/`youtu.be` -> `fa7-brands:youtube`, `tiktok.com` -> `fa7-brands:tiktok`, `x.com`/`twitter.com` -> `fa7-brands:x-twitter`, `discord.gg`/`discord.com` -> `fa7-brands:discord`, `github.com` -> `fa7-brands:github`, `spotify.com` -> `fa7-brands:spotify`, `facebook.com` -> `fa7-brands:facebook`, `threads.net` -> `fa7-brands:threads`, fallback `material-symbols:link-rounded`.
8. **Hero / Banner Focal Point Picker & Contextual Preset Chips**:
   - Interactive `<dialog closedby="any">` for `editions.heroPosition` and `banner.position`: renders the current `heroImage` / desktop banner inside an aspect-framed stage where clicking, dragging, or pressing Arrow keys (`5%` step, `Shift+Arrow` `1%` step) updates `"X% Y%"` with a high-contrast crosshair + 1-click chips (`Top 50% 15%`, `Upper Third 50% 25%`, `Center 50% 50%`, `Lower Third 50% 75%`).
   - Contextual non-intrusive preset bar anchored outside `.fields` when focusing freeform categorical inputs (`events.city`, `events.htm`, `events.time`, `performers.status`, `wiki.status`, `posts.lang`, `site.timezone`, `guests[].tier`, `rundown[].stage`, `registrations[].category`, `tenants[].category`, `faq[].category`).
9. **Custom Markdown & Firefly MDX Editor Components (`studio-prose.js`)**:
   - Fix existing components:
     - `image-grid`: Remove dead `Columns (Preview)` field; support clean multi-image list (`alt` + `src`) serializing to `[grid]\n![alt](src)\n[/grid]`.
     - `youtube-embed`: Output responsive `<div class="relative w-full aspect-video my-4"><iframe src="https://www.youtube-nocookie.com/embed/..." title="..." width="800" height="450" loading="lazy" allow="..." allowfullscreen class="w-full h-full rounded-xl border-0"></iframe></div>` (zero `frameborder="0"`, order-independent attribute parsing in `fromBlock`).
     - `callout`: Support `/m` multiline matching and optional custom title (`> [!NOTE] Custom Title`).
   - Add 4 Firefly MDX components registered in `studio-prose.js` and **strictly scoped via explicit `editor_components` arrays in `public/admin/config.yml`**:
     - Because `cms.registerEditorComponent()` registers globally unless `editor_components` is specified on each `widget: "markdown"` field, EVERY `.md` collection/file (`editions`, `events`, `dynamic`, `projects`, `performers`, `wiki`, `pages.about`, `pages.guestbook`) MUST explicitly list `editor_components: ["image", "code-block", "wiki-link-card", "callout", "spoiler", "image-grid", "github-card", "youtube-embed", "mermaid-diagram"]` (excluding `mdx-*`).
     - ONLY `.mdx` targets (`posts.body` and `pages.friends.body`) include the 4 additional MDX component IDs:
       - `mdx-badge` (`<Badge type="tip">Label</Badge>`)
       - `mdx-steps` (`<Steps><StepItem title="..." type="..." icon="...">...</StepItem></Steps>`)
       - `mdx-timeline` (`<Timeline><TimelineItem date="..." title="..." type="..." icon="...">...</TimelineItem></Timeline>`)
       - `mdx-tab-group` (`<TabGroup labels={[...]} client:load>...</TabGroup>`)
10. **Live Readiness & Em-Dash (`U+2014`) Assistant**:
    - Non-blocking status pill in `.axia-studio-dock` (`Ready` vs `N Advisories`) opening a popover checklist:
      1. **Em-Dash Detector (`R-02`)**: Scans `title`, `subtitle`, `description`, `summary`, `bio`, and `body` for `\u2014`, showing surrounding context + 1-click `Replace with comma` / `Replace with colon` actions.
      2. **MDX Import Guard**: On `.mdx` entries (`posts`, `friends`), checks if `<Badge`, `<Steps`, `<StepItem`, `<Timeline`, `<TimelineItem`, or `<TabGroup` is used without `import { ... } from "@components/firefly-mdx";` and offers 1-click **Prepend MDX Import**; on `.md` entries, warns if JSX tags were pasted into standard Markdown.
      3. **Date & Media Sanity**: Flags `endDate < startDate`, missing post `image` when `useRandomCover` is `false`, unbundled Iconify prefixes, and active `draft: true` status.

---

## 6. Complete CMS Schema, Content & `pnpm studio` Parity Fixes

1. **`src/content/spec/friends.mdx` & `Lorem ipsum` Removal (`R-38`)**:
   - Add `friends` (`src/content/spec/friends.mdx`, `extension: mdx`, MDX `editor_components` enabled) under `pages` in both `public/admin/config.yml` and `.pages.yml`.
   - Rewrite `Lorem ipsum` placeholder text in `src/content/spec/friends.mdx`, `src/content/projects/axia-zone-wiki.md`, and `src/content/dynamic/2026-11-26-welcome.md` into authentic Bahasa Indonesia copy describing Axia Zone ID, `Wibu_Baleendah`, `Hayu UtaOdo`, the Bandung/Jabodetabek ACG Event Calendar, and the Performer/Lore Wiki (zero invented metrics, zero `U+2014` em dashes).
   - **Critical `friends.mdx` Sveltia Safety**: Replace the `export const site = { ... }` ESM export and `{site.name}` / `{site.desc}` / `{site.url}` JSX interpolations in `src/content/spec/friends.mdx` with clean static Markdown / HTML values directly so Sveltia `rich_text` mode and `studio-prose.js` never mangle or literally print `{site.*}` expressions.
2. **Sponsor Methods & Supporters (`profile-sponsor.json` + `sponsorConfig.ts`)**:
   - Add `"methods": []` and `"sponsors": []` to `src/data/settings/profile-sponsor.json`.
   - Update `src/config/sponsorConfig.ts` to read `methods: profileSponsorSettings.sponsor.methods ?? []` and `sponsors: profileSponsorSettings.sponsor.sponsors ?? []` instead of hardcoded `[]`.
   - Expose `sponsor.methods` (`name`, `icon`, `qrCode` image widget, `link`, `description`, `enabled`) and `sponsor.sponsors` (`name`, `avatar` image widget, `amount`, `date`) in both `public/admin/config.yml` and `.pages.yml`.
3. **Edition `access.mapsEmbedUrl` End-to-End Wiring**:
   - Add `mapsEmbedUrl` (`Optional Google Maps / OpenStreetMap HTTPS embed URL`) inside `editions.access` in both `public/admin/config.yml` and `.pages.yml`.
   - Update the `#access` non-empty condition in both `src/pages/events/[slug].astro:807` and `src/pages/admin-preview/edition.astro` to include `Boolean(d.access.mapsEmbedUrl)` (`(d.access.address || d.access.mapsUrl || d.access.mapsEmbedUrl || d.access.transportTips.length > 0 || d.access.rules.length > 0)`), and render `d.access.mapsEmbedUrl` (validated `https://` embed URL) inside `#access` as a sized `aspect-video` (`width="800" height="450" loading="lazy"`) map frame.
4. **Full `.pages.yml` `editions` Parity**:
   - Add missing scalar fields (`surfaceTint`, `heroMobileImage`, `heroPosition`) and **all 13 microsite module objects/lists** (`tbaNotes`, `mascot`, `news`, `guests`, `rundown`, `tickets`, `registrations`, `floorMap` with `maps` + `zones`, `tenants`, `merch`, `access` including `mapsEmbedUrl`, `partners`, `faq`) to `.pages.yml` matching `src/content.config.ts` 1:1.
5. **CLI & CMS `posts` `.mdx` Unification**:
   - Update `scripts/new-post.js` so `pnpm new-post <name>` appends `.mdx` (instead of `.md`) **before** computing `fullPath` (normalizing Chinese characters to pinyin slug consistently on the target filename), serializes `title: ${JSON.stringify(rawTitle)}` so titles containing `:` or quotes never produce invalid YAML, sets `lang: ""`, `useRandomCover: false`, `pinned: false`, `comment: true`, omits non-schema `slug:` frontmatter (Astro 7 `glob()` uses the filename slug directly, matching `axia-zone-feature-showcase.mdx`), and matches both `config.yml` (`extension: mdx`) and `.pages.yml` (`filename: "{primary}.mdx"`).
6. **Field Types, Requiredness, Defaults & Select Clear Options Across Both Configs**:
   - `dynamic.published`: Preserve full timestamp (`format: "YYYY-MM-DDTHH:mm:ss"`, `date_format: "YYYY-MM-DD"`, `time_format: "HH:mm:ss"` in `config.yml`; `options: { time: true, format: "yyyy-MM-dd'T'HH:mm:ss" }` in `.pages.yml`); change `.pages.yml` `dynamic.view.primary` from `location` to `published`.
   - `posts.lang` & `projects.lang`: Change `default: "en"` to `default: ""` in both configs.
   - Markdown `body`: Set `required: false` across `editions`, `events`, `posts`, `dynamic`, `projects`, `performers`, `wiki`, `about`, `guestbook`, and `friends` in both configs.
   - Optional enums (`editions.region`, `editions.eventType`, `events.region`, `events.eventType`, `performers.category`): Prepend `{ label: "Unspecified", value: "" }` in both configs so optional enums can be left blank or cleared.
   - Widget upgrades: Upgrade `editions.ticketing.qrisImage` (`.pages.yml`), `profile.avatar`, `friends[].imgurl`, and `gallery.albums[].cover` to `image` widgets; upgrade `editions.news[].date`, `editions.registrations[].deadline`, `event-portal.announcements[].date`, and `gallery.albums[].date` to `datetime`/`date` (`YYYY-MM-DD`); add `default: ""` to `wiki.updated` in `config.yml` and `options: { format: yyyy-MM-dd }` in `.pages.yml`.
   - `settings_event_portal.featuredEditionSlug`: In `public/admin/config.yml`, upgrade to `{ label: "Featured Hero Edition", name: "featuredEditionSlug", widget: "relation", collection: "editions", value_field: "{{slug}}", display_fields: ["editionCode", "title"], search_fields: ["title", "editionCode", "urlSlug"], default: "", required: false }`; in `.pages.yml`, upgrade to `type: reference` (`required: false`, `options: { collection: editions, search: title, label: "{title}", value: "{filename}" }`), preserving `""` fallback to automatic upcoming/featured resolution in `getFeaturedEdition()`.
   - Settings default alignment: Set `site.showLoadingScreen` default `true` in `.pages.yml`; `banner.position` default `"50% 20%"` in `config.yml`; `event-portal` defaults `"light"` / `"#0c6fc4"` / `"#c22774"` in both configs; add `default: 10` (`weight`) and `default: true` (`enabled`) to `friends` and `booknav` in `.pages.yml`.
7. **Security, Hints & Comment Hygiene (`antislop-code`)**:
   - Strip `(password: axiazone)` from `devGateEnabled` hints in both `public/admin/config.yml` and `.pages.yml`.
   - Add concise hints on `editions.ticketing.mode`, `editions.heroPosition`, `editions.syncToCalendar`, `editions.majorEvent`, all `Iconify Icon` fields (naming the 7 bundled sets: `fa7-brands`, `fa7-solid`, `fa7-regular`, `material-symbols`, `mingcute`, `mdi`, `simple-icons`), and `gallery.albums[].id` (`public/gallery/<id>/` directory requirement).
   - Remove all 20 `# --- Section ---` decorative banners in `public/admin/config.yml` and clean obvious/narrating comments in `public/admin/*`.
8. **Retire Broken Legacy `/__studio/` & Fix `pnpm studio`**:
   - Update `package.json` `"studio": "astro dev --open /admin/"` and `start-studio.bat` console banner (`http://localhost:4321/admin/`), leveraging Sveltia CMS 5.0.2's native localhost File System Access API workflow.
   - Remove `<script is:inline data-swup-ignore-script src="/__studio/bridge.js" />` from `src/layouts/Layout.astro`.
   - Replace `axiaStudioPlugin()` in `astro.config.mjs` with a 15-line inline Vite dev middleware (`axiaAdminRedirectPlugin`) that responds with `302 Location: /admin/` for `/__studio` and `/__studio/*`, and delete the obsolete 4,500-line `studio/` directory (`studio/vite-studio-plugin.ts`, `studio/client/*`).

---

## 7. What Is Left to the Builder
- Exact SVG paths for the ~40 common ACG/social/UI icons inside the Iconify Visual Preset Picker modal (must correspond to valid icon names in the 7 bundled sets).
- Exact debounce constants within the `16-120ms` window for `postMessage` updates during rapid typing.
- Internal helper decomposition inside `src/scripts/admin-preview-client.ts` and `src/components/admin-preview/*` sub-partials, provided each shell produces the exact DOM classes and CSS variables specified in Section 4.
