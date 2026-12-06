import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const ROOT = process.cwd();
const EDITION_ASTRO_PATH = path.join(
	ROOT,
	"src/pages/admin-preview/edition.astro",
);
const PORTAL_ASTRO_PATH = path.join(
	ROOT,
	"src/pages/admin-preview/event-portal.astro",
);
const PORTAL_SCRIPT_PATH = path.join(
	ROOT,
	"src/scripts/admin-preview-portal.ts",
);

const EXPECTED_EDITION_MODULE_ORDER: ReadonlyArray<{
	id: string;
	field: string;
}> = [
	{ id: "registration", field: "registrations" },
	{ id: "lineup", field: "guests" },
	{ id: "floormap", field: "floorMap" },
	{ id: "mascot", field: "mascot" },
	{ id: "rundown", field: "rundown" },
	{ id: "tickets", field: "tickets" },
	{ id: "tenants", field: "tenants" },
	{ id: "merch", field: "merch" },
	{ id: "news", field: "news" },
	{ id: "access", field: "access" },
	{ id: "partners", field: "partners" },
	{ id: "faq", field: "faq" },
];

test("edition.astro and event-portal.astro enforce EventPortalLayout, noindex, pagefind exclusions, and safe initial attributes", () => {
	assert.equal(
		fs.existsSync(EDITION_ASTRO_PATH),
		true,
		"edition.astro must exist",
	);
	assert.equal(
		fs.existsSync(PORTAL_ASTRO_PATH),
		true,
		"event-portal.astro must exist",
	);

	for (const [label, filePath] of [
		["edition.astro", EDITION_ASTRO_PATH],
		["event-portal.astro", PORTAL_ASTRO_PATH],
	] as const) {
		const src = fs.readFileSync(filePath, "utf8");

		assert.match(
			src,
			/import\s+EventPortalLayout\s+from\s+["']@\/layouts\/EventPortalLayout\.astro["']/,
			`${label} must import EventPortalLayout`,
		);
		assert.match(
			src,
			/<EventPortalLayout\b/,
			`${label} must render EventPortalLayout`,
		);
		assert.match(
			src,
			/<meta\s+slot=["']head["']\s+name=["']robots["']\s+content=["']noindex,\s*nofollow["']\s*\/>/,
			`${label} must include noindex, nofollow meta tag in head slot`,
		);
		assert.match(
			src,
			/data-pagefind-ignore=["']all["']/,
			`${label} must set data-pagefind-ignore="all"`,
		);
		assert.equal(
			src.includes("data-pagefind-body"),
			false,
			`${label} must not contain data-pagefind-body`,
		);
		assert.doesNotMatch(
			src,
			/\bsrc=["']\s*["']/,
			`${label} must not contain empty src="" attributes`,
		);
		assert.equal(
			src.includes("\u2014") || src.includes("\u2013"),
			false,
			`${label} must not contain em or en dashes`,
		);
	}
});

test("edition.astro mounts all 12 microsite modules in exact [slug].astro order with data-preview-field markers", () => {
	const src = fs.readFileSync(EDITION_ASTRO_PATH, "utf8");

	let lastPos = -1;
	for (const mod of EXPECTED_EDITION_MODULE_ORDER) {
		const pattern = new RegExp(
			`<section[^>]*\\bid=["']${mod.id}["'][^>]*\\bdata-preview-field=["']${mod.field}["']|<section[^>]*\\bdata-preview-field=["']${mod.field}["'][^>]*\\bid=["']${mod.id}["']`,
		);
		const match = pattern.exec(src);
		assert.ok(
			match,
			`edition.astro must define <section id="${mod.id}" data-preview-field="${mod.field}">`,
		);
		assert.ok(
			match.index > lastPos,
			`edition.astro module #${mod.id} must appear after previous module in exact order`,
		);
		lastPos = match.index;
	}

	assert.match(
		src,
		/data-preview-field=["']body["']/,
		'edition.astro must include a data-preview-field="body" prose mount',
	);
});

test("computeReadableOnColor, hasEditionAccessContent, and isAllowedEmbedUrl handle Review Focus #3 and #5", async () => {
	const mod = await import("../src/scripts/admin-preview-portal.ts");

	assert.equal(mod.computeReadableOnColor("#38bdf8"), "#090d1a");
	assert.equal(mod.computeReadableOnColor("#ffffff"), "#090d1a");
	assert.equal(mod.computeReadableOnColor("#0c6fc4"), "#ffffff");
	assert.equal(mod.computeReadableOnColor("#c22774"), "#ffffff");

	assert.equal(
		mod.hasEditionAccessContent({
			address: "",
			mapsUrl: "",
			mapsEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18",
			transportTips: [],
			rules: [],
		}),
		true,
	);
	assert.equal(
		mod.hasEditionAccessContent({
			address: "   ",
			mapsUrl: "",
			mapsEmbedUrl: "",
			transportTips: [],
			rules: [],
		}),
		false,
	);
	assert.equal(
		mod.hasEditionAccessContent({
			rules: ["Patuhi arahan keamanan venue."],
		}),
		true,
	);

	assert.equal(
		mod.isAllowedEmbedUrl("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"),
		true,
	);
	assert.equal(
		mod.isAllowedEmbedUrl("https://www.youtube.com/embed/dQw4w9WgXcQ"),
		true,
	);
	assert.equal(
		mod.isAllowedEmbedUrl("https://www.google.com/maps/embed?pb=!1m18!1m12"),
		true,
	);
	assert.equal(
		mod.isAllowedEmbedUrl(
			"https://www.openstreetmap.org/export/embed.html?bbox=107.5,6.9",
		),
		true,
	);

	assert.equal(mod.isAllowedEmbedUrl("javascript:alert(1)"), false);
	assert.equal(
		mod.isAllowedEmbedUrl("http://www.google.com/maps/embed?pb=123"),
		false,
	);
	assert.equal(mod.isAllowedEmbedUrl("https://evil.example/embed"), false);
	assert.equal(
		mod.isAllowedEmbedUrl(
			"https://www.youtube-nocookie.com.evil.example/embed/abc",
		),
		false,
	);
});

test("resolvePreviewAssetUrl, resolveEditionPreviewLineup, and buildEditionPreviewJumpLinks preserve asset priority and relational parity", async () => {
	const mod = await import("../src/scripts/admin-preview-portal.ts");

	const assetUrls = {
		"/uploads/draft.webp": "blob:https://axia.zone.id/draft-123",
	};
	const assetMap = {
		"assets/images/axia-avatar.webp": "/_astro/axia-avatar.hash.webp",
	};

	assert.equal(
		mod.resolvePreviewAssetUrl("/uploads/draft.webp", assetUrls, assetMap),
		"blob:https://axia.zone.id/draft-123",
	);
	assert.equal(
		mod.resolvePreviewAssetUrl(
			"assets/images/axia-avatar.webp",
			assetUrls,
			assetMap,
		),
		"/_astro/axia-avatar.hash.webp",
	);
	assert.equal(
		mod.resolvePreviewAssetUrl(
			"/src/assets/images/axia-avatar.webp",
			assetUrls,
			assetMap,
		),
		"/_astro/axia-avatar.hash.webp",
	);
	const uploadedUrl = mod.resolvePreviewAssetUrl(
		"/uploads/Hero.webp",
		assetUrls,
		assetMap,
	);
	assert.equal(uploadedUrl, "/uploads/Hero.webp");
	assert.equal(uploadedUrl.includes("_thumbs"), false);

	assert.equal(mod.isAllowedPreviewUrl("javascript:alert(1)"), false);
	assert.equal(mod.isAllowedPreviewUrl("data:text/html,<script>"), false);
	assert.equal(mod.isAllowedPreviewUrl("blob:https://axia.zone.id/123"), true);
	assert.equal(mod.isAllowedPreviewUrl("#rundown"), true);

	const performers = {
		"hana-minase": {
			slug: "hana-minase",
			href: "/wiki/performers/hana-minase/",
			name: "Hana Minase",
			role: "Anisong Vocalist",
			category: "Anisong Vocalist",
			bio: "Bandung soloist",
			avatar: "/uploads/hana.webp",
			initials: "HM",
			city: "Kota Bandung",
			status: "Active",
			socials: [{ label: "YouTube", url: "https://youtube.com/@hana" }],
			bodyTargets: [],
		},
		"ren-takahashi": {
			slug: "ren-takahashi",
			href: "/wiki/performers/ren-takahashi/",
			name: "Ren Takahashi",
			role: "Anikura DJ",
			category: "Anikura DJ",
			bio: "Club selector",
			avatar: "assets/images/axia-avatar.webp",
			initials: "RT",
			city: "Jakarta",
			status: "Active",
			socials: [{ label: "Instagram", url: "https://instagram.com/ren" }],
			bodyTargets: [],
		},
	};

	const lineup = mod.resolveEditionPreviewLineup(
		[
			{
				name: "",
				role: "Opening Headliner",
				tier: "Guest Star",
				day: "Day 1",
				photo: "",
				logo: "",
				nameDisplay: "title",
				bio: "",
				wikiSlug: "hana-minase",
				socialLabel: "",
				socialUrl: "",
			},
		],
		["hana-minase", "ren-takahashi"],
		performers,
		assetUrls,
		assetMap,
	);

	assert.equal(lineup.length, 2);
	assert.equal(lineup[0]?.name, "Hana Minase");
	assert.equal(lineup[0]?.role, "Opening Headliner");
	assert.equal(lineup[0]?.photo, "/uploads/hana.webp");
	assert.equal(lineup[0]?.wikiUrl, "/wiki/performers/hana-minase/");
	assert.equal(lineup[0]?.isHeadliner, true);
	assert.equal(lineup[1]?.name, "Ren Takahashi");
	assert.equal(lineup[1]?.photo, "/_astro/axia-avatar.hash.webp");
	assert.equal(lineup[1]?.isHeadliner, false);

	const jumps = mod.buildEditionPreviewJumpLinks({
		news: true,
		mascot: true,
		lineup: true,
		rundown: true,
		tickets: true,
		registration: true,
		floorMap: true,
		tenants: false,
		merch: false,
		access: true,
		partners: true,
		faq: true,
	});
	assert.deepEqual(
		jumps.primary.map((j) => j.id),
		["registration", "lineup", "floormap", "rundown", "tickets"],
	);
	assert.equal(jumps.drawer.length, 10);
});

test("admin-preview-portal.ts enforces origin check, EventPortal CSS tokens, ep-anim-ready classes, and shell wiring", () => {
	assert.equal(
		fs.existsSync(PORTAL_SCRIPT_PATH),
		true,
		"src/scripts/admin-preview-portal.ts must exist",
	);
	const scriptSrc = fs.readFileSync(PORTAL_SCRIPT_PATH, "utf8");
	const editionSrc = fs.readFileSync(EDITION_ASTRO_PATH, "utf8");
	const portalSrc = fs.readFileSync(PORTAL_ASTRO_PATH, "utf8");

	assert.match(scriptSrc, /--ep-accent\b/);
	assert.doesNotMatch(scriptSrc, /setProperty\(\s*["']--ep-primary["']/);
	assert.match(scriptSrc, /--ep-on-accent\b/);
	assert.match(scriptSrc, /--ep-secondary\b/);
	assert.match(scriptSrc, /--ep-on-secondary\b/);
	assert.match(scriptSrc, /--ep-custom-bg\b/);
	assert.match(scriptSrc, /data-ep-theme\b/);
	assert.match(scriptSrc, /ep-hero-shown\b/);
	assert.match(scriptSrc, /is-shown\b/);
	assert.match(scriptSrc, /is-settled\b/);
	assert.match(
		scriptSrc,
		/event\.origin\s*!==\s*window\.location\.origin/,
		"must drop cross-origin postMessage events",
	);
	assert.doesNotMatch(
		scriptSrc,
		/postMessage\([^)]*,\s*["']\*["']\s*\)/,
		"must never pass wildcard targetOrigin to postMessage",
	);
	assert.match(scriptSrc, /axia-dev-gate|axia-password-gate/);
	assert.match(scriptSrc, /axia-loading-screen/);
	assert.equal(
		scriptSrc.includes("\u2014") || scriptSrc.includes("\u2013"),
		false,
		"admin-preview-portal.ts must not contain em or en dashes",
	);

	assert.match(editionSrc, /initPortalAdminPreview\(\s*["']edition["']\s*\)/);
	assert.match(
		portalSrc,
		/initPortalAdminPreview\(\s*["']event-portal["']\s*\)/,
	);
});

test("scrubPreviewHtmlFragment strips XSS vectors and non-allowlisted iframes while keeping Firefly prose elements", async () => {
	const mod = await import("../src/scripts/admin-preview-portal.ts");

	interface MockAttr {
		name: string;
		value: string;
	}

	class MockNode {
		nodeType: number;
		parentNode: MockElement | null = null;
		childNodes: MockNode[] = [];
		constructor(nodeType: number) {
			this.nodeType = nodeType;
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
	}

	class MockText extends MockNode {
		data: string;
		constructor(data: string) {
			super(3);
			this.data = data;
		}
	}

	class MockElement extends MockNode {
		tagName: string;
		attributes: MockAttr[] = [];
		constructor(tagName: string) {
			super(1);
			this.tagName = tagName.toUpperCase();
		}
		setAttribute(name: string, value: string): void {
			const existing = this.attributes.find(
				(a) => a.name.toLowerCase() === name.toLowerCase(),
			);
			if (existing) existing.value = value;
			else this.attributes.push({ name, value });
		}
		getAttribute(name: string): string | null {
			const found = this.attributes.find(
				(a) => a.name.toLowerCase() === name.toLowerCase(),
			);
			return found ? found.value : null;
		}
		removeAttribute(name: string): void {
			this.attributes = this.attributes.filter(
				(a) => a.name.toLowerCase() !== name.toLowerCase(),
			);
		}
		appendChild(child: MockNode): MockNode {
			child.parentNode = this;
			this.childNodes.push(child);
			return child;
		}
		serialize(): string {
			return this.childNodes
				.map((n) => {
					if (n instanceof MockText) return n.data;
					if (n instanceof MockElement) {
						const tag = n.tagName.toLowerCase();
						const attrs = n.attributes
							.map((a) => ` ${a.name}="${a.value}"`)
							.join("");
						return `<${tag}${attrs}>${n.serialize()}</${tag}>`;
					}
					return "";
				})
				.join("");
		}
	}

	function parseSimpleHtmlInto(html: string, root: MockElement): void {
		const tokenRe = /<!--[\s\S]*?-->|<\/?([a-zA-Z0-9:-]+)([^>]*)>|([^<]+)/g;
		const stack: MockElement[] = [root];
		const voidTags = new Set([
			"img",
			"br",
			"hr",
			"source",
			"meta",
			"link",
			"input",
		]);
		let match = tokenRe.exec(html);
		while (match !== null) {
			const full = match[0];
			if (full.startsWith("<!--")) {
				const c = new MockNode(8);
				stack[stack.length - 1]?.appendChild(c);
			} else if (match[1]) {
				const tag = match[1].toLowerCase();
				const rawAttrs = match[2] || "";
				if (full.startsWith("</")) {
					if (stack.length > 1) stack.pop();
				} else {
					const el = new MockElement(tag);
					const attrRe = /([a-zA-Z0-9:_-]+)(?:="([^"]*)")?/g;
					let am = attrRe.exec(rawAttrs);
					while (am !== null) {
						if (am[1] !== "/") {
							el.setAttribute(am[1], am[2] ?? "");
						}
						am = attrRe.exec(rawAttrs);
					}
					stack[stack.length - 1]?.appendChild(el);
					const selfClosing =
						rawAttrs.trim().endsWith("/") || voidTags.has(tag);
					if (!selfClosing) stack.push(el);
				}
			} else if (match[3]) {
				stack[stack.length - 1]?.appendChild(new MockText(match[3]));
			}
			match = tokenRe.exec(html);
		}
	}

	const mockDoc = {
		createElement(tag: string) {
			if (tag.toLowerCase() === "template") {
				const content = new MockElement("fragment");
				return {
					content,
					set innerHTML(val: string) {
						content.childNodes = [];
						parseSimpleHtmlInto(val, content);
					},
				};
			}
			return new MockElement(tag);
		},
	} as unknown as Document;

	const dirty = [
		'<script>alert("xss")</script>',
		'<div class="callout" data-callout="note" onclick="evil()"><p>Safe <spoiler>secret</spoiler></p></div>',
		'<a class="card-wiki-link" href="javascript:alert(1)">BadHref</a>',
		'<a href="/wiki/performers/hana-minase/">GoodHref</a>',
		'<img src="" onerror="alert(1)" />',
		'<img src="/uploads/poster.webp" onload="evil()" alt="Poster" />',
		'<iframe src="https://evil.example/embed"></iframe>',
		'<iframe src="https://www.youtube-nocookie.com/embed/abc123XYZ" title="PV"></iframe>',
		'<svg viewBox="0 0 10 10"><path d="M0 0L10 10"></path></svg>',
	].join("");

	const frag = mod.scrubPreviewHtmlFragment(
		dirty,
		mockDoc,
	) as unknown as MockElement;
	const cleanHtml = frag.serialize();

	assert.equal(cleanHtml.includes("<script"), false);
	assert.equal(cleanHtml.includes("onclick"), false);
	assert.equal(cleanHtml.includes("onerror"), false);
	assert.equal(cleanHtml.includes("onload"), false);
	assert.equal(cleanHtml.includes("javascript:"), false);
	assert.equal(cleanHtml.includes("evil.example"), false);
	assert.equal(cleanHtml.includes('src=""'), false);

	assert.equal(cleanHtml.includes('data-callout="note"'), true);
	assert.equal(cleanHtml.includes("<spoiler>secret</spoiler>"), true);
	assert.equal(
		cleanHtml.includes('href="/wiki/performers/hana-minase/"'),
		true,
	);
	assert.equal(cleanHtml.includes('src="/uploads/poster.webp"'), true);
	assert.equal(
		cleanHtml.includes(
			'src="https://www.youtube-nocookie.com/embed/abc123XYZ"',
		),
		true,
	);
	assert.equal(cleanHtml.includes("<svg"), true);
});

test("isAllowedPreviewUrl and safePreviewHref block control-char scheme bypasses, protocol-relative URLs, and dynamic javascript: CTAs", async () => {
	const mod = await import("../src/scripts/admin-preview-portal.ts");

	assert.equal(mod.isAllowedPreviewUrl("java\tscript:alert(1)"), false);
	assert.equal(mod.isAllowedPreviewUrl("java\nscript:alert(1)"), false);
	assert.equal(mod.isAllowedPreviewUrl("\u0000javascript:alert(1)"), false);
	assert.equal(mod.isAllowedPreviewUrl("//evil.example/payload"), false);
	assert.equal(mod.isAllowedPreviewUrl("   //evil.example/payload"), false);

	assert.equal(mod.safePreviewHref("javascript:alert(1)"), "#");
	assert.equal(mod.safePreviewHref("java\tscript:alert(1)", "#top"), "#top");
	assert.equal(mod.safePreviewHref("//evil.example/hijack"), "#");
	assert.equal(
		mod.safePreviewHref("https://axia.zone.id/events/"),
		"https://axia.zone.id/events/",
	);
	assert.equal(mod.safePreviewHref("#tickets"), "#tickets");
});
