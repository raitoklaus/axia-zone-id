import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import type {
	Element as HastElement,
	Root as HastRoot,
	RootContent,
} from "hast";
import { fromHtml } from "hast-util-from-html";
import type { AdminPreviewContext } from "../src/types/adminPreview";

const ROOT = process.cwd();

function readRepoFile(relPath: string): string {
	return readFileSync(path.join(ROOT, relPath), "utf8");
}

interface MockAttr {
	name: string;
	value: string;
}

class MockNode {
	nodeType: number;
	parentNode: MockNode | null = null;
	childNodes: MockNode[] = [];

	constructor(nodeType: number) {
		this.nodeType = nodeType;
	}

	appendChild(child: MockNode): MockNode {
		if (child.parentNode) {
			child.parentNode.removeChild(child);
		}
		child.parentNode = this;
		this.childNodes.push(child);
		return child;
	}

	removeChild(child: MockNode): MockNode {
		const idx = this.childNodes.indexOf(child);
		if (idx >= 0) {
			this.childNodes.splice(idx, 1);
			child.parentNode = null;
		}
		return child;
	}

	remove(): void {
		if (this.parentNode) {
			this.parentNode.removeChild(this);
		}
	}

	toHtml(): string {
		return this.childNodes.map((c) => c.toHtml()).join("");
	}
}

class MockText extends MockNode {
	textContent: string;
	constructor(text: string) {
		super(3);
		this.textContent = text;
	}
	override toHtml(): string {
		return this.textContent
			.replaceAll("&", "&amp;")
			.replaceAll("<", "&lt;")
			.replaceAll(">", "&gt;");
	}
}

class MockComment extends MockNode {
	data: string;
	constructor(data: string) {
		super(8);
		this.data = data;
	}
	override toHtml(): string {
		return "";
	}
}

const VOID_TAGS = new Set([
	"area",
	"base",
	"br",
	"col",
	"embed",
	"hr",
	"img",
	"input",
	"link",
	"meta",
	"param",
	"source",
	"track",
	"wbr",
]);

class MockElement extends MockNode {
	tagName: string;
	private attrMap = new Map<string, string>();

	constructor(tagName: string) {
		super(1);
		this.tagName = tagName.toUpperCase();
	}

	get attributes(): MockAttr[] {
		return Array.from(this.attrMap.entries()).map(([name, value]) => ({
			name,
			value,
		}));
	}

	setAttribute(name: string, value: string): void {
		this.attrMap.set(name.toLowerCase(), String(value));
	}

	getAttribute(name: string): string | null {
		const v = this.attrMap.get(name.toLowerCase());
		return v === undefined ? null : v;
	}

	removeAttribute(name: string): void {
		this.attrMap.delete(name.toLowerCase());
	}

	hasAttribute(name: string): boolean {
		return this.attrMap.has(name.toLowerCase());
	}

	override toHtml(): string {
		const tag = this.tagName.toLowerCase();
		const attrs = this.attributes
			.map(
				({ name, value }) =>
					` ${name}="${value.replaceAll("&", "&amp;").replaceAll('"', "&quot;")}"`,
			)
			.join("");
		if (VOID_TAGS.has(tag)) {
			return `<${tag}${attrs}>`;
		}
		return `<${tag}${attrs}>${this.childNodes.map((c) => c.toHtml()).join("")}</${tag}>`;
	}
}

function hastPropertyToAttrName(prop: string): string {
	if (prop === "className") return "class";
	if (prop === "htmlFor") return "for";
	if (prop === "httpEquiv") return "http-equiv";
	if (prop === "xlinkHref") return "xlink:href";
	if (prop === "viewBox") return "viewBox";
	if (
		prop.startsWith("aria") &&
		prop.length > 4 &&
		prop[4] === prop[4]?.toUpperCase()
	) {
		return `aria-${prop.slice(4).toLowerCase()}`;
	}
	if (
		prop.startsWith("data") &&
		prop.length > 4 &&
		prop[4] === prop[4]?.toUpperCase()
	) {
		const kebab = prop
			.slice(4)
			.replace(/([A-Z])/g, "-$1")
			.toLowerCase();
		return `data${kebab.startsWith("-") ? kebab : `-${kebab}`}`;
	}
	return prop.toLowerCase();
}

function hastToMockNode(node: RootContent): MockNode | null {
	if (node.type === "text") {
		return new MockText(node.value);
	}
	if (node.type === "comment") {
		return new MockComment(node.value);
	}
	if (node.type === "element") {
		const el = new MockElement(node.tagName);
		const props = (node as HastElement).properties ?? {};
		for (const [key, rawVal] of Object.entries(props)) {
			if (rawVal === false || rawVal === null || rawVal === undefined) continue;
			const attrName = hastPropertyToAttrName(key);
			const attrVal = Array.isArray(rawVal)
				? rawVal.join(" ")
				: rawVal === true
					? ""
					: String(rawVal);
			el.setAttribute(attrName, attrVal);
		}
		for (const child of node.children) {
			const converted = hastToMockNode(child as RootContent);
			if (converted) el.appendChild(converted);
		}
		return el;
	}
	return null;
}

class MockTemplateElement extends MockElement {
	content: MockNode = new MockNode(11);

	constructor() {
		super("template");
	}

	set innerHTML(html: string) {
		this.content = new MockNode(11);
		const tree: HastRoot = fromHtml(html, { fragment: true });
		for (const child of tree.children) {
			const converted = hastToMockNode(child);
			if (converted) {
				this.content.appendChild(converted);
			}
		}
	}

	get innerHTML(): string {
		return this.content.toHtml();
	}
}

function createMockDocument(): Document {
	return {
		createElement(tag: string): HTMLElement {
			if (tag.toLowerCase() === "template") {
				return new MockTemplateElement() as unknown as HTMLElement;
			}
			return new MockElement(tag) as unknown as HTMLElement;
		},
	} as unknown as Document;
}

test("Task 3: studio script, batch launcher, legacy studio deletion, and astro.config.mjs redirect/sitemap guards", () => {
	const pkg = JSON.parse(readRepoFile("package.json")) as {
		scripts?: Record<string, string>;
	};
	assert.equal(pkg.scripts?.studio, "astro dev --open /admin/");

	const bat = readRepoFile("start-studio.bat");
	assert.match(bat, /\/admin\//);
	assert.doesNotMatch(bat, /\/__studio\//);

	assert.equal(
		existsSync(path.join(ROOT, "studio", "vite-studio-plugin.ts")),
		false,
		"legacy studio/vite-studio-plugin.ts must be deleted",
	);
	assert.equal(
		existsSync(path.join(ROOT, "studio")),
		false,
		"legacy studio/ directory must be deleted",
	);

	const astroConfig = readRepoFile("astro.config.mjs");
	assert.doesNotMatch(astroConfig, /studio\/vite-studio-plugin/);
	assert.match(astroConfig, /pathname\.startsWith\("\/admin-preview\/"\)/);
	assert.match(astroConfig, /\/__studio/);
	assert.match(astroConfig, /\/admin\//);
});

test("Task 3: robots.txt.ts disallows /admin-preview/ and check-internal-links.ts skips /admin-preview targets", async () => {
	const robotsSource = readRepoFile("src/pages/robots.txt.ts");
	assert.match(robotsSource, /Disallow:\s*\/admin-preview\//);

	const linkCheckerSource = readRepoFile("scripts/check-internal-links.ts");
	assert.match(linkCheckerSource, /\/admin-preview/);

	const linkMod = (await import("../scripts/check-internal-links.ts")) as {
		resolveDistTarget?: (
			sourceHtml: string,
			rawRef: string,
		) => { resolvedPath: string; skipped: boolean };
	};
	assert.equal(typeof linkMod.resolveDistTarget, "function");
	if (linkMod.resolveDistTarget) {
		const resRoot = linkMod.resolveDistTarget(
			path.join(ROOT, "dist", "index.html"),
			"/admin-preview",
		);
		assert.equal(resRoot.skipped, true);

		const resShell = linkMod.resolveDistTarget(
			path.join(ROOT, "dist", "index.html"),
			"/admin-preview/post/?theme=dark",
		);
		assert.equal(resShell.skipped, true);

		const resReal = linkMod.resolveDistTarget(
			path.join(ROOT, "dist", "index.html"),
			"/about/",
		);
		assert.equal(resReal.skipped, false);
	}
});

test("Task 3: Layout.astro, MainGridLayout.astro, EventPortalLayout.astro, and AxiaPasswordGate.astro enforce admin-preview guards", () => {
	const layout = readRepoFile("src/layouts/Layout.astro");
	assert.match(layout, /previewAsHome\?:\s*boolean/);
	assert.match(
		layout,
		/Astro\.url\.pathname\.startsWith\("\/admin-preview\/"\)/,
	);
	assert.match(
		layout,
		/const\s+isGeneratedOg\s*=\s*!isAdminPreview\s*&&\s*siteConfig\.post\.generateOgImages/,
	);
	assert.doesNotMatch(layout, /\/__studio\/bridge\.js/);
	assert.match(layout, /new URLSearchParams\(window\.location\.search\)/);

	const mainGrid = readRepoFile("src/layouts/MainGridLayout.astro");
	assert.match(mainGrid, /previewAsHome\?:\s*boolean/);
	assert.match(mainGrid, /Boolean\(previewAsHome\)\s*\|\|\s*isHomePage/);

	const portalLayout = readRepoFile("src/layouts/EventPortalLayout.astro");
	assert.match(
		portalLayout,
		/Astro\.url\.pathname\.startsWith\("\/admin-preview\/"\)/,
	);
	assert.match(
		portalLayout,
		/!isAdminPreview\s*&&\s*siteSettings\.site\.showLoadingScreen/,
	);
	assert.match(
		portalLayout,
		/!isAdminPreview\s*&&\s*siteSettings\.site\.devGateEnabled/,
	);

	const passwordGate = readRepoFile(
		"src/components/features/AxiaPasswordGate.astro",
	);
	assert.match(passwordGate, /\/admin-preview/);
});

test("Task 3: adminPreview.ts types and context.json.ts static endpoint exist and export required contracts", () => {
	const typesPath = path.join(ROOT, "src/types/adminPreview.ts");
	assert.equal(existsSync(typesPath), true, "src/types/adminPreview.ts exists");
	const typesSource = readRepoFile("src/types/adminPreview.ts");
	assert.match(typesSource, /export interface AdminPreviewContext\b/);
	assert.match(typesSource, /export interface AxiaPreviewUpdateMessage\b/);
	assert.match(typesSource, /export interface AxiaPreviewReadyMessage\b/);
	assert.match(typesSource, /export interface AxiaPreviewFocusFieldMessage\b/);
	assert.equal(/[\u2013\u2014]/.test(typesSource), false);

	const contextPath = path.join(
		ROOT,
		"src/pages/admin-preview/context.json.ts",
	);
	assert.equal(
		existsSync(contextPath),
		true,
		"src/pages/admin-preview/context.json.ts exists",
	);
	const contextSource = readRepoFile("src/pages/admin-preview/context.json.ts");
	assert.match(
		contextSource,
		/export const prerender(?:\s*:\s*boolean)?\s*=\s*true/,
	);
	assert.match(contextSource, /export const GET\s*:\s*APIRoute/);
	assert.match(contextSource, /import\.meta\.glob/);
	assert.equal(/[\u2013\u2014]/.test(contextSource), false);
});

test("Task 4 (Review Focus #2): resolvePreviewAssetUrl resolves blob: overrides first, assetMap second, and raw /uploads/ verbatim without _thumbs", async () => {
	const mainMod = await import("../src/scripts/admin-preview-main.ts");
	assert.equal(typeof mainMod.resolvePreviewAssetUrl, "function");

	const assetUrls: Record<string, string> = {
		"/uploads/draft-poster.webp": "blob:http://localhost:4321/abc-123",
		"assets/images/axia-avatar.webp":
			"blob:http://localhost:4321/override-avatar",
	};
	const assetMap: Record<string, string> = {
		"assets/images/axia-avatar.webp": "/_astro/axia-avatar.1a2b3c.webp",
		"/src/assets/images/axia-avatar.webp": "/_astro/axia-avatar.1a2b3c.webp",
		"assets/images/DesktopWallpaper/axia-d01-prism-sky.webp":
			"/_astro/axia-d01-prism-sky.9f8e7d.webp",
	};

	// 1. Unsaved blob: URL from Sveltia getAsset() wins over assetMap and public path
	assert.equal(
		mainMod.resolvePreviewAssetUrl(
			"/uploads/draft-poster.webp",
			assetUrls,
			assetMap,
		),
		"blob:http://localhost:4321/abc-123",
	);
	assert.equal(
		mainMod.resolvePreviewAssetUrl(
			"assets/images/axia-avatar.webp",
			assetUrls,
			assetMap,
		),
		"blob:http://localhost:4321/override-avatar",
	);

	// 2. Bundled Vite source paths resolve via assetMap across prefix variants
	assert.equal(
		mainMod.resolvePreviewAssetUrl(
			"assets/images/axia-avatar.webp",
			{},
			assetMap,
		),
		"/_astro/axia-avatar.1a2b3c.webp",
	);
	assert.equal(
		mainMod.resolvePreviewAssetUrl(
			"/src/assets/images/axia-avatar.webp",
			{},
			assetMap,
		),
		"/_astro/axia-avatar.1a2b3c.webp",
	);
	assert.equal(
		mainMod.resolvePreviewAssetUrl(
			"src/assets/images/DesktopWallpaper/axia-d01-prism-sky.webp",
			{},
			assetMap,
		),
		"/_astro/axia-d01-prism-sky.9f8e7d.webp",
	);

	// 3. Raw /uploads/... path stays verbatim (NEVER rewritten to /uploads/_thumbs/...)
	const uploadedUrl = mainMod.resolvePreviewAssetUrl(
		"/uploads/new-banner.webp",
		{},
		assetMap,
	);
	assert.equal(uploadedUrl, "/uploads/new-banner.webp");
	assert.equal(uploadedUrl.includes("_thumbs"), false);

	// 4. Empty input returns empty string
	assert.equal(mainMod.resolvePreviewAssetUrl("   ", assetUrls, assetMap), "");
});

test("Task 4 (Review Focus #3): scrubPreviewHtmlFragment strips XSS vectors while preserving Firefly callouts, spoilers, wiki cards, SVG, and allowlisted iframes", async () => {
	const mainMod = await import("../src/scripts/admin-preview-main.ts");
	assert.equal(typeof mainMod.scrubPreviewHtmlFragment, "function");

	const doc = createMockDocument();
	const dirtyHtml = [
		"<p>Safe intro <spoiler>secret lore</spoiler></p>",
		"<script>window.__pwned = true;</script>",
		'<object data="https://evil.example/payload.swf"></object>',
		'<img src="/uploads/poster.webp" alt="Poster" width="600" height="400" onerror="alert(1)" onload="evil()">',
		'<a href="javascript:alert(1)">Bad JS Link</a>',
		'<a href="data:text/html,<script>alert(1)</script>">Bad Data Link</a>',
		'<div class="callout" data-callout="note"><div class="callout-title">Note</div><div class="callout-content"><p>Body</p></div></div>',
		'<a class="card-wiki-link no-styling" href="/wiki/performers/hana-minase/"><div class="wlc-info"><div class="wlc-title">Hana Minase</div></div></a>',
		'<svg viewBox="0 0 24 24" width="24" height="24"><path d="M0 0h24v24H0z" onclick="evil()"></path></svg>',
		'<iframe src="https://evil.example/embed/123" width="800" height="450"></iframe>',
		'<iframe src="https://www.youtube-nocookie.com/embed/abc123XYZ" srcdoc="<script>alert(1)</script>" width="800" height="450" allowfullscreen></iframe>',
	].join("\n");

	const fragment = mainMod.scrubPreviewHtmlFragment(
		dirtyHtml,
		doc,
	) as unknown as MockNode;
	const cleaned = fragment.toHtml();

	assert.doesNotMatch(cleaned, /<script/i);
	assert.doesNotMatch(cleaned, /<object/i);
	assert.doesNotMatch(cleaned, /\bonerror\b/i);
	assert.doesNotMatch(cleaned, /\bonload\b/i);
	assert.doesNotMatch(cleaned, /\bonclick\b/i);
	assert.doesNotMatch(cleaned, /javascript:/i);
	assert.doesNotMatch(cleaned, /data:text\/html/i);
	assert.doesNotMatch(cleaned, /evil\.example/i);
	assert.doesNotMatch(cleaned, /\bsrcdoc\b/i);

	assert.match(cleaned, /<spoiler>secret lore<\/spoiler>/);
	assert.match(cleaned, /class="callout"/);
	assert.match(cleaned, /data-callout="note"/);
	assert.match(cleaned, /class="card-wiki-link no-styling"/);
	assert.match(cleaned, /href="\/wiki\/performers\/hana-minase\/"/);
	assert.match(cleaned, /<svg\b/);
	assert.match(
		cleaned,
		/src="https:\/\/www\.youtube-nocookie\.com\/embed\/abc123XYZ"/,
	);
});

test("Task 4: computeBacklinksFromContext resolves performer lineups and wiki/post bodyTargets accurately", async () => {
	const mainMod = await import("../src/scripts/admin-preview-main.ts");
	assert.equal(typeof mainMod.computeBacklinksFromContext, "function");

	const mockCtx: AdminPreviewContext = {
		generatedAt: "2026-12-06T00:00:00.000Z",
		bundledIconSets: ["material-symbols"],
		assetMap: {},
		performers: {
			"hana-minase": {
				slug: "hana-minase",
				href: "/wiki/performers/hana-minase/",
				name: "Hana Minase",
				role: "Anisong Vocalist",
				category: "Anisong Vocalist",
				bio: "",
				avatar: "",
				initials: "HM",
				city: "Kota Bandung",
				status: "Active",
				socials: [],
				bodyTargets: ["wiki/axia-base-and-lore"],
			},
		},
		wiki: {
			"axia-base-and-lore": {
				slug: "axia-base-and-lore",
				href: "/wiki/axia-base-and-lore/",
				title: "Axia Base & Lore",
				category: "Axia Lore & Community",
				summary: "",
				city: "Kota Bandung",
				status: "Active",
				image: "",
				updatedYmd: "2026-12-01",
				featured: true,
				tags: [],
				bodyTargets: [],
			},
		},
		events: {
			"bandung-anisong-night": {
				slug: "bandung-anisong-night",
				href: "/eventcalendar/bandung-anisong-night/",
				title: "Bandung Anisong Night",
				description: "",
				startYmd: "2026-12-20",
				endYmd: "2026-12-20",
				dateRange: "Dec 20, 2026",
				venue: "Braga Hall",
				city: "Kota Bandung",
				region: "Jawa Barat",
				eventType: "Idol / Anisong Live",
				entryType: "paid",
				htm: "Rp 50.000",
				admissionLabel: "HTM Rp 50.000",
				admissionClass: "",
				time: "18:00 - 21:00",
				timezone: "WIB",
				status: "upcoming",
				statusLabel: "Upcoming",
				statusClass: "",
				majorEvent: false,
				ticketUrl: "",
				image: "",
				tags: [],
				lineupSlugs: ["hana-minase"],
				bodyTargets: [],
			},
		},
		editions: {
			"axia-winter-live-2026": {
				slug: "axia-winter-live-2026",
				urlSlug: "axia-winter-live-2026",
				href: "/events/axia-winter-live-2026/",
				title: "Axia Winter Live 2026",
				editionCode: "AWL-2026",
				subtitle: "",
				description: "",
				startYmd: "2026-12-27",
				endYmd: "2026-12-27",
				dateRange: "Dec 27, 2026",
				venue: "Eldorado Dome",
				city: "Kota Bandung",
				region: "Jawa Barat",
				eventType: "Idol / Anisong Live",
				entryType: "paid",
				htm: "Rp 75.000",
				admissionLabel: "HTM Rp 75.000",
				admissionClass: "",
				time: "13:00 - 21:00",
				timezone: "WIB",
				status: "upcoming",
				statusLabel: "Upcoming",
				statusClass: "",
				featured: true,
				syncToCalendar: true,
				majorEvent: true,
				ticketUrl: "",
				heroImage: "",
				tags: [],
				wikiLineupSlugs: [],
				guestWikiSlugs: ["hana-minase"],
				bodyTargets: [],
			},
		},
		posts: {
			"liputan-axia": {
				slug: "liputan-axia",
				href: "/posts/liputan-axia/",
				title: "Liputan Panggung Axia",
				publishedYmd: "2026-12-01",
				updatedYmd: "",
				description: "",
				category: "Recap",
				tags: [],
				image: "",
				useRandomCover: false,
				encrypted: false,
				series: "",
				bodyTargets: ["performers/hana-minase", "axia-base-and-lore"],
			},
		},
		galleryAlbums: {},
	};

	const performerBacklinks = mainMod.computeBacklinksFromContext(
		mockCtx,
		"performers",
		"hana-minase",
	);
	assert.equal(performerBacklinks.length, 3);
	assert.deepEqual(
		performerBacklinks.map((b) => b.href),
		[
			"/eventcalendar/bandung-anisong-night/",
			"/events/axia-winter-live-2026/",
			"/posts/liputan-axia/",
		],
	);

	const wikiBacklinks = mainMod.computeBacklinksFromContext(
		mockCtx,
		"wiki",
		"axia-base-and-lore",
	);
	assert.equal(wikiBacklinks.length, 2);
	assert.deepEqual(
		wikiBacklinks.map((b) => b.href),
		["/wiki/performers/hana-minase/", "/posts/liputan-axia/"],
	);
});

test("Task 4: all 9 MainGridLayout .astro preview shells enforce noindex, pagefind-ignore, postSlug/previewAsHome rules, and postMessage origin contract", () => {
	const mainScript = readRepoFile("src/scripts/admin-preview-main.ts");
	assert.match(mainScript, /event\.origin\s*!==\s*window\.location\.origin/);
	assert.match(mainScript, /axia:preview:ready/);
	assert.match(mainScript, /axia:preview:update/);
	assert.match(mainScript, /axia:preview:focus-field/);
	assert.equal(/[\u2013\u2014]/.test(mainScript), false);

	const proseCss = readRepoFile("src/styles/admin-preview-prose.css");
	assert.match(proseCss, /\.steps\b/);
	assert.match(proseCss, /\.timeline\b/);
	assert.match(proseCss, /\.code-group\b/);
	assert.match(proseCss, /\[data-preview-field\]/);
	assert.equal(/[\u2013\u2014]/.test(proseCss), false);

	const shells = [
		"post",
		"event",
		"wiki",
		"performer",
		"dynamic",
		"project",
		"spec",
		"settings-home",
		"directory",
	] as const;

	for (const shell of shells) {
		const relPath = `src/pages/admin-preview/${shell}.astro`;
		assert.equal(
			existsSync(path.join(ROOT, relPath)),
			true,
			`${relPath} must exist`,
		);
		const content = readRepoFile(relPath);

		assert.match(
			content,
			/<meta\s+slot="head"\s+name="robots"\s+content="noindex,\s*nofollow"\s*\/>/,
			`${relPath} must set noindex, nofollow`,
		);
		assert.match(
			content,
			/data-pagefind-ignore="all"/,
			`${relPath} must ignore Pagefind`,
		);
		assert.doesNotMatch(
			content,
			/data-pagefind-body/,
			`${relPath} must contain zero data-pagefind-body`,
		);
		assert.doesNotMatch(
			content,
			/\bsrc\s*=\s*(?:""|'')/,
			`${relPath} must contain zero empty src=""`,
		);
		assert.equal(
			/[\u2013\u2014]/.test(content),
			false,
			`${relPath} must contain zero em/en dashes`,
		);
		assert.match(
			content,
			/data-preview-field=/,
			`${relPath} must expose data-preview-field regions`,
		);

		if (shell === "post") {
			assert.match(
				content,
				/postSlug="preview"/,
				'post.astro must pass postSlug="preview"',
			);
		} else {
			assert.doesNotMatch(
				content,
				/\bpostSlug\s*=/,
				`${relPath} must NOT pass postSlug`,
			);
		}

		if (shell === "settings-home") {
			assert.match(
				content,
				/previewAsHome=\{true\}/,
				"settings-home.astro must pass previewAsHome={true}",
			);
		}
	}
});
