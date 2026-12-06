# Axia Zone ID CMS Studio & 1:1 Live Preview Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver a true 1:1 Fake Live View (`/admin-preview/*` + `context.json` + same-origin `postMessage`), a WCAG 2.x AA accessible Sveltia Studio UX & Productivity Suite, and 100% schema/content/`pnpm studio` parity across Sveltia CMS and Pages CMS.

**Architecture:** Pre-render 11 `noindex` Astro 7 static preview shells under `src/pages/admin-preview/` plus a build-time relational/asset index (`src/pages/admin-preview/context.json.ts`). Hydrate unsaved Sveltia CMS drafts inside same-origin preview iframes via `postMessage` with parent-side DOMPurify/Mermaid rendering and receiver-side DOM allowlist scrubbing, while mounting an external Studio Productivity Dock outside Sveltia's `.fields` container so Svelte 5 DOM reconciliation and top-level YAML frontmatter schemas stay 100% intact.

**Tech Stack:** Astro 7 (`output: "static"`), TypeScript (`--isolatedDeclarations`), Svelte 5, Tailwind CSS 4, Sveltia CMS 5.0.2, Pages CMS (`.pages.yml`), Marked 15, DOMPurify 3, KaTeX 0.16, Mermaid 11, Node 22 `node:test`, Biome.

**Spec:** `docs/superpowers/specs/2026-12-06-cms-overhaul-design.md`

## Global Constraints

- **Zero YAML Nesting Regressions:** Never wrap existing top-level frontmatter fields inside `widget: object` in `public/admin/config.yml` or `.pages.yml`; keep every frontmatter key path identical to `src/content.config.ts`.
- **Zero `.fields` Sibling Injection:** Never insert DOM elements inside Sveltia's `.fields` container; mount `.axia-studio-dock` on `fieldsParent.parentElement` before `fieldsParent`, `<dialog>` / `[popover]` on `document.body`, and section headers via `data-axia-sec-start` CSS `::before`.
- **Zero Em Dashes (`R-02` & `AGENTS.md`):** Zero `U+2014` (`\u2014`) or connector `U+2013` (`\u2013`) characters in UI chrome, hints, presets, comments, or editorial content; English Studio UI paired with Bahasa Indonesia editorial content.
- **WCAG 2.x AA & Coarse-Pointer Floor (`R-25`, `R-03`, `R-39`, `R-40`):** Every normal text pairing `>= 4.5:1`, large text & interactive UI boundary `>= 3.0:1` (verified via `contrast-check.py`), coarse-pointer tap targets `>= 44x44px` with `>= 6px` gap, `defer` on all external `<script>` tags in `public/admin/index.html`, and zero `Lorem ipsum` or plaintext passwords.
- **Static Build & Strict Typing:** `pnpm type-check` (`tsc --noEmit --isolatedDeclarations`), `pnpm check`, `pnpm lint`, `pnpm build`, and `pnpm check:links` must exit `0` with zero new npm dependencies.

## Review Focus

1. **Inline & fenced code containing custom wiki/MDX syntax (`studio-prose.js`):** Backtick spans like `` `[[performers/hana-minase]]` `` or `` `<Badge>` `` must stay literal `<code>` text rather than being transformed into links or badges before `marked.parse()`.
2. **Unsaved `blob:` uploads, raw `/uploads/...` paths & Vite `assets/images/...` (`studio-prose.js`, `admin-preview-main.ts`, `admin-preview-portal.ts`):** Preview asset resolution must prefer `assetUrls[rawPath]` (`blob:`), then `context.assetMap` (`/_astro/...`), then raw `/uploads/...` (never `/uploads/_thumbs/...` which do not exist before post-build).
3. **Cross-origin messages & XSS payloads across `postMessage` (`admin-preview-main.ts`, `admin-preview-portal.ts`):** Preview receivers must drop messages when `event.origin !== window.location.origin` and strip `<script>`, `on*` handlers, `javascript:` URLs, and non-allowlisted `<iframe src>` origins via `scrubPreviewHtmlFragment()`.
4. **Colons/quotes in `pnpm new-post` titles & empty optional enum/body saves (`scripts/new-post.js`, `config.yml`, `.pages.yml`):** `pnpm new-post "Liputan: Axia Stage 2026"` must output a `.mdx` file with valid JSON-quoted YAML `title`, and optional enums (`""`) + empty Markdown `body` must validate cleanly in both CMS configs.
5. **Edition microsite dynamic `--ep-on-accent` contrast, `#access` `mapsEmbedUrl`-only gate & `.ep-anim-ready` visibility (`events/[slug].astro`, `admin-preview-portal.ts`):** Both light and dark `primaryColor` hexes must compute accessible `--ep-on-accent`, `#access` must render when only `mapsEmbedUrl` is set, and re-rendered DOM must carry `.ep-hero-shown` and `.is-shown.is-settled` so cards never remain at `opacity: 0`.

## Parallel Worker File-Boundary Map (Zero File Overlap)

| Worker Slice | Tasks | Exclusive File Ownership |
| :--- | :--- | :--- |
| **`author-schema`** | Tasks 1-2 | `public/admin/config.yml`, `.pages.yml`, `src/data/settings/profile-sponsor.json`, `src/config/sponsorConfig.ts`, `src/pages/events/[slug].astro`, `src/content/spec/friends.mdx`, `src/content/projects/axia-zone-wiki.md`, `src/content/dynamic/2026-11-26-welcome.md`, `scripts/new-post.js`, `tests/cms-schema-parity.test.ts` |
| **`author-preview-main`** | Tasks 3-4 | `astro.config.mjs`, `package.json`, `start-studio.bat`, `studio/**` (delete), `src/pages/robots.txt.ts`, `scripts/check-internal-links.ts`, `src/layouts/Layout.astro`, `src/layouts/MainGridLayout.astro`, `src/layouts/EventPortalLayout.astro`, `src/components/features/AxiaPasswordGate.astro`, `src/types/adminPreview.ts`, `src/pages/admin-preview/context.json.ts`, `src/styles/admin-preview-prose.css`, `src/scripts/admin-preview-main.ts`, `src/pages/admin-preview/{post,event,wiki,performer,dynamic,project,spec,settings-home,directory}.astro`, `tests/admin-preview-main.test.ts` |
| **`author-preview-portal`** | Tasks 5-6 | `src/scripts/admin-preview-portal.ts`, `src/pages/admin-preview/edition.astro`, `src/pages/admin-preview/event-portal.astro`, `tests/admin-preview-portal.test.ts` |
| **`author-studio-ux`** | Tasks 7-8 | `public/admin/index.html`, `public/admin/wp-theme.css`, `public/admin/wp-preview.css`, `public/admin/studio-prose.js`, `public/admin/studio-preview.js`, `public/admin/studio-tools.js`, `public/admin/wp-editor.js`, `tests/studio-wcag-ux.test.ts` |

---

### Task 1: CMS Config Schema Parity & Hygiene (`public/admin/config.yml` & `.pages.yml`)

**Files:**
- Modify: `public/admin/config.yml`
- Modify: `.pages.yml`
- Test: `tests/cms-schema-parity.test.ts`

**Interfaces:**
- Consumes: `src/content.config.ts` schemas and `src/data/settings/*.json` defaults.
- Produces: Valid YAML configs in `public/admin/config.yml` and `.pages.yml` with identical top-level field names, `pages.friends` (`src/content/spec/friends.mdx`), `editions.access.mapsEmbedUrl`, all 13 `editions` modules in `.pages.yml`, `sponsor.methods` & `sponsor.sponsors`, explicit `editor_components` scoping (`mdx-badge`, `mdx-steps`, `mdx-timeline`, `mdx-tab-group` on `posts.body` and `pages.friends.body` ONLY), `dynamic.published` datetime preservation, `lang: ""` default, `body` `required: false`, `{ label: "Unspecified", value: "" }` on optional enums, `featuredEditionSlug` relation/reference, stripped password hint, and zero `# ---` decorative banners.

- [ ] **Step 1: Write failing schema parity & hygiene tests in `tests/cms-schema-parity.test.ts`**

Use `node:test`, `node:assert/strict`, `node:fs`, and `js-yaml` (resolved via `createRequire` from `gray-matter`, same pattern as repo scripts) to assert:
1. Both `public/admin/config.yml` and `.pages.yml` parse without error, contain `0` occurrences of `\u2014`, `\u2013`, or `axiazone`, and `config.yml` contains `0` lines matching `/^\s*#\s*---/`.
2. `pages` in both configs includes `friends` pointing to `src/content/spec/friends.mdx`.
3. `.pages.yml` `editions` includes `surfaceTint`, `heroMobileImage`, `heroPosition`, `tbaNotes`, `mascot`, `news`, `guests`, `rundown`, `tickets`, `registrations`, `floorMap`, `tenants`, `merch`, `access` (with `mapsEmbedUrl`), `partners`, and `faq`; `config.yml` `editions.access` includes `mapsEmbedUrl`.
4. `settings_profile_sponsor` in both configs defines `sponsor.methods` and `sponsor.sponsors`.
5. In `config.yml`, `posts.body` and `pages.friends.body` include `"mdx-badge"`, `"mdx-steps"`, `"mdx-timeline"`, `"mdx-tab-group"` in `editor_components`, while `editions.body`, `events.body`, `dynamic.body`, `projects.body`, `performers.body`, `wiki.body`, `pages.about.body`, and `pages.guestbook.body` explicitly declare `editor_components` WITHOUT any `mdx-*` IDs, and every `body` field sets `required: false`.
6. `dynamic.published` preserves time (`time_format: "HH:mm:ss"` in `config.yml`; `options.time === true` and `view.primary === "published"` in `.pages.yml`), `posts.lang` and `projects.lang` default to `""`, optional enum selects (`editions.region`, `editions.eventType`, `events.region`, `events.eventType`, `performers.category`) include value `""`, and `settings_event_portal.featuredEditionSlug` uses `widget: "relation"` (`collection: "editions"`, `required: false`) in `config.yml` and `type: "reference"` in `.pages.yml`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/cms-schema-parity.test.ts`
Expected: FAIL on missing `friends` entry, missing `.pages.yml` `editions` modules, `axiazone` leak, and missing `mdx-*` scoping.

- [ ] **Step 3: Update `public/admin/config.yml` and `.pages.yml` to full spec parity**

Apply all Section 5.2 #9 and Section 6 #1-#7 config changes from `docs/superpowers/specs/2026-12-06-cms-overhaul-design.md` without nesting any existing top-level YAML field inside `widget: object`. Add actionable hints naming the 7 bundled Iconify sets (`fa7-brands`, `fa7-solid`, `fa7-regular`, `material-symbols`, `mingcute`, `mdi`, `simple-icons`) on every `icon` field, `public/gallery/<id>/` on `gallery.albums[].id`, focal percentages on `heroPosition`, and sync rules on `syncToCalendar` / `majorEvent` / `ticketing.mode`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx tsx --test tests/cms-schema-parity.test.ts`
Expected: PASS (`0` failures).

- [ ] **Step 5: Commit**

```bash
git add public/admin/config.yml .pages.yml tests/cms-schema-parity.test.ts
git commit -m "feat(cms): align Sveltia and Pages CMS schemas and strip config slop"
```

---

### Task 2: Sponsor Config Wiring, Edition `mapsEmbedUrl`, Honest Copy & `.mdx` CLI

**Files:**
- Modify: `src/data/settings/profile-sponsor.json`
- Modify: `src/config/sponsorConfig.ts`
- Modify: `src/pages/events/[slug].astro:791-860`
- Modify: `src/content/spec/friends.mdx`
- Modify: `src/content/projects/axia-zone-wiki.md`
- Modify: `src/content/dynamic/2026-11-26-welcome.md`
- Modify: `scripts/new-post.js`
- Test: `tests/cms-schema-parity.test.ts`

**Interfaces:**
- Consumes: `SponsorConfig` (`src/types/sponsorConfig.ts`), `editions.access.mapsEmbedUrl` (`src/content.config.ts:772`).
- Produces: `sponsorConfig.methods` & `sponsorConfig.sponsors` backed by `profile-sponsor.json`; `#access` map iframe in `src/pages/events/[slug].astro`; static Bahasa Indonesia `friends.mdx` (zero `export const site`), `axia-zone-wiki.md`, and `2026-11-26-welcome.md`; `pnpm new-post` outputting `.mdx` with JSON-escaped YAML `title`.

- [ ] **Step 1: Extend `tests/cms-schema-parity.test.ts` with failing tests (including Review Focus #4)**

Add assertions checking:
1. `src/data/settings/profile-sponsor.json` contains `sponsor.methods` (`Array`) and `sponsor.sponsors` (`Array`), and `src/config/sponsorConfig.ts` maps both from `profileSponsorSettings.sponsor`.
2. `src/content/spec/friends.mdx`, `src/content/projects/axia-zone-wiki.md`, and `src/content/dynamic/2026-11-26-welcome.md` contain `0` matches for `/lorem ipsum/i`, `/export const site/`, or `\u2014`.
3. `src/pages/events/[slug].astro` includes `d.access.mapsEmbedUrl` in both the `#access` non-empty condition and an `<iframe` embed.
4. **Review Focus #4:** Running `node scripts/new-post.js "Liputan: Axia Stage 2026"` against a temp cleanup slug (e.g. `_test-liputan-colon` deleted in `finally`, or testing extracted `buildNewPostFile(rawArg, dateStr)`) produces a `.mdx` path, quotes `title: "Liputan: Axia Stage 2026"` so `gray-matter` parses `data.title === "Liputan: Axia Stage 2026"`, sets `lang: ""`, and omits `slug:`.

- [ ] **Step 2: Run test to verify new assertions fail**

Run: `npx tsx --test tests/cms-schema-parity.test.ts`
Expected: FAIL on `Lorem ipsum`, `export const site`, missing `sponsor.methods`, missing `mapsEmbedUrl` render, and `.md` unquoted `new-post.js`.

- [ ] **Step 3: Implement sponsor wiring, `#access` map embed, Bahasa Indonesia copy, and `scripts/new-post.js`**

1. Add `"methods": []` and `"sponsors": []` to `src/data/settings/profile-sponsor.json` and wire `methods: profileSponsorSettings.sponsor.methods ?? []`, `sponsors: profileSponsorSettings.sponsor.sponsors ?? []` in `src/config/sponsorConfig.ts`.
2. In `src/pages/events/[slug].astro:807`, update condition to `(d.access.address || d.access.mapsUrl || d.access.mapsEmbedUrl || d.access.transportTips.length > 0 || d.access.rules.length > 0)` and render a responsive `aspect-video` `<iframe src={d.access.mapsEmbedUrl} title={`Map for ${d.venue}`} width="800" height="450" loading="lazy" referrerpolicy="no-referrer-when-downgrade" class="w-full h-full border-0 rounded-xl" />` when `d.access.mapsEmbedUrl.startsWith("https://")`.
3. Rewrite `src/content/spec/friends.mdx` (static Bahasa Indonesia info card with real `Axia Zone ID`, `https://axia.zone.id/`, `@wibu_baleendah`, `@hayu_utaodo`, zero `export const`), `src/content/projects/axia-zone-wiki.md` (`title: "Axia Zone ID Event & Performer Wiki"`), and `src/content/dynamic/2026-11-26-welcome.md` with honest Bahasa Indonesia copy and zero `\u2014`.
4. Update `scripts/new-post.js`: export `buildNewPostSpec(rawArg: string, dateStr?: string)` (invoked when run as CLI entrypoint), normalize Chinese segments, append `.mdx` when no `.md`/`.mdx` extension is given **before** computing `fullPath`, quote `title: ${JSON.stringify(rawTitle)}`, set `lang: ""`, `useRandomCover: false`, `pinned: false`, `comment: true`, and omit `slug:`.

- [ ] **Step 4: Run tests and type-check**

Run: `npx tsx --test tests/cms-schema-parity.test.ts ; if ($LASTEXITCODE -eq 0) { $env:npm_config_manage_package_manager_versions='false'; pnpm.cmd type-check }`
Expected: PASS and `0` TypeScript errors.

- [ ] **Step 5: Commit**

```bash
git add src/data/settings/profile-sponsor.json src/config/sponsorConfig.ts "src/pages/events/[slug].astro" src/content/spec/friends.mdx src/content/projects/axia-zone-wiki.md src/content/dynamic/2026-11-26-welcome.md scripts/new-post.js tests/cms-schema-parity.test.ts
git commit -m "feat(content): wire sponsor settings, access map embed, honest copy, and mdx new-post"
```

---

### Task 3: Pipeline Exclusions, Layout Guards, Legacy `/__studio/` Retirement & `/admin-preview/context.json`

**Files:**
- Modify: `astro.config.mjs:55-65,246-306,377-382`
- Modify: `package.json:10-15`
- Modify: `start-studio.bat:17-25`
- Delete: `studio/vite-studio-plugin.ts` and `studio/client/*`
- Modify: `src/pages/robots.txt.ts`
- Modify: `scripts/check-internal-links.ts:65-73`
- Modify: `src/layouts/Layout.astro:50-85,140-165,555-560,665-671`
- Modify: `src/layouts/MainGridLayout.astro:28-85`
- Modify: `src/layouts/EventPortalLayout.astro:170-206`
- Modify: `src/components/features/AxiaPasswordGate.astro:121-127`
- Create: `src/types/adminPreview.ts`
- Create: `src/pages/admin-preview/context.json.ts`
- Test: `tests/admin-preview-main.test.ts`

**Interfaces:**
- Produces in `src/types/adminPreview.ts`:
  - `export interface AdminPreviewContext` (exact fields from Spec Section 4.2: `generatedAt`, `bundledIconSets`, `assetMap`, `performers`, `wiki`, `events`, `editions`, `posts`, `galleryAlbums`)
  - `export interface AxiaPreviewUpdateMessage` (`type: "axia:preview:update"`, `requestId: number`, `collection: string`, `fileName: string`, `slug: string`, `theme: "light" | "dark"`, `hue: number`, `inspectMode: boolean`, `data: Record<string, unknown>`, `renderedBodyHtml: string`, `assetUrls: Record<string, string>`)
  - `export interface AxiaPreviewReadyMessage { type: "axia:preview:ready"; shell: string }`
  - `export interface AxiaPreviewFocusFieldMessage { type: "axia:preview:focus-field"; fieldPath: string }`
- Produces on `MainGridLayout.astro` & `Layout.astro`: optional `previewAsHome?: boolean` prop.
- Produces static endpoint: `GET /admin-preview/context.json` (`prerender = true`).

- [ ] **Step 1: Write failing pipeline & `context.json` tests in `tests/admin-preview-main.test.ts`**

Assert via `node:test`:
1. `package.json` `"studio"` equals `"astro dev --open /admin/"`, `start-studio.bat` references `/admin/`, `studio/vite-studio-plugin.ts` does not exist, and `astro.config.mjs` excludes `/admin-preview/` in `sitemap` + redirects `/__studio` to `/admin/`.
2. `src/pages/robots.txt.ts` includes `Disallow: /admin-preview/` and `scripts/check-internal-links.ts` skips `/admin-preview` in `resolveDistTarget`.
3. `Layout.astro`, `MainGridLayout.astro`, `EventPortalLayout.astro`, and `AxiaPasswordGate.astro` guard `isAdminPreview` (`Astro.url.pathname.startsWith("/admin-preview/")`), accept `previewAsHome?: boolean`, gate `isGeneratedOg` with `!isAdminPreview`, and omit `/__studio/bridge.js`.
4. `src/pages/admin-preview/context.json.ts` exports `prerender = true` and `GET: APIRoute`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/admin-preview-main.test.ts`
Expected: FAIL on legacy `/__studio/`, missing exclusions, and missing `context.json.ts`.

- [ ] **Step 3: Implement exclusions, layout guards, `/__studio/` retirement, `adminPreview.ts`, and `context.json.ts`**

1. Delete `studio/` (`Remove-Item -Recurse -Force studio`). In `astro.config.mjs`, replace `axiaStudioPlugin()` with an inline `axiaAdminRedirectPlugin()` Vite `configureServer` middleware returning `302 Location: /admin/` for `/__studio` and `/__studio/*`, and add `if (pathname.startsWith("/admin-preview/")) return false;` to `sitemap.filter`.
2. Update `package.json` (`"studio": "astro dev --open /admin/"`), `start-studio.bat`, `src/pages/robots.txt.ts` (`Disallow: /admin-preview/`), and `scripts/check-internal-links.ts` (`normalizedPosix === "/admin-preview" || normalizedPosix.startsWith("/admin-preview/")`).
3. Update `Layout.astro` (`previewAsHome?: boolean`, `const isAdminPreview = Astro.url.pathname.startsWith("/admin-preview/")`, `const isHomePageCheck = Boolean(previewAsHome) || isHomePage(Astro.url.pathname)`, `!isAdminPreview` around `AxiaLoadingScreen`, `AxiaPasswordGate`, homepage `@graph` JSON-LD, analytics, and `isGeneratedOg`, plus synchronous `?theme=dark|light` boot check and removal of `/__studio/bridge.js`), `MainGridLayout.astro` (forward `previewAsHome`), `EventPortalLayout.astro` (`!isAdminPreview` around `AxiaLoadingScreen`, `AxiaPasswordGate`, analytics + `?theme=dark|light` boot sync), and `AxiaPasswordGate.astro`.
4. Create `src/types/adminPreview.ts` (explicitly typed for `--isolatedDeclarations`) and `src/pages/admin-preview/context.json.ts` querying `getCollection` across `performers`, `wiki`, `events`, `editions`, `posts`, `scanAlbumPhotos` for `gallery.json`, `extractWikiLinkTargetsFromBody` (`src/utils/wiki-utils.ts`) for `bodyTargets`, and `import.meta.glob("/src/assets/images/**/*", { eager: true })` for `assetMap`.

- [ ] **Step 4: Run tests and `pnpm type-check`**

Run: `npx tsx --test tests/admin-preview-main.test.ts ; if ($LASTEXITCODE -eq 0) { $env:npm_config_manage_package_manager_versions='false'; pnpm.cmd type-check }`
Expected: PASS and `0` TypeScript errors.

- [ ] **Step 5: Commit**

```bash
git add -A astro.config.mjs package.json start-studio.bat studio src/pages/robots.txt.ts scripts/check-internal-links.ts src/layouts/Layout.astro src/layouts/MainGridLayout.astro src/layouts/EventPortalLayout.astro src/components/features/AxiaPasswordGate.astro src/types/adminPreview.ts src/pages/admin-preview/context.json.ts tests/admin-preview-main.test.ts
git commit -m "feat(preview): add admin-preview context endpoint, layout guards, and studio redirect"
```

---

### Task 4: `MainGridLayout` 1:1 Preview Shells (9 Routes) & Sanitized `postMessage` Client

**Files:**
- Create: `src/styles/admin-preview-prose.css`
- Create: `src/scripts/admin-preview-main.ts`
- Create: `src/pages/admin-preview/post.astro`
- Create: `src/pages/admin-preview/event.astro`
- Create: `src/pages/admin-preview/wiki.astro`
- Create: `src/pages/admin-preview/performer.astro`
- Create: `src/pages/admin-preview/dynamic.astro`
- Create: `src/pages/admin-preview/project.astro`
- Create: `src/pages/admin-preview/spec.astro`
- Create: `src/pages/admin-preview/settings-home.astro`
- Create: `src/pages/admin-preview/directory.astro`
- Modify: `tests/admin-preview-main.test.ts`

**Interfaces:**
- Consumes: `AdminPreviewContext`, `AxiaPreviewUpdateMessage`, `AxiaPreviewReadyMessage`, `AxiaPreviewFocusFieldMessage` from `src/types/adminPreview.ts`.
- Produces in `src/scripts/admin-preview-main.ts`:
  - `export function resolvePreviewAssetUrl(rawPath: string, assetUrls: Record<string, string>, assetMap: Record<string, string>): string`
  - `export function scrubPreviewHtmlFragment(rawHtml: string, doc: Document): DocumentFragment`
  - `export function computeBacklinksFromContext(ctx: AdminPreviewContext, targetCollection: "wiki" | "performers", slug: string): Array<{ title: string; href: string; typeLabel: string }>`
  - `export function initMainAdminPreview(shell: string): void`

- [ ] **Step 1: Add failing unit tests for asset resolution, HTML scrubbing & shell invariants (Review Focus #2 & #3)**

Extend `tests/admin-preview-main.test.ts` to verify:
1. **Review Focus #2:** `resolvePreviewAssetUrl` resolves `blob:` overrides from `assetUrls` first, maps `"assets/images/axia-avatar.webp"` and `"/src/assets/images/axia-avatar.webp"` via `assetMap`, and returns `"/uploads/new-banner.webp"` verbatim (never `"/uploads/_thumbs/..."`).
2. **Review Focus #3:** `scrubPreviewHtmlFragment` (tested with a lightweight DOM or `parse5`/mock `Document` or verifying pure `isAllowedPreviewUrl` + tag/attr allowlist helpers exported from `admin-preview-main.ts`) rejects `<script>`, `<object>`, `onerror`, `javascript:alert(1)`, `data:text/html,...`, and `<iframe src="https://evil.example">`, while preserving `<spoiler>`, `.callout[data-callout]`, `.card-wiki-link`, `<svg>`, and `<iframe src="https://www.youtube-nocookie.com/embed/abc">`.
3. Every one of the 9 `.astro` shell files includes `<meta slot="head" name="robots" content="noindex, nofollow" />`, `data-pagefind-ignore="all"`, zero `data-pagefind-body`, zero empty `src=""`, `postSlug="preview"` ONLY on `post.astro`, and `previewAsHome={true}` on `settings-home.astro`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/admin-preview-main.test.ts`
Expected: FAIL because `admin-preview-main.ts` and the 9 `.astro` shells do not exist yet.

- [ ] **Step 3: Implement `admin-preview-prose.css`, `admin-preview-main.ts`, and the 9 `MainGridLayout` `.astro` shells**

1. Create `src/styles/admin-preview-prose.css` with unscoped styles matching `Steps.astro`, `StepItem.astro`, `Timeline.astro`, `TimelineItem.astro`, `TabGroup.svelte`, and `[data-preview-field]` inspect-mode outline + subtle badge on hover/`Alt`.
2. Implement `src/scripts/admin-preview-main.ts`: fetch & cache `/admin-preview/context.json`, enforce `if (event.origin !== window.location.origin) return;`, send `{ type: "axia:preview:ready", shell }`, prevent Swup link navigation on `<a href>` (except `#hash`), dispatch `{ type: "axia:preview:focus-field", fieldPath }` when `inspectMode || e.altKey`, toggle `.dark` + `data-theme="one-dark-pro|one-light"` + `--hue`, and hydrate DOM regions (`textContent` / `createElement` for all metadata, `scrubPreviewHtmlFragment` for `.markdown-content`) across `post`, `event` (with Asia/Jakarta `H-X` countdown & performer lineup cards), `wiki` (`WikiInfobox` + `WikiBacklinks`), `performer` (`WikiInfobox` + `Upcoming`/`Past` appearances from `events` & `editions` + `WikiBacklinks`), `dynamic`, `project`, `spec` (`about`, `guestbook`, and `friends` directory + prose), `settings-home` (wallpaper, title/subtitle, dim, waves, navbar, profile, announcement, music, schedule/spotlight toggles, plus live Sponsor methods/supporters card when `fileName === "settings_profile_sponsor"`), and `directory` (`friends`, `booknav`, `gallery` with `galleryAlbums` counts).
3. Create all 9 static `.astro` shells in `src/pages/admin-preview/` matching Spec Section 4.1.

- [ ] **Step 4: Run tests and `pnpm type-check`**

Run: `npx tsx --test tests/admin-preview-main.test.ts ; if ($LASTEXITCODE -eq 0) { $env:npm_config_manage_package_manager_versions='false'; pnpm.cmd type-check }`
Expected: PASS and `0` TypeScript errors.

- [ ] **Step 5: Commit**

```bash
git add src/styles/admin-preview-prose.css src/scripts/admin-preview-main.ts src/pages/admin-preview/post.astro src/pages/admin-preview/event.astro src/pages/admin-preview/wiki.astro src/pages/admin-preview/performer.astro src/pages/admin-preview/dynamic.astro src/pages/admin-preview/project.astro src/pages/admin-preview/spec.astro src/pages/admin-preview/settings-home.astro src/pages/admin-preview/directory.astro tests/admin-preview-main.test.ts
git commit -m "feat(preview): add MainGridLayout 1:1 preview shells and postMessage hydrator"
```

---

### Task 5: Standalone `EventPortalLayout` Preview Shells (`edition.astro` & `event-portal.astro`)

**Files:**
- Create: `src/pages/admin-preview/edition.astro`
- Create: `src/pages/admin-preview/event-portal.astro`
- Create: `tests/admin-preview-portal.test.ts`

**Interfaces:**
- Consumes: `EventPortalLayout.astro`, `event-portal.css`, `@rehype-callouts-theme`.
- Produces: Static `noindex` `EventPortalLayout` preview shells `/admin-preview/edition/` (with `data-preview-field` markers for hero and all 12 microsite modules `#registration`, `#lineup`, `#floormap`, `#mascot`, `#rundown`, `#tickets`, `#tenants`, `#merch`, `#news`, `#access`, `#partners`, `#faq`, plus optional Markdown body and footer) and `/admin-preview/event-portal/` (featured edition hero, announcements, `#concept` mascot, socials, footer).

- [ ] **Step 1: Write failing shell anatomy tests in `tests/admin-preview-portal.test.ts`**

Verify via `node:test`:
1. Both `edition.astro` and `event-portal.astro` use `EventPortalLayout`, include `<meta slot="head" name="robots" content="noindex, nofollow" />`, `data-pagefind-ignore="all"`, zero `data-pagefind-body`, and zero empty `src=""` attributes.
2. `edition.astro` defines mount containers in exact Spec Section 4.1 order for `#registration`, `#lineup`, `#floormap`, `#mascot`, `#rundown`, `#tickets`, `#tenants`, `#merch`, `#news`, `#access`, `#partners`, and `#faq`, each tagged with `data-preview-field`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/admin-preview-portal.test.ts`
Expected: FAIL because `edition.astro` and `event-portal.astro` do not exist yet.

- [ ] **Step 3: Create `src/pages/admin-preview/edition.astro` and `src/pages/admin-preview/event-portal.astro`**

Build both shells on `EventPortalLayout.astro`, importing `@rehype-callouts-theme` and including unscoped prose/inspect styles, with clean placeholder `href="#"` links and hidden `<img>` mounts awaiting `admin-preview-portal.ts`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx tsx --test tests/admin-preview-portal.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/pages/admin-preview/edition.astro src/pages/admin-preview/event-portal.astro tests/admin-preview-portal.test.ts
git commit -m "feat(preview): add EventPortalLayout static shells for editions and portal"
```

---

### Task 6: All-12-Modules Edition & Portal Live Hydrator (`src/scripts/admin-preview-portal.ts`)

**Files:**
- Create: `src/scripts/admin-preview-portal.ts`
- Modify: `src/pages/admin-preview/edition.astro` (wire `<script>` import if stubbed in Task 5)
- Modify: `src/pages/admin-preview/event-portal.astro` (wire `<script>` import if stubbed in Task 5)
- Modify: `tests/admin-preview-portal.test.ts`

**Interfaces:**
- Consumes: `AxiaPreviewUpdateMessage` contract (`type: "axia:preview:update"`, strict `window.location.origin`), `/admin-preview/context.json`.
- Produces in `src/scripts/admin-preview-portal.ts`:
  - `export function computeReadableOnColor(hex: string): "#090d1a" | "#ffffff"`
  - `export function hasEditionAccessContent(access: Record<string, unknown>): boolean`
  - `export function isAllowedEmbedUrl(rawUrl: string): boolean`
  - `export function initPortalAdminPreview(shell: "edition" | "event-portal"): void`

- [ ] **Step 1: Add failing unit tests for Edition theme, `#access` gate, embed allowlist & `.ep-anim-ready` classes (Review Focus #3 & #5)**

Extend `tests/admin-preview-portal.test.ts` to assert:
1. **Review Focus #5:** `computeReadableOnColor("#38bdf8")` returns `"#090d1a"` (dark ink on bright cyan) and `computeReadableOnColor("#0c6fc4")` returns `"#ffffff"`; `hasEditionAccessContent({ mapsEmbedUrl: "https://www.google.com/maps/embed?pb=123" })` returns `true` even when `address`, `mapsUrl`, `transportTips`, and `rules` are empty.
2. **Review Focus #3:** `isAllowedEmbedUrl` accepts `https://www.youtube-nocookie.com/embed/...` and `https://www.google.com/maps/embed...`, and rejects `javascript:alert(1)` and `https://evil.example/embed`.
3. `admin-preview-portal.ts` sets `--ep-accent` (never `--ep-primary`), `--ep-on-accent`, `--ep-secondary`, `--ep-on-secondary`, `--ep-custom-bg`, `data-ep-theme`, `.ep-hero-shown`, and `.is-shown.is-settled`, and checks `event.origin !== window.location.origin`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/admin-preview-portal.test.ts`
Expected: FAIL because `admin-preview-portal.ts` does not exist yet.

- [ ] **Step 3: Implement `src/scripts/admin-preview-portal.ts` and wire into `edition.astro` & `event-portal.astro`**

Implement complete, instant DOM hydration for:
- `PortalHeader` top-5 active jump links (`["registration","lineup","floormap","rundown","tickets","mascot","tenants","merch","news","access","partners","faq"]`) and `headerBrandDisplay`.
- `PortalFullscreenHero` (`split` vs `centerpiece`, `fullbleed` vs `render` vs `medallion`, `heroPosition`, `heroTitleDisplay`, `illustratorCredit`, `.ep-highlight-ribbon`, `.ep-hero-shown`).
- All 12 Edition modules with `EditionTbaCard` fallback using `tbaNotes.<key>`, interactive floor-map hall tabs, rundown day/stage filter pills, tenant search/category filter, merged `guests[]` + `wikiLineup[]` hydrated from `context.json.performers`, `#access` `mapsEmbedUrl` iframe, `#faq` `<details class="ep-faq-item">`, receiver-side HTML allowlist scrubbing on `.markdown-content`, and `event-portal` landing hydration (`featuredEditionSlug` lookup from `context.json.editions`).

- [ ] **Step 4: Run tests and `pnpm type-check`**

Run: `npx tsx --test tests/admin-preview-portal.test.ts ; if ($LASTEXITCODE -eq 0) { $env:npm_config_manage_package_manager_versions='false'; pnpm.cmd type-check }`
Expected: PASS and `0` TypeScript errors.

- [ ] **Step 5: Commit**

```bash
git add src/scripts/admin-preview-portal.ts src/pages/admin-preview/edition.astro src/pages/admin-preview/event-portal.astro tests/admin-preview-portal.test.ts
git commit -m "feat(preview): implement 12-module Edition and Event Portal live hydrator"
```

---

### Task 7: WCAG 2.x AA Contrast Overhaul, Container Queries, `defer` Bootstrap & `studio-prose.js`

**Files:**
- Modify: `public/admin/index.html`
- Modify: `public/admin/wp-theme.css`
- Modify: `public/admin/wp-preview.css`
- Create: `public/admin/studio-prose.js`
- Create: `tests/studio-wcag-ux.test.ts`

**Interfaces:**
- Produces on `window.AxiaStudioProse` (`public/admin/studio-prose.js`):
  - `loadPreviewContext(): Promise<Record<string, unknown>>`
  - `resolvePreviewAssetUrl(rawPath: string, getAsset?: (p: string) => unknown, ctx?: Record<string, unknown>): string`
  - `renderFireflyProseSync(rawBody: string, opts: { getAsset?: (p: string) => unknown; ctx?: Record<string, unknown> }): { html: string; hasMermaid: boolean }`
  - `renderFireflyProseAsync(rawBody: string, opts: { getAsset?: (p: string) => unknown; ctx?: Record<string, unknown> }): Promise<string>`
  - `registerStudioEditorComponents(cms: unknown): void`

- [ ] **Step 1: Write failing WCAG contrast, script `defer` & `studio-prose.js` tests (Review Focus #1 & #2)**

Create `tests/studio-wcag-ux.test.ts` verifying:
1. Running `contrast-check.py` (or the exact WCAG 2.x relative luminance formula in `antislop-human` verified against `contrast-check.py --selftest`) across all 33 previously failing pairs + sidebar focus ring in `public/admin/wp-theme.css` and `public/admin/wp-preview.css` passes `>= 4.5:1` (text) and `>= 3.0:1` (UI boundaries), `--sui-focus-ring-offset` is `2px`, `--sui-primary-accent-color-light` (light) is `#0369a1`, `--axia-pill-active-bg` (dark) is `#0369a1`, coarse-pointer rules enforce `44px` (zero `38px` min-heights), and `.axia-brand-dot` is removed.
2. Every `<script src=...>` tag in `public/admin/index.html` carries `defer`, keeping inline `window.CMS_MANUAL_INIT = true;` first.
3. **Review Focus #1:** Evaluating `studio-prose.js` (`renderFireflyProseSync`) preserves `` `[[performers/hana-minase]]` `` and `` `<Badge type="tip">x</Badge>` `` verbatim inside `<code>...</code>`, while transforming standalone `[[performers/hana-minase]]` into `.card-wiki-link` populated from `ctx.performers["hana-minase"]`, `> [!NOTE] Jadwal Baru` into `.callout[data-callout="note"]` with custom title `Jadwal Baru`, `[grid]` with 3 images into `md:grid-cols-3`, and `renderFireflyProseAsync` re-sanitizing `mermaid.render()` SVG output via `DOMPurify.sanitize(..., { USE_PROFILES: { svg: true, svgFilters: true } })`.
4. **Review Focus #2:** `resolvePreviewAssetUrl` maps `blob:` via `getAsset`, `assets/images/...` via `ctx.assetMap`, and `/uploads/...` directly without `_thumbs`.
5. `registerStudioEditorComponents` registers `wiki-link-card` (matching bare and prefixed slugs), `callout` (`/m` + custom title), `spoiler`, `image-grid` (no dead `Columns` field), `github-card`, `youtube-embed` (order-independent `fromBlock`, zero `frameborder="0"`, `aspect-video`), `mermaid-diagram`, plus `mdx-badge`, `mdx-steps`, `mdx-timeline`, `mdx-tab-group`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/studio-wcag-ux.test.ts`
Expected: FAIL on 33 contrast pairs, `38px` tap targets, missing `defer`, and missing `studio-prose.js`.

- [ ] **Step 3: Update `index.html`, `wp-theme.css`, `wp-preview.css`, and create `public/admin/studio-prose.js`**

1. Update `public/admin/index.html` to load `@sveltia/cms@5.0.2`, `marked`, `dompurify`, `katex`, `mermaid`, `./studio-prose.js`, `./studio-preview.js`, `./studio-tools.js`, and `./wp-editor.js` with `defer`.
2. Update `public/admin/wp-theme.css` and `public/admin/wp-preview.css` with all Spec Section 3 WCAG token fixes, `container: editor-pane / inline-size` & `container: preview-pane / inline-size` `@container` queries, `>= 44x44px` coarse-pointer targets + `font-size: max(1rem, 1em)` inputs + `scroll-padding-top`/`bottom`, native `dialog.axia-dialog` + `[popover]` + `data-axia-sec-start::before` + `[data-axia-focus-mode="essentials"]` rules, `cursor: pointer` base affordances, and `forced-colors` `::after` tab indicators.
3. Implement `public/admin/studio-prose.js` with code-first masking (`@@AXIA_CODE_N@@`), parent-side Mermaid + DOMPurify SVG sanitization (`iframe` `src` hook restricted to YouTube/Maps), empty-body honesty, and all 11 editor components.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx tsx --test tests/studio-wcag-ux.test.ts`
Expected: PASS (`0` contrast failures, `0` prose/component failures).

- [ ] **Step 5: Commit**

```bash
git add public/admin/index.html public/admin/wp-theme.css public/admin/wp-preview.css public/admin/studio-prose.js tests/studio-wcag-ux.test.ts
git commit -m "feat(studio): fix all 33 WCAG contrast failures and build studio-prose engine"
```

---

### Task 8: Multi-Viewport 1:1 Preview Stage Dock & External Studio Productivity Suite

**Files:**
- Create: `public/admin/studio-preview.js`
- Create: `public/admin/studio-tools.js`
- Modify: `public/admin/wp-editor.js`
- Modify: `tests/studio-wcag-ux.test.ts`

**Interfaces:**
- Consumes: `window.AxiaStudioProse` (`studio-prose.js`), `/admin-preview/<shell>/?theme=light|dark`, `AxiaPreviewUpdateMessage` / `AxiaPreviewReadyMessage` / `AxiaPreviewFocusFieldMessage`.
- Produces:
  - `window.AxiaStudioPreview.registerAllPreviewTemplates(cms: unknown): void` (`studio-preview.js`)
  - `window.AxiaStudioTools.initStudioProductivitySuite(): void` & `window.AxiaStudioTools.focusEditorField(fieldPath: string): void` (`studio-tools.js`)
  - Clean ~80-line bootstrap in `public/admin/wp-editor.js` calling `cms.init()`.

- [ ] **Step 1: Add failing tests for Preview Stage Dock, Studio Tools & zero-slop hygiene in `tests/studio-wcag-ux.test.ts`**

Add assertions checking:
1. `studio-preview.js` maps all 7 folder collections (`editions`, `events`, `performers`, `wiki`, `posts`, `dynamic`, `projects`) and all 11 file entries (`about`, `guestbook`, `friends`, and all 8 `settings_*` files) to their exact `/admin-preview/<shell>/?theme=` route, uses `window.location.origin` (never `"*"`) for `postMessage`, implements `1:1 Live View` / `Focus Card` / `Published Site` tabs (`role="tablist"`, roving `tabindex`, no `aria-controls`), `Fit` / `1280` / `820` / `390` viewports, `Inspect` Click-to-Focus toggle, and explicit `R-27` loading/timeout/unpublished states.
2. `studio-tools.js` mounts `.axia-studio-dock` on `fieldsParent.parentElement` (never `fieldsParent.insertBefore(..., firstField)` inside `.fields`), sets `data-axia-sec-start` on `[data-key-path]`, unwraps both `/collections/settings/entries/` and `/collections/pages/entries/` in `detectEditorKey()`, covers all 18 targets in `SECTION_MAPS`, scopes Expand/Collapse All outside `.sui.text-editor`, implements `Essentials` vs `All Fields` (auto-revealing enabled `editions.sections.<key>` modules), non-destructive Starter Presets (zero `Lorem ipsum`), native `<dialog closedby="any">` + Safari `closedBy` fallback for `Ctrl+K` Command Palette, `[[Wiki Link]]` modal, Iconify Picker (restricted to the 7 bundled sets + URL auto-detect), Focal Point Picker, and Readiness Assistant (`\u2014` detector + `@components/firefly-mdx` import guard).
3. Zero `\u2014` or `\u2013` characters and zero decorative separator comments exist across `public/admin/*.{html,css,js}`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/studio-wcag-ux.test.ts`
Expected: FAIL because `studio-preview.js` and `studio-tools.js` do not exist and `wp-editor.js` still holds the legacy 2,640-line monolith.

- [ ] **Step 3: Implement `studio-preview.js`, `studio-tools.js`, and slim `wp-editor.js`**

1. Build `public/admin/studio-preview.js` implementing `PreviewStageDock` with `axia:preview:ready` handshake, `requestId`-guarded `axia:preview:update` streaming (`~16ms` scalar / `90ms` prose debounce), `axia:preview:focus-field` forwarding to `window.AxiaStudioTools.focusEditorField(fieldPath)`, viewport switcher, theme sync, `Focus Card`, `Published Site` (with unsaved-draft empty state), and 6s load-error recovery.
2. Build `public/admin/studio-tools.js` implementing `.axia-studio-dock`, `Ctrl+K` Command Palette, `Alt+J` roving-tabindex Jumpbar, `Essentials` / `All Fields` Quick Focus, honest Bahasa/ACG Starter Presets, `[[Wiki Link]]` Search & Insert Modal, Iconify Visual Preset Picker + URL auto-infer, Hero/Banner Focal Point Picker, Contextual Preset Chips, and Live Readiness & Em-Dash / MDX Import Assistant, plus `<p id="axia-studio-live-status" role="status" aria-live="polite" class="sr-only">`.
3. Replace `public/admin/wp-editor.js` with a clean ~80-line orchestrator wiring `AxiaStudioProse`, `AxiaStudioPreview`, `AxiaStudioTools`, and `cms.init()`.

- [ ] **Step 4: Run tests and full verification checks**

Run: `npx tsx --test tests/studio-wcag-ux.test.ts`
Expected: PASS (`0` failures).

- [ ] **Step 5: Commit**

```bash
git add public/admin/studio-preview.js public/admin/studio-tools.js public/admin/wp-editor.js tests/studio-wcag-ux.test.ts
git commit -m "feat(studio): add 1:1 preview stage dock and external productivity suite"
```

---

## Final Integration Verification Gate (Coordinator / Verifier Post-Merge)

After landing all 4 parallel worker branches cleanly:

- [ ] **Step 1: Run all Node unit/schema/WCAG suites**
  Run: `npx tsx --test tests/cms-schema-parity.test.ts tests/admin-preview-main.test.ts tests/admin-preview-portal.test.ts tests/studio-wcag-ux.test.ts`
  Expected: All 4 suites PASS with `0` failures.
- [ ] **Step 2: Run Biome, TypeScript `--isolatedDeclarations`, and Astro diagnostics**
  Run: `$env:npm_config_manage_package_manager_versions='false'; pnpm.cmd format ; pnpm.cmd lint ; pnpm.cmd type-check ; pnpm.cmd check`
  Expected: `0` errors across all four commands.
- [ ] **Step 3: Run full production build & internal link checker**
  Run: `$env:npm_config_manage_package_manager_versions='false'; pnpm.cmd build ; pnpm.cmd check:links`
  Expected: `dist/admin-preview/context.json` and all 11 `dist/admin-preview/*/index.html` shells generated, `0` `/admin-preview/` URLs in `dist/sitemap-*.xml`, `0` `/admin-preview/` results in Pagefind, and `pnpm check:links` exits `0`.
- [ ] **Step 4: Run Antislop `R-35` interactive click-through & `Delivery Gate`**
  Verify in headless/live Chromium against `pnpm preview` (`http://127.0.0.1:4336/admin/` and `/admin-preview/*`): click through `1:1 Live View` / `Focus Card` / `Published Site` tabs, `Fit`/`1280`/`820`/`390` viewports, Light & Dark modes, `postMessage` live draft updates (including all 12 Edition modules, `[[Wiki Link]]` cards, and `blob:`/assetMap images), Click-to-Focus Field, `Ctrl+K` Command Palette, `Alt+J` Jumpbar, `Essentials` / `All Fields`, `[[Wiki Link]]` modal, Iconify Picker, Focal Point Picker, and Readiness Assistant with `0` console errors.
