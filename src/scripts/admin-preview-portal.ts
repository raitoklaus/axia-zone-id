export interface AdminPreviewPerformerSummary {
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
}

export interface AdminPreviewEditionSummary {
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
}

export interface AdminPreviewContext {
	generatedAt: string;
	bundledIconSets: readonly string[];
	assetMap: Record<string, string>;
	performers: Record<string, AdminPreviewPerformerSummary>;
	wiki: Record<
		string,
		{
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
		}
	>;
	events: Record<
		string,
		{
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
		}
	>;
	editions: Record<string, AdminPreviewEditionSummary>;
	posts: Record<
		string,
		{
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
		}
	>;
	galleryAlbums: Record<
		string,
		{
			photoCount: number;
			photos: string[];
		}
	>;
}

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

export interface AxiaPreviewReadyMessage {
	type: "axia:preview:ready";
	shell: string;
}

export interface AxiaPreviewFocusFieldMessage {
	type: "axia:preview:focus-field";
	fieldPath: string;
}

export interface PreviewGuestSocialLink {
	label: string;
	url: string;
	platform:
		| "instagram"
		| "x"
		| "tiktok"
		| "youtube"
		| "facebook"
		| "spotify"
		| "soundcloud"
		| "discord"
		| "web";
}

export interface ResolvedPortalPreviewMember {
	name: string;
	logo: string;
	nameDisplay: "title" | "logo" | "both";
	role: string;
	tier: string;
	day: string;
	photo: string;
	bio: string;
	wikiUrl: string;
	socialLabel: string;
	socialUrl: string;
	socials: PreviewGuestSocialLink[];
	memberSocials: PreviewGuestSocialLink[];
	isHeadliner: boolean;
}

export interface PortalJumpLink {
	id: string;
	label: string;
}

const DEFAULT_PORTAL_BRAND = "Axia Stage";
const DEFAULT_PORTAL_SUBTITLE = "Official Event Project Portal";
const DEFAULT_PORTAL_TAGLINE =
	"Perayaan musik anisong, panggung kreator, dan budaya ACG dari Bandung untuk komunitas Indonesia.";
const DEFAULT_PORTAL_FOOTER =
	"Axia Stage Portal dikelola bersama Axia Zone ID, Wibu_Baleendah, dan Hayu UtaOdo.";
const DEFAULT_HERO_FALLBACK =
	"/gallery/axia-wallpapers/01-desktop-stage-shards.webp";
const DEFAULT_LOGO_FALLBACK = "/favicon/axia-192.png";
const DEFAULT_MASCOT_FALLBACK =
	"/gallery/axia-showcase/02-axia-keyvisual-prism.webp";

const PRIORITY_JUMP_ORDER: readonly string[] = [
	"registration",
	"lineup",
	"floormap",
	"rundown",
	"tickets",
	"mascot",
	"tenants",
	"merch",
	"news",
	"access",
	"partners",
	"faq",
];

const PARTNER_TIER_ORDER: readonly string[] = [
	"Main Sponsor",
	"Official Partner",
	"Media Partner",
	"Community Partner",
];

const BLOCKED_TAGS: ReadonlySet<string> = new Set([
	"script",
	"style",
	"object",
	"embed",
	"applet",
	"base",
	"link",
	"meta",
	"form",
	"input",
	"textarea",
	"select",
	"option",
	"noscript",
	"template",
]);

const ALLOWED_TAGS: ReadonlySet<string> = new Set([
	"p",
	"div",
	"span",
	"a",
	"strong",
	"b",
	"em",
	"i",
	"u",
	"s",
	"del",
	"ins",
	"mark",
	"code",
	"pre",
	"kbd",
	"samp",
	"sub",
	"sup",
	"small",
	"br",
	"hr",
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
	"ul",
	"ol",
	"li",
	"dl",
	"dt",
	"dd",
	"blockquote",
	"q",
	"cite",
	"abbr",
	"time",
	"figure",
	"figcaption",
	"img",
	"picture",
	"source",
	"table",
	"thead",
	"tbody",
	"tfoot",
	"tr",
	"th",
	"td",
	"caption",
	"colgroup",
	"col",
	"details",
	"summary",
	"section",
	"article",
	"aside",
	"header",
	"footer",
	"nav",
	"button",
	"spoiler",
	"iframe",
	"svg",
	"g",
	"path",
	"rect",
	"circle",
	"ellipse",
	"line",
	"polyline",
	"polygon",
	"text",
	"tspan",
	"defs",
	"marker",
	"clippath",
	"mask",
	"pattern",
	"lineargradient",
	"radialgradient",
	"stop",
	"use",
	"symbol",
	"title",
	"desc",
	"foreignobject",
	"math",
	"semantics",
	"mrow",
	"mi",
	"mo",
	"mn",
	"msup",
	"msub",
	"msubsup",
	"mfrac",
	"msqrt",
	"mroot",
	"mtable",
	"mtr",
	"mtd",
	"mtext",
	"mspace",
	"mover",
	"munder",
	"munderover",
	"menclose",
	"annotation",
]);

export function sanitizePortalHexColor(
	value: string | undefined,
	fallback: string,
): string {
	const cleaned = (value || "").trim();
	if (/^#[0-9a-fA-F]{6}$/.test(cleaned)) {
		return cleaned;
	}
	if (/^#[0-9a-fA-F]{3}$/.test(cleaned)) {
		const r = cleaned[1];
		const g = cleaned[2];
		const b = cleaned[3];
		return `#${r}${r}${g}${g}${b}${b}`;
	}
	return fallback;
}

export function computeReadableOnColor(hex: string): "#090d1a" | "#ffffff" {
	const normalized = sanitizePortalHexColor(hex, "#38bdf8");
	const r = Number.parseInt(normalized.slice(1, 3), 16) / 255;
	const g = Number.parseInt(normalized.slice(3, 5), 16) / 255;
	const b = Number.parseInt(normalized.slice(5, 7), 16) / 255;

	const toLinear = (c: number): number =>
		c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;

	const lum =
		0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
	const contrastWithDark = (lum + 0.05) / (0.009 + 0.05);
	const contrastWithWhite = (1 + 0.05) / (lum + 0.05);

	return contrastWithDark >= contrastWithWhite ? "#090d1a" : "#ffffff";
}

export function hasEditionAccessContent(
	access: Record<string, unknown>,
): boolean {
	if (!access || typeof access !== "object") return false;
	const address = asCleanString(access.address);
	const mapsUrl = asCleanString(access.mapsUrl);
	const mapsEmbedUrl = asCleanString(access.mapsEmbedUrl);
	const transportTips = asStringArray(access.transportTips);
	const rules = asStringArray(access.rules);
	return Boolean(
		address ||
			mapsUrl ||
			mapsEmbedUrl ||
			transportTips.length > 0 ||
			rules.length > 0,
	);
}

export function isAllowedEmbedUrl(rawUrl: string): boolean {
	const trimmed = (rawUrl || "").trim();
	if (!trimmed) return false;
	let parsed: URL;
	try {
		parsed = new URL(trimmed);
	} catch {
		return false;
	}
	if (parsed.protocol !== "https:") return false;
	const host = parsed.hostname.toLowerCase();
	const pathname = parsed.pathname;

	if (
		(host === "www.youtube-nocookie.com" ||
			host === "youtube-nocookie.com" ||
			host === "www.youtube.com" ||
			host === "youtube.com") &&
		pathname.startsWith("/embed/") &&
		pathname.length > "/embed/".length
	) {
		return true;
	}
	if (host === "www.google.com" && pathname.startsWith("/maps/embed")) {
		return true;
	}
	if (
		host === "www.openstreetmap.org" &&
		pathname.startsWith("/export/embed.html")
	) {
		return true;
	}
	return false;
}

function stripControlAndWhitespace(value: string): string {
	let out = "";
	for (let i = 0; i < value.length; i++) {
		const code = value.charCodeAt(i);
		if (code <= 0x20 || code === 0x7f) continue;
		out += value[i];
	}
	return out;
}

export function isAllowedPreviewUrl(rawUrl: string): boolean {
	const trimmed = (rawUrl || "").trim();
	if (!trimmed) return false;

	const compact = stripControlAndWhitespace(trimmed);
	if (!compact) return false;

	if (compact.startsWith("#")) return true;
	if (compact.startsWith("/") && !compact.startsWith("//")) return true;
	if (compact.startsWith("./") || compact.startsWith("../")) return true;

	const schemeMatch = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(compact);
	if (!schemeMatch) {
		return !compact.startsWith("//");
	}
	const scheme = `${(schemeMatch[1] || "").toLowerCase()}:`;
	return (
		scheme === "https:" ||
		scheme === "http:" ||
		scheme === "mailto:" ||
		scheme === "tel:" ||
		scheme === "blob:"
	);
}

export function safePreviewHref(rawUrl: string, fallback = "#"): string {
	const trimmed = (rawUrl || "").trim();
	return isAllowedPreviewUrl(trimmed) ? trimmed : fallback;
}

function attachSafariDialogLightDismiss(dialog: HTMLDialogElement): void {
	if (
		typeof HTMLDialogElement !== "undefined" &&
		"closedBy" in HTMLDialogElement.prototype
	) {
		return;
	}
	let downOutside = false;
	dialog.addEventListener("pointerdown", (ev: PointerEvent) => {
		if (ev.target !== dialog) {
			downOutside = false;
			return;
		}
		const r = dialog.getBoundingClientRect();
		downOutside =
			ev.clientX < r.left ||
			ev.clientX > r.right ||
			ev.clientY < r.top ||
			ev.clientY > r.bottom;
	});
	dialog.addEventListener("pointerup", (ev: PointerEvent) => {
		if (!downOutside || ev.target !== dialog) {
			downOutside = false;
			return;
		}
		const r = dialog.getBoundingClientRect();
		const upOutside =
			ev.clientX < r.left ||
			ev.clientX > r.right ||
			ev.clientY < r.top ||
			ev.clientY > r.bottom;
		downOutside = false;
		if (upOutside && dialog.open) {
			dialog.close();
		}
	});
}

export function resolvePreviewAssetUrl(
	rawPath: string,
	assetUrls: Record<string, string>,
	assetMap: Record<string, string>,
): string {
	const cleaned = (rawPath || "").trim();
	if (!cleaned) return "";

	const directOverride = assetUrls[cleaned];
	if (directOverride) return directOverride;

	const withoutLeadingSlash = cleaned.replace(/^\/+/, "");
	if (assetUrls[withoutLeadingSlash]) {
		return assetUrls[withoutLeadingSlash];
	}

	const candidates = [
		cleaned,
		withoutLeadingSlash,
		withoutLeadingSlash.replace(/^src\//, ""),
		`src/${withoutLeadingSlash.replace(/^src\//, "")}`,
		`/${withoutLeadingSlash}`,
		`/src/${withoutLeadingSlash.replace(/^src\//, "")}`,
	];
	for (const key of candidates) {
		const mapped = assetMap[key];
		if (mapped) return mapped;
	}

	if (
		cleaned.startsWith("blob:") ||
		cleaned.startsWith("https://") ||
		cleaned.startsWith("http://") ||
		cleaned.startsWith("/")
	) {
		return cleaned;
	}

	if (cleaned.startsWith("uploads/")) {
		return `/${cleaned}`;
	}

	return `/${withoutLeadingSlash}`;
}

export function scrubPreviewHtmlFragment(
	rawHtml: string,
	doc: Document,
): DocumentFragment {
	const template = doc.createElement("template");
	template.innerHTML = rawHtml || "";
	const fragment = template.content;

	const walk = (root: ParentNode): void => {
		const children = Array.from(root.childNodes);
		for (const node of children) {
			if (node.nodeType === 8) {
				node.parentNode?.removeChild(node);
				continue;
			}
			if (node.nodeType !== 1) continue;

			const el = node as Element;
			const tag = el.tagName.toLowerCase();

			if (BLOCKED_TAGS.has(tag) || !ALLOWED_TAGS.has(tag)) {
				el.remove();
				continue;
			}

			if (tag === "iframe") {
				const iframeSrc = (el.getAttribute("src") || "").trim();
				if (!isAllowedEmbedUrl(iframeSrc)) {
					el.remove();
					continue;
				}
			}

			for (const attr of Array.from(el.attributes)) {
				const attrName = attr.name.toLowerCase();
				const attrVal = attr.value;

				if (
					attrName.startsWith("on") ||
					attrName === "srcdoc" ||
					attrName === "formaction"
				) {
					el.removeAttribute(attr.name);
					continue;
				}

				if (
					attrName === "href" ||
					attrName === "src" ||
					attrName === "xlink:href" ||
					attrName === "poster"
				) {
					if (!isAllowedPreviewUrl(attrVal)) {
						el.removeAttribute(attr.name);
					}
					continue;
				}

				if (attrName === "srcset") {
					const parts = attrVal
						.split(",")
						.map((seg) => seg.trim())
						.filter(Boolean);
					const allSafe =
						parts.length > 0 &&
						parts.every((seg) => {
							const urlToken = seg.split(/\s+/)[0] || "";
							return isAllowedPreviewUrl(urlToken);
						});
					if (!allSafe) {
						el.removeAttribute(attr.name);
					}
				}
			}

			if (tag === "img") {
				const imgSrc = (el.getAttribute("src") || "").trim();
				if (!imgSrc) {
					el.remove();
					continue;
				}
			}

			walk(el);
		}
	};

	walk(fragment);
	return fragment;
}

function stripMdExt(slug: string): string {
	return slug
		.trim()
		.replace(/\.(md|mdx)$/i, "")
		.replace(/^\/+|\/+$/g, "");
}

function detectPreviewSocialPlatform(
	rawUrl: string,
	explicit?: string,
): PreviewGuestSocialLink["platform"] {
	const clean = (explicit || "").trim().toLowerCase();
	if (
		clean === "instagram" ||
		clean === "x" ||
		clean === "tiktok" ||
		clean === "youtube" ||
		clean === "facebook" ||
		clean === "spotify" ||
		clean === "soundcloud" ||
		clean === "discord" ||
		clean === "web"
	) {
		return clean;
	}
	const lower = (rawUrl || "").trim().toLowerCase();
	if (lower.includes("instagram.com") || lower.includes("instagr.am")) {
		return "instagram";
	}
	if (lower.includes("x.com") || lower.includes("twitter.com")) return "x";
	if (lower.includes("tiktok.com")) return "tiktok";
	if (lower.includes("youtube.com") || lower.includes("youtu.be")) {
		return "youtube";
	}
	if (lower.includes("facebook.com") || lower.includes("fb.com")) {
		return "facebook";
	}
	if (lower.includes("spotify.com")) return "spotify";
	if (lower.includes("soundcloud.com")) return "soundcloud";
	if (lower.includes("discord.gg") || lower.includes("discord.com")) {
		return "discord";
	}
	return "web";
}

function normalizePreviewSocials(raw: unknown): PreviewGuestSocialLink[] {
	if (!Array.isArray(raw)) return [];
	const out: PreviewGuestSocialLink[] = [];
	for (const item of raw) {
		if (!item || typeof item !== "object") continue;
		const rec = item as Record<string, unknown>;
		const linkUrl = asCleanString(rec.url);
		if (!linkUrl) continue;
		const platform = detectPreviewSocialPlatform(
			linkUrl,
			asCleanString(rec.platform),
		);
		const fallbackLabel =
			platform === "instagram"
				? "Instagram"
				: platform === "x"
					? "X"
					: platform === "tiktok"
						? "TikTok"
						: platform === "youtube"
							? "YouTube"
							: platform === "facebook"
								? "Facebook"
								: platform === "spotify"
									? "Spotify"
									: platform === "soundcloud"
										? "SoundCloud"
										: platform === "discord"
											? "Discord"
											: "Official Link";
		out.push({
			label: asCleanString(rec.label) || fallbackLabel,
			url: linkUrl,
			platform,
		});
	}
	return out;
}

function createPreviewSocialIcon(
	platform: PreviewGuestSocialLink["platform"],
): SVGSVGElement {
	const ns = "http://www.w3.org/2000/svg";
	const svg = document.createElementNS(ns, "svg");
	svg.setAttribute("width", "15");
	svg.setAttribute("height", "15");
	svg.setAttribute("viewBox", "0 0 24 24");
	svg.setAttribute("aria-hidden", "true");
	svg.setAttribute("class", "shrink-0");
	if (platform === "instagram") {
		svg.setAttribute("fill", "none");
		svg.setAttribute("stroke", "currentColor");
		svg.setAttribute("stroke-width", "2");
		svg.setAttribute("stroke-linecap", "round");
		svg.setAttribute("stroke-linejoin", "round");
		const r = document.createElementNS(ns, "rect");
		r.setAttribute("width", "20");
		r.setAttribute("height", "20");
		r.setAttribute("x", "2");
		r.setAttribute("y", "2");
		r.setAttribute("rx", "5");
		r.setAttribute("ry", "5");
		const c1 = document.createElementNS(ns, "path");
		c1.setAttribute("d", "M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z");
		const l1 = document.createElementNS(ns, "line");
		l1.setAttribute("x1", "17.5");
		l1.setAttribute("x2", "17.51");
		l1.setAttribute("y1", "6.5");
		l1.setAttribute("y2", "6.5");
		svg.append(r, c1, l1);
	} else if (platform === "x") {
		svg.setAttribute("fill", "currentColor");
		const p = document.createElementNS(ns, "path");
		p.setAttribute(
			"d",
			"M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
		);
		svg.appendChild(p);
	} else if (platform === "tiktok") {
		svg.setAttribute("fill", "currentColor");
		const p = document.createElementNS(ns, "path");
		p.setAttribute(
			"d",
			"M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.24 8.24 0 0 0 4.76 1.5V6.86a4.84 4.84 0 0 1-1-.17Z",
		);
		svg.appendChild(p);
	} else if (platform === "youtube") {
		svg.setAttribute("fill", "currentColor");
		const p = document.createElementNS(ns, "path");
		p.setAttribute(
			"d",
			"M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.55A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.88.55 9.38.55 9.38.55s7.5 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81ZM9.6 15.6V8.4l6.24 3.6-6.24 3.6Z",
		);
		svg.appendChild(p);
	} else {
		svg.setAttribute("fill", "none");
		svg.setAttribute("stroke", "currentColor");
		svg.setAttribute("stroke-width", "2");
		svg.setAttribute("stroke-linecap", "round");
		svg.setAttribute("stroke-linejoin", "round");
		const c = document.createElementNS(ns, "circle");
		c.setAttribute("cx", "12");
		c.setAttribute("cy", "12");
		c.setAttribute("r", "10");
		const p1 = document.createElementNS(ns, "path");
		p1.setAttribute("d", "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20");
		const p2 = document.createElementNS(ns, "path");
		p2.setAttribute("d", "M2 12h20");
		svg.append(c, p1, p2);
	}
	return svg;
}

export function resolveEditionPreviewLineup(
	guestsRaw: unknown,
	wikiLineupRaw: unknown,
	performers: AdminPreviewContext["performers"],
	assetUrls: Record<string, string>,
	assetMap: Record<string, string>,
): ResolvedPortalPreviewMember[] {
	const guests = Array.isArray(guestsRaw) ? guestsRaw : [];
	const wikiList = Array.isArray(wikiLineupRaw) ? wikiLineupRaw : [];
	const seenWikiSlugs = new Set<string>();
	const result: ResolvedPortalPreviewMember[] = [];

	for (const rawGuest of guests) {
		if (!rawGuest || typeof rawGuest !== "object") continue;
		const g = rawGuest as Record<string, unknown>;
		const cleanWikiSlug = stripMdExt(asCleanString(g.wikiSlug));
		if (cleanWikiSlug) {
			seenWikiSlugs.add(cleanWikiSlug);
		}
		const matched = cleanWikiSlug ? performers[cleanWikiSlug] : undefined;

		const tier = asCleanString(g.tier) || "Performer";
		const tierLower = tier.toLowerCase();
		const rawDisplay = asCleanString(g.nameDisplay);
		const nameDisplay: "title" | "logo" | "both" =
			rawDisplay === "logo" || rawDisplay === "both" ? rawDisplay : "title";

		const rawPhoto = asCleanString(g.photo) || matched?.avatar || "";
		const rawLogo = asCleanString(g.logo);

		const explicitSocials = normalizePreviewSocials(g.socials);
		const legacyUrl = asCleanString(g.socialUrl);
		const legacySocials =
			explicitSocials.length === 0 && legacyUrl
				? normalizePreviewSocials([
						{ label: asCleanString(g.socialLabel), url: legacyUrl },
					])
				: [];
		const wikiSocials =
			explicitSocials.length === 0 &&
			legacySocials.length === 0 &&
			matched?.socials?.length
				? normalizePreviewSocials(matched.socials)
				: [];
		const resolvedSocials =
			explicitSocials.length > 0
				? explicitSocials
				: legacySocials.length > 0
					? legacySocials
					: wikiSocials;
		const resolvedMemberSocials = normalizePreviewSocials(g.memberSocials);

		result.push({
			name: asCleanString(g.name) || matched?.name || "Performer",
			logo: rawLogo ? resolvePreviewAssetUrl(rawLogo, assetUrls, assetMap) : "",
			nameDisplay,
			role: asCleanString(g.role) || matched?.role || "Performer",
			tier,
			day: asCleanString(g.day),
			photo: rawPhoto
				? resolvePreviewAssetUrl(rawPhoto, assetUrls, assetMap)
				: "",
			bio: asCleanString(g.bio) || matched?.bio || "",
			wikiUrl:
				matched?.href ||
				(cleanWikiSlug ? `/wiki/performers/${cleanWikiSlug}/` : ""),
			socialLabel:
				asCleanString(g.socialLabel) ||
				resolvedSocials[0]?.label ||
				matched?.socials?.[0]?.label ||
				"",
			socialUrl:
				asCleanString(g.socialUrl) ||
				resolvedSocials[0]?.url ||
				matched?.socials?.[0]?.url ||
				"",
			socials: resolvedSocials,
			memberSocials: resolvedMemberSocials,
			isHeadliner:
				tierLower === "guest star" ||
				tierLower === "special performer" ||
				tierLower === "headliner",
		});
	}

	for (const item of wikiList) {
		const rawSlug =
			typeof item === "string"
				? item
				: item && typeof item === "object"
					? asCleanString((item as Record<string, unknown>).id)
					: "";
		const slug = stripMdExt(rawSlug);
		if (!slug || seenWikiSlugs.has(slug)) continue;
		seenWikiSlugs.add(slug);

		const matched = performers[slug];
		const firstSocial = matched?.socials?.[0];
		const wikiSocials = normalizePreviewSocials(matched?.socials);
		result.push({
			name: matched?.name || slug,
			logo: "",
			nameDisplay: "title",
			role: matched?.role || "Performer",
			tier: "Performer",
			day: "",
			photo: matched?.avatar
				? resolvePreviewAssetUrl(matched.avatar, assetUrls, assetMap)
				: "",
			bio: matched?.bio || "",
			wikiUrl: matched?.href || `/wiki/performers/${slug}/`,
			socialLabel: firstSocial?.label || "",
			socialUrl: firstSocial?.url || "",
			socials: wikiSocials,
			memberSocials: [],
			isHeadliner: false,
		});
	}

	return result;
}

export function buildEditionPreviewJumpLinks(sectionsRaw: unknown): {
	primary: PortalJumpLink[];
	drawer: PortalJumpLink[];
} {
	const s =
		sectionsRaw && typeof sectionsRaw === "object"
			? (sectionsRaw as Record<string, unknown>)
			: {};
	const flag = (key: string, fallback: boolean): boolean =>
		typeof s[key] === "boolean" ? Boolean(s[key]) : fallback;

	const drawer: PortalJumpLink[] = [];
	if (flag("news", true)) drawer.push({ id: "news", label: "Updates" });
	if (flag("mascot", true))
		drawer.push({ id: "mascot", label: "Character & PV" });
	if (flag("lineup", true)) drawer.push({ id: "lineup", label: "Lineup" });
	if (flag("rundown", true)) drawer.push({ id: "rundown", label: "Rundown" });
	if (flag("tickets", true)) drawer.push({ id: "tickets", label: "Tickets" });
	if (flag("registration", true))
		drawer.push({ id: "registration", label: "Registration" });
	if (flag("floorMap", true))
		drawer.push({ id: "floormap", label: "Floor Map" });
	if (flag("tenants", false)) drawer.push({ id: "tenants", label: "Tenants" });
	if (flag("merch", false)) drawer.push({ id: "merch", label: "Goods" });
	if (flag("access", true))
		drawer.push({ id: "access", label: "Access & Rules" });
	if (flag("partners", true))
		drawer.push({ id: "partners", label: "Partners" });
	if (flag("faq", true)) drawer.push({ id: "faq", label: "FAQ" });

	const primary = [...drawer]
		.sort(
			(a, b) =>
				PRIORITY_JUMP_ORDER.indexOf(a.id) - PRIORITY_JUMP_ORDER.indexOf(b.id),
		)
		.slice(0, 5);

	return { primary, drawer };
}

function asCleanString(val: unknown): string {
	if (typeof val === "string") return val.trim();
	if (val instanceof Date && !Number.isNaN(val.getTime())) {
		return val.toISOString().slice(0, 10);
	}
	if (typeof val === "number" && Number.isFinite(val)) return String(val);
	return "";
}

function asStringArray(val: unknown): string[] {
	if (!Array.isArray(val)) return [];
	return val
		.map((item) => asCleanString(item))
		.filter((item) => item.length > 0);
}

function asRecord(val: unknown): Record<string, unknown> {
	return val && typeof val === "object" && !Array.isArray(val)
		? (val as Record<string, unknown>)
		: {};
}

function extractYouTubeNocookieUrl(rawUrl: string): string {
	const raw = (rawUrl || "").trim();
	if (!raw) return "";
	let id = "";
	const shortMatch = /youtu\.be\/([a-zA-Z0-9_-]{6,})/.exec(raw);
	if (shortMatch) {
		id = shortMatch[1] || "";
	} else {
		const watchMatch = /[?&]v=([a-zA-Z0-9_-]{6,})/.exec(raw);
		if (watchMatch) {
			id = watchMatch[1] || "";
		} else {
			const embedMatch = /\/embed\/([a-zA-Z0-9_-]{6,})/.exec(raw);
			if (embedMatch) {
				id = embedMatch[1] || "";
			}
		}
	}
	const candidate = id ? `https://www.youtube-nocookie.com/embed/${id}` : "";
	return candidate && isAllowedEmbedUrl(candidate) ? candidate : "";
}

function toYmd(raw: unknown): string {
	if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
		return raw.toISOString().slice(0, 10);
	}
	const str = asCleanString(raw);
	if (!str) return "";
	const direct = /^(\d{4}-\d{2}-\d{2})/.exec(str);
	if (direct) return direct[1] || "";
	const parsed = new Date(str);
	if (!Number.isNaN(parsed.getTime())) {
		return parsed.toISOString().slice(0, 10);
	}
	return "";
}

function formatYmdRange(startYmd: string, endYmd: string): string {
	const parseUtc = (ymd: string): Date | null => {
		const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
		if (!m) return null;
		return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
	};
	const startDt = parseUtc(startYmd);
	if (!startDt) return "Date TBA";
	const endDt = parseUtc(endYmd);

	const fmt = (dt: Date, includeYear: boolean): string =>
		new Intl.DateTimeFormat("en-US", {
			month: "short",
			day: "numeric",
			...(includeYear ? { year: "numeric" } : {}),
			timeZone: "UTC",
		}).format(dt);

	if (!endDt || startYmd === endYmd) {
		return fmt(startDt, true);
	}
	const sameYear = startYmd.slice(0, 4) === endYmd.slice(0, 4);
	const sameMonth = sameYear && startYmd.slice(5, 7) === endYmd.slice(5, 7);
	if (sameMonth) {
		const monthPart = new Intl.DateTimeFormat("en-US", {
			month: "short",
			timeZone: "UTC",
		}).format(startDt);
		const startDay = new Intl.DateTimeFormat("en-US", {
			day: "numeric",
			timeZone: "UTC",
		}).format(startDt);
		const endDay = new Intl.DateTimeFormat("en-US", {
			day: "numeric",
			timeZone: "UTC",
		}).format(endDt);
		return `${monthPart} ${startDay} - ${endDay}, ${startYmd.slice(0, 4)}`;
	}
	return `${fmt(startDt, !sameYear)} - ${fmt(endDt, true)}`;
}

function computeJakartaCountdownLabel(
	startYmd: string,
	endYmd: string,
): string {
	const parseMs = (ymd: string): number => {
		const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
		if (!m) return Number.NaN;
		return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
	};
	const startMs = parseMs(startYmd);
	const endMs = parseMs(endYmd || startYmd);
	if (Number.isNaN(startMs) || Number.isNaN(endMs)) return "";

	let todayYmd = "";
	try {
		todayYmd = new Intl.DateTimeFormat("en-CA", {
			timeZone: "Asia/Jakarta",
		}).format(new Date());
	} catch {
		todayYmd = new Date().toISOString().slice(0, 10);
	}
	const todayMs = parseMs(todayYmd);
	if (Number.isNaN(todayMs)) return "";

	const diffStart = Math.round((startMs - todayMs) / 86400000);
	const diffEnd = Math.round((endMs - todayMs) / 86400000);
	if (diffEnd < 0) return "Ended";
	if (diffStart <= 0 && diffEnd >= 0) {
		return diffStart === diffEnd ? "Today" : "Ongoing";
	}
	if (diffStart === 1) return "Tomorrow";
	if (diffStart <= 90) return `H-${diffStart}`;
	return "";
}

function getStatusMeta(statusRaw: string): {
	label: string;
	className: string;
} {
	switch (statusRaw) {
		case "ongoing":
			return {
				label: "Ongoing",
				className:
					"bg-emerald-100 text-emerald-900 border border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700/60",
			};
		case "completed":
			return {
				label: "Past Event",
				className:
					"bg-neutral-200/80 text-neutral-800 border border-neutral-300 dark:bg-neutral-800 dark:text-neutral-200 dark:border-neutral-700",
			};
		case "postponed":
			return {
				label: "Postponed",
				className:
					"bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700/60",
			};
		case "cancelled":
			return {
				label: "Cancelled",
				className:
					"bg-rose-100 text-rose-900 border border-rose-300 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-700/60",
			};
		default:
			return {
				label: "Upcoming",
				className:
					"bg-(--btn-regular-bg) text-(--btn-content) border border-(--primary)/25",
			};
	}
}

function getAdmissionLabel(entryType: string, htm: string): string {
	const cleaned = htm.trim();
	if (entryType === "free") return cleaned || "Free Entry";
	if (entryType === "paid") {
		if (!cleaned) return "Paid HTM";
		return /^htm\b/i.test(cleaned) ? cleaned : `HTM ${cleaned}`;
	}
	return cleaned || "HTM TBA";
}

function getInitials(name: string): string {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return "?";
	if (parts.length === 1) return (parts[0] || "?").slice(0, 2).toUpperCase();
	return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
}

function isSummaryUpcoming(ed: AdminPreviewEditionSummary): boolean {
	if (ed.status === "completed" || ed.status === "cancelled") return false;
	const cmp = ed.endYmd || ed.startYmd;
	if (!cmp) return true;
	let todayYmd = "";
	try {
		todayYmd = new Intl.DateTimeFormat("en-CA", {
			timeZone: "Asia/Jakarta",
		}).format(new Date());
	} catch {
		todayYmd = new Date().toISOString().slice(0, 10);
	}
	return cmp >= todayYmd;
}

function pickFeaturedEdition(
	editionsMap: AdminPreviewContext["editions"],
	overrideSlug: string,
): AdminPreviewEditionSummary | undefined {
	const list = Object.values(editionsMap);
	if (list.length === 0) return undefined;

	const sorted = [...list].sort((a, b) => {
		const aUp = isSummaryUpcoming(a);
		const bUp = isSummaryUpcoming(b);
		if (aUp !== bUp) return aUp ? -1 : 1;
		if (aUp && bUp) return a.startYmd.localeCompare(b.startYmd);
		return b.startYmd.localeCompare(a.startYmd);
	});

	const cleanOverride = stripMdExt(overrideSlug);
	if (cleanOverride) {
		const matched = sorted.find(
			(ed) =>
				stripMdExt(ed.slug) === cleanOverride ||
				stripMdExt(ed.urlSlug) === cleanOverride,
		);
		if (matched) return matched;
	}

	const featuredUpcoming = sorted.find(
		(ed) => ed.featured && isSummaryUpcoming(ed),
	);
	if (featuredUpcoming) return featuredUpcoming;

	const firstUpcoming = sorted.find((ed) => isSummaryUpcoming(ed));
	if (firstUpcoming) return firstUpcoming;

	const featuredPast = sorted.find((ed) => ed.featured);
	return featuredPast ?? sorted[0];
}

function createEl<K extends keyof HTMLElementTagNameMap>(
	tag: K,
	className?: string,
	text?: string,
): HTMLElementTagNameMap[K] {
	const el = document.createElement(tag);
	if (className) el.className = className;
	if (text !== undefined) el.textContent = text;
	return el;
}

function createTbaCard(title: string, note?: string): HTMLElement {
	const displayNote =
		(note || "").trim() ||
		"Informasi untuk bagian ini sedang disiapkan dan akan segera diumumkan.";
	const card = createEl(
		"div",
		"axia-sekai-card p-6 md:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-dashed",
	);
	const row = createEl("div", "flex items-start gap-3.5 min-w-0");
	const iconWrap = createEl(
		"span",
		"w-11 h-11 rounded-xl bg-(--ep-surface-alt) border border-(--ep-border) text-(--ep-accent-text) inline-flex items-center justify-center shrink-0 font-extrabold text-sm ep-heading-font",
		"TBA",
	);
	iconWrap.setAttribute("aria-hidden", "true");

	const copy = createEl("div", "min-w-0");
	copy.append(
		createEl(
			"p",
			"text-xs font-extrabold uppercase tracking-wider text-(--ep-accent-text) m-0 ep-heading-font",
			"Coming Soon / TBA",
		),
		createEl(
			"h3",
			"text-base md:text-lg font-bold text-(--ep-ink) mt-1 mb-0 ep-heading-font",
			title,
		),
		createEl("p", "text-sm text-(--ep-muted) mt-1 mb-0", displayNote),
	);
	row.append(iconWrap, copy);
	card.appendChild(row);
	return card;
}

function applyPortalRootTokens(opts: {
	theme: "light" | "dark";
	hue: number;
	accentHex: string;
	secondaryHex: string;
	surfaceTintHex: string;
}): void {
	const root = document.documentElement;
	const isDark = opts.theme === "dark";
	root.classList.toggle("dark", isDark);
	root.setAttribute("data-ep-theme", isDark ? "dark" : "light");
	root.style.colorScheme = isDark ? "dark" : "light";

	if (Number.isFinite(opts.hue) && opts.hue > 0) {
		root.style.setProperty("--hue", String(opts.hue));
	}

	const safeAccent = sanitizePortalHexColor(opts.accentHex, "#0c6fc4");
	const safeSecondary = sanitizePortalHexColor(opts.secondaryHex, "#c22774");
	root.style.setProperty("--ep-accent", safeAccent);
	root.style.setProperty("--ep-on-accent", computeReadableOnColor(safeAccent));
	root.style.setProperty("--ep-secondary", safeSecondary);
	root.style.setProperty(
		"--ep-on-secondary",
		computeReadableOnColor(safeSecondary),
	);

	const safeTint = opts.surfaceTintHex
		? sanitizePortalHexColor(opts.surfaceTintHex, "")
		: "";
	if (safeTint) {
		root.style.setProperty("--ep-custom-bg", safeTint);
	} else {
		root.style.removeProperty("--ep-custom-bg");
	}
}

function renderHeaderDom(opts: {
	brandTitle: string;
	logoSrc: string;
	brandDisplay: "logo" | "both" | "title";
	brandField: string;
	overDarkHero: boolean;
	primaryLinks: Array<{ label: string; href: string; current?: boolean }>;
	drawerLinks: Array<{ label: string; href: string; current?: boolean }>;
	primaryActionLabel?: string;
	primaryActionHref?: string;
}): void {
	const header = document.getElementById("ep-sticky-header");
	if (header) {
		header.classList.toggle("ep-header-over-dark", opts.overDarkHero);
	}

	const brandEl = document.getElementById("ep-preview-header-brand");
	if (brandEl) {
		brandEl.setAttribute("data-preview-field", opts.brandField);
		brandEl.replaceChildren();
		const showLogoOnly = opts.brandDisplay === "logo" && Boolean(opts.logoSrc);
		const showTitleOnly = opts.brandDisplay === "title" || !opts.logoSrc;

		if (showLogoOnly) {
			const img = createEl(
				"img",
				"h-9 sm:h-10 md:h-11 w-auto max-w-[175px] sm:max-w-[220px] object-contain block shrink-0",
			);
			img.src = opts.logoSrc;
			img.alt = opts.brandTitle;
			img.width = 180;
			img.height = 44;
			brandEl.appendChild(img);
		} else if (showTitleOnly) {
			brandEl.appendChild(
				createEl(
					"span",
					"ep-heading-font font-extrabold text-sm md:text-base tracking-wider uppercase truncate",
					opts.brandTitle,
				),
			);
		} else {
			if (opts.logoSrc) {
				const img = createEl(
					"img",
					"w-8 h-8 md:w-9 md:h-9 rounded-lg object-contain shrink-0",
				);
				img.src = opts.logoSrc;
				img.alt = "";
				img.width = 34;
				img.height = 34;
				brandEl.appendChild(img);
			} else {
				const initials = createEl(
					"span",
					"w-8 h-8 rounded-lg bg-(--ep-accent) text-(--ep-on-accent) inline-flex items-center justify-center shrink-0 font-extrabold text-sm ep-heading-font shadow-sm",
					opts.brandTitle.slice(0, 2).toUpperCase(),
				);
				initials.setAttribute("aria-hidden", "true");
				brandEl.appendChild(initials);
			}
			brandEl.appendChild(
				createEl(
					"span",
					"ep-heading-font font-extrabold text-sm md:text-base tracking-wider uppercase truncate",
					opts.brandTitle,
				),
			);
		}
	}

	const primaryNav = document.getElementById("ep-preview-primary-nav");
	if (primaryNav) {
		primaryNav.replaceChildren();
		for (const link of opts.primaryLinks) {
			const a = createEl("a", "ep-nav-link", link.label);
			a.href = safePreviewHref(link.href || "#top", "#top");
			if (link.current) a.setAttribute("aria-current", "page");
			primaryNav.appendChild(a);
		}
	}

	const drawerTitle = document.getElementById("ep-mobile-nav-title");
	if (drawerTitle) {
		drawerTitle.textContent = opts.brandTitle;
	}

	const drawerLinksEl = document.getElementById("ep-preview-drawer-links");
	if (drawerLinksEl) {
		drawerLinksEl.replaceChildren();
		for (const link of opts.drawerLinks) {
			const a = createEl(
				"a",
				"flex items-center justify-between min-h-[44px] px-3.5 rounded-lg text-sm font-semibold text-(--ep-ink) hover:bg-(--ep-surface-alt) no-underline border border-transparent aria-[current=page]:border-(--ep-accent)",
			);
			a.href = safePreviewHref(link.href || "#top", "#top");
			a.setAttribute("data-ep-drawer-link", "");
			if (link.current) a.setAttribute("aria-current", "page");
			a.appendChild(createEl("span", undefined, link.label));
			drawerLinksEl.appendChild(a);
		}
	}

	const drawerCta = document.getElementById("ep-preview-drawer-cta");
	if (drawerCta) {
		drawerCta.replaceChildren();
		if (opts.primaryActionLabel && opts.primaryActionHref) {
			drawerCta.classList.remove("hidden");
			const a = createEl("a", "ep-btn-primary w-full justify-center");
			a.href = safePreviewHref(opts.primaryActionHref, "#top");
			a.appendChild(createEl("span", undefined, opts.primaryActionLabel));
			drawerCta.appendChild(a);
		} else {
			drawerCta.classList.add("hidden");
		}
	}
}

interface HeroRenderOptions {
	heroField: string;
	titleField: string;
	subtitleField: string;
	dateField: string;
	venueField: string;
	ribbonField: string;
	heroLayout: "split" | "centerpiece";
	heroArtStyle: "render" | "medallion" | "fullbleed";
	heroSrc: string;
	heroMobileSrc: string;
	heroBackdropSrc: string;
	heroPosition: string;
	illustratorCredit: string;
	title: string;
	heroLogoSrc: string;
	heroTitleDisplay: "logo" | "text";
	subtitle: string;
	dateRange: string;
	venueLine: string;
	countdownLabel: string;
	metaChips: Array<{ text: string; field?: string }>;
	badgeLabel: string;
	primaryCta?: { label: string; href: string; field?: string };
	secondaryCtas: Array<{ label: string; href: string }>;
	ribbonItems: string[];
}

function renderHeroDom(opts: HeroRenderOptions): void {
	const heroStage = document.getElementById("ep-preview-hero");
	if (!heroStage) return;

	const isFullBleed = opts.heroArtStyle === "fullbleed";
	const isCenterpiece = opts.heroLayout === "centerpiece";
	const safePos = opts.heroPosition || "50% 25%";
	const useHeroLogo =
		opts.heroTitleDisplay === "logo" && Boolean(opts.heroLogoSrc);

	heroStage.setAttribute("data-preview-field", opts.heroField);
	heroStage.className = [
		"ep-hero-stage",
		"ep-hero-shown",
		isFullBleed ? "ep-hero-fullbleed" : "",
		isCenterpiece ? "ep-hero-centerpiece" : "ep-hero-split",
	]
		.filter(Boolean)
		.join(" ");

	const bgMount = document.getElementById("ep-preview-hero-bg-mount");
	if (bgMount) {
		bgMount.replaceChildren();
		if (isFullBleed) {
			const bgLayer = createEl("div", "ep-hero-bg-layer");
			bgLayer.setAttribute("aria-hidden", "true");
			if (opts.heroSrc) {
				const picture = document.createElement("picture");
				if (opts.heroMobileSrc) {
					const source = document.createElement("source");
					source.media = "(max-width: 767px)";
					source.srcset = opts.heroMobileSrc;
					picture.appendChild(source);
				}
				const img = createEl("img", "ep-hero-bg-img");
				img.src = opts.heroSrc;
				img.alt = "";
				img.width = 1920;
				img.height = 1080;
				img.decoding = "async";
				img.setAttribute("fetchpriority", "high");
				img.style.objectPosition = safePos;
				picture.appendChild(img);
				bgLayer.appendChild(picture);
			}
			bgLayer.appendChild(createEl("div", "ep-hero-scrim"));
			bgMount.appendChild(bgLayer);
		} else {
			const canvasLayer = createEl("div", "ep-hero-canvas-layer");
			canvasLayer.setAttribute("aria-hidden", "true");
			if (opts.heroBackdropSrc) {
				const backdrop = createEl("img", "ep-hero-backdrop-img");
				backdrop.src = opts.heroBackdropSrc;
				backdrop.alt = "";
				backdrop.width = 1920;
				backdrop.height = 1080;
				backdrop.decoding = "async";
				canvasLayer.appendChild(backdrop);
			}
			canvasLayer.appendChild(createEl("div", "ep-hero-canvas-wash"));
			bgMount.appendChild(canvasLayer);
		}
	}

	const buildDatePill = (): HTMLElement => {
		const pill = createEl(
			"div",
			"axia-split-bar ep-hero-date-pill shadow-sm max-w-full",
		);
		const dateSeg = createEl("span", "axia-split-date");
		dateSeg.setAttribute("data-preview-field", opts.dateField);
		dateSeg.appendChild(createEl("span", undefined, opts.dateRange));

		const venueSeg = createEl("span", "axia-split-type ep-hero-venue-seg");
		venueSeg.setAttribute("data-cat-tone", "expo");
		venueSeg.setAttribute("data-preview-field", opts.venueField);
		venueSeg.appendChild(createEl("span", undefined, opts.venueLine));
		if (opts.countdownLabel) {
			venueSeg.appendChild(
				createEl(
					"span",
					"inline-flex shrink-0 px-2 py-0.5 rounded-full bg-black/25 text-white text-[0.65rem]",
					opts.countdownLabel,
				),
			);
		}
		pill.append(dateSeg, venueSeg);
		return pill;
	};

	const buildCtaGroup = (centered: boolean): HTMLElement | null => {
		if (!opts.primaryCta && opts.secondaryCtas.length === 0) return null;
		const group = createEl(
			"div",
			centered
				? "ep-hero-cta-group ep-hero-cta-group-center pt-2"
				: "ep-hero-cta-group pt-1",
		);
		if (opts.primaryCta) {
			const primary = createEl("a", "ep-hero-primary-btn");
			primary.href = safePreviewHref(opts.primaryCta.href || "#top", "#top");
			if (opts.primaryCta.field) {
				primary.setAttribute("data-preview-field", opts.primaryCta.field);
			}
			primary.appendChild(createEl("span", undefined, opts.primaryCta.label));
			group.appendChild(primary);
		}
		if (opts.secondaryCtas.length > 0) {
			const secRow = createEl("div", "ep-hero-secondary-row");
			opts.secondaryCtas.forEach((cta, idx) => {
				const a = createEl(
					"a",
					idx > 0
						? "ep-hero-secondary-btn ep-hero-secondary-btn-alt"
						: "ep-hero-secondary-btn",
				);
				a.href = safePreviewHref(cta.href || "#top", "#top");
				a.appendChild(createEl("span", undefined, cta.label));
				secRow.appendChild(a);
			});
			group.appendChild(secRow);
		}
		return group;
	};

	const stageMount = document.getElementById("ep-preview-hero-stage-mount");
	if (stageMount) {
		stageMount.replaceChildren();
		if (!isCenterpiece) {
			stageMount.className = "ep-container ep-hero-inner-split";
			const copyCol = createEl("div", "ep-hero-copy-col");
			copyCol.appendChild(buildDatePill());

			if (useHeroLogo) {
				const wrap = createEl("div", "ep-hero-logo-wrap");
				wrap.setAttribute("data-preview-field", "heroLogoImage");
				wrap.appendChild(createEl("h1", "sr-only", opts.title));
				const logoImg = createEl("img", "ep-hero-logo-img");
				logoImg.src = opts.heroLogoSrc;
				logoImg.alt = opts.title;
				logoImg.width = 460;
				logoImg.height = 128;
				logoImg.decoding = "async";
				logoImg.setAttribute("fetchpriority", "high");
				wrap.appendChild(logoImg);
				copyCol.appendChild(wrap);
			} else {
				const h1 = createEl("h1", "ep-heading-font ep-hero-title", opts.title);
				h1.setAttribute("data-preview-field", opts.titleField);
				copyCol.appendChild(h1);
			}

			if (opts.subtitle || opts.metaChips.length > 0) {
				const glass = createEl("div", "ep-hero-glass-strip");
				const inner = createEl("div", "min-w-0 flex flex-col gap-1.5");
				if (opts.subtitle) {
					const sub = createEl("p", "ep-hero-subtitle m-0", opts.subtitle);
					sub.setAttribute("data-preview-field", opts.subtitleField);
					inner.appendChild(sub);
				}
				if (opts.metaChips.length > 0) {
					const metaRow = createEl("div", "ep-hero-meta-row");
					for (const chip of opts.metaChips) {
						const span = createEl("span", undefined, chip.text);
						if (chip.field) span.setAttribute("data-preview-field", chip.field);
						metaRow.appendChild(span);
					}
					inner.appendChild(metaRow);
				}
				glass.appendChild(inner);
				copyCol.appendChild(glass);
			}

			const ctas = buildCtaGroup(false);
			if (ctas) copyCol.appendChild(ctas);

			const artCol = createEl("div", "ep-hero-art-col");
			if (opts.heroArtStyle === "render" && opts.heroSrc) {
				const renderImg = createEl("img", "ep-hero-render-img");
				renderImg.src = opts.heroSrc;
				renderImg.alt = `${opts.title} character visual`;
				renderImg.width = 640;
				renderImg.height = 800;
				renderImg.decoding = "async";
				renderImg.setAttribute("fetchpriority", "high");
				artCol.appendChild(renderImg);
			} else if (opts.heroArtStyle === "medallion" && opts.heroSrc) {
				const medWrap = createEl(
					"div",
					"ep-hero-medallion-wrap ep-hero-medallion-frame",
				);
				const medRing = createEl("div", "ep-hero-medallion-ring");
				const medImg = createEl("img", "w-full h-full object-cover");
				medImg.src = opts.heroSrc;
				medImg.alt = `${opts.title} key visual`;
				medImg.width = 420;
				medImg.height = 420;
				medImg.decoding = "async";
				medImg.setAttribute("fetchpriority", "high");
				medImg.style.objectPosition = safePos;
				medRing.appendChild(medImg);
				medWrap.appendChild(medRing);
				artCol.appendChild(medWrap);
			}

			if (opts.illustratorCredit) {
				const credit = createEl(
					"span",
					"ep-hero-credit-pill",
					`Illust: ${opts.illustratorCredit}`,
				);
				credit.setAttribute("data-preview-field", "illustratorCredit");
				artCol.appendChild(credit);
			}

			stageMount.append(copyCol, artCol);
		} else {
			stageMount.className = "ep-container ep-hero-inner-centerpiece";
			if (opts.badgeLabel) {
				const badge = createEl("div", "ep-hero-floating-badge");
				badge.setAttribute("data-preview-field", "status");
				badge.appendChild(createEl("span", undefined, opts.badgeLabel));
				stageMount.appendChild(badge);
			}

			if (!isFullBleed && opts.heroSrc) {
				const centerArt = createEl("div", "ep-hero-center-art");
				if (opts.heroArtStyle === "render") {
					const renderImg = createEl("img", "ep-hero-center-render-img");
					renderImg.src = opts.heroSrc;
					renderImg.alt = `${opts.title} character visual`;
					renderImg.width = 640;
					renderImg.height = 800;
					renderImg.decoding = "async";
					renderImg.setAttribute("fetchpriority", "high");
					centerArt.appendChild(renderImg);
				} else {
					const medWrap = createEl(
						"div",
						"ep-hero-medallion-wrap ep-hero-medallion-center ep-hero-medallion-frame",
					);
					const medRing = createEl("div", "ep-hero-medallion-ring");
					const medImg = createEl("img", "w-full h-full object-cover");
					medImg.src = opts.heroSrc;
					medImg.alt = `${opts.title} key visual`;
					medImg.width = 420;
					medImg.height = 420;
					medImg.decoding = "async";
					medImg.setAttribute("fetchpriority", "high");
					medImg.style.objectPosition = safePos;
					medRing.appendChild(medImg);
					medWrap.appendChild(medRing);
					centerArt.appendChild(medWrap);
				}
				stageMount.appendChild(centerArt);
			}

			const overlay = createEl("div", "ep-hero-center-overlay");
			overlay.appendChild(buildDatePill());

			if (useHeroLogo) {
				const wrap = createEl("div", "ep-hero-logo-wrap ep-hero-logo-center");
				wrap.setAttribute("data-preview-field", "heroLogoImage");
				wrap.appendChild(createEl("h1", "sr-only", opts.title));
				const logoImg = createEl(
					"img",
					"ep-hero-logo-img ep-hero-logo-img-center",
				);
				logoImg.src = opts.heroLogoSrc;
				logoImg.alt = opts.title;
				logoImg.width = 500;
				logoImg.height = 140;
				logoImg.decoding = "async";
				logoImg.setAttribute("fetchpriority", "high");
				wrap.appendChild(logoImg);
				overlay.appendChild(wrap);
			} else {
				const h1 = createEl(
					"h1",
					"ep-heading-font ep-hero-title ep-hero-title-center",
					opts.title,
				);
				h1.setAttribute("data-preview-field", opts.titleField);
				overlay.appendChild(h1);
			}

			if (opts.subtitle) {
				const sub = createEl(
					"p",
					"ep-hero-subtitle ep-hero-subtitle-center m-0",
					opts.subtitle,
				);
				sub.setAttribute("data-preview-field", opts.subtitleField);
				overlay.appendChild(sub);
			}

			const ctas = buildCtaGroup(true);
			if (ctas) overlay.appendChild(ctas);

			if (opts.illustratorCredit) {
				const credit = createEl(
					"span",
					"ep-hero-credit-pill mt-2",
					`Illust: ${opts.illustratorCredit}`,
				);
				credit.setAttribute("data-preview-field", "illustratorCredit");
				overlay.appendChild(credit);
			}

			stageMount.appendChild(overlay);
		}
	}

	const ribbonEl = document.getElementById("ep-preview-hero-ribbon");
	const trackEl = document.getElementById("ep-marquee-track");
	if (ribbonEl && trackEl) {
		ribbonEl.setAttribute("data-preview-field", opts.ribbonField);
		trackEl.replaceChildren();
		const doubled =
			opts.ribbonItems.length > 0
				? [...opts.ribbonItems, ...opts.ribbonItems]
				: [];
		ribbonEl.classList.toggle("hidden", doubled.length === 0);
		for (const item of doubled) {
			const span = createEl("span", "ep-marquee-item");
			const sep = createEl("span", "text-white/45", "/");
			sep.setAttribute("aria-hidden", "true");
			span.append(sep, createEl("span", undefined, item));
			trackEl.appendChild(span);
		}
	}
}

function toggleSectionMount(
	sectionId: string,
	enabled: boolean,
): HTMLElement | null {
	const section = document.getElementById(sectionId);
	if (!section) return null;
	section.classList.add("ep-reveal", "is-shown", "is-settled");
	section.classList.toggle("hidden", !enabled);
	return section;
}

function openGuestDetailModal(member: ResolvedPortalPreviewMember): void {
	const dialog = document.getElementById("ep-guest-detail-dialog");
	const body = document.getElementById("ep-guest-detail-body");
	if (!(dialog instanceof HTMLDialogElement) || !body) return;

	body.replaceChildren();
	const grid = createEl(
		"div",
		"grid md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)] max-h-[88dvh]",
	);

	const mediaPane = createEl(
		"div",
		"axia-event-stage is-editorial relative flex items-center justify-center p-4 md:p-6 bg-(--ep-surface-alt)",
	);
	if (member.photo) {
		const img = createEl(
			"img",
			"w-full max-w-[320px] max-h-[74dvh] h-auto object-contain rounded-xl shadow-lg block",
		);
		img.src = member.photo;
		img.alt = member.name;
		img.width = 450;
		img.height = 600;
		mediaPane.appendChild(img);
	} else if (member.logo) {
		const logoBox = createEl(
			"div",
			"w-full max-w-[300px] aspect-3/4 rounded-xl bg-(--ep-surface) border border-(--ep-border) flex items-center justify-center p-8 shadow-lg",
		);
		const img = createEl(
			"img",
			"max-h-full max-w-full w-auto h-auto object-contain block",
		);
		img.src = member.logo;
		img.alt = member.name;
		img.width = 220;
		img.height = 140;
		logoBox.appendChild(img);
		mediaPane.appendChild(logoBox);
	} else {
		const fallback = createEl(
			"div",
			"w-44 h-56 rounded-2xl bg-(--axia-slate) text-white flex flex-col items-center justify-center gap-2 shadow-lg",
		);
		fallback.append(
			createEl(
				"span",
				"text-4xl font-extrabold ep-heading-font",
				getInitials(member.name),
			),
			createEl(
				"span",
				"text-xs font-bold uppercase tracking-wider text-(--axia-mint)",
				member.tier,
			),
		);
		mediaPane.appendChild(fallback);
	}

	const infoPane = createEl(
		"div",
		"p-5 md:p-7 flex flex-col gap-4 overflow-y-auto bg-(--ep-surface)",
	);
	const topBar = createEl("div", "flex items-start justify-between gap-3");
	const badges = createEl("div", "flex flex-wrap items-center gap-2");
	badges.appendChild(
		createEl(
			"span",
			"px-2.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-(--ep-accent) text-(--ep-on-accent) ep-heading-font",
			member.tier,
		),
	);
	if (member.day) {
		badges.appendChild(
			createEl(
				"span",
				"px-2.5 py-1 rounded-full text-xs font-bold border border-(--ep-border) text-(--ep-muted)",
				member.day,
			),
		);
	}

	const closeBtn = createEl(
		"button",
		"inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full border border-(--ep-border) bg-(--ep-surface-alt) text-(--ep-ink) hover:border-(--ep-accent) shrink-0",
		"x",
	);
	closeBtn.type = "button";
	closeBtn.setAttribute("aria-label", "Close guest details");
	closeBtn.addEventListener("click", () => {
		if (dialog.open) dialog.close();
	});
	topBar.append(badges, closeBtn);

	const headingWrap = createEl("div");
	if (
		member.logo &&
		(member.nameDisplay === "logo" || member.nameDisplay === "both")
	) {
		const logoRow = createEl("div", "mb-2");
		const img = createEl(
			"img",
			"max-h-20 sm:max-h-24 w-auto max-w-full object-contain block",
		);
		img.src = member.logo;
		img.alt = member.name;
		img.width = 160;
		img.height = 64;
		logoRow.appendChild(img);
		headingWrap.appendChild(logoRow);
	}

	const h2 = createEl(
		"h2",
		!member.logo || member.nameDisplay !== "logo"
			? "ep-heading-font text-2xl font-extrabold text-(--ep-ink) m-0"
			: "sr-only",
		member.name,
	);
	h2.id = "ep-guest-modal-title";
	headingWrap.appendChild(h2);
	if (member.role) {
		headingWrap.appendChild(
			createEl(
				"p",
				"text-sm font-bold text-(--ep-accent-text) mt-1 mb-0",
				member.role,
			),
		);
	}

	const bioP = createEl(
		"p",
		"text-sm md:text-base text-(--ep-muted) leading-relaxed m-0",
		member.bio ||
			"Profil lengkap dan jadwal tampil akan diumumkan lebih lanjut.",
	);

	infoPane.append(topBar, headingWrap, bioP);

	if (
		member.wikiUrl ||
		member.socials.length > 0 ||
		member.memberSocials.length > 0
	) {
		const footer = createEl(
			"div",
			"mt-auto pt-4 border-t border-(--ep-border) flex flex-col gap-3",
		);
		if (member.wikiUrl || member.socials.length > 0) {
			const groupBlock = createEl("div", "flex flex-col gap-2");
			if (member.memberSocials.length > 0) {
				groupBlock.appendChild(
					createEl(
						"p",
						"text-[0.6875rem] font-extrabold uppercase tracking-wider text-(--ep-muted) m-0 ep-heading-font",
						"Official / Group SNS",
					),
				);
			}
			const linksRow = createEl("div", "flex flex-wrap items-center gap-2");
			if (member.wikiUrl) {
				const wikiA = createEl("a", "ep-btn-primary text-xs");
				wikiA.href = safePreviewHref(member.wikiUrl);
				wikiA.appendChild(createEl("span", undefined, "View Wiki Profile"));
				linksRow.appendChild(wikiA);
			}
			for (const soc of member.socials) {
				const socA = createEl("a", "ep-btn-outline text-xs gap-1.5");
				socA.href = safePreviewHref(soc.url);
				socA.append(
					createPreviewSocialIcon(soc.platform),
					createEl("span", undefined, soc.label),
				);
				linksRow.appendChild(socA);
			}
			groupBlock.appendChild(linksRow);
			footer.appendChild(groupBlock);
		}
		if (member.memberSocials.length > 0) {
			const membersBlock = createEl(
				"div",
				"pt-3 border-t border-(--ep-border) flex flex-col gap-2",
			);
			membersBlock.appendChild(
				createEl(
					"p",
					"text-[0.6875rem] font-extrabold uppercase tracking-wider text-(--ep-muted) m-0 ep-heading-font",
					"Members SNS",
				),
			);
			const mRow = createEl("div", "flex flex-wrap items-center gap-2");
			for (const mSoc of member.memberSocials) {
				const mA = createEl(
					"a",
					"ep-btn-outline text-xs gap-1.5 min-h-[36px] px-3 py-1.5",
				);
				mA.href = safePreviewHref(mSoc.url);
				mA.append(
					createPreviewSocialIcon(mSoc.platform),
					createEl("span", undefined, mSoc.label),
				);
				mRow.appendChild(mA);
			}
			membersBlock.appendChild(mRow);
			footer.appendChild(membersBlock);
		}
		infoPane.appendChild(footer);
	}

	grid.append(mediaPane, infoPane);
	body.appendChild(grid);

	if (!dialog.open) {
		dialog.showModal();
	}
}

function renderEditionModules(opts: {
	d: Record<string, unknown>;
	title: string;
	venue: string;
	city: string;
	dateRange: string;
	htm: string;
	ticketUrl: string;
	renderedBodyHtml: string;
	assetUrls: Record<string, string>;
	ctx: AdminPreviewContext | null;
}): void {
	const { d, assetUrls } = opts;
	const assetMap = opts.ctx?.assetMap ?? {};
	const performers = opts.ctx?.performers ?? {};
	const sections = asRecord(d.sections);
	const tbaNotes = asRecord(d.tbaNotes);
	const flag = (key: string, fallback: boolean): boolean =>
		typeof sections[key] === "boolean" ? Boolean(sections[key]) : fallback;
	const tba = (key: string): string => asCleanString(tbaNotes[key]);

	const showReg = flag("registration", true);
	toggleSectionMount("registration", showReg);
	const regMount = document.getElementById("ep-mod-registration");
	if (regMount && showReg) {
		regMount.replaceChildren();
		const card = createEl("div", "axia-sekai-card overflow-hidden");
		const header = createEl(
			"div",
			"axia-panel-header p-5 md:p-7 border-b border-(--ep-border)",
		);
		const wm = createEl("span", "axia-panel-watermark", "REGISTER");
		wm.setAttribute("aria-hidden", "true");
		const hInner = createEl("div", "relative z-10");
		hInner.append(
			createEl(
				"p",
				"ep-heading-font text-[0.7rem] font-extrabold uppercase tracking-[0.16em] text-(--ep-accent-text) m-0",
				"Open Calls & Submissions",
			),
			createEl(
				"h2",
				"ep-heading-font text-2xl md:text-3xl font-extrabold uppercase tracking-wide mt-1 mb-0 text-(--ep-ink)",
				"Join The Stage",
			),
		);
		header.append(wm, hInner);

		const body = createEl("div", "p-5 md:p-7");
		const regs = Array.isArray(d.registrations) ? d.registrations : [];
		if (regs.length > 0) {
			const grid = createEl(
				"div",
				"grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
			);
			for (const rawReg of regs) {
				const reg = asRecord(rawReg);
				const status = asCleanString(reg.status) || "open";
				const isClosed = status === "closed";
				const isTba = status === "tba";
				const badgeClass =
					status === "open"
						? "bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700/60"
						: status === "closing-soon"
							? "bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700/60"
							: "bg-neutral-200/80 text-neutral-800 border-neutral-300 dark:bg-neutral-800 dark:text-neutral-200 dark:border-neutral-700";
				const statusText =
					status === "open"
						? "Open"
						: status === "closing-soon"
							? "Closing Soon"
							: status === "closed"
								? "Closed"
								: "TBA";

				const art = createEl(
					"article",
					`rounded-xl border border-(--ep-border) bg-(--ep-surface-alt) p-4 md:p-5 flex flex-col gap-3 ep-reveal-card is-shown is-settled${isClosed ? " opacity-75" : ""}`,
				);
				const top = createEl("div", "flex items-center justify-between gap-2");
				top.append(
					createEl(
						"p",
						"text-[0.7rem] font-extrabold uppercase tracking-wider text-(--ep-accent-text) m-0 ep-heading-font",
						asCleanString(reg.category) || "Registration",
					),
					createEl(
						"span",
						`px-2.5 py-0.5 rounded-full text-[0.6875rem] font-extrabold uppercase tracking-wider border ${badgeClass}`,
						statusText,
					),
				);

				const copy = createEl("div");
				copy.appendChild(
					createEl(
						"h3",
						"text-base md:text-lg font-extrabold text-(--ep-ink) mt-0 mb-1 ep-heading-font",
						asCleanString(reg.title) || "Registration Category",
					),
				);
				const desc = asCleanString(reg.description);
				if (desc) {
					copy.appendChild(
						createEl("p", "text-xs sm:text-sm text-(--ep-muted) m-0", desc),
					);
				}

				art.append(top, copy);

				const deadline = asCleanString(reg.deadline);
				const fee = asCleanString(reg.fee);
				const prizePool = asCleanString(reg.prizePool);
				if (deadline || fee || prizePool) {
					const meta = createEl(
						"div",
						"text-xs font-medium text-(--ep-muted) flex flex-col gap-0.5",
					);
					if (deadline)
						meta.appendChild(
							createEl("span", undefined, `Deadline: ${deadline}`),
						);
					if (fee) meta.appendChild(createEl("span", undefined, `Fee: ${fee}`));
					if (prizePool)
						meta.appendChild(
							createEl("span", undefined, `Prize Pool: ${prizePool}`),
						);
					art.appendChild(meta);
				}

				const actions = createEl("div", "mt-auto pt-2 flex flex-col gap-2");
				const formUrl = asCleanString(reg.formUrl);
				if (isClosed) {
					const btn = createEl(
						"button",
						"w-full min-h-[44px] px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-neutral-300/70 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-400 border border-(--ep-border) ep-heading-font",
						"Registration Closed",
					);
					btn.type = "button";
					btn.disabled = true;
					actions.appendChild(btn);
				} else if (formUrl) {
					const a = createEl(
						"a",
						"ep-btn-primary w-full justify-center text-xs",
					);
					a.href = safePreviewHref(formUrl);
					a.appendChild(createEl("span", undefined, "Fill Out Form"));
					actions.appendChild(a);
				} else {
					actions.appendChild(
						createEl(
							"span",
							"w-full min-h-[44px] px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-(--ep-surface) text-(--ep-muted) border border-(--ep-border) inline-flex items-center justify-center ep-heading-font",
							isTba ? "Coming Soon" : "Form Link TBA",
						),
					);
				}

				const rulesUrl = asCleanString(reg.rulesUrl);
				if (rulesUrl) {
					const rLink = createEl(
						"a",
						"text-center text-xs font-bold text-(--ep-accent-text) hover:underline py-1 no-underline",
						"View Rulebook",
					);
					rLink.href = safePreviewHref(rulesUrl);
					actions.appendChild(rLink);
				}
				art.appendChild(actions);
				grid.appendChild(art);
			}
			body.appendChild(grid);
		} else {
			body.appendChild(
				createTbaCard("Registration & Open Calls", tba("registration")),
			);
		}
		card.append(header, body);
		regMount.appendChild(card);
	}

	const showLineup = flag("lineup", true);
	toggleSectionMount("lineup", showLineup);
	const lineupMount = document.getElementById("ep-mod-lineup");
	if (lineupMount && showLineup) {
		lineupMount.replaceChildren();
		const header = createEl(
			"div",
			"axia-panel-header pb-2 border-b border-(--ep-border)",
		);
		const wm = createEl("span", "axia-panel-watermark", "LINEUP");
		wm.setAttribute("aria-hidden", "true");
		const hInner = createEl("div", "relative z-10");
		hInner.append(
			createEl(
				"p",
				"ep-heading-font text-[0.7rem] font-extrabold uppercase tracking-[0.16em] text-(--ep-accent-text) m-0",
				"Stage Lineup",
			),
			createEl(
				"h2",
				"ep-heading-font text-2xl md:text-3xl font-extrabold uppercase tracking-wide mt-1 mb-0 text-(--ep-ink)",
				"Guest Stars & Performers",
			),
		);
		header.append(wm, hInner);
		lineupMount.appendChild(header);

		const members = resolveEditionPreviewLineup(
			d.guests,
			d.wikiLineup,
			performers,
			assetUrls,
			assetMap,
		);
		if (members.length > 0) {
			const wrap = createEl("div", "flex flex-col gap-5");
			const tiers = [
				"All",
				...Array.from(new Set(members.map((m) => m.tier).filter(Boolean))),
			];
			let selectedTier = "All";

			const filterRow = createEl("div", "flex flex-wrap gap-2");
			filterRow.setAttribute("role", "group");
			filterRow.setAttribute("aria-label", "Filter lineup by tier");
			const grid = createEl(
				"div",
				"grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
			);

			const renderLineupCards = (): void => {
				grid.replaceChildren();
				const visible =
					selectedTier === "All"
						? members
						: members.filter((m) => m.tier === selectedTier);
				for (const member of visible) {
					const card = createEl(
						"article",
						"axia-sekai-card ep-guest-card ep-reveal-card is-shown is-settled flex flex-col min-w-0",
					);
					const split = createEl(
						"div",
						"axia-split-bar text-[0.65rem] sm:text-xs",
					);
					const tierEl = createEl(
						"span",
						"axia-split-date truncate",
						member.tier,
					);
					const dayWrap = createEl("span", "axia-split-type");
					dayWrap.setAttribute(
						"data-cat-tone",
						member.isHeadliner ? "expo" : "blog",
					);
					dayWrap.appendChild(
						createEl("span", "truncate", member.day || "Lineup"),
					);
					split.append(tierEl, dayWrap);

					const media = createEl(
						"div",
						"ep-guest-media relative aspect-3/4 bg-(--ep-surface-alt) overflow-hidden",
					);
					if (member.photo) {
						const img = createEl(
							"img",
							"ep-guest-photo w-full h-full object-cover block",
						);
						img.src = member.photo;
						img.alt = member.name;
						img.width = 450;
						img.height = 600;
						img.loading = "lazy";
						img.decoding = "async";
						media.appendChild(img);
					} else if (member.logo) {
						const stage = createEl(
							"div",
							"axia-event-stage is-editorial h-full w-full flex items-center justify-center p-5",
						);
						const img = createEl(
							"img",
							"ep-guest-photo max-h-full max-w-full w-auto h-auto object-contain block drop-shadow-md",
						);
						img.src = member.logo;
						img.alt = member.name;
						img.width = 160;
						img.height = 80;
						img.loading = "lazy";
						img.decoding = "async";
						stage.appendChild(img);
						media.appendChild(stage);
					} else {
						const stage = createEl(
							"div",
							"axia-event-stage is-editorial h-full w-full flex flex-col items-center justify-center p-6 text-center",
						);
						stage.append(
							createEl(
								"span",
								"w-20 h-20 rounded-2xl bg-(--axia-slate) text-white flex items-center justify-center text-2xl font-extrabold ep-heading-font shadow-md",
								getInitials(member.name),
							),
							createEl(
								"span",
								"mt-3 text-xs font-bold uppercase tracking-widest text-(--ep-muted) ep-heading-font",
								member.tier,
							),
						);
						media.appendChild(stage);
					}
					card.append(split, media);

					const hasSeamBadge = Boolean(
						member.photo && member.logo && member.nameDisplay === "both",
					);
					if (hasSeamBadge) {
						const badgeRow = createEl("div", "ep-guest-badge-row");
						badgeRow.setAttribute("aria-hidden", "true");
						const badge = createEl("span", "ep-guest-logo-badge");
						const bImg = createEl(
							"img",
							"h-full w-auto max-w-full object-contain block",
						);
						bImg.src = member.logo;
						bImg.alt = "";
						bImg.width = 240;
						bImg.height = 120;
						bImg.loading = "lazy";
						badge.appendChild(bImg);
						badgeRow.appendChild(badge);
						card.appendChild(badgeRow);
					}

					const cardBody = createEl(
						"div",
						`ep-guest-body flex-1 flex flex-col gap-1.5 sm:gap-2 min-w-0${hasSeamBadge ? " has-logo-badge" : ""}`,
					);
					if (member.photo && member.logo && member.nameDisplay === "logo") {
						const lw = createEl("div", "ep-guest-logo-wrap");
						const lImg = createEl("img", "ep-guest-logo-img");
						lImg.src = member.logo;
						lImg.alt = member.name;
						lImg.width = 160;
						lImg.height = 80;
						lImg.loading = "lazy";
						lw.appendChild(lImg);
						cardBody.append(lw, createEl("h3", "sr-only", member.name));
					} else {
						cardBody.appendChild(
							createEl(
								"h3",
								"ep-guest-title text-sm sm:text-base md:text-lg font-extrabold text-(--ep-ink) m-0 leading-snug ep-heading-font",
								member.name,
							),
						);
					}

					if (member.role) {
						cardBody.appendChild(
							createEl(
								"p",
								"text-xs font-bold text-(--ep-accent-text) m-0",
								member.role,
							),
						);
					}
					if (member.bio) {
						cardBody.appendChild(
							createEl(
								"p",
								"text-xs sm:text-sm text-(--ep-muted) m-0 line-clamp-2",
								member.bio,
							),
						);
					}

					const btnWrap = createEl(
						"div",
						"mt-auto pt-3 border-t border-(--ep-border)",
					);
					const btn = createEl(
						"button",
						"ep-btn-primary w-full justify-center text-xs",
					);
					btn.type = "button";
					btn.append(
						createEl("span", undefined, "Read More"),
						createEl("span", "sr-only", ` about ${member.name}`),
					);
					btn.addEventListener("click", () => openGuestDetailModal(member));
					btnWrap.appendChild(btn);
					cardBody.appendChild(btnWrap);
					card.appendChild(cardBody);
					grid.appendChild(card);
				}
			};

			const syncTierButtons = (): void => {
				filterRow.replaceChildren();
				for (const tier of tiers) {
					const active = selectedTier === tier;
					const btn = createEl(
						"button",
						`min-h-[44px] sm:min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-colors ep-heading-font ${active ? "ep-filter-active" : "ep-filter-idle"}`,
						tier,
					);
					btn.type = "button";
					btn.setAttribute("aria-pressed", active ? "true" : "false");
					btn.addEventListener("click", () => {
						selectedTier = tier;
						syncTierButtons();
						renderLineupCards();
					});
					filterRow.appendChild(btn);
				}
			};

			if (tiers.length > 2) {
				syncTierButtons();
				wrap.appendChild(filterRow);
			}
			renderLineupCards();
			wrap.appendChild(grid);
			lineupMount.appendChild(wrap);
		} else {
			lineupMount.appendChild(
				createTbaCard("Guest Stars & Performers", tba("lineup")),
			);
		}
	}

	const showFloorMap = flag("floorMap", true);
	toggleSectionMount("floormap", showFloorMap);
	const floorMount = document.getElementById("ep-mod-floormap");
	if (floorMount && showFloorMap) {
		floorMount.replaceChildren();
		const fm = asRecord(d.floorMap);
		const rawMaps = Array.isArray(fm.maps) ? fm.maps : [];
		const maps = rawMaps
			.map((m, idx) => {
				const rec = asRecord(m);
				const img = resolvePreviewAssetUrl(
					asCleanString(rec.image),
					assetUrls,
					assetMap,
				);
				return {
					label: asCleanString(rec.label) || `Map ${idx + 1}`,
					image: img,
					caption: asCleanString(rec.caption),
				};
			})
			.filter((m) => Boolean(m.image));
		const rawZones = Array.isArray(fm.zones) ? fm.zones : [];

		if (maps.length > 0) {
			let activeIdx = 0;
			const card = createEl("div", "axia-sekai-card overflow-hidden");
			const split = createEl("div", "axia-split-bar");
			split.appendChild(createEl("span", "axia-split-date", "Floor Plan"));
			const splitRight = createEl("span", "axia-split-type");
			splitRight.setAttribute("data-cat-tone", "expo");
			splitRight.appendChild(
				createEl("span", undefined, "Venue Layout & Zone Guide"),
			);
			split.appendChild(splitRight);

			const grid = createEl(
				"div",
				"p-5 md:p-7 grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] items-center",
			);
			const leftCol = createEl("div", "flex flex-col gap-3 min-w-0");
			const tabList = createEl("div", "flex flex-wrap gap-2");
			tabList.setAttribute("role", "tablist");
			tabList.setAttribute("aria-label", "Floor map halls");

			const panels: HTMLElement[] = [];
			const dialogs: HTMLDialogElement[] = [];
			const captionP = createEl(
				"p",
				"text-sm text-(--ep-muted) m-0",
				maps[0]?.caption || "",
			);
			captionP.classList.toggle("hidden", !maps[0]?.caption);

			maps.forEach((m, idx) => {
				const panel = createEl(
					"div",
					idx === 0 ? "flex flex-col gap-2" : "hidden flex-col gap-2",
				);
				const imgBtn = createEl(
					"button",
					"group relative overflow-hidden rounded-xl border border-(--ep-border) bg-(--ep-surface-alt) p-0 block w-full text-left",
				);
				imgBtn.type = "button";
				imgBtn.setAttribute("aria-label", `Open full ${m.label}`);
				const img = createEl(
					"img",
					"w-full h-auto aspect-video object-cover block transition-transform duration-300 group-hover:scale-[1.02]",
				);
				img.src = m.image;
				img.alt = `${opts.title} - ${m.label}`;
				img.width = 1200;
				img.height = 675;
				img.loading = "lazy";
				imgBtn.appendChild(img);

				const dlg = createEl("dialog", "ep-dialog w-full");
				dlg.setAttribute("closedby", "any");
				attachSafariDialogLightDismiss(dlg);
				const dlgTitleId = `ep-preview-map-title-${idx}`;
				dlg.setAttribute("aria-labelledby", dlgTitleId);
				const dlgHead = createEl(
					"div",
					"flex items-center justify-between gap-3 px-4 py-3 border-b border-(--ep-border)",
				);
				const dlgH2 = createEl(
					"h2",
					"text-base font-bold m-0 text-(--ep-ink) ep-heading-font",
					m.label,
				);
				dlgH2.id = dlgTitleId;
				const closeBtn = createEl(
					"button",
					"inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full border border-(--ep-border) bg-transparent text-(--ep-ink)",
					"x",
				);
				closeBtn.type = "button";
				closeBtn.setAttribute("aria-label", "Close floor map zoom");
				closeBtn.addEventListener("click", () => {
					if (dlg.open) dlg.close();
				});
				dlgHead.append(dlgH2, closeBtn);

				const dlgBody = createEl("div", "p-3 md:p-4 overflow-auto");
				const fullImg = createEl("img", "w-full h-auto rounded-lg block");
				fullImg.src = m.image;
				fullImg.alt = `${opts.title} - ${m.label} (full size)`;
				fullImg.width = 1600;
				fullImg.height = 900;
				fullImg.loading = "lazy";
				dlgBody.appendChild(fullImg);
				if (m.caption) {
					dlgBody.appendChild(
						createEl("p", "text-sm text-(--ep-muted) mt-2.5 mb-0", m.caption),
					);
				}
				dlg.append(dlgHead, dlgBody);

				imgBtn.addEventListener("click", () => {
					if (!dlg.open) dlg.showModal();
				});

				panel.append(imgBtn, dlg);
				panels.push(panel);
				dialogs.push(dlg);
			});

			const syncMapTabs = (): void => {
				tabList.replaceChildren();
				maps.forEach((m, idx) => {
					const selected = idx === activeIdx;
					const btn = createEl(
						"button",
						"min-h-[44px] px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider border border-(--ep-border) transition-colors ep-map-tab-btn ep-heading-font",
						m.label,
					);
					btn.type = "button";
					btn.setAttribute("role", "tab");
					btn.setAttribute("aria-selected", selected ? "true" : "false");
					btn.tabIndex = selected ? 0 : -1;
					btn.addEventListener("click", () => {
						activeIdx = idx;
						syncMapTabs();
						panels.forEach((p, pIdx) => {
							const match = pIdx === activeIdx;
							p.classList.toggle("hidden", !match);
							p.classList.toggle("flex", match);
						});
						const cap = maps[activeIdx]?.caption || "";
						captionP.textContent = cap;
						captionP.classList.toggle("hidden", !cap);
					});
					tabList.appendChild(btn);
				});
			};

			if (maps.length > 1) {
				syncMapTabs();
				leftCol.appendChild(tabList);
			}
			for (const p of panels) leftCol.appendChild(p);

			const rightCol = createEl("div", "flex flex-col gap-4 min-w-0");
			const headingRow = createEl("div", "flex items-center gap-2.5");
			const prism = createEl("span", "axia-prism-bar");
			prism.setAttribute("aria-hidden", "true");
			headingRow.append(
				prism,
				createEl(
					"h2",
					"ep-heading-font text-xl md:text-2xl font-extrabold uppercase tracking-wide m-0 text-(--ep-ink)",
					"Venue Floor Plan",
				),
			);
			rightCol.append(headingRow, captionP);

			if (rawZones.length > 0) {
				const ul = createEl("ul", "flex flex-col gap-2 list-none p-0 m-0");
				ul.setAttribute("role", "list");
				for (const rawZ of rawZones) {
					const z = asRecord(rawZ);
					const li = createEl(
						"li",
						"flex items-start gap-3 p-3 rounded-xl bg-(--ep-surface-alt) border border-(--ep-border)",
					);
					li.appendChild(
						createEl(
							"span",
							"inline-flex items-center justify-center min-w-[2.25rem] px-2 py-1 rounded-md text-xs font-extrabold bg-(--axia-slate) text-white shrink-0 ep-heading-font",
							asCleanString(z.code) || "Z",
						),
					);
					const zCopy = createEl("div", "min-w-0");
					zCopy.appendChild(
						createEl(
							"div",
							"font-bold text-sm text-(--ep-ink)",
							asCleanString(z.name) || "Zone",
						),
					);
					const zDesc = asCleanString(z.description);
					if (zDesc) {
						zCopy.appendChild(
							createEl("p", "text-xs text-(--ep-muted) mt-0.5 mb-0", zDesc),
						);
					}
					li.appendChild(zCopy);
					ul.appendChild(li);
				}
				rightCol.appendChild(ul);
			}

			const zoomWrap = createEl("div", "pt-1");
			const zoomBtn = createEl("button", "axia-stage-btn axia-stage-btn-cyan");
			zoomBtn.type = "button";
			zoomBtn.appendChild(createEl("span", undefined, "View Full Map"));
			zoomBtn.addEventListener("click", () => {
				const dlg = dialogs[activeIdx];
				if (dlg && !dlg.open) dlg.showModal();
			});
			zoomWrap.appendChild(zoomBtn);
			rightCol.appendChild(zoomWrap);

			grid.append(leftCol, rightCol);
			card.append(split, grid);
			floorMount.appendChild(card);
		} else {
			floorMount.appendChild(createTbaCard("Venue Floor Map", tba("floorMap")));
		}
	}

	const showMascot = flag("mascot", true);
	toggleSectionMount("mascot", showMascot);
	const mascotMount = document.getElementById("ep-mod-mascot");
	if (mascotMount && showMascot) {
		mascotMount.replaceChildren();
		const mascot = asRecord(d.mascot);
		const mName = asCleanString(mascot.name);
		const mTitle = asCleanString(mascot.title);
		const mArt = resolvePreviewAssetUrl(
			asCleanString(mascot.artwork),
			assetUrls,
			assetMap,
		);
		const mNote = asCleanString(mascot.conceptNote);
		const mIllust = asCleanString(mascot.illustrator);
		const mSongTitle = asCleanString(mascot.themeSongTitle);
		const mSongEmbed = extractYouTubeNocookieUrl(
			asCleanString(mascot.themeSongUrl),
		);

		if (mName || mArt || mSongEmbed) {
			const card = createEl("div", "axia-sekai-card overflow-hidden");
			const split = createEl("div", "axia-split-bar");
			split.appendChild(
				createEl("span", "axia-split-date", "Character Spotlight"),
			);
			const splitRight = createEl("span", "axia-split-type");
			splitRight.setAttribute("data-cat-tone", "matsuri");
			splitRight.appendChild(
				createEl("span", undefined, mTitle || "Edition Concept"),
			);
			split.appendChild(splitRight);

			const grid = createEl(
				"div",
				"p-5 md:p-7 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)] items-center",
			);
			if (mArt) {
				const artWrap = createEl(
					"div",
					"overflow-hidden rounded-xl border border-(--ep-border) bg-(--ep-surface-alt)",
				);
				const img = createEl(
					"img",
					"w-full h-auto aspect-square object-cover block",
				);
				img.src = mArt;
				img.alt = mName || `${opts.title} mascot`;
				img.width = 800;
				img.height = 800;
				img.loading = "lazy";
				artWrap.appendChild(img);
				grid.appendChild(artWrap);
			}

			const copy = createEl("div", "flex flex-col gap-3.5");
			if (mName) {
				copy.appendChild(
					createEl(
						"h2",
						"ep-heading-font text-2xl font-extrabold m-0 text-(--ep-ink)",
						mName,
					),
				);
			}
			if (mNote) {
				copy.appendChild(
					createEl(
						"p",
						"text-sm md:text-base text-(--ep-muted) m-0 leading-relaxed",
						mNote,
					),
				);
			}
			if (mIllust) {
				copy.appendChild(
					createEl(
						"p",
						"text-xs font-bold text-(--ep-muted) m-0",
						`Illustration: ${mIllust}`,
					),
				);
			}
			if (mSongEmbed) {
				const pvBox = createEl(
					"div",
					"rounded-xl border border-(--ep-border) bg-(--ep-surface-alt) p-3.5 flex flex-col gap-2 mt-1",
				);
				pvBox.appendChild(
					createEl(
						"span",
						"text-xs font-extrabold uppercase tracking-wider text-(--ep-accent-text) ep-heading-font",
						`Official Theme Song${mSongTitle ? `: ${mSongTitle}` : ""}`,
					),
				);
				const frameWrap = createEl(
					"div",
					"relative w-full aspect-video rounded-lg overflow-hidden bg-black",
				);
				const iframe = createEl("iframe", "w-full h-full border-0");
				iframe.src = mSongEmbed;
				iframe.title = mSongTitle || "Official Theme Song PV";
				iframe.width = "800";
				iframe.height = "450";
				iframe.loading = "lazy";
				iframe.allow =
					"accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
				iframe.allowFullscreen = true;
				frameWrap.appendChild(iframe);
				pvBox.appendChild(frameWrap);
				copy.appendChild(pvBox);
			}
			grid.appendChild(copy);
			card.append(split, grid);
			mascotMount.appendChild(card);
		} else {
			mascotMount.appendChild(
				createTbaCard("Character & Theme Concept", tba("mascot")),
			);
		}
	}

	const showRundown = flag("rundown", true);
	toggleSectionMount("rundown", showRundown);
	const rundownMount = document.getElementById("ep-mod-rundown");
	if (rundownMount && showRundown) {
		rundownMount.replaceChildren();
		const headCard = createEl(
			"div",
			"axia-sekai-card axia-panel-header p-5 md:p-6",
		);
		const wm = createEl("span", "axia-panel-watermark", "RUNDOWN");
		wm.setAttribute("aria-hidden", "true");
		const hRow = createEl("div", "relative z-10 flex items-center gap-2.5");
		const prism = createEl("span", "axia-prism-bar");
		prism.setAttribute("aria-hidden", "true");
		hRow.append(
			prism,
			createEl(
				"h2",
				"ep-heading-font text-xl md:text-2xl font-extrabold uppercase tracking-wide m-0 text-(--ep-ink)",
				"Stage Rundown",
			),
		);
		headCard.append(wm, hRow);
		rundownMount.appendChild(headCard);

		const rawRundown = Array.isArray(d.rundown) ? d.rundown : [];
		const items = rawRundown.map((r) => {
			const rec = asRecord(r);
			return {
				day: asCleanString(rec.day) || "Day 1",
				time: asCleanString(rec.time),
				stage: asCleanString(rec.stage) || "Main Stage",
				title: asCleanString(rec.title) || "Stage Segment",
				performer: asCleanString(rec.performer),
				note: asCleanString(rec.note),
			};
		});

		if (items.length > 0) {
			const wrap = createEl("div", "flex flex-col gap-4");
			const days = Array.from(new Set(items.map((it) => it.day)));
			let selectedDay = days[0] || "Day 1";
			let selectedStage = "All";

			const controls = createEl(
				"div",
				"flex flex-wrap items-center justify-between gap-3",
			);
			const tableCard = createEl("div", "axia-sekai-card overflow-hidden");

			const renderRundownView = (): void => {
				controls.replaceChildren();
				const dayItems = items.filter((it) => it.day === selectedDay);
				const stages = [
					"All",
					...Array.from(
						new Set(dayItems.map((it) => it.stage).filter(Boolean)),
					),
				];
				if (!stages.includes(selectedStage)) selectedStage = "All";

				if (days.length > 1) {
					const dayTabs = createEl("div", "flex flex-wrap gap-2");
					dayTabs.setAttribute("role", "tablist");
					dayTabs.setAttribute("aria-label", "Event rundown days");
					for (const day of days) {
						const active = day === selectedDay;
						const btn = createEl(
							"button",
							`min-h-[44px] px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider border transition-colors ep-heading-font ${active ? "ep-tab-active" : "ep-tab-idle"}`,
							day,
						);
						btn.type = "button";
						btn.setAttribute("role", "tab");
						btn.setAttribute("aria-selected", active ? "true" : "false");
						btn.tabIndex = active ? 0 : -1;
						btn.addEventListener("click", () => {
							selectedDay = day;
							selectedStage = "All";
							renderRundownView();
						});
						dayTabs.appendChild(btn);
					}
					controls.appendChild(dayTabs);
				}

				if (stages.length > 2) {
					const stageGroup = createEl("div", "flex flex-wrap gap-2");
					stageGroup.setAttribute("role", "group");
					stageGroup.setAttribute("aria-label", "Filter rundown by stage");
					for (const stg of stages) {
						const active = stg === selectedStage;
						const btn = createEl(
							"button",
							`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${active ? "ep-tab-active" : "ep-tab-idle"}`,
							stg,
						);
						btn.type = "button";
						btn.setAttribute("aria-pressed", active ? "true" : "false");
						btn.addEventListener("click", () => {
							selectedStage = stg;
							renderRundownView();
						});
						stageGroup.appendChild(btn);
					}
					controls.appendChild(stageGroup);
				}

				const visible =
					selectedStage === "All"
						? dayItems
						: dayItems.filter((it) => it.stage === selectedStage);

				tableCard.replaceChildren();
				const split = createEl("div", "axia-split-bar");
				split.appendChild(createEl("span", "axia-split-date", selectedDay));
				const splitRight = createEl("span", "axia-split-type");
				splitRight.setAttribute("data-cat-tone", "live");
				splitRight.append(
					createEl("span", undefined, "Stage Timetable"),
					createEl("span", undefined, `${visible.length} Segments`),
				);
				split.appendChild(splitRight);
				tableCard.appendChild(split);

				if (visible.length > 0) {
					const ul = createEl(
						"ul",
						"divide-y divide-(--ep-border) list-none p-0 m-0",
					);
					ul.setAttribute("role", "list");
					for (const it of visible) {
						const li = createEl(
							"li",
							"p-4 md:px-6 md:py-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5",
						);
						const timeCol = createEl(
							"div",
							"sm:w-36 shrink-0 flex items-center gap-2",
						);
						timeCol.appendChild(
							createEl(
								"span",
								"ep-heading-font font-extrabold text-sm md:text-base text-(--ep-accent-text)",
								it.time,
							),
						);
						const mainCol = createEl("div", "flex-1 min-w-0");
						const tRow = createEl("div", "flex flex-wrap items-center gap-2");
						tRow.appendChild(
							createEl(
								"h3",
								"text-sm md:text-base font-bold text-(--ep-ink) m-0",
								it.title,
							),
						);
						if (it.stage) {
							tRow.appendChild(
								createEl(
									"span",
									"px-2 py-0.5 rounded text-[0.6875rem] font-semibold bg-(--ep-surface-alt) border border-(--ep-border) text-(--ep-muted)",
									it.stage,
								),
							);
						}
						mainCol.appendChild(tRow);
						if (it.performer || it.note) {
							mainCol.appendChild(
								createEl(
									"p",
									"text-xs md:text-sm text-(--ep-muted) mt-1 mb-0",
									`${it.performer}${it.performer && it.note ? " · " : ""}${it.note}`,
								),
							);
						}
						li.append(timeCol, mainCol);
						ul.appendChild(li);
					}
					tableCard.appendChild(ul);
				} else {
					tableCard.appendChild(
						createEl(
							"div",
							"p-6 text-center text-sm text-(--ep-muted)",
							"Tidak ada jadwal untuk filter stage ini.",
						),
					);
				}
			};

			renderRundownView();
			if (days.length > 1 || items.some((it) => it.stage !== items[0]?.stage)) {
				wrap.appendChild(controls);
			}
			wrap.appendChild(tableCard);
			rundownMount.appendChild(wrap);
		} else {
			rundownMount.appendChild(createTbaCard("Stage Rundown", tba("rundown")));
		}
	}

	const showTickets = flag("tickets", true);
	toggleSectionMount("tickets", showTickets);
	const ticketsMount = document.getElementById("ep-mod-tickets");
	if (ticketsMount && showTickets) {
		ticketsMount.replaceChildren();
		const header = createEl(
			"div",
			"axia-panel-header pb-2 border-b border-(--ep-border)",
		);
		const wm = createEl("span", "axia-panel-watermark", "TICKETS");
		wm.setAttribute("aria-hidden", "true");
		const hInner = createEl("div", "relative z-10");
		hInner.append(
			createEl(
				"p",
				"ep-heading-font text-[0.7rem] font-extrabold uppercase tracking-[0.16em] text-(--ep-accent-text) m-0",
				"Admission",
			),
			createEl(
				"h2",
				"ep-heading-font text-2xl md:text-3xl font-extrabold uppercase tracking-wide mt-1 mb-0 text-(--ep-ink)",
				"Tickets & Passes",
			),
		);
		header.append(wm, hInner);
		ticketsMount.appendChild(header);

		const ticketing = asRecord(d.ticketing);
		const tMode = asCleanString(ticketing.mode) || "auto";
		const resolvedAppScriptUrl =
			asCleanString(ticketing.appScriptUrl) ||
			(opts.ticketUrl.startsWith("https://script.google.com/macros/s/")
				? opts.ticketUrl
				: "");
		const useInSiteAppScript =
			Boolean(resolvedAppScriptUrl) && tMode !== "external";
		const rawTiers = Array.isArray(d.tickets) ? d.tickets : [];

		if (useInSiteAppScript) {
			const qrisSrc = resolvePreviewAssetUrl(
				asCleanString(ticketing.qrisImage),
				assetUrls,
				assetMap,
			);
			const workbench = createEl(
				"div",
				"grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-6 items-start",
			);
			const left = createEl("div", "axia-sekai-card overflow-hidden");
			const lSplit = createEl("div", "axia-split-bar");
			lSplit.appendChild(createEl("span", "axia-split-date", "LANGKAH 1"));
			const lType = createEl("span", "axia-split-type");
			lType.setAttribute("data-cat-tone", "live");
			lType.append(
				createEl("span", undefined, "Pilih Kategori Tiket"),
				createEl("span", undefined, `${rawTiers.length || 1} Kategori`),
			);
			lSplit.appendChild(lType);

			const lBody = createEl("div", "p-4 sm:p-6 flex flex-col gap-4");
			lBody.append(
				createEl(
					"h3",
					"m-0 text-base sm:text-lg font-extrabold text-(--ep-ink) ep-heading-font",
					opts.title,
				),
				createEl(
					"p",
					"m-0 text-xs sm:text-sm text-(--ep-muted)",
					`${opts.dateRange} · ${opts.venue}, ${opts.city}`,
				),
			);

			if (rawTiers.length > 0) {
				const tierList = createEl("div", "flex flex-col gap-3");
				for (const rawT of rawTiers) {
					const t = asRecord(rawT);
					const box = createEl(
						"div",
						"rounded-xl border border-(--ep-border) bg-(--ep-surface-alt) p-4 flex flex-col gap-1.5",
					);
					const row = createEl(
						"div",
						"flex flex-wrap items-center justify-between gap-2",
					);
					row.append(
						createEl(
							"h4",
							"m-0 text-base font-extrabold text-(--ep-ink) ep-heading-font",
							asCleanString(t.name) || "Ticket Tier",
						),
						createEl(
							"span",
							"px-2 py-0.5 rounded text-xs font-bold bg-(--axia-slate) text-white ep-heading-font",
							asCleanString(t.badge) ||
								(asCleanString(t.status) || "available").toUpperCase(),
						),
					);
					box.append(
						row,
						createEl(
							"p",
							"m-0 text-base font-extrabold text-(--ep-accent-text) ep-heading-font",
							asCleanString(t.price) || opts.htm || "TBA",
						),
					);
					const perks = asStringArray(t.perks);
					if (perks.length > 0) {
						const ul = createEl(
							"ul",
							"m-0 pl-4 text-xs sm:text-sm text-(--ep-muted) flex flex-col gap-0.5",
						);
						for (const perk of perks) {
							ul.appendChild(createEl("li", undefined, perk));
						}
						box.appendChild(ul);
					}
					tierList.appendChild(box);
				}
				lBody.appendChild(tierList);
			} else {
				lBody.appendChild(
					createEl(
						"p",
						"m-0 text-sm text-(--ep-muted)",
						"In-site Google Apps Script checkout aktif. Daftar kuota real-time dimuat otomatis dari spreadsheet saat pengunjung membuka halaman.",
					),
				);
			}
			left.append(lSplit, lBody);

			const right = createEl("div", "axia-sekai-card overflow-hidden");
			right.setAttribute("data-preview-field", "ticketing");
			const rSplit = createEl("div", "axia-split-bar");
			rSplit.appendChild(createEl("span", "axia-split-date", "QRIS CHECKOUT"));
			const rType = createEl("span", "axia-split-type");
			rType.setAttribute("data-cat-tone", "expo");
			rType.appendChild(createEl("span", undefined, "In-Site Ticketing"));
			rSplit.appendChild(rType);

			const rBody = createEl("div", "p-4 sm:p-6 flex flex-col gap-3");
			if (qrisSrc) {
				const qrisImg = createEl(
					"img",
					"w-full max-w-[220px] h-auto mx-auto rounded-xl border border-(--ep-border) bg-white p-2 block",
				);
				qrisImg.src = qrisSrc;
				qrisImg.alt = `QRIS ${opts.title}`;
				qrisImg.width = 240;
				qrisImg.height = 240;
				qrisImg.loading = "lazy";
				rBody.appendChild(qrisImg);
			}
			rBody.appendChild(
				createEl(
					"p",
					"m-0 text-xs text-(--ep-muted)",
					`Mode: ${tMode.toUpperCase()} · Pembayaran QRIS & unggah bukti transfer langsung di halaman ini.`,
				),
			);
			right.append(rSplit, rBody);

			workbench.append(left, right);
			ticketsMount.appendChild(workbench);
		} else if (rawTiers.length > 0) {
			const gridClass =
				rawTiers.length === 1
					? "grid gap-4 max-w-lg"
					: rawTiers.length === 2
						? "grid gap-4 md:grid-cols-2"
						: "grid gap-4 md:grid-cols-2 lg:grid-cols-3";
			const grid = createEl("div", gridClass);
			for (const rawT of rawTiers) {
				const tier = asRecord(rawT);
				const tName = asCleanString(tier.name) || "Pass";
				const tStatus = asCleanString(tier.status) || "available";
				const art = createEl(
					"article",
					"axia-sekai-card ep-reveal-card is-shown is-settled flex flex-col overflow-hidden",
				);
				const split = createEl("div", "axia-split-bar");
				split.appendChild(
					createEl(
						"span",
						"axia-split-date",
						asCleanString(tier.badge) || "Pass",
					),
				);
				const sType = createEl("span", "axia-split-type");
				sType.setAttribute("data-cat-tone", "expo");
				sType.appendChild(createEl("span", undefined, tStatus));
				split.appendChild(sType);

				const body = createEl("div", "p-5 md:p-6 flex-1 flex flex-col gap-3");
				body.append(
					createEl(
						"h3",
						"text-lg font-extrabold text-(--ep-ink) m-0 ep-heading-font",
						tName,
					),
					createEl(
						"p",
						"ep-heading-font text-2xl font-extrabold text-(--ep-accent-text) m-0",
						asCleanString(tier.price) || "TBA",
					),
				);
				const perks = asStringArray(tier.perks);
				if (perks.length > 0) {
					const ul = createEl(
						"ul",
						"flex flex-col gap-1.5 text-sm text-(--ep-muted) pl-4 m-0",
					);
					for (const perk of perks) {
						ul.appendChild(createEl("li", undefined, perk));
					}
					body.appendChild(ul);
				}
				const note = asCleanString(tier.note);
				if (note) {
					body.appendChild(
						createEl("p", "text-xs text-(--ep-muted) m-0", note),
					);
				}
				const buyUrl = asCleanString(tier.buyUrl);
				if (buyUrl && tStatus !== "sold-out") {
					const ctaWrap = createEl(
						"div",
						"mt-auto pt-3 border-t border-(--ep-border)",
					);
					const a = createEl(
						"a",
						"ep-btn-primary w-full justify-center text-xs",
					);
					a.href = safePreviewHref(buyUrl);
					a.appendChild(createEl("span", undefined, `Select ${tName}`));
					ctaWrap.appendChild(a);
					body.appendChild(ctaWrap);
				}
				art.append(split, body);
				grid.appendChild(art);
			}
			ticketsMount.appendChild(grid);
		} else {
			ticketsMount.appendChild(
				createTbaCard("Tickets & Passes", tba("tickets")),
			);
		}
	}

	const showTenants = flag("tenants", false);
	toggleSectionMount("tenants", showTenants);
	const tenantsMount = document.getElementById("ep-mod-tenants");
	if (tenantsMount && showTenants) {
		tenantsMount.replaceChildren();
		const headCard = createEl(
			"div",
			"axia-sekai-card axia-panel-header p-5 md:p-6",
		);
		const wm = createEl("span", "axia-panel-watermark", "TENANTS");
		wm.setAttribute("aria-hidden", "true");
		const hRow = createEl("div", "relative z-10 flex items-center gap-2.5");
		const prism = createEl("span", "axia-prism-bar");
		prism.setAttribute("aria-hidden", "true");
		hRow.append(
			prism,
			createEl(
				"h2",
				"ep-heading-font text-xl md:text-2xl font-extrabold uppercase tracking-wide m-0 text-(--ep-ink)",
				"Tenant & Creator Catalog",
			),
		);
		headCard.append(wm, hRow);
		tenantsMount.appendChild(headCard);

		const rawTenants = Array.isArray(d.tenants) ? d.tenants : [];
		const tenants = rawTenants.map((t) => {
			const rec = asRecord(t);
			return {
				boothCode: asCleanString(rec.boothCode) || "TBA",
				name: asCleanString(rec.name) || "Creator Booth",
				category: asCleanString(rec.category) || "Creator Booth",
				day: asCleanString(rec.day),
				summary: asCleanString(rec.summary),
				link: asCleanString(rec.link),
			};
		});

		if (tenants.length > 0) {
			let query = "";
			let selectedCat = "All";
			const cats = [
				"All",
				...Array.from(new Set(tenants.map((t) => t.category).filter(Boolean))),
			];

			const wrap = createEl("div", "flex flex-col gap-4");
			const toolbar = createEl(
				"div",
				"axia-sekai-card p-4 flex flex-col md:flex-row md:items-end justify-between gap-3",
			);
			const searchCol = createEl("div", "flex-1 min-w-0");
			const searchLbl = createEl(
				"label",
				"block text-xs font-bold uppercase tracking-wider text-(--ep-muted) mb-1.5 ep-heading-font",
				"Search Booth or Circle",
			);
			searchLbl.htmlFor = "ep-preview-tenant-search";
			const searchInput = createEl(
				"input",
				"w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-(--ep-border) bg-(--ep-surface-alt) text-(--ep-ink) text-sm",
			);
			searchInput.id = "ep-preview-tenant-search";
			searchInput.type = "search";
			searchInput.placeholder = "Booth code, circle name, or fandom...";
			searchCol.append(searchLbl, searchInput);
			toolbar.appendChild(searchCol);

			const catGroup = createEl("div", "flex flex-wrap gap-2");
			catGroup.setAttribute("role", "group");
			catGroup.setAttribute("aria-label", "Filter booths by category");
			if (cats.length > 2) toolbar.appendChild(catGroup);

			const resultsHost = createEl("div");

			const renderTenantResults = (): void => {
				if (cats.length > 2) {
					catGroup.replaceChildren();
					for (const cat of cats) {
						const active = cat === selectedCat;
						const btn = createEl(
							"button",
							`min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${active ? "ep-tenant-active" : "ep-tenant-idle"}`,
							cat,
						);
						btn.type = "button";
						btn.setAttribute("aria-pressed", active ? "true" : "false");
						btn.addEventListener("click", () => {
							selectedCat = cat;
							renderTenantResults();
						});
						catGroup.appendChild(btn);
					}
				}

				const norm = query.trim().toLowerCase();
				const filtered = tenants.filter((t) => {
					if (selectedCat !== "All" && t.category !== selectedCat) return false;
					if (!norm) return true;
					return `${t.boothCode} ${t.name} ${t.category} ${t.summary}`
						.toLowerCase()
						.includes(norm);
				});

				resultsHost.replaceChildren();
				if (filtered.length > 0) {
					const grid = createEl("div", "grid gap-3");
					grid.style.gridTemplateColumns =
						"repeat(auto-fill, minmax(min(100%, 240px), 1fr))";
					for (const t of filtered) {
						const art = createEl(
							"article",
							"axia-sekai-card p-4 flex flex-col gap-2 min-w-0",
						);
						const top = createEl(
							"div",
							"flex items-center justify-between gap-2",
						);
						top.appendChild(
							createEl(
								"span",
								"px-2.5 py-0.5 rounded-md text-xs font-extrabold bg-(--axia-slate) text-white ep-heading-font",
								t.boothCode,
							),
						);
						if (t.day) {
							top.appendChild(
								createEl(
									"span",
									"text-xs font-medium text-(--ep-muted)",
									t.day,
								),
							);
						}
						art.append(
							top,
							createEl("h3", "text-base font-bold text-(--ep-ink) m-0", t.name),
						);
						if (t.category) {
							art.appendChild(
								createEl(
									"p",
									"text-xs font-semibold text-(--ep-accent-text) m-0",
									t.category,
								),
							);
						}
						if (t.summary) {
							art.appendChild(
								createEl("p", "text-xs text-(--ep-muted) m-0", t.summary),
							);
						}
						if (t.link) {
							const lWrap = createEl("div", "mt-auto pt-2");
							const a = createEl(
								"a",
								"inline-flex items-center min-h-[44px] sm:min-h-[32px] text-xs font-bold text-(--ep-accent-text) hover:underline no-underline",
								"View Catalog",
							);
							a.href = safePreviewHref(t.link);
							lWrap.appendChild(a);
							art.appendChild(lWrap);
						}
						grid.appendChild(art);
					}
					resultsHost.appendChild(grid);
				} else {
					const empty = createEl("div", "axia-sekai-card p-6 text-center");
					empty.appendChild(
						createEl(
							"p",
							"text-sm text-(--ep-muted) m-0",
							"Tidak ada booth atau kreator yang cocok dengan pencarian tersebut.",
						),
					);
					const resetBtn = createEl(
						"button",
						"ep-btn-outline text-xs mt-3 py-2 px-4",
						"Reset Filters",
					);
					resetBtn.type = "button";
					resetBtn.addEventListener("click", () => {
						query = "";
						selectedCat = "All";
						searchInput.value = "";
						renderTenantResults();
					});
					empty.appendChild(resetBtn);
					resultsHost.appendChild(empty);
				}
			};

			searchInput.addEventListener("input", () => {
				query = searchInput.value;
				renderTenantResults();
			});

			renderTenantResults();
			wrap.append(toolbar, resultsHost);
			tenantsMount.appendChild(wrap);
		} else {
			tenantsMount.appendChild(
				createTbaCard("Tenant & Creator Catalog", tba("tenants")),
			);
		}
	}

	const showMerch = flag("merch", false);
	toggleSectionMount("merch", showMerch);
	const merchMount = document.getElementById("ep-mod-merch");
	if (merchMount && showMerch) {
		merchMount.replaceChildren();
		const headCard = createEl(
			"div",
			"axia-sekai-card axia-panel-header p-5 md:p-6",
		);
		const wm = createEl("span", "axia-panel-watermark", "GOODS");
		wm.setAttribute("aria-hidden", "true");
		const hRow = createEl("div", "relative z-10 flex items-center gap-2.5");
		const prism = createEl("span", "axia-prism-bar");
		prism.setAttribute("aria-hidden", "true");
		hRow.append(
			prism,
			createEl(
				"h2",
				"ep-heading-font text-xl md:text-2xl font-extrabold uppercase tracking-wide m-0 text-(--ep-ink)",
				"Official Goods",
			),
		);
		headCard.append(wm, hRow);
		merchMount.appendChild(headCard);

		const rawMerch = Array.isArray(d.merch) ? d.merch : [];
		if (rawMerch.length > 0) {
			const grid = createEl("div", "grid gap-4");
			grid.style.gridTemplateColumns =
				"repeat(auto-fill, minmax(min(100%, 240px), 1fr))";
			for (const rawM of rawMerch) {
				const item = asRecord(rawM);
				const name = asCleanString(item.name) || "Official Merchandise";
				const status = asCleanString(item.status) || "available";
				const imgSrc = resolvePreviewAssetUrl(
					asCleanString(item.image),
					assetUrls,
					assetMap,
				);
				const art = createEl(
					"article",
					"axia-sekai-card overflow-hidden flex flex-col",
				);
				if (imgSrc) {
					const imgWrap = createEl(
						"div",
						"aspect-square bg-(--ep-surface-alt) overflow-hidden",
					);
					const img = createEl("img", "w-full h-full object-cover block");
					img.src = imgSrc;
					img.alt = name;
					img.width = 480;
					img.height = 480;
					img.loading = "lazy";
					imgWrap.appendChild(img);
					art.appendChild(imgWrap);
				}
				const body = createEl("div", "p-4 flex-1 flex flex-col gap-2");
				const top = createEl("div", "flex items-center justify-between gap-2");
				top.append(
					createEl(
						"span",
						"ep-heading-font font-extrabold text-sm text-(--ep-accent-text)",
						asCleanString(item.price) || "TBA",
					),
					createEl(
						"span",
						"text-[0.6875rem] font-bold uppercase tracking-wider text-(--ep-muted)",
						status,
					),
				);
				body.append(
					top,
					createEl("h3", "text-base font-bold text-(--ep-ink) m-0", name),
				);
				const desc = asCleanString(item.description);
				if (desc) {
					body.appendChild(
						createEl("p", "text-xs text-(--ep-muted) m-0", desc),
					);
				}
				const buyUrl = asCleanString(item.buyUrl);
				if (buyUrl && status !== "sold-out") {
					const ctaWrap = createEl("div", "mt-auto pt-2");
					const a = createEl(
						"a",
						"axia-stage-btn axia-stage-btn-outline w-full justify-center text-xs",
					);
					a.href = safePreviewHref(buyUrl);
					a.appendChild(createEl("span", undefined, "Order Info"));
					ctaWrap.appendChild(a);
					body.appendChild(ctaWrap);
				}
				art.appendChild(body);
				grid.appendChild(art);
			}
			merchMount.appendChild(grid);
		} else {
			merchMount.appendChild(createTbaCard("Official Goods", tba("merch")));
		}
	}

	const showNews = flag("news", true);
	toggleSectionMount("news", showNews);
	const newsMount = document.getElementById("ep-mod-news");
	if (newsMount && showNews) {
		newsMount.replaceChildren();
		const card = createEl("div", "axia-sekai-card overflow-hidden");
		const head = createEl(
			"div",
			"axia-panel-header p-5 border-b border-(--ep-border)",
		);
		const wm = createEl("span", "axia-panel-watermark", "NEWS");
		wm.setAttribute("aria-hidden", "true");
		const hRow = createEl("div", "relative z-10 flex items-center gap-2.5");
		const prism = createEl("span", "axia-prism-bar");
		prism.setAttribute("aria-hidden", "true");
		hRow.append(
			prism,
			createEl(
				"h2",
				"ep-heading-font text-xl font-extrabold uppercase tracking-wide m-0 text-(--ep-ink)",
				"Official Updates",
			),
		);
		head.append(wm, hRow);
		card.appendChild(head);

		const rawNews = Array.isArray(d.news) ? d.news : [];
		if (rawNews.length > 0) {
			const ul = createEl(
				"ul",
				"divide-y divide-(--ep-border) list-none p-0 m-0",
			);
			ul.setAttribute("role", "list");
			for (const rawN of rawNews) {
				const item = asRecord(rawN);
				const li = createEl(
					"li",
					"p-4 md:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
				);
				const copy = createEl("div", "min-w-0");
				const meta = createEl("div", "flex flex-wrap items-center gap-2");
				meta.append(
					createEl(
						"time",
						"text-xs font-extrabold text-(--ep-accent-text) ep-heading-font",
						toYmd(item.date) || asCleanString(item.date),
					),
					createEl(
						"span",
						"px-2 py-0.5 rounded-full text-[0.6875rem] font-bold uppercase tracking-wider bg-(--ep-surface-alt) border border-(--ep-border) text-(--ep-muted)",
						asCleanString(item.category) || "Update",
					),
				);
				copy.append(
					meta,
					createEl(
						"h3",
						"text-base font-bold text-(--ep-ink) mt-1 mb-0",
						asCleanString(item.title) || "Update",
					),
				);
				const summary = asCleanString(item.summary);
				if (summary) {
					copy.appendChild(
						createEl("p", "text-sm text-(--ep-muted) mt-1 mb-0", summary),
					);
				}
				li.appendChild(copy);
				const linkUrl = asCleanString(item.url);
				if (linkUrl) {
					const a = createEl(
						"a",
						"ep-btn-outline text-xs py-2 px-3.5 shrink-0",
					);
					a.href = safePreviewHref(linkUrl);
					a.appendChild(createEl("span", undefined, "Details"));
					li.appendChild(a);
				}
				ul.appendChild(li);
			}
			card.appendChild(ul);
		} else {
			const pad = createEl("div", "p-5");
			pad.appendChild(createTbaCard("Official Updates", tba("news")));
			card.appendChild(pad);
		}
		newsMount.appendChild(card);
	}

	const showAccess = flag("access", true);
	toggleSectionMount("access", showAccess);
	const accessMount = document.getElementById("ep-mod-access");
	if (accessMount && showAccess) {
		accessMount.replaceChildren();
		const header = createEl(
			"div",
			"axia-panel-header pb-2 border-b border-(--ep-border)",
		);
		const wm = createEl("span", "axia-panel-watermark", "ACCESS");
		wm.setAttribute("aria-hidden", "true");
		const hInner = createEl("div", "relative z-10");
		hInner.append(
			createEl(
				"p",
				"ep-heading-font text-[0.7rem] font-extrabold uppercase tracking-[0.16em] text-(--ep-accent-text) m-0",
				"Venue & Rules",
			),
			createEl(
				"h2",
				"ep-heading-font text-2xl md:text-3xl font-extrabold uppercase tracking-wide mt-1 mb-0 text-(--ep-ink)",
				"Venue Access & Guidelines",
			),
		);
		header.append(wm, hInner);
		accessMount.appendChild(header);

		const access = asRecord(d.access);
		if (hasEditionAccessContent(access)) {
			const grid = createEl("div", "grid gap-5 md:grid-cols-2");
			const locCard = createEl(
				"div",
				"axia-sekai-card p-5 md:p-6 flex flex-col gap-4",
			);
			const locHead = createEl("div");
			locHead.append(
				createEl(
					"h3",
					"ep-heading-font text-sm font-extrabold uppercase tracking-wider text-(--ep-accent-text) mt-0 mb-2",
					"Location & Transport",
				),
				createEl(
					"p",
					"text-base font-bold text-(--ep-ink) m-0",
					opts.venue || "Venue TBA",
				),
			);
			const address = asCleanString(access.address);
			if (address) {
				locHead.appendChild(
					createEl("p", "text-sm text-(--ep-muted) mt-1 mb-0", address),
				);
			}
			locCard.appendChild(locHead);

			const tips = asStringArray(access.transportTips);
			if (tips.length > 0) {
				const ul = createEl(
					"ul",
					"flex flex-col gap-1.5 text-sm text-(--ep-muted) pl-4 m-0",
				);
				for (const tip of tips) {
					ul.appendChild(createEl("li", undefined, tip));
				}
				locCard.appendChild(ul);
			}

			const rawEmbed = asCleanString(access.mapsEmbedUrl);
			if (rawEmbed && isAllowedEmbedUrl(rawEmbed)) {
				const embedWrap = createEl(
					"div",
					"relative w-full aspect-video rounded-xl overflow-hidden border border-(--ep-border) bg-(--ep-surface-alt)",
				);
				const iframe = createEl("iframe", "w-full h-full border-0 rounded-xl");
				iframe.src = rawEmbed;
				iframe.title = `Map for ${opts.venue || opts.title}`;
				iframe.width = "800";
				iframe.height = "450";
				iframe.loading = "lazy";
				iframe.referrerPolicy = "no-referrer-when-downgrade";
				embedWrap.appendChild(iframe);
				locCard.appendChild(embedWrap);
			}

			const mapsUrl = asCleanString(access.mapsUrl);
			if (mapsUrl) {
				const btnWrap = createEl("div", "mt-auto pt-2");
				const a = createEl("a", "ep-btn-outline text-xs");
				a.href = safePreviewHref(mapsUrl);
				a.appendChild(createEl("span", undefined, "Open in Google Maps"));
				btnWrap.appendChild(a);
				locCard.appendChild(btnWrap);
			}

			const rulesCard = createEl(
				"div",
				"axia-sekai-card p-5 md:p-6 flex flex-col gap-3",
			);
			rulesCard.appendChild(
				createEl(
					"h3",
					"ep-heading-font text-sm font-extrabold uppercase tracking-wider text-(--ep-accent-text) mt-0 mb-1",
					"Event & Cosplay Rules",
				),
			);
			const rules = asStringArray(access.rules);
			if (rules.length > 0) {
				const ul = createEl(
					"ul",
					"flex flex-col gap-2 text-sm text-(--ep-muted) pl-4 m-0",
				);
				for (const rule of rules) {
					ul.appendChild(createEl("li", undefined, rule));
				}
				rulesCard.appendChild(ul);
			} else {
				rulesCard.appendChild(
					createEl(
						"p",
						"text-sm text-(--ep-muted) m-0",
						"Ikuti arahan panitia dan keamanan venue selama acara berlangsung.",
					),
				);
			}

			grid.append(locCard, rulesCard);
			accessMount.appendChild(grid);
		} else {
			accessMount.appendChild(
				createTbaCard("Venue Access & Guidelines", tba("access")),
			);
		}
	}

	const showPartners = flag("partners", true);
	toggleSectionMount("partners", showPartners);
	const partnersMount = document.getElementById("ep-mod-partners");
	if (partnersMount && showPartners) {
		partnersMount.replaceChildren();
		const banner = createEl("div", "axia-section-banner-header text-center");
		const strip = createEl("div", "axia-section-watermark-strip");
		strip.setAttribute("aria-hidden", "true");
		for (let i = 0; i < 7; i++) {
			strip.appendChild(createEl("span", undefined, "PARTNERS"));
		}
		const bCopy = createEl("div", "relative z-10 px-4");
		bCopy.append(
			createEl(
				"p",
				"ep-heading-font text-[0.7rem] font-extrabold uppercase tracking-[0.16em] text-(--ep-accent-text) m-0",
				"Collaborations",
			),
			createEl(
				"h2",
				"ep-heading-font text-2xl md:text-3xl font-extrabold uppercase tracking-wide mt-1 mb-0 text-(--ep-ink)",
				"Sponsors & Partners",
			),
		);
		banner.append(strip, bCopy);
		partnersMount.appendChild(banner);

		const rawPartners = Array.isArray(d.partners) ? d.partners : [];
		if (rawPartners.length > 0) {
			const partners = rawPartners.map((p) => {
				const rec = asRecord(p);
				return {
					name: asCleanString(rec.name) || "Partner",
					tier: asCleanString(rec.tier) || "Media Partner",
					logo: resolvePreviewAssetUrl(
						asCleanString(rec.logo),
						assetUrls,
						assetMap,
					),
					url: asCleanString(rec.url),
				};
			});

			const allTiers = [
				...PARTNER_TIER_ORDER,
				...Array.from(
					new Set(
						partners
							.map((p) => p.tier)
							.filter((t) => !PARTNER_TIER_ORDER.includes(t)),
					),
				),
			];
			const stack = createEl("div", "flex flex-col gap-6");
			for (const tier of allTiers) {
				const tierItems = partners.filter((p) => p.tier === tier);
				if (tierItems.length === 0) continue;

				const group = createEl("div", "flex flex-col gap-3");
				group.appendChild(
					createEl(
						"h3",
						"ep-heading-font text-xs font-extrabold uppercase tracking-[0.12em] text-(--ep-muted) text-center m-0",
						tier,
					),
				);
				const grid = createEl("div", "grid gap-3 max-w-4xl w-full mx-auto");
				grid.style.gridTemplateColumns =
					"repeat(auto-fit, minmax(min(100%, 200px), 1fr))";
				for (const partner of tierItems) {
					const plateClass =
						"ep-partner-plate ep-reveal-card is-shown is-settled p-4 min-h-[84px] flex flex-col items-center justify-center gap-2 text-center no-underline";
					const plate = partner.url
						? createEl("a", `${plateClass} hover:opacity-90 transition-opacity`)
						: createEl("div", plateClass);
					if (plate instanceof HTMLAnchorElement) {
						plate.href = safePreviewHref(partner.url);
					}
					if (partner.logo) {
						const img = createEl("img", "max-h-11 w-auto object-contain");
						img.src = partner.logo;
						img.alt = partner.name;
						img.width = 160;
						img.height = 48;
						img.loading = "lazy";
						plate.appendChild(img);
					}
					plate.appendChild(
						createEl("span", "text-xs font-bold text-slate-800", partner.name),
					);
					grid.appendChild(plate);
				}
				group.appendChild(grid);
				stack.appendChild(group);
			}
			partnersMount.appendChild(stack);
		} else {
			partnersMount.appendChild(
				createTbaCard("Sponsors & Partners", tba("partners")),
			);
		}
	}

	const showFaq = flag("faq", true);
	toggleSectionMount("faq", showFaq);
	const faqMount = document.getElementById("ep-mod-faq");
	if (faqMount && showFaq) {
		faqMount.replaceChildren();
		const narrow = createEl("div", "max-w-3xl mx-auto flex flex-col gap-5");
		const banner = createEl("div", "axia-section-banner-header text-center");
		const strip = createEl("div", "axia-section-watermark-strip");
		strip.setAttribute("aria-hidden", "true");
		for (let i = 0; i < 9; i++) {
			strip.appendChild(createEl("span", undefined, "FAQ"));
		}
		const bCopy = createEl("div", "relative z-10 px-4");
		bCopy.append(
			createEl(
				"p",
				"ep-heading-font text-[0.7rem] font-extrabold uppercase tracking-[0.16em] text-(--ep-accent-text) m-0",
				"Visitor Guide",
			),
			createEl(
				"h2",
				"ep-heading-font text-2xl md:text-3xl font-extrabold uppercase tracking-wide mt-1 mb-0 text-(--ep-ink)",
				"Frequently Asked Questions",
			),
		);
		banner.append(strip, bCopy);
		narrow.appendChild(banner);

		const rawFaq = Array.isArray(d.faq) ? d.faq : [];
		if (rawFaq.length > 0) {
			const acc = createEl("div", "flex flex-col gap-3");
			const detailsNodes: HTMLDetailsElement[] = [];

			let toggleAllBtn: HTMLButtonElement | null = null;
			const syncFaqToggleBtn = (): void => {
				if (!toggleAllBtn) return;
				const allOpen =
					detailsNodes.length > 0 && detailsNodes.every((el) => el.open);
				toggleAllBtn.setAttribute("aria-expanded", String(allOpen));
				toggleAllBtn.textContent = allOpen ? "Collapse all" : "Expand all";
			};

			if (rawFaq.length > 1) {
				const topRow = createEl("div", "flex justify-end");
				toggleAllBtn = createEl(
					"button",
					"ep-btn-outline text-xs py-2 px-3.5",
					"Expand all",
				);
				toggleAllBtn.type = "button";
				toggleAllBtn.setAttribute("aria-expanded", "false");
				toggleAllBtn.addEventListener("click", () => {
					const shouldOpen =
						toggleAllBtn?.getAttribute("aria-expanded") !== "true";
					for (const det of detailsNodes) det.open = shouldOpen;
					syncFaqToggleBtn();
				});
				topRow.appendChild(toggleAllBtn);
				acc.appendChild(topRow);
			}

			for (const rawF of rawFaq) {
				const f = asRecord(rawF);
				const det = createEl(
					"details",
					"ep-faq-item ep-reveal-card is-shown is-settled",
				);
				const sum = createEl("summary", "ep-faq-summary");
				const qWrap = createEl("span");
				const cat = asCleanString(f.category);
				if (cat) {
					qWrap.appendChild(
						createEl(
							"span",
							"text-xs font-bold uppercase tracking-wider text-(--ep-accent-text) mr-2",
							`[${cat}]`,
						),
					);
				}
				qWrap.appendChild(
					document.createTextNode(asCleanString(f.question) || "Question"),
				);
				sum.appendChild(qWrap);

				const ansWrap = createEl("div", "ep-faq-answer");
				ansWrap.appendChild(
					createEl("p", "m-0 leading-relaxed", asCleanString(f.answer) || ""),
				);
				det.append(sum, ansWrap);
				det.addEventListener("toggle", syncFaqToggleBtn);
				detailsNodes.push(det);
				acc.appendChild(det);
			}
			narrow.appendChild(acc);
		} else {
			narrow.appendChild(
				createTbaCard("Frequently Asked Questions", tba("faq")),
			);
		}
		faqMount.appendChild(narrow);
	}

	const htmlStr = (opts.renderedBodyHtml || "").trim();
	const bodySection = toggleSectionMount(
		"edition-body-section",
		htmlStr.length > 0,
	);
	const mdHost = document.getElementById("ep-edition-markdown");
	if (bodySection && mdHost) {
		mdHost.replaceChildren();
		if (htmlStr.length > 0) {
			mdHost.appendChild(scrubPreviewHtmlFragment(htmlStr, document));
			bindCodeGroupTabs(mdHost);
		}
	}
}

function bindCodeGroupTabs(container: HTMLElement): void {
	const groups = container.querySelectorAll(".code-group");
	groups.forEach((group) => {
		const tabs = Array.from(
			group.querySelectorAll<HTMLButtonElement>(
				".code-group-tabs [role='tab'], .code-group-tab",
			),
		);
		const blocksWrap = group.querySelector(".code-group-blocks");
		if (tabs.length === 0 || !blocksWrap) return;
		const blocks = Array.from(blocksWrap.children) as HTMLElement[];

		const activate = (nextIdx: number, focusBtn: boolean): void => {
			const clamped = ((nextIdx % tabs.length) + tabs.length) % tabs.length;
			tabs.forEach((t, i) => {
				const active = i === clamped;
				t.classList.toggle("active", active);
				t.setAttribute("aria-selected", active ? "true" : "false");
				t.tabIndex = active ? 0 : -1;
				if (active && focusBtn) t.focus();
			});
			blocks.forEach((b, i) => {
				const active = i === clamped;
				b.classList.toggle("is-active", active);
				b.hidden = !active;
				b.style.display = active ? "" : "none";
			});
		};
		activate(0, false);
		tabs.forEach((tab, idx) => {
			tab.addEventListener("click", () => activate(idx, false));
			tab.addEventListener("keydown", (ev: KeyboardEvent) => {
				if (ev.key === "ArrowRight") {
					ev.preventDefault();
					activate(idx + 1, true);
				} else if (ev.key === "ArrowLeft") {
					ev.preventDefault();
					activate(idx - 1, true);
				} else if (ev.key === "Home") {
					ev.preventDefault();
					activate(0, true);
				} else if (ev.key === "End") {
					ev.preventDefault();
					activate(tabs.length - 1, true);
				}
			});
		});
	});

	for (const spoiler of Array.from(
		container.querySelectorAll<HTMLElement>(".axia-spoiler"),
	)) {
		const toggle = (): void => {
			const revealed = spoiler.classList.toggle("is-revealed");
			spoiler.setAttribute("aria-pressed", revealed ? "true" : "false");
		};
		spoiler.addEventListener("click", toggle);
		spoiler.addEventListener("keydown", (ev: KeyboardEvent) => {
			if (ev.key === "Enter" || ev.key === " ") {
				ev.preventDefault();
				toggle();
			}
		});
	}
}

function renderEditionShell(
	msg: AxiaPreviewUpdateMessage,
	effectiveTheme: "light" | "dark",
	ctx: AdminPreviewContext | null,
): void {
	const d = asRecord(msg.data);
	const assetUrls = msg.assetUrls || {};
	const assetMap = ctx?.assetMap ?? {};

	applyPortalRootTokens({
		theme: effectiveTheme,
		hue: msg.hue,
		accentHex: asCleanString(d.primaryColor) || "#0c6fc4",
		secondaryHex: asCleanString(d.secondaryColor) || "#c22774",
		surfaceTintHex: asCleanString(d.surfaceTint),
	});

	const title = asCleanString(d.title) || "Untitled Edition";
	const editionCode = asCleanString(d.editionCode);
	const venue = asCleanString(d.venue) || "Venue TBA";
	const city = asCleanString(d.city) || "Indonesia";
	const startYmd = toYmd(d.startDate);
	const endYmd = toYmd(d.endDate) || startYmd;
	const dateRange = formatYmdRange(startYmd, endYmd);
	const countdownLabel = computeJakartaCountdownLabel(startYmd, endYmd);
	const statusMeta = getStatusMeta(asCleanString(d.status) || "upcoming");
	const htm = asCleanString(d.htm);
	const admissionLabel = getAdmissionLabel(
		asCleanString(d.entryType) || "tba",
		htm,
	);
	const time = asCleanString(d.time);
	const timezone = asCleanString(d.timezone) || "WIB";
	const organizer = asCleanString(d.organizer);
	const ticketUrl = asCleanString(d.ticketUrl);

	const heroArtRaw = asCleanString(d.heroArtStyle);
	const heroArtStyle: "render" | "medallion" | "fullbleed" =
		heroArtRaw === "render" || heroArtRaw === "medallion"
			? heroArtRaw
			: "fullbleed";
	const heroLayout: "split" | "centerpiece" =
		asCleanString(d.heroLayout) === "centerpiece" ? "centerpiece" : "split";
	const headerBrandRaw = asCleanString(d.headerBrandDisplay);
	const headerBrandDisplay: "logo" | "both" | "title" =
		headerBrandRaw === "logo" || headerBrandRaw === "title"
			? headerBrandRaw
			: "both";
	const heroTitleDisplay: "logo" | "text" =
		asCleanString(d.heroTitleDisplay) === "logo" ? "logo" : "text";

	const logoSrc = resolvePreviewAssetUrl(
		asCleanString(d.logoImage) || DEFAULT_LOGO_FALLBACK,
		assetUrls,
		assetMap,
	);
	const heroLogoSrc = resolvePreviewAssetUrl(
		asCleanString(d.heroLogoImage) || asCleanString(d.logoImage),
		assetUrls,
		assetMap,
	);
	const heroSrc = resolvePreviewAssetUrl(
		asCleanString(d.heroImage) || DEFAULT_HERO_FALLBACK,
		assetUrls,
		assetMap,
	);
	const heroMobileSrc = resolvePreviewAssetUrl(
		asCleanString(d.heroMobileImage),
		assetUrls,
		assetMap,
	);
	const heroBackdropSrc = resolvePreviewAssetUrl(
		asCleanString(d.heroBackdropImage),
		assetUrls,
		assetMap,
	);

	const sections = asRecord(d.sections);
	const flag = (key: string, fallback: boolean): boolean =>
		typeof sections[key] === "boolean" ? Boolean(sections[key]) : fallback;
	const jumps = buildEditionPreviewJumpLinks(sections);

	const ticketing = asRecord(d.ticketing);
	const resolvedAppScriptUrl =
		asCleanString(ticketing.appScriptUrl) ||
		(ticketUrl.startsWith("https://script.google.com/macros/s/")
			? ticketUrl
			: "");
	const useInSiteAppScript =
		flag("tickets", true) &&
		Boolean(resolvedAppScriptUrl) &&
		(asCleanString(ticketing.mode) || "auto") !== "external";

	const primaryActionLabel = useInSiteAppScript
		? "Get Tickets"
		: ticketUrl
			? "Get Tickets"
			: flag("tickets", true)
				? "Tickets"
				: undefined;
	const primaryActionHref = useInSiteAppScript
		? "#tickets"
		: ticketUrl || (flag("tickets", true) ? "#tickets" : undefined);

	renderHeaderDom({
		brandTitle: editionCode || title,
		logoSrc,
		brandDisplay: headerBrandDisplay,
		brandField: "headerBrandDisplay",
		overDarkHero: heroArtStyle === "fullbleed",
		primaryLinks: jumps.primary.map((j) => ({
			label: j.label,
			href: `#${j.id}`,
		})),
		drawerLinks: jumps.drawer.map((j) => ({
			label: j.label,
			href: `#${j.id}`,
		})),
		primaryActionLabel,
		primaryActionHref,
	});

	const primaryCta = useInSiteAppScript
		? { label: "Buy Your Ticket Now", href: "#tickets", field: "tickets" }
		: ticketUrl
			? { label: "Buy Your Ticket Now", href: ticketUrl, field: "ticketUrl" }
			: flag("tickets", true)
				? { label: "Buy Your Ticket Now", href: "#tickets", field: "tickets" }
				: flag("lineup", true)
					? { label: "View Lineup", href: "#lineup", field: "guests" }
					: undefined;

	const secondaryCtas: Array<{ label: string; href: string }> = [];
	if (flag("registration", true)) {
		secondaryCtas.push({ label: "Register Now", href: "#registration" });
	}
	if (flag("floorMap", true) || flag("access", true)) {
		secondaryCtas.push({
			label: "Location Info",
			href: flag("floorMap", true) ? "#floormap" : "#access",
		});
	}

	const metaChips: Array<{ text: string; field?: string }> = [];
	if (time) metaChips.push({ text: `${time} ${timezone}`, field: "time" });
	metaChips.push({ text: admissionLabel, field: "htm" });
	if (organizer)
		metaChips.push({ text: `by ${organizer}`, field: "organizer" });

	const highlights = asStringArray(d.highlights);
	const ribbonItems =
		highlights.length > 0
			? highlights
			: [editionCode || title, `${venue}, ${city}`, admissionLabel];

	renderHeroDom({
		heroField: "heroImage",
		titleField: "title",
		subtitleField: "subtitle",
		dateField: "startDate",
		venueField: "venue",
		ribbonField: "highlights",
		heroLayout,
		heroArtStyle,
		heroSrc,
		heroMobileSrc,
		heroBackdropSrc,
		heroPosition: asCleanString(d.heroPosition) || "50% 25%",
		illustratorCredit: asCleanString(d.illustratorCredit),
		title,
		heroLogoSrc,
		heroTitleDisplay,
		subtitle: asCleanString(d.subtitle) || asCleanString(d.description),
		dateRange,
		venueLine: `${venue}, ${city}`,
		countdownLabel,
		metaChips,
		badgeLabel: statusMeta.label,
		primaryCta,
		secondaryCtas,
		ribbonItems,
	});

	renderEditionModules({
		d,
		title,
		venue,
		city,
		dateRange,
		htm,
		ticketUrl,
		renderedBodyHtml: msg.renderedBodyHtml || "",
		assetUrls,
		ctx,
	});

	const footerBrand = document.getElementById("ep-footer-brand");
	if (footerBrand) footerBrand.textContent = title;
	const footerNote = document.getElementById("ep-footer-note");
	if (footerNote) {
		footerNote.textContent = organizer
			? `Presented by ${organizer}. ${DEFAULT_PORTAL_FOOTER}`
			: DEFAULT_PORTAL_FOOTER;
	}
	const extraLinks = document.getElementById("ep-footer-extra-links");
	if (extraLinks) {
		extraLinks.replaceChildren();
		const officialUrl = asCleanString(d.officialUrl);
		if (officialUrl) {
			const a = createEl(
				"a",
				"min-h-[44px] inline-flex items-center text-(--ep-muted) hover:text-(--ep-accent-text) no-underline",
				"Official Info",
			);
			a.href = safePreviewHref(officialUrl);
			extraLinks.appendChild(a);
		}
	}
	const footerCopy = document.getElementById("ep-footer-copy");
	if (footerCopy) {
		footerCopy.textContent = `© ${new Date().getFullYear()} ${title} · Part of Axia Zone ID.`;
	}
}

function renderEditionsDirectoryWidget(
	mount: HTMLElement,
	editionsMap: AdminPreviewContext["editions"],
	fallbackPoster: string,
	assetUrls: Record<string, string>,
	assetMap: Record<string, string>,
): void {
	mount.replaceChildren();
	const entries = Object.values(editionsMap).map((ed) => {
		const poster = ed.heroImage
			? resolvePreviewAssetUrl(ed.heroImage, assetUrls, assetMap)
			: fallbackPoster;
		return {
			...ed,
			poster,
			isUpcoming: isSummaryUpcoming(ed),
			timeLabel: ed.time ? `${ed.time} ${ed.timezone}` : "",
		};
	});

	let filterMode: "all" | "upcoming" | "past" = "all";
	let sortMode: "newest" | "oldest" | "az" = "newest";

	const upcomingCount = entries.filter((e) => e.isUpcoming).length;
	const pastCount = entries.filter((e) => !e.isUpcoming).length;

	const bar = createEl(
		"div",
		"axia-sekai-card p-3.5 md:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
	);
	const pillGroup = createEl("div", "flex flex-wrap items-center gap-2");
	pillGroup.setAttribute("role", "group");
	pillGroup.setAttribute("aria-label", "Filter editions");

	const sortWrap = createEl("div", "flex items-center gap-2 shrink-0");
	const sortLbl = createEl(
		"label",
		"text-xs font-bold uppercase tracking-wider text-(--ep-muted) ep-heading-font",
		"Sort by:",
	);
	sortLbl.htmlFor = "ep-preview-portal-sort";
	const sortSelect = createEl(
		"select",
		"min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-full text-xs font-bold border border-(--ep-border) bg-(--ep-surface-alt) text-(--ep-ink)",
	);
	sortSelect.id = "ep-preview-portal-sort";
	for (const [val, text] of [
		["newest", "Newest"],
		["oldest", "Oldest"],
		["az", "A - Z"],
	] as const) {
		const opt = document.createElement("option");
		opt.value = val;
		opt.textContent = text;
		sortSelect.appendChild(opt);
	}
	sortWrap.append(sortLbl, sortSelect);
	bar.append(pillGroup, sortWrap);

	const listHost = createEl("div");

	const renderCards = (): void => {
		pillGroup.replaceChildren();
		const pills: Array<{
			key: "all" | "upcoming" | "past";
			label: string;
		}> = [
			{ key: "all", label: `All Editions (${entries.length})` },
			{ key: "upcoming", label: `Upcoming (${upcomingCount})` },
			{ key: "past", label: `Past Editions (${pastCount})` },
		];
		for (const p of pills) {
			const active = filterMode === p.key;
			const btn = createEl(
				"button",
				`min-h-[44px] sm:min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-colors ep-heading-font ${active ? "ep-pill-active" : "ep-pill-idle"}`,
				p.label,
			);
			btn.type = "button";
			btn.setAttribute("aria-pressed", active ? "true" : "false");
			btn.addEventListener("click", () => {
				filterMode = p.key;
				renderCards();
			});
			pillGroup.appendChild(btn);
		}

		const filtered = entries.filter((e) => {
			if (filterMode === "upcoming") return e.isUpcoming;
			if (filterMode === "past") return !e.isUpcoming;
			return true;
		});
		const sorted = [...filtered].sort((a, b) => {
			if (sortMode === "az") return a.title.localeCompare(b.title);
			if (sortMode === "oldest") return a.startYmd.localeCompare(b.startYmd);
			return b.startYmd.localeCompare(a.startYmd);
		});

		listHost.replaceChildren();
		if (sorted.length > 0) {
			const grid = createEl("div", "grid gap-5 md:grid-cols-2");
			for (const ed of sorted) {
				const art = createEl(
					"article",
					"axia-sekai-card flex flex-col min-w-0",
				);
				const split = createEl("div", "axia-split-bar");
				split.appendChild(
					createEl("span", "axia-split-date", ed.editionCode || "Edition"),
				);
				const sType = createEl("span", "axia-split-type");
				sType.setAttribute("data-cat-tone", ed.isUpcoming ? "expo" : "past");
				sType.append(
					createEl("span", "truncate", ed.dateRange),
					createEl("span", "shrink-0 opacity-95", ed.statusLabel),
				);
				split.appendChild(sType);
				art.appendChild(split);

				if (ed.poster) {
					const posterLink = createEl(
						"a",
						"block relative aspect-16/9 bg-(--ep-surface-alt) overflow-hidden group",
					);
					posterLink.href = safePreviewHref(ed.href || "#top", "#top");
					const img = createEl(
						"img",
						"w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 block",
					);
					img.src = ed.poster;
					img.alt = ed.title;
					img.width = 960;
					img.height = 540;
					img.loading = "lazy";
					posterLink.appendChild(img);
					art.appendChild(posterLink);
				}

				const body = createEl("div", "p-5 flex-1 flex flex-col gap-3");
				const badges = createEl("div", "flex flex-wrap items-center gap-2");
				badges.append(
					createEl(
						"span",
						`px-2.5 py-0.5 rounded-full text-xs font-semibold ${ed.statusClass}`,
						ed.statusLabel,
					),
					createEl(
						"span",
						`px-2.5 py-0.5 rounded-full text-xs font-semibold ${ed.admissionClass}`,
						ed.admissionLabel,
					),
				);
				const h3 = createEl("h3", "text-xl font-extrabold m-0 ep-heading-font");
				const hLink = createEl(
					"a",
					"text-(--ep-ink) hover:text-(--ep-accent-text) no-underline transition-colors",
					ed.title,
				);
				hLink.href = safePreviewHref(ed.href || "#top", "#top");
				h3.appendChild(hLink);

				const meta = createEl(
					"div",
					"text-xs sm:text-sm text-(--ep-muted) flex flex-col gap-1",
				);
				meta.append(
					createEl(
						"span",
						undefined,
						`${ed.dateRange}${ed.timeLabel ? ` (${ed.timeLabel})` : ""}`,
					),
					createEl("span", undefined, `${ed.venue}, ${ed.city}`),
				);

				const actions = createEl(
					"div",
					"mt-auto pt-3 border-t border-(--ep-border) flex flex-wrap items-center justify-between gap-3",
				);
				const openBtn = createEl(
					"a",
					"axia-stage-btn axia-stage-btn-cyan text-xs",
				);
				openBtn.href = safePreviewHref(ed.href || "#top", "#top");
				openBtn.appendChild(createEl("span", undefined, "Open Edition Site"));
				actions.appendChild(openBtn);
				if (ed.ticketUrl) {
					const tBtn = createEl("a", "ep-btn-outline text-xs py-2 px-4");
					tBtn.href = safePreviewHref(ed.ticketUrl);
					tBtn.appendChild(createEl("span", undefined, "Tickets"));
					actions.appendChild(tBtn);
				}

				body.append(
					badges,
					h3,
					createEl(
						"p",
						"text-sm text-(--ep-muted) m-0",
						ed.subtitle || ed.description,
					),
					meta,
					actions,
				);
				art.appendChild(body);
				grid.appendChild(art);
			}
			listHost.appendChild(grid);
		} else {
			const empty = createEl("div", "axia-sekai-card p-8 text-center");
			empty.appendChild(
				createEl(
					"p",
					"text-sm text-(--ep-muted) m-0",
					"Tidak ada edisi yang cocok dengan filter ini.",
				),
			);
			const resetBtn = createEl(
				"button",
				"ep-btn-outline text-xs mt-3 py-2 px-4",
				"Show All Editions",
			);
			resetBtn.type = "button";
			resetBtn.addEventListener("click", () => {
				filterMode = "all";
				sortMode = "newest";
				sortSelect.value = "newest";
				renderCards();
			});
			empty.appendChild(resetBtn);
			listHost.appendChild(empty);
		}
	};

	sortSelect.addEventListener("change", () => {
		const v = sortSelect.value;
		sortMode = v === "oldest" || v === "az" ? v : "newest";
		renderCards();
	});

	renderCards();
	mount.append(bar, listHost);
}

function renderEventPortalShell(
	msg: AxiaPreviewUpdateMessage,
	effectiveTheme: "light" | "dark",
	ctx: AdminPreviewContext | null,
): void {
	const d = asRecord(msg.data);
	const assetUrls = msg.assetUrls || {};
	const assetMap = ctx?.assetMap ?? {};
	const editionsMap = ctx?.editions ?? {};

	applyPortalRootTokens({
		theme: effectiveTheme,
		hue: msg.hue,
		accentHex: asCleanString(d.accentColor) || "#0c6fc4",
		secondaryHex: asCleanString(d.secondaryColor) || "#c22774",
		surfaceTintHex: "",
	});

	const brandName = asCleanString(d.brandName) || DEFAULT_PORTAL_BRAND;
	const brandSubtitle =
		asCleanString(d.brandSubtitle) || DEFAULT_PORTAL_SUBTITLE;
	const tagline = asCleanString(d.tagline) || DEFAULT_PORTAL_TAGLINE;
	const logoSrc = resolvePreviewAssetUrl(
		asCleanString(d.logoImage) || DEFAULT_LOGO_FALLBACK,
		assetUrls,
		assetMap,
	);
	const fallbackHeroSrc = resolvePreviewAssetUrl(
		asCleanString(d.heroFallbackImage) || DEFAULT_HERO_FALLBACK,
		assetUrls,
		assetMap,
	);
	const mascotName = asCleanString(d.mascotName) || "Axia";
	const mascotTitle =
		asCleanString(d.mascotTitle) || "Official Stage Navigator";
	const mascotSrc = resolvePreviewAssetUrl(
		asCleanString(d.mascotImage) || DEFAULT_MASCOT_FALLBACK,
		assetUrls,
		assetMap,
	);
	const mascotBio = asCleanString(d.mascotBio);
	const footerNoteText = asCleanString(d.footerNote) || DEFAULT_PORTAL_FOOTER;

	const rawAnnouncements = Array.isArray(d.announcements)
		? d.announcements
		: [];
	const navLinks: Array<{ label: string; href: string; current?: boolean }> = [
		{ label: "Top", href: "#top", current: true },
		{ label: "Editions", href: "#editions" },
		...(rawAnnouncements.length > 0
			? [{ label: "Updates", href: "#news" }]
			: []),
		{ label: "Concept", href: "#concept" },
	];

	const featured = pickFeaturedEdition(
		editionsMap,
		asCleanString(d.featuredEditionSlug),
	);

	renderHeaderDom({
		brandTitle: brandName,
		logoSrc,
		brandDisplay: "both",
		brandField: "brandName",
		overDarkHero: true,
		primaryLinks: navLinks,
		drawerLinks: navLinks,
		primaryActionLabel: featured ? "Latest Edition" : undefined,
		primaryActionHref: featured ? featured.href : undefined,
	});

	const featuredHeroSrc = featured?.heroImage
		? resolvePreviewAssetUrl(featured.heroImage, assetUrls, assetMap)
		: fallbackHeroSrc;
	const countdownLabel = featured
		? computeJakartaCountdownLabel(featured.startYmd, featured.endYmd)
		: "";
	const heroChips: Array<{ text: string; field?: string }> = [];
	if (featured) {
		if (featured.time) {
			heroChips.push({ text: `${featured.time} ${featured.timezone}` });
		}
		if (featured.admissionLabel) {
			heroChips.push({ text: featured.admissionLabel });
		}
	}

	renderHeroDom({
		heroField: "featuredEditionSlug",
		titleField: featured ? "featuredEditionSlug" : "brandName",
		subtitleField: featured ? "featuredEditionSlug" : "tagline",
		dateField: "featuredEditionSlug",
		venueField: featured ? "featuredEditionSlug" : "brandSubtitle",
		ribbonField: "brandName",
		heroLayout: "split",
		heroArtStyle: "fullbleed",
		heroSrc: featuredHeroSrc,
		heroMobileSrc: "",
		heroBackdropSrc: "",
		heroPosition: "50% 25%",
		illustratorCredit: "",
		title: featured ? featured.title : brandName,
		heroLogoSrc: "",
		heroTitleDisplay: "text",
		subtitle: featured ? featured.subtitle || featured.description : tagline,
		dateRange: featured ? featured.dateRange : "Event Portal",
		venueLine: featured ? `${featured.venue}, ${featured.city}` : brandSubtitle,
		countdownLabel,
		metaChips: heroChips,
		badgeLabel: featured ? featured.statusLabel : "",
		primaryCta: featured
			? {
					label: "Open Edition Microsite",
					href: featured.href,
					field: "featuredEditionSlug",
				}
			: { label: "Browse All Editions", href: "#editions" },
		secondaryCtas: [
			{ label: "Browse Editions", href: "#editions" },
			{ label: "Event Calendar", href: "#editions" },
		],
		ribbonItems: [
			brandName,
			"Anisong & Idol Stage",
			"Creator Market",
			"Cosplay Showcase",
			"Axia Zone ID",
		],
	});

	const editionsMount = document.getElementById("ep-portal-editions-mount");
	if (editionsMount) {
		renderEditionsDirectoryWidget(
			editionsMount,
			editionsMap,
			featuredHeroSrc,
			assetUrls,
			assetMap,
		);
	}

	const showAnnouncements = rawAnnouncements.length > 0;
	toggleSectionMount("news", showAnnouncements);
	const annMount = document.getElementById("ep-portal-announcements-mount");
	if (annMount && showAnnouncements) {
		annMount.replaceChildren();
		const card = createEl("div", "axia-sekai-card overflow-hidden");
		const head = createEl(
			"div",
			"axia-panel-header p-5 border-b border-(--ep-border)",
		);
		const wm = createEl("span", "axia-panel-watermark", "UPDATES");
		wm.setAttribute("aria-hidden", "true");
		const hRow = createEl("div", "relative z-10 flex items-center gap-2.5");
		const prism = createEl("span", "axia-prism-bar");
		prism.setAttribute("aria-hidden", "true");
		hRow.append(
			prism,
			createEl(
				"h2",
				"ep-heading-font text-xl font-extrabold uppercase tracking-wide m-0 text-(--ep-ink)",
				"Official Updates",
			),
		);
		head.append(wm, hRow);

		const ul = createEl(
			"ul",
			"divide-y divide-(--ep-border) list-none p-0 m-0",
		);
		ul.setAttribute("role", "list");
		for (const rawA of rawAnnouncements) {
			const item = asRecord(rawA);
			const li = createEl(
				"li",
				"p-4 md:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2",
			);
			const left = createEl(
				"div",
				"flex flex-wrap items-center gap-2.5 min-w-0",
			);
			left.appendChild(
				createEl(
					"time",
					"text-xs font-extrabold text-(--ep-accent-text) ep-heading-font shrink-0",
					toYmd(item.date) || asCleanString(item.date),
				),
			);
			const cat = asCleanString(item.category);
			if (cat) {
				left.appendChild(
					createEl(
						"span",
						"px-2.5 py-0.5 rounded-full text-[0.7rem] font-bold uppercase tracking-wider bg-(--ep-surface-alt) border border-(--ep-border) text-(--ep-muted) shrink-0",
						cat,
					),
				);
			}
			left.appendChild(
				createEl(
					"span",
					"text-sm md:text-base font-semibold text-(--ep-ink)",
					asCleanString(item.title) || "Update",
				),
			);
			li.appendChild(left);

			const linkUrl = asCleanString(item.url);
			if (linkUrl) {
				const a = createEl(
					"a",
					"inline-flex items-center gap-1 min-h-[44px] sm:min-h-[34px] text-xs font-bold uppercase tracking-wider text-(--ep-accent-text) hover:underline no-underline shrink-0 ep-heading-font",
					"Details",
				);
				a.href = safePreviewHref(linkUrl);
				li.appendChild(a);
			}
			ul.appendChild(li);
		}
		card.append(head, ul);
		annMount.appendChild(card);
	}

	const conceptMount = document.getElementById("ep-portal-concept-mount");
	if (conceptMount) {
		conceptMount.replaceChildren();
		const card = createEl("div", "axia-sekai-card overflow-hidden");
		const split = createEl("div", "axia-split-bar");
		const mNameSpan = createEl("span", "axia-split-date", mascotName);
		mNameSpan.setAttribute("data-preview-field", "mascotName");
		const mTitleWrap = createEl("span", "axia-split-type");
		mTitleWrap.setAttribute("data-cat-tone", "anikura");
		const mTitleSpan = createEl("span", undefined, mascotTitle);
		mTitleSpan.setAttribute("data-preview-field", "mascotTitle");
		mTitleWrap.appendChild(mTitleSpan);
		split.append(mNameSpan, mTitleWrap);

		const grid = createEl(
			"div",
			"p-5 md:p-8 grid gap-7 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)] items-center",
		);
		const imgWrap = createEl(
			"div",
			"overflow-hidden rounded-xl border border-(--ep-border) bg-(--ep-surface-alt)",
		);
		imgWrap.setAttribute("data-preview-field", "mascotImage");
		if (mascotSrc) {
			const img = createEl(
				"img",
				"w-full h-auto aspect-square object-cover block",
			);
			img.src = mascotSrc;
			img.alt = `${mascotName} mascot artwork`;
			img.width = 800;
			img.height = 800;
			img.loading = "lazy";
			imgWrap.appendChild(img);
		}

		const copy = createEl("div", "flex flex-col gap-4");
		const hRow = createEl("div", "flex items-center gap-2.5");
		const prism = createEl("span", "axia-prism-bar");
		prism.setAttribute("aria-hidden", "true");
		hRow.append(
			prism,
			createEl(
				"h2",
				"ep-heading-font text-2xl md:text-3xl font-extrabold m-0 text-(--ep-ink)",
				`${brandName} & ${mascotName}`,
			),
		);
		const tagP = createEl(
			"p",
			"text-base font-medium text-(--ep-ink) m-0 leading-relaxed",
			tagline,
		);
		tagP.setAttribute("data-preview-field", "tagline");
		const bioP = createEl(
			"p",
			"text-sm md:text-base text-(--ep-muted) m-0 leading-relaxed",
			mascotBio,
		);
		bioP.setAttribute("data-preview-field", "mascotBio");

		const ctas = createEl("div", "flex flex-wrap items-center gap-3 pt-2");
		const loreA = createEl(
			"a",
			"axia-stage-btn axia-stage-btn-outline text-xs",
		);
		loreA.href = "#top";
		loreA.appendChild(createEl("span", undefined, "Read Axia Lore"));
		const calA = createEl("a", "axia-stage-btn axia-stage-btn-cyan text-xs");
		calA.href = "#top";
		calA.appendChild(createEl("span", undefined, "Community Calendar"));
		ctas.append(loreA, calA);

		copy.append(hRow, tagP, bioP, ctas);
		grid.append(imgWrap, copy);
		card.append(split, grid);
		conceptMount.appendChild(card);
	}

	const footerBrand = document.getElementById("ep-footer-brand");
	if (footerBrand) footerBrand.textContent = brandName;
	const footerNote = document.getElementById("ep-footer-note");
	if (footerNote) footerNote.textContent = footerNoteText;
	const footerCopy = document.getElementById("ep-footer-copy");
	if (footerCopy) {
		footerCopy.textContent = `© ${new Date().getFullYear()} ${brandName} · Part of Axia Zone ID.`;
	}
	const socialsHost = document.getElementById("ep-footer-socials");
	if (socialsHost) {
		socialsHost.replaceChildren();
		const socials = Array.isArray(d.socials) ? d.socials : [];
		for (const rawS of socials) {
			const s = asRecord(rawS);
			const label = asCleanString(s.label);
			const sUrl = asCleanString(s.url);
			if (!label || !sUrl) continue;
			const a = createEl(
				"a",
				"inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-3.5 rounded-full bg-(--btn-regular-bg) text-(--btn-content) hover:bg-(--btn-regular-bg-hover) no-underline text-xs font-bold uppercase tracking-wider ep-heading-font",
			);
			a.href = safePreviewHref(sUrl);
			a.appendChild(createEl("span", undefined, label));
			socialsHost.appendChild(a);
		}
	}
}

export function initPortalAdminPreview(
	shell: "edition" | "event-portal",
): void {
	if (typeof window === "undefined" || typeof document === "undefined") return;

	// Belt-and-suspenders removal of blocking overlays if rendered before layout guard merges
	for (const gateId of [
		"axia-dev-gate",
		"axia-password-gate",
		"axia-loading-screen",
	]) {
		const el = document.getElementById(gateId);
		if (el) el.remove();
	}
	if (document.documentElement.style.overflow === "hidden") {
		document.documentElement.style.overflow = "";
	}

	const params = new URLSearchParams(window.location.search);
	const initialUrlTheme = params.get("theme");
	if (initialUrlTheme === "dark" || initialUrlTheme === "light") {
		const isDark = initialUrlTheme === "dark";
		document.documentElement.classList.toggle("dark", isDark);
		document.documentElement.setAttribute("data-ep-theme", initialUrlTheme);
		document.documentElement.style.colorScheme = initialUrlTheme;
	}

	const heroEl = document.getElementById("ep-preview-hero");
	if (heroEl) heroEl.classList.add("ep-hero-shown");

	const stickyHeader = document.getElementById("ep-sticky-header");
	if (stickyHeader) {
		const syncScroll = (): void => {
			stickyHeader.classList.toggle("is-scrolled", window.scrollY > 48);
		};
		window.addEventListener("scroll", syncScroll, { passive: true });
		syncScroll();
	}

	const openMenuBtn = document.getElementById("ep-mobile-menu-open");
	const mobileDialog = document.getElementById("ep-mobile-nav-dialog");
	if (mobileDialog instanceof HTMLDialogElement) {
		attachSafariDialogLightDismiss(mobileDialog);
	}
	const guestDialog = document.getElementById("ep-guest-detail-dialog");
	if (guestDialog instanceof HTMLDialogElement) {
		attachSafariDialogLightDismiss(guestDialog);
	}
	if (openMenuBtn && mobileDialog instanceof HTMLDialogElement) {
		openMenuBtn.addEventListener("click", () => {
			if (!mobileDialog.open) {
				document.body.classList.add("ep-drawer-open");
				mobileDialog.showModal();
			}
		});
		mobileDialog.addEventListener("close", () => {
			document.body.classList.remove("ep-drawer-open");
		});
	}

	const themeBtn = document.getElementById("ep-theme-toggle");
	if (themeBtn) {
		themeBtn.addEventListener("click", () => {
			const nextDark = !document.documentElement.classList.contains("dark");
			const nextMode = nextDark ? "dark" : "light";
			document.documentElement.classList.toggle("dark", nextDark);
			document.documentElement.setAttribute("data-ep-theme", nextMode);
			document.documentElement.style.colorScheme = nextMode;
		});
	}

	const marqueeBtn = document.getElementById("ep-marquee-toggle");
	const marqueeTrack = document.getElementById("ep-marquee-track");
	if (marqueeBtn && marqueeTrack) {
		marqueeBtn.addEventListener("click", () => {
			const paused = marqueeTrack.classList.toggle("is-paused");
			marqueeBtn.setAttribute("aria-pressed", paused ? "true" : "false");
			marqueeBtn.setAttribute(
				"aria-label",
				paused ? "Play highlights ticker" : "Pause highlights ticker",
			);
			const pauseIcon = marqueeBtn.querySelector(".ep-icon-pause");
			const playIcon = marqueeBtn.querySelector(".ep-icon-play");
			if (pauseIcon) pauseIcon.classList.toggle("hidden", paused);
			if (playIcon) playIcon.classList.toggle("hidden", !paused);
		});
	}

	let inspectMode = false;
	let latestRequestId = -1;
	let latestPayload: AxiaPreviewUpdateMessage | null = null;
	let lastDataThemeMode = "";
	let lastDockTheme = "";
	let effectiveTheme: "light" | "dark" =
		document.documentElement.classList.contains("dark") ? "dark" : "light";
	let cachedContext: AdminPreviewContext | null = null;

	const flushLatest = (): void => {
		if (!latestPayload) {
			if (shell === "event-portal" && cachedContext) {
				const edMount = document.getElementById("ep-portal-editions-mount");
				if (edMount) {
					renderEditionsDirectoryWidget(
						edMount,
						cachedContext.editions,
						DEFAULT_HERO_FALLBACK,
						{},
						cachedContext.assetMap,
					);
				}
			}
			return;
		}
		if (shell === "edition") {
			renderEditionShell(latestPayload, effectiveTheme, cachedContext);
		} else {
			renderEventPortalShell(latestPayload, effectiveTheme, cachedContext);
		}
	};

	fetch("/admin-preview/context.json", { credentials: "same-origin" })
		.then((res) =>
			res.ok ? (res.json() as Promise<AdminPreviewContext>) : null,
		)
		.then((json) => {
			if (json && typeof json === "object") {
				cachedContext = json;
				flushLatest();
			}
		})
		.catch(() => {
			// Context endpoint may not exist before full build; draft scalar fields still render
		});

	const syncAltAttribute = (pressed: boolean): void => {
		document.documentElement.setAttribute(
			"data-preview-alt",
			pressed ? "true" : "false",
		);
	};
	window.addEventListener("keydown", (e: KeyboardEvent) => {
		if (e.key === "Alt") syncAltAttribute(true);
	});
	window.addEventListener("keyup", (e: KeyboardEvent) => {
		if (e.key === "Alt") syncAltAttribute(false);
	});
	window.addEventListener("blur", () => syncAltAttribute(false));

	document.addEventListener(
		"click",
		(e: MouseEvent) => {
			const target = e.target instanceof Element ? e.target : null;
			if (!target) return;

			if (inspectMode || e.altKey) {
				const fieldEl = target.closest("[data-preview-field]");
				const fieldPath = fieldEl?.getAttribute("data-preview-field") || "";
				if (fieldPath && window.parent && window.parent !== window) {
					e.preventDefault();
					e.stopPropagation();
					const focusMsg: AxiaPreviewFocusFieldMessage = {
						type: "axia:preview:focus-field",
						fieldPath,
					};
					window.parent.postMessage(focusMsg, window.location.origin);
					return;
				}
			}

			const anchor = target.closest("a[href]");
			if (anchor instanceof HTMLAnchorElement) {
				const rawHref = (anchor.getAttribute("href") || "").trim();
				if (rawHref.startsWith("#")) {
					e.preventDefault();
					if (
						mobileDialog instanceof HTMLDialogElement &&
						mobileDialog.open &&
						anchor.hasAttribute("data-ep-drawer-link")
					) {
						mobileDialog.close();
					}
					if (rawHref === "#" || rawHref === "#top") {
						window.scrollTo({ top: 0, behavior: "smooth" });
					} else {
						const dest = document.getElementById(rawHref.slice(1));
						if (dest)
							dest.scrollIntoView({ behavior: "smooth", block: "start" });
					}
					return;
				}
				e.preventDefault();
				e.stopPropagation();
			}
		},
		true,
	);

	window.addEventListener("message", (event: MessageEvent) => {
		if (event.origin !== window.location.origin) return;
		const raw = event.data;
		if (!raw || typeof raw !== "object") return;
		const candidate = raw as Partial<AxiaPreviewUpdateMessage>;
		if (candidate.type !== "axia:preview:update") return;

		const reqId =
			typeof candidate.requestId === "number" ? candidate.requestId : 0;
		if (reqId < latestRequestId) return;
		latestRequestId = reqId;

		const dataRec = asRecord(candidate.data);
		const dataTheme = asCleanString(dataRec.themeMode);
		const dockTheme = candidate.theme === "dark" ? "dark" : "light";

		if (
			(dataTheme === "dark" || dataTheme === "light") &&
			dataTheme !== lastDataThemeMode
		) {
			effectiveTheme = dataTheme;
		} else if (dockTheme !== lastDockTheme) {
			effectiveTheme = dockTheme;
		} else if (
			!lastDataThemeMode &&
			(dataTheme === "dark" || dataTheme === "light")
		) {
			effectiveTheme = dataTheme;
		}
		lastDataThemeMode = dataTheme;
		lastDockTheme = dockTheme;

		inspectMode = Boolean(candidate.inspectMode);
		document.documentElement.setAttribute(
			"data-axia-inspect",
			inspectMode ? "true" : "false",
		);

		latestPayload = {
			type: "axia:preview:update",
			requestId: reqId,
			collection: asCleanString(candidate.collection),
			fileName: asCleanString(candidate.fileName),
			slug: asCleanString(candidate.slug),
			theme: dockTheme,
			hue: typeof candidate.hue === "number" ? candidate.hue : 244,
			inspectMode,
			data: dataRec,
			renderedBodyHtml:
				typeof candidate.renderedBodyHtml === "string"
					? candidate.renderedBodyHtml
					: "",
			assetUrls:
				candidate.assetUrls && typeof candidate.assetUrls === "object"
					? (candidate.assetUrls as Record<string, string>)
					: {},
		};

		flushLatest();
	});

	if (window.parent && window.parent !== window) {
		const readyMsg: AxiaPreviewReadyMessage = {
			type: "axia:preview:ready",
			shell,
		};
		window.parent.postMessage(readyMsg, window.location.origin);
	}
}
