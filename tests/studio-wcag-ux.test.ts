import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";

const ROOT = process.cwd();
const ADMIN_DIR = path.join(ROOT, "public", "admin");

function parseHexColor(hex: string): [number, number, number] {
	const cleaned = hex.trim().replace(/^#/, "");
	const expanded =
		cleaned.length === 3
			? cleaned
					.split("")
					.map((ch) => ch + ch)
					.join("")
			: cleaned;
	assert.match(expanded, /^[0-9a-fA-F]{6}$/, `Expected hex color, got ${hex}`);
	return [
		Number.parseInt(expanded.slice(0, 2), 16),
		Number.parseInt(expanded.slice(2, 4), 16),
		Number.parseInt(expanded.slice(4, 6), 16),
	];
}

function linearizeChannel(channel: number): number {
	const c = channel / 255;
	return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(rgb: [number, number, number]): number {
	const [r, g, b] = rgb.map(linearizeChannel);
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA: string, hexB: string): number {
	const lumA = relativeLuminance(parseHexColor(hexA));
	const lumB = relativeLuminance(parseHexColor(hexB));
	const lighter = Math.max(lumA, lumB);
	const darker = Math.min(lumA, lumB);
	return (lighter + 0.05) / (darker + 0.05);
}

function extractCssBlockVars(
	css: string,
	selectorPattern: RegExp,
): Record<string, string> {
	const match = selectorPattern.exec(css);
	assert.ok(match, `Missing CSS block matching ${selectorPattern}`);
	const openIdx = css.indexOf("{", match.index);
	let depth = 0;
	let closeIdx = -1;
	for (let i = openIdx; i < css.length; i += 1) {
		if (css[i] === "{") depth += 1;
		if (css[i] === "}") {
			depth -= 1;
			if (depth === 0) {
				closeIdx = i;
				break;
			}
		}
	}
	assert.ok(closeIdx > openIdx, `Unclosed CSS block for ${selectorPattern}`);
	const body = css.slice(openIdx + 1, closeIdx);
	const vars: Record<string, string> = {};
	const propRegex = /(--[a-zA-Z0-9-]+)\s*:\s*([^;]+);/g;
	let m = propRegex.exec(body);
	while (m) {
		vars[m[1]] = m[2].trim();
		m = propRegex.exec(body);
	}
	return vars;
}

test("WCAG 2.x contrast formula matches antislop-human reference boundary", () => {
	assert.equal(contrastRatio("#ffffff", "#000000"), 21);
	assert.ok(contrastRatio("#ffffff", "#777777") < 4.5);
	assert.ok(contrastRatio("#777777", "#070707") < 4.5);
	assert.ok(contrastRatio("#ffffff", "#0369a1") >= 4.5);
});

test("Task 7: wp-theme.css & wp-preview.css pass all 33 WCAG 2.x AA contrast pairs, coarse-pointer 44px floor, and container queries", () => {
	const themeCss = fs.readFileSync(
		path.join(ADMIN_DIR, "wp-theme.css"),
		"utf8",
	);
	const previewCss = fs.readFileSync(
		path.join(ADMIN_DIR, "wp-preview.css"),
		"utf8",
	);

	const rootVars = extractCssBlockVars(themeCss, /:root,\s*:host\s*\{/);
	const lightVars = extractCssBlockVars(
		themeCss,
		/:root\[data-theme="light"\],\s*:host\[data-theme="light"\]\s*\{/,
	);
	const darkVars = extractCssBlockVars(
		themeCss,
		/:root\[data-theme="dark"\],\s*:host\[data-theme="dark"\]\s*\{/,
	);

	assert.equal(rootVars["--sui-focus-ring-offset"], "2px");
	assert.equal(lightVars["--sui-primary-accent-color-light"], "#0369a1");
	assert.equal(lightVars["--sui-primary-accent-color-text"], "#0369a1");
	assert.equal(darkVars["--sui-button-primary-background-color"], "#0369a1");
	assert.equal(darkVars["--axia-pill-active-bg"], "#0369a1");

	const wpThemePairs: Array<[string, string, string, number]> = [
		[
			"Light tertiary text on secondary bg",
			lightVars["--sui-tertiary-foreground-color"],
			lightVars["--sui-secondary-background-color"],
			4.5,
		],
		[
			"Light tertiary text on tertiary bg",
			lightVars["--sui-tertiary-foreground-color"],
			lightVars["--sui-tertiary-background-color"],
			4.5,
		],
		[
			"Light kbd hint on pill bg",
			lightVars["--sui-tertiary-foreground-color"],
			lightVars["--axia-pill-bg"],
			4.5,
		],
		[
			"Light section sub on section bg",
			lightVars["--sui-tertiary-foreground-color"],
			lightVars["--axia-section-bg"],
			4.5,
		],
		[
			"Light primary accent light on white",
			lightVars["--sui-primary-accent-color-light"],
			lightVars["--sui-primary-background-color"],
			4.5,
		],
		[
			"Light primary accent text on white",
			lightVars["--sui-primary-accent-color-text"],
			lightVars["--sui-primary-background-color"],
			4.5,
		],
		[
			"Light textbox border on white",
			lightVars["--sui-textbox-border-color"],
			lightVars["--sui-textbox-background-color"],
			3.0,
		],
		[
			"Light primary border on white",
			lightVars["--sui-primary-border-color"],
			lightVars["--sui-primary-background-color"],
			3.0,
		],
		[
			"Light primary border on pill bg",
			lightVars["--sui-primary-border-color"],
			lightVars["--axia-pill-bg"],
			3.0,
		],
		[
			"Light primary button fg on bg",
			lightVars["--sui-button-primary-foreground-color"],
			lightVars["--sui-button-primary-background-color"],
			4.5,
		],
		[
			"Dark primary button fg on bg",
			darkVars["--sui-button-primary-foreground-color"],
			darkVars["--sui-button-primary-background-color"],
			4.5,
		],
		[
			"Dark active jump pill fg on bg",
			darkVars["--axia-pill-active-fg"],
			darkVars["--axia-pill-active-bg"],
			4.5,
		],
		[
			"Dark primary button fg on focus bg",
			darkVars["--sui-button-primary-foreground-color"],
			darkVars["--sui-button-primary-background-color-focus"],
			4.5,
		],
		[
			"Dark focus ring on primary bg",
			darkVars["--sui-focus-ring-color"],
			darkVars["--sui-primary-background-color"],
			3.0,
		],
		[
			"Dark textbox border on textbox bg",
			darkVars["--sui-textbox-border-color"],
			darkVars["--sui-textbox-background-color"],
			3.0,
		],
		[
			"Dark primary border on primary bg",
			darkVars["--sui-primary-border-color"],
			darkVars["--sui-primary-background-color"],
			3.0,
		],
		[
			"Dark primary border on pill bg",
			darkVars["--sui-primary-border-color"],
			darkVars["--axia-pill-bg"],
			3.0,
		],
		[
			"Dark secondary button fg on bg",
			darkVars["--sui-button-secondary-foreground-color"],
			darkVars["--sui-button-secondary-background-color"],
			4.5,
		],
		[
			"Dark secondary button border on bg",
			darkVars["--sui-button-secondary-border-color"],
			darkVars["--sui-button-secondary-background-color"],
			3.0,
		],
		["Sidebar active item start", "#ffffff", "#0369a1", 4.5],
		["Sidebar active item end", "#ffffff", "#075985", 4.5],
		["Sidebar separator on sidebar bg", "#64748b", "#0f172a", 3.0],
		["Sidebar focus ring on sidebar bg", "#38bdf8", "#0f172a", 3.0],
	];

	for (const [label, fg, bg, minRatio] of wpThemePairs) {
		assert.ok(fg && bg, `Missing color token for ${label}: ${fg} on ${bg}`);
		const ratio = contrastRatio(fg, bg);
		assert.ok(
			ratio >= minRatio,
			`${label} failed WCAG (${fg} on ${bg} = ${ratio.toFixed(2)}:1 < ${minRatio}:1)`,
		);
	}

	assert.match(
		themeCss,
		/\.primary-sidebar\s+:focus-visible\s*\{[^}]*#38bdf8/,
		"Sidebar :focus-visible must override outline color to #38bdf8",
	);
	assert.match(
		themeCss,
		/container\s*:\s*editor-pane\s*\/\s*inline-size/,
		"wp-theme.css must declare container: editor-pane / inline-size",
	);
	assert.match(themeCss, /@container\s+editor-pane/);
	assert.doesNotMatch(
		themeCss,
		/min-height\s*:\s*38px/,
		"Coarse-pointer controls must not use 38px min-height",
	);
	assert.match(themeCss, /max\(1rem,\s*1em\)/);
	assert.match(themeCss, /cursor\s*:\s*pointer/);
	assert.match(themeCss, /cursor\s*:\s*not-allowed/);

	const previewLightVars = extractCssBlockVars(
		previewCss,
		/:root(?:,\s*\.axia-preview-shell\[data-preview-theme="light"\])?\s*\{/,
	);
	const previewDarkVars = extractCssBlockVars(
		previewCss,
		/:root\[data-preview-theme="dark"\],\s*\.axia-preview-shell\[data-preview-theme="dark"\]\s*\{/,
	);

	const wpPreviewPairs: Array<[string, string, string, number]> = [
		[
			"Preview Light primary button text",
			previewLightVars["--on-primary"],
			previewLightVars["--primary-btn-bg"],
			4.5,
		],
		[
			"Preview Dark primary button text",
			previewDarkVars["--on-primary"],
			previewDarkVars["--primary-btn-bg"],
			4.5,
		],
		[
			"Preview Light inline link on subtle surface",
			previewLightVars["--primary-text"],
			previewLightVars["--surface-subtle"],
			4.5,
		],
		[
			"Preview Light wiki inline on btn-regular-bg",
			previewLightVars["--btn-content"],
			previewLightVars["--btn-regular-bg"],
			4.5,
		],
		[
			"Preview Light callout note on subtle surface",
			previewLightVars["--admonition-note"],
			previewLightVars["--surface-subtle"],
			4.5,
		],
		[
			"Preview Light callout tip on subtle surface",
			previewLightVars["--admonition-tip"],
			previewLightVars["--surface-subtle"],
			4.5,
		],
		[
			"Preview Light callout important on subtle surface",
			previewLightVars["--admonition-important"],
			previewLightVars["--surface-subtle"],
			4.5,
		],
		[
			"Preview Light callout warning on subtle surface",
			previewLightVars["--admonition-warning"],
			previewLightVars["--surface-subtle"],
			4.5,
		],
		[
			"Preview Light callout caution on subtle surface",
			previewLightVars["--admonition-caution"],
			previewLightVars["--surface-subtle"],
			4.5,
		],
		[
			"Preview Light mdx badge note on btn-regular-bg",
			previewLightVars["--admonition-note"],
			previewLightVars["--btn-regular-bg"],
			4.5,
		],
		[
			"Preview Light mdx badge tip on btn-regular-bg",
			previewLightVars["--admonition-tip"],
			previewLightVars["--btn-regular-bg"],
			4.5,
		],
		[
			"Preview Light mdx badge important on btn-regular-bg",
			previewLightVars["--admonition-important"],
			previewLightVars["--btn-regular-bg"],
			4.5,
		],
		[
			"Preview Light mdx badge warning on btn-regular-bg",
			previewLightVars["--admonition-warning"],
			previewLightVars["--btn-regular-bg"],
			4.5,
		],
		[
			"Preview Light mdx badge caution on btn-regular-bg",
			previewLightVars["--admonition-caution"],
			previewLightVars["--btn-regular-bg"],
			4.5,
		],
		[
			"Preview Light control border on card bg",
			previewLightVars["--control-border"],
			previewLightVars["--card-bg"],
			3.0,
		],
		[
			"Preview Dark control border on card bg",
			previewDarkVars["--control-border"],
			previewDarkVars["--card-bg"],
			3.0,
		],
	];

	for (const [label, fg, bg, minRatio] of wpPreviewPairs) {
		assert.ok(fg && bg, `Missing preview token for ${label}: ${fg} on ${bg}`);
		const ratio = contrastRatio(fg, bg);
		assert.ok(
			ratio >= minRatio,
			`${label} failed WCAG (${fg} on ${bg} = ${ratio.toFixed(2)}:1 < ${minRatio}:1)`,
		);
	}

	assert.doesNotMatch(
		previewCss,
		/\.axia-brand-dot\b/,
		".axia-brand-dot decorative dot must be removed",
	);
	assert.doesNotMatch(
		previewCss,
		/@media\s*\(\s*prefers-color-scheme\s*:\s*dark\s*\)/,
		"wp-preview.css must unify dark mode on explicit data-preview-theme",
	);
	assert.match(
		previewCss,
		/container\s*:\s*preview-pane\s*\/\s*inline-size/,
		"wp-preview.css must declare container: preview-pane / inline-size",
	);
	assert.match(previewCss, /@container\s+preview-pane/);
	assert.match(
		previewCss,
		/\.axia-mode-tab\[aria-selected="true"\]::after/,
		"Active mode tab must render ::after structural bar for forced-colors",
	);
});

test("Task 7: public/admin/index.html defers all external scripts after CMS_MANUAL_INIT", () => {
	const html = fs.readFileSync(path.join(ADMIN_DIR, "index.html"), "utf8");
	assert.doesNotMatch(html, /user-scalable\s*=\s*no|maximum-scale\s*=\s*1/i);

	const manualInitIdx = html.indexOf("window.CMS_MANUAL_INIT = true");
	assert.ok(manualInitIdx > 0, "index.html must set window.CMS_MANUAL_INIT");

	const scriptTagRegex = /<script\b([^>]*)>/gi;
	const externalSrcs: string[] = [];
	let match = scriptTagRegex.exec(html);
	while (match) {
		const attrs = match[1];
		const srcMatch = attrs.match(/\bsrc="([^"]+)"/);
		if (srcMatch) {
			assert.ok(
				match.index > manualInitIdx,
				`External script ${srcMatch[1]} must appear after CMS_MANUAL_INIT`,
			);
			assert.match(
				attrs,
				/\bdefer\b/,
				`External script ${srcMatch[1]} must carry defer`,
			);
			externalSrcs.push(srcMatch[1]);
		}
		match = scriptTagRegex.exec(html);
	}

	for (const required of [
		"./studio-prose.js",
		"./studio-preview.js",
		"./studio-tools.js",
		"./wp-editor.js",
	]) {
		assert.ok(
			externalSrcs.includes(required),
			`index.html must load ${required}`,
		);
	}
});

test("Task 7: studio-prose.js masks inline/fenced code first, resolves assets, sanitizes Mermaid SVGs & iframes, and registers 11 editor components", async () => {
	const prosePath = path.join(ADMIN_DIR, "studio-prose.js");
	assert.ok(
		fs.existsSync(prosePath),
		"public/admin/studio-prose.js must exist",
	);
	const code = fs.readFileSync(prosePath, "utf8");

	const sanitizeCalls: Array<{ html: string; cfg?: Record<string, unknown> }> =
		[];
	const purifyHooks: Record<
		string,
		Array<
			(node: Record<string, unknown>, data: Record<string, unknown>) => void
		>
	> = {};

	const mockMarked = {
		parse(md: string) {
			return md
				.split(/\n{2,}/)
				.map((block) => {
					const trimmed = block.trim();
					if (!trimmed) return "";
					if (/^<(div|ol|blockquote|pre|a|p)\b/i.test(trimmed)) return trimmed;
					const withCode = trimmed.replace(
						/`([^`]+)`/g,
						(_m, inner) =>
							`<code>${String(inner).replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code>`,
					);
					return `<p>${withCode}</p>`;
				})
				.filter(Boolean)
				.join("\n");
		},
	};

	const mockDOMPurify = {
		addHook(
			name: string,
			fn: (
				node: Record<string, unknown>,
				data: Record<string, unknown>,
			) => void,
		) {
			if (!purifyHooks[name]) purifyHooks[name] = [];
			purifyHooks[name].push(fn);
		},
		sanitize(html: string, cfg?: Record<string, unknown>) {
			sanitizeCalls.push({ html, cfg });
			return html.replace(
				/<iframe\b([^>]*)><\/iframe>/gi,
				(full, attrs: string) => {
					const srcMatch = attrs.match(/\bsrc="([^"]*)"/i);
					const src = srcMatch ? srcMatch[1] : "";
					let removed = false;
					const fakeNode = {
						tagName: "IFRAME",
						nodeName: "IFRAME",
						getAttribute(attr: string) {
							return attr === "src" ? src : "";
						},
						remove() {
							removed = true;
						},
						parentNode: {
							removeChild() {
								removed = true;
							},
						},
					};
					for (const hook of purifyHooks.uponSanitizeElement || []) {
						hook(fakeNode, { tagName: "iframe" });
					}
					return removed ? "" : full;
				},
			);
		},
	};

	const mockWindow: Record<string, unknown> = {
		marked: mockMarked,
		DOMPurify: mockDOMPurify,
		katex: {
			renderToString(expr: string, opts: { displayMode?: boolean }) {
				return opts?.displayMode
					? `<span class="katex-display">${expr}</span>`
					: `<span class="katex">${expr}</span>`;
			},
		},
		mermaid: {
			initialize() {},
			async render(_id: string, diagram: string) {
				return {
					svg: `<svg viewBox="0 0 100 40"><text>${diagram.trim()}</text></svg>`,
				};
			},
		},
		fetch: async () => ({
			ok: true,
			async json() {
				return {};
			},
		}),
	};

	const sandbox = {
		window: mockWindow,
		document: { documentElement: { dataset: { theme: "light" } } },
		URL,
		encodeURIComponent,
		decodeURIComponent,
		console,
	};
	vm.runInNewContext(code, sandbox);

	const api = mockWindow.AxiaStudioProse as {
		resolvePreviewAssetUrl: (
			rawPath: string,
			getAsset?: (p: string) => unknown,
			ctx?: Record<string, unknown>,
		) => string;
		renderFireflyProseSync: (
			rawBody: string,
			opts?: {
				getAsset?: (p: string) => unknown;
				ctx?: Record<string, unknown>;
			},
		) => { html: string; hasMermaid: boolean };
		renderFireflyProseAsync: (
			rawBody: string,
			opts?: {
				getAsset?: (p: string) => unknown;
				ctx?: Record<string, unknown>;
				theme?: string;
			},
		) => Promise<string>;
		registerStudioEditorComponents: (cms: {
			registerEditorComponent: (def: Record<string, unknown>) => void;
		}) => void;
	};
	assert.ok(api, "window.AxiaStudioProse must be defined");

	const ctx = {
		assetMap: {
			"assets/images/axia-avatar.webp": "/_astro/axia-avatar.abc123.webp",
			"/src/assets/images/axia-avatar.webp": "/_astro/axia-avatar.abc123.webp",
		},
		performers: {
			"hana-minase": {
				slug: "hana-minase",
				href: "/wiki/performers/hana-minase/",
				name: "Hana Minase",
				role: "Anisong Vocalist",
				category: "Anisong Vocalist",
				bio: "Bandung soloist performing J-Pop & anisong covers.",
				avatar: "assets/images/axia-avatar.webp",
				initials: "HM",
				city: "Kota Bandung",
				status: "Active",
				socials: [],
				bodyTargets: [],
			},
		},
		wiki: {},
		events: {},
		editions: {},
		posts: {},
		galleryAlbums: {},
	};

	const getAsset = (p: string) =>
		p === "/uploads/unsaved.webp"
			? { toString: () => "blob:http://localhost:4321/unsaved-1" }
			: null;

	assert.equal(
		api.resolvePreviewAssetUrl("/uploads/unsaved.webp", getAsset, ctx),
		"blob:http://localhost:4321/unsaved-1",
	);
	assert.equal(
		api.resolvePreviewAssetUrl("assets/images/axia-avatar.webp", getAsset, ctx),
		"/_astro/axia-avatar.abc123.webp",
	);
	assert.equal(
		api.resolvePreviewAssetUrl(
			"/src/assets/images/axia-avatar.webp",
			getAsset,
			ctx,
		),
		"/_astro/axia-avatar.abc123.webp",
	);
	assert.equal(
		api.resolvePreviewAssetUrl("/uploads/new-banner.webp", getAsset, ctx),
		"/uploads/new-banner.webp",
	);

	const emptyRes = api.renderFireflyProseSync("", { getAsset, ctx });
	assert.equal(emptyRes.html, "");
	assert.equal(emptyRes.hasMermaid, false);

	const sampleMd = [
		'import { Badge } from "@components/firefly-mdx";',
		"",
		'Inline code `[[performers/hana-minase]]` and `<Badge type="tip">x</Badge>` stay literal.',
		"",
		"[[performers/hana-minase]]",
		"",
		"> [!NOTE] Jadwal Baru",
		"> Buka pintu pukul 10:00 WIB",
		"",
		"[grid]",
		"![Satu](/uploads/a.webp)",
		"![Dua](/uploads/b.webp)",
		"![Tiga](/uploads/unsaved.webp)",
		"[/grid]",
		"",
		'<iframe src="https://evil.example/embed" title="Blocked"></iframe>',
		'<iframe src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ" title="PV"></iframe>',
	].join("\n");

	const syncRes = api.renderFireflyProseSync(sampleMd, { getAsset, ctx });
	assert.match(syncRes.html, /<code>\[\[performers\/hana-minase\]\]<\/code>/);
	assert.match(
		syncRes.html,
		/<code>&lt;Badge type=(?:"|&quot;)tip(?:"|&quot;)&gt;x&lt;\/Badge&gt;<\/code>/,
	);
	assert.match(syncRes.html, /class="card-wiki-link no-styling"/);
	assert.match(syncRes.html, /Hana Minase/);
	assert.match(syncRes.html, /\/_astro\/axia-avatar\.abc123\.webp/);
	assert.match(syncRes.html, /data-callout="note"/);
	assert.match(syncRes.html, /Jadwal Baru/);
	assert.match(syncRes.html, /md:grid-cols-3/);
	assert.match(syncRes.html, /blob:http:\/\/localhost:4321\/unsaved-1/);
	assert.doesNotMatch(syncRes.html, /evil\.example/);
	assert.match(syncRes.html, /youtube-nocookie\.com\/embed\/dQw4w9WgXcQ/);

	sanitizeCalls.length = 0;
	const asyncHtml = await api.renderFireflyProseAsync(
		"```mermaid\nflowchart LR\n  A --> B\n```",
		{ getAsset, ctx, theme: "dark" },
	);
	assert.match(asyncHtml, /<svg viewBox="0 0 100 40">/);
	const svgSanitizeCall = sanitizeCalls.find(
		(c) =>
			Boolean(
				(c.cfg?.USE_PROFILES as Record<string, unknown> | undefined)?.svg,
			) === true,
	);
	assert.ok(
		svgSanitizeCall,
		"Mermaid SVG output must be re-sanitized with USE_PROFILES.svg",
	);

	const registered = new Map<string, Record<string, unknown>>();
	api.registerStudioEditorComponents({
		registerEditorComponent(def) {
			registered.set(String(def.id), def);
		},
	});

	for (const id of [
		"wiki-link-card",
		"callout",
		"spoiler",
		"image-grid",
		"github-card",
		"youtube-embed",
		"mermaid-diagram",
		"mdx-badge",
		"mdx-steps",
		"mdx-timeline",
		"mdx-tab-group",
	]) {
		assert.ok(registered.has(id), `Missing editor component ${id}`);
	}

	const wikiComp = registered.get("wiki-link-card") as {
		pattern: RegExp;
		fromBlock: (m: RegExpMatchArray) => Record<string, string>;
	};
	const bareMatch = "[[ren-takahashi]]".match(wikiComp.pattern);
	assert.ok(bareMatch, "wiki-link-card must match bare [[slug]]");
	const aliasedMatch = "[[eventcalendar/chibicon-2026|Chibicon]]".match(
		wikiComp.pattern,
	);
	assert.ok(aliasedMatch, "wiki-link-card must match [[eventcalendar/...]]");

	const calloutComp = registered.get("callout") as {
		pattern: RegExp;
		fromBlock: (m: RegExpMatchArray) => Record<string, string>;
	};
	assert.ok(calloutComp.pattern.flags.includes("m"), "callout needs /m flag");
	const customCalloutMatch =
		"> [!TIP] Tips Datang Pagi\n> Bawa air minum".match(calloutComp.pattern);
	assert.ok(customCalloutMatch, "callout must match custom title");
	assert.equal(
		calloutComp.fromBlock(customCalloutMatch).title,
		"Tips Datang Pagi",
	);

	const gridComp = registered.get("image-grid") as {
		fields: Array<{ name: string }>;
	};
	assert.ok(
		!gridComp.fields.some((f) => f.name === "columns"),
		"image-grid must not expose dead columns field",
	);

	const ytComp = registered.get("youtube-embed") as {
		pattern: RegExp;
		fromBlock: (m: RegExpMatchArray) => Record<string, string>;
		toBlock: (d: Record<string, string>) => string;
	};
	const ytOut = ytComp.toBlock({
		id: "https://youtu.be/dQw4w9WgXcQ",
		title: "PV",
	});
	assert.doesNotMatch(ytOut, /frameborder/i);
	assert.match(ytOut, /aspect-video/);
	const reorderedHtml =
		'<div class="relative w-full aspect-video my-4"><iframe title="Reordered Title" src="https://www.youtube-nocookie.com/embed/abc123XYZ" allowfullscreen></iframe></div>';
	const ytMatch = reorderedHtml.match(ytComp.pattern);
	assert.ok(ytMatch, "youtube-embed pattern must handle reordered attributes");
	const ytParsed = ytComp.fromBlock(ytMatch);
	assert.equal(ytParsed.id, "abc123XYZ");
	assert.equal(ytParsed.title, "Reordered Title");
});

test("Task 8: studio-preview.js maps all 18 targets to exact 1:1 shells, enforces same-origin postMessage, accessible tablist/viewports, and R-27 states", () => {
	const previewPath = path.join(ADMIN_DIR, "studio-preview.js");
	assert.ok(
		fs.existsSync(previewPath),
		"public/admin/studio-preview.js must exist",
	);
	const code = fs.readFileSync(previewPath, "utf8");

	assert.doesNotMatch(
		code,
		/\.postMessage\([^)]*,\s*["']\*["']\s*\)/,
		"studio-preview.js must never pass '*' as postMessage targetOrigin",
	);
	assert.match(code, /window\.location\.origin/);
	assert.match(code, /axia:preview:ready/);
	assert.match(code, /axia:preview:update/);
	assert.match(code, /axia:preview:focus-field/);
	assert.match(code, /focusEditorField/);
	assert.doesNotMatch(
		code,
		/aria-controls/,
		"Preview mode tabs must not use aria-controls",
	);
	for (const label of [
		"1:1 Live View",
		"Focus Card",
		"Published Site",
		"Fit",
		"1280",
		"820",
		"390",
		"Inspect",
		"Loading 1:1 preview shell...",
		"Preview shell timed out or failed to load",
		"Return to 1:1 Live View",
	]) {
		assert.ok(
			code.includes(label),
			`studio-preview.js missing UI copy: ${label}`,
		);
	}

	const mockWindow: Record<string, unknown> = {
		location: { hostname: "localhost", origin: "http://localhost:4321" },
		addEventListener() {},
		removeEventListener() {},
		matchMedia: () => ({ matches: false }),
	};
	vm.runInNewContext(code, {
		window: mockWindow,
		document: { documentElement: { dataset: { theme: "light" } } },
		URL,
		encodeURIComponent,
		console,
	});

	const api = mockWindow.AxiaStudioPreview as {
		SHELL_TARGET_MAP: Record<
			string,
			{ shell: string; shellPath: string; collection: string; fileName: string }
		>;
		registerAllPreviewTemplates: (cms: {
			React: Record<string, unknown>;
			registerPreviewStyle: (href: string) => void;
			registerPreviewTemplate: (name: string, comp: unknown) => void;
		}) => void;
	};
	assert.ok(api, "window.AxiaStudioPreview must be defined");

	const expectedShells: Record<string, string> = {
		editions: "/admin-preview/edition/",
		events: "/admin-preview/event/",
		posts: "/admin-preview/post/",
		performers: "/admin-preview/performer/",
		wiki: "/admin-preview/wiki/",
		dynamic: "/admin-preview/dynamic/",
		projects: "/admin-preview/project/",
		about: "/admin-preview/spec/",
		guestbook: "/admin-preview/spec/",
		friends: "/admin-preview/spec/",
		settings_site: "/admin-preview/settings-home/",
		settings_banner: "/admin-preview/settings-home/",
		settings_music: "/admin-preview/settings-home/",
		settings_profile_sponsor: "/admin-preview/settings-home/",
		settings_event_portal: "/admin-preview/event-portal/",
		settings_friends: "/admin-preview/directory/",
		settings_booknav: "/admin-preview/directory/",
		settings_gallery: "/admin-preview/directory/",
	};

	for (const [target, expectedPath] of Object.entries(expectedShells)) {
		assert.equal(
			api.SHELL_TARGET_MAP[target]?.shellPath,
			expectedPath,
			`Expected ${target} -> ${expectedPath}`,
		);
	}

	const registeredTemplates: string[] = [];
	api.registerAllPreviewTemplates({
		React: {
			createElement: () => ({}),
			useState: (v: unknown) => [v, () => {}],
			useEffect: () => {},
			useRef: (v: unknown) => ({ current: v }),
			useMemo: (fn: () => unknown) => fn(),
			useCallback: (fn: unknown) => fn,
		},
		registerPreviewStyle() {},
		registerPreviewTemplate(name) {
			registeredTemplates.push(name);
		},
	});

	for (const target of Object.keys(expectedShells)) {
		assert.ok(
			registeredTemplates.includes(target),
			`registerAllPreviewTemplates must register ${target}`,
		);
	}
});

test("Task 8: studio-tools.js mounts outside .fields, covers all 18 views, ships dialogs/presets/pickers/readiness, and wp-editor.js is clean", () => {
	const toolsPath = path.join(ADMIN_DIR, "studio-tools.js");
	assert.ok(
		fs.existsSync(toolsPath),
		"public/admin/studio-tools.js must exist",
	);
	const toolsCode = fs.readFileSync(toolsPath, "utf8");

	assert.doesNotMatch(
		toolsCode,
		/fieldsParent\.insertBefore/,
		"studio-tools.js must NEVER insert sibling nodes inside .fields",
	);
	assert.doesNotMatch(
		toolsCode,
		/lorem ipsum/i,
		"Starter presets must never include Lorem ipsum",
	);
	assert.match(toolsCode, /data-axia-sec-start/);
	assert.match(toolsCode, /closedby/);
	assert.match(toolsCode, /closedBy/);
	assert.match(toolsCode, /\.sui\.text-editor/);
	assert.match(toolsCode, /HTMLInputElement\.prototype/);
	assert.match(toolsCode, /HTMLTextAreaElement\.prototype/);
	assert.match(toolsCode, /HTMLSelectElement\.prototype/);

	const mockWindow: Record<string, unknown> = {
		location: { hash: "#/collections/pages/entries/friends" },
		addEventListener() {},
		removeEventListener() {},
	};
	vm.runInNewContext(toolsCode, {
		window: mockWindow,
		document: {
			body: { appendChild() {}, querySelector: () => null },
			documentElement: { dataset: { theme: "light" } },
			getElementById: () => null,
			querySelector: () => null,
			querySelectorAll: () => [],
			createElement: () => ({
				setAttribute() {},
				appendChild() {},
				addEventListener() {},
				classList: { add() {}, remove() {}, toggle() {} },
				style: {},
			}),
			addEventListener() {},
		},
		MutationObserver: class {
			observe() {}
			disconnect() {}
		},
		Event: class {
			type: string;
			constructor(type: string) {
				this.type = type;
			}
		},
		requestAnimationFrame: () => 1,
		cancelAnimationFrame() {},
		URL,
		console,
	});

	const toolsApi = mockWindow.AxiaStudioTools as {
		SECTION_MAPS: Record<string, unknown[]>;
		STARTER_PRESETS: Record<
			string,
			Array<{ label: string; values: Record<string, string> }>
		>;
		detectEditorKey: (hash?: string) => string;
		inferIconFromUrl: (url: string) => string;
		analyzeEntryReadiness: (
			key: string,
			values: Record<string, unknown>,
		) => Array<{ id: string; kind: string; message: string }>;
		focusEditorField: (fieldPath: string) => void;
		initStudioProductivitySuite: () => void;
	};
	assert.ok(toolsApi, "window.AxiaStudioTools must be defined");

	assert.equal(
		toolsApi.detectEditorKey("#/collections/pages/entries/about"),
		"about",
	);
	assert.equal(
		toolsApi.detectEditorKey("#/collections/pages/entries/guestbook"),
		"guestbook",
	);
	assert.equal(
		toolsApi.detectEditorKey("#/collections/pages/entries/friends"),
		"friends",
	);
	assert.equal(
		toolsApi.detectEditorKey("#/collections/settings/entries/settings_gallery"),
		"settings_gallery",
	);
	assert.equal(
		toolsApi.detectEditorKey("#/collections/editions/entries/axia-stage-2026"),
		"editions",
	);

	for (const key of [
		"editions",
		"events",
		"posts",
		"performers",
		"wiki",
		"projects",
		"dynamic",
		"about",
		"guestbook",
		"friends",
		"settings_site",
		"settings_banner",
		"settings_event_portal",
		"settings_music",
		"settings_profile_sponsor",
		"settings_friends",
		"settings_booknav",
		"settings_gallery",
	]) {
		assert.ok(
			Array.isArray(toolsApi.SECTION_MAPS[key]) &&
				toolsApi.SECTION_MAPS[key].length > 0,
			`SECTION_MAPS must cover ${key}`,
		);
	}

	assert.equal(
		toolsApi.inferIconFromUrl("https://instagram.com/wibu_baleendah"),
		"fa7-brands:instagram",
	);
	assert.equal(
		toolsApi.inferIconFromUrl("https://youtu.be/abc123XYZ"),
		"fa7-brands:youtube",
	);
	assert.equal(
		toolsApi.inferIconFromUrl("https://x.com/axiazone"),
		"fa7-brands:x-twitter",
	);
	assert.equal(
		toolsApi.inferIconFromUrl("https://discord.gg/axia"),
		"fa7-brands:discord",
	);
	assert.equal(
		toolsApi.inferIconFromUrl("https://axia.zone.id/"),
		"material-symbols:link-rounded",
	);

	const advisories = toolsApi.analyzeEntryReadiness("posts", {
		title: "Liputan \u2014 Bandung",
		body: '<Badge type="tip">Baru</Badge>',
		image: "",
		useRandomCover: false,
		draft: true,
	});
	assert.ok(
		advisories.some((a) => a.id.startsWith("emdash:")),
		"Readiness assistant must flag U+2014 em dashes",
	);
	assert.ok(
		advisories.some((a) => a.id === "mdx-missing-import"),
		"Readiness assistant must flag missing @components/firefly-mdx import on .mdx",
	);
	assert.ok(
		advisories.some((a) => a.id === "missing-cover"),
		"Readiness assistant must flag missing cover when useRandomCover is false",
	);

	const eventAdvisories = toolsApi.analyzeEntryReadiness("events", {
		title: "Matsuri",
		startDate: "2026-12-20",
		endDate: "2026-12-18",
		body: '<Badge type="tip">JSX in MD</Badge>',
		icons: ["lucide:sparkles"],
	});
	assert.ok(eventAdvisories.some((a) => a.id === "date-order"));
	assert.ok(eventAdvisories.some((a) => a.id === "md-jsx-warning"));
	assert.ok(eventAdvisories.some((a) => a.id.startsWith("unbundled-icon:")));

	const entryCode = fs.readFileSync(
		path.join(ADMIN_DIR, "wp-editor.js"),
		"utf8",
	);
	assert.ok(
		entryCode.split("\n").length <= 120,
		"wp-editor.js should be a clean ~80-line bootstrap",
	);

	const adminFiles = [
		"index.html",
		"wp-theme.css",
		"wp-preview.css",
		"studio-prose.js",
		"studio-preview.js",
		"studio-tools.js",
		"wp-editor.js",
	];
	for (const file of adminFiles) {
		const content = fs.readFileSync(path.join(ADMIN_DIR, file), "utf8");
		assert.ok(
			!content.includes("\u2014") && !content.includes("\u2013"),
			`${file} must contain zero U+2014 or U+2013 characters`,
		);
		assert.doesNotMatch(
			content,
			/^\s*(?:\/\/|\/\*)\s*(?:---|===)/m,
			`${file} must contain zero decorative separator comments`,
		);
	}
});

test("Task 8 behavioral: PreviewStageDock enforces same-origin postMessage handshake and Starter Presets fill empty inputs non-destructively", () => {
	const previewCode = fs.readFileSync(
		path.join(ADMIN_DIR, "studio-preview.js"),
		"utf8",
	);
	const toolsCode = fs.readFileSync(
		path.join(ADMIN_DIR, "studio-tools.js"),
		"utf8",
	);

	const messageListeners: Array<(ev: Record<string, unknown>) => void> = [];
	const focusedFields: string[] = [];
	const postedMessages: Array<{
		payload: Record<string, unknown>;
		origin: string;
	}> = [];

	const fakeFrameWin = {
		postMessage(payload: Record<string, unknown>, origin: string) {
			postedMessages.push({ payload, origin });
		},
	};

	const mockWindow: Record<string, unknown> = {
		location: {
			hostname: "localhost",
			origin: "http://localhost:4321",
			hash: "#/collections/events/new",
		},
		addEventListener(type: string, fn: (ev: Record<string, unknown>) => void) {
			if (type === "message") messageListeners.push(fn);
		},
		removeEventListener() {},
		matchMedia: () => ({ matches: false }),
		setTimeout: () => 1,
		clearTimeout() {},
		requestAnimationFrame: (cb: () => void) => {
			cb();
			return 1;
		},
		cancelAnimationFrame() {},
	};

	class FakeHTMLInputElement {
		tagName = "INPUT";
		private _val = "";
		events: string[] = [];
		get value(): string {
			return this._val;
		}
		set value(v: string) {
			this._val = String(v);
		}
		dispatchEvent(ev: { type: string }): boolean {
			this.events.push(ev.type);
			return true;
		}
	}

	const sandbox = {
		window: mockWindow,
		document: {
			body: { appendChild() {}, querySelector: () => null },
			documentElement: {
				dataset: { theme: "light" },
				style: { setProperty() {} },
			},
			getElementById: () => null,
			querySelector: () => null,
			querySelectorAll: () => [],
			createElement: () => ({
				setAttribute() {},
				appendChild() {},
				addEventListener() {},
				classList: { add() {}, remove() {}, toggle() {} },
				style: {},
			}),
			addEventListener() {},
		},
		HTMLInputElement: FakeHTMLInputElement,
		Event: class {
			type: string;
			constructor(type: string) {
				this.type = type;
			}
		},
		URL,
		encodeURIComponent,
		console,
	};

	vm.runInNewContext(toolsCode, sandbox);
	const toolsApi = mockWindow.AxiaStudioTools as {
		STARTER_PRESETS: Record<
			string,
			Array<{ label: string; values: Record<string, string> }>
		>;
		applyStarterPresetToContainer: (
			root: unknown,
			values: Record<string, string>,
		) => number;
		focusEditorField: (fp: string) => boolean;
	};
	toolsApi.focusEditorField = (fp: string) => {
		focusedFields.push(fp);
		return true;
	};

	const cityInput = new FakeHTMLInputElement();
	cityInput.value = "";
	const existingCityInput = new FakeHTMLInputElement();
	existingCityInput.value = "Surabaya";

	const mockEditorRoot = {
		querySelectorAll(sel: string) {
			if (sel === '[data-key-path="city"]') {
				return [
					{
						parentElement: { closest: () => null },
						querySelector: () => cityInput,
					},
				];
			}
			if (sel === '[data-key-path="time"]') {
				return [
					{
						parentElement: { closest: () => null },
						querySelector: () => existingCityInput,
					},
				];
			}
			return [];
		},
	};

	const matsuriPreset = toolsApi.STARTER_PRESETS.events[0];
	const filled = toolsApi.applyStarterPresetToContainer(
		mockEditorRoot,
		matsuriPreset.values,
	);
	assert.equal(filled, 1);
	assert.equal(cityInput.value, "Kota Bandung");
	assert.deepEqual(cityInput.events, ["input", "change"]);
	assert.equal(
		existingCityInput.value,
		"Surabaya",
		"Starter preset must never overwrite already-populated fields",
	);

	vm.runInNewContext(previewCode, sandbox);
	const previewApi = mockWindow.AxiaStudioPreview as {
		registerAllPreviewTemplates: (cms: Record<string, unknown>) => void;
	};

	const templates = new Map<
		string,
		(props: Record<string, unknown>) => unknown
	>();
	const effectQueue: Array<() => void> = [];

	function walkVNode(node: unknown): void {
		if (!node || typeof node !== "object") return;
		if (Array.isArray(node)) {
			for (const child of node) walkVNode(child);
			return;
		}
		const v = node as {
			type?: unknown;
			props?: Record<string, unknown>;
			children?: unknown[];
		};
		if (
			v.type === "iframe" &&
			typeof v.props?.ref === "object" &&
			v.props.ref
		) {
			(v.props.ref as { current: unknown }).current = {
				contentWindow: fakeFrameWin,
			};
		}
		if (Array.isArray(v.children)) {
			for (const c of v.children) walkVNode(c);
		}
	}

	previewApi.registerAllPreviewTemplates({
		React: {
			createElement: (
				type: unknown,
				props: Record<string, unknown> | null,
				...children: unknown[]
			) => ({ type, props: props || {}, children }),
			useState: (init: unknown) => [
				typeof init === "function" ? (init as () => unknown)() : init,
				() => {},
			],
			useRef: (init: unknown) => ({ current: init }),
			useMemo: (fn: () => unknown) => fn(),
			useCallback: (fn: unknown) => fn,
			useEffect: (fn: () => void) => {
				effectQueue.push(fn);
			},
		},
		registerPreviewStyle() {},
		registerPreviewTemplate(
			name: string,
			comp: (props: Record<string, unknown>) => unknown,
		) {
			templates.set(name, comp);
		},
	});

	const EditionsComp = templates.get("editions");
	assert.ok(EditionsComp);
	const tree = EditionsComp({
		entry: {
			data: { title: "Axia Stage 2026", primaryColor: "#38bdf8" },
			slug: "axia-stage-2026",
		},
		getAsset: (p: string) =>
			p === "/uploads/kv.webp"
				? { toString: () => "blob:http://localhost:4321/kv-1" }
				: null,
		document: {
			documentElement: {
				dataset: {},
				style: { setProperty() {} },
			},
		},
	});
	walkVNode(tree);
	for (const eff of effectQueue) eff();

	assert.ok(messageListeners.length > 0);
	for (const listener of messageListeners) {
		listener({
			origin: "https://evil.example",
			source: fakeFrameWin,
			data: { type: "axia:preview:ready", shell: "edition" },
		});
		listener({
			origin: "https://evil.example",
			source: fakeFrameWin,
			data: { type: "axia:preview:focus-field", fieldPath: "title" },
		});
	}
	assert.equal(
		postedMessages.length,
		0,
		"Cross-origin messages must be ignored",
	);
	assert.equal(focusedFields.length, 0);

	for (const listener of messageListeners) {
		listener({
			origin: "http://localhost:4321",
			source: fakeFrameWin,
			data: { type: "axia:preview:ready", shell: "edition" },
		});
		listener({
			origin: "http://localhost:4321",
			source: fakeFrameWin,
			data: { type: "axia:preview:focus-field", fieldPath: "rundown" },
		});
	}
	assert.equal(postedMessages.length, 1);
	assert.equal(postedMessages[0].origin, "http://localhost:4321");
	assert.equal(postedMessages[0].payload.type, "axia:preview:update");
	assert.equal(postedMessages[0].payload.collection, "editions");
	assert.deepEqual(focusedFields, ["rundown"]);
});
