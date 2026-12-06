import type {
	AdminPreviewBacklinkItem,
	AdminPreviewContext,
	AxiaPreviewFocusFieldMessage,
	AxiaPreviewReadyMessage,
	AxiaPreviewUpdateMessage,
} from "@/types/adminPreview";

const FORBIDDEN_ELEMENTS = new Set([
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
	"frame",
	"frameset",
	"noscript",
	"portal",
	"template",
]);

const URL_ATTRIBUTES = new Set([
	"href",
	"src",
	"xlink:href",
	"poster",
	"cite",
	"action",
	"data",
]);

const ALLOWED_IFRAME_PREFIXES = [
	"https://www.youtube-nocookie.com/embed/",
	"https://www.youtube.com/embed/",
	"https://www.google.com/maps/embed",
	"https://www.openstreetmap.org/export/embed.html",
];

const SAFE_RASTER_DATA_IMAGE_RE =
	/^data:image\/(?:png|jpe?g|webp|gif|avif);base64,[a-z0-9+/=\s]+$/i;

export function isAllowedIframeEmbedUrl(rawUrl: string): boolean {
	const cleaned = (rawUrl || "").trim();
	if (!cleaned) return false;
	return ALLOWED_IFRAME_PREFIXES.some((prefix) => cleaned.startsWith(prefix));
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

export function isAllowedPreviewUrl(
	rawUrl: string,
	attrName = "href",
): boolean {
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

	const scheme = (schemeMatch[1] || "").toLowerCase();
	if (scheme === "http" || scheme === "https" || scheme === "blob") {
		return true;
	}
	if (
		(attrName === "href" || attrName === "xlink:href") &&
		(scheme === "mailto" || scheme === "tel")
	) {
		return true;
	}
	if (attrName === "src" && SAFE_RASTER_DATA_IMAGE_RE.test(trimmed)) {
		return true;
	}
	return false;
}

export function resolvePreviewAssetUrl(
	rawPath: string,
	assetUrls: Record<string, string>,
	assetMap: Record<string, string>,
): string {
	const trimmed = typeof rawPath === "string" ? rawPath.trim() : "";
	if (!trimmed) return "";

	const clean = trimmed.replaceAll("\\", "/").replace(/^\.\//, "");
	const withoutLeadingSlash = clean.replace(/^\/+/, "");
	const withLeadingSlash = `/${withoutLeadingSlash}`;

	const blobOverride =
		assetUrls[trimmed] ||
		assetUrls[clean] ||
		assetUrls[withoutLeadingSlash] ||
		assetUrls[withLeadingSlash];
	if (blobOverride) {
		return blobOverride;
	}

	const withoutSrcPrefix = withoutLeadingSlash.replace(/^src\//, "");
	const mapped =
		assetMap[clean] ||
		assetMap[withoutLeadingSlash] ||
		assetMap[withoutSrcPrefix] ||
		assetMap[`/${withoutSrcPrefix}`] ||
		assetMap[`/src/${withoutSrcPrefix}`];
	if (mapped) {
		return mapped;
	}

	if (trimmed.startsWith("blob:") || /^https?:\/\//i.test(trimmed)) {
		return trimmed;
	}
	if (clean.startsWith("/")) {
		return clean;
	}
	return withLeadingSlash;
}

function scrubDomSubtree(parent: Node): void {
	const children = Array.from(parent.childNodes);
	for (const child of children) {
		if (child.nodeType === 8) {
			parent.removeChild(child);
			continue;
		}
		if (child.nodeType !== 1) {
			continue;
		}

		const el = child as Element;
		const tag = el.tagName.toLowerCase();
		if (FORBIDDEN_ELEMENTS.has(tag)) {
			parent.removeChild(el);
			continue;
		}

		if (tag === "iframe") {
			const src = el.getAttribute("src") || "";
			if (!isAllowedIframeEmbedUrl(src)) {
				parent.removeChild(el);
				continue;
			}
		}

		const attrs = Array.from(el.attributes);
		for (const attr of attrs) {
			const name = attr.name.toLowerCase();
			if (name.startsWith("on") || name === "srcdoc" || name === "formaction") {
				el.removeAttribute(attr.name);
				continue;
			}
			if (URL_ATTRIBUTES.has(name)) {
				if (!isAllowedPreviewUrl(attr.value, name)) {
					el.removeAttribute(attr.name);
				}
				continue;
			}
			if (name === "srcset") {
				const candidates = attr.value
					.split(",")
					.map((part) => part.trim().split(/\s+/)[0] || "")
					.filter(Boolean);
				if (
					candidates.length === 0 ||
					candidates.some((urlPart) => !isAllowedPreviewUrl(urlPart, "src"))
				) {
					el.removeAttribute(attr.name);
				}
			}
		}

		scrubDomSubtree(el);
	}
}

export function scrubPreviewHtmlFragment(
	rawHtml: string,
	doc: Document,
): DocumentFragment {
	const template = doc.createElement("template") as HTMLTemplateElement;
	template.innerHTML = rawHtml || "";
	scrubDomSubtree(template.content);
	return template.content;
}

function matchesBodyTarget(
	bodyTargets: readonly string[],
	targetCollection: "wiki" | "performers",
	cleanSlug: string,
): boolean {
	if (!cleanSlug || bodyTargets.length === 0) return false;
	const accepted =
		targetCollection === "performers"
			? new Set([
					cleanSlug,
					`performers/${cleanSlug}`,
					`wiki/performers/${cleanSlug}`,
				])
			: new Set([cleanSlug, `wiki/${cleanSlug}`]);

	for (const raw of bodyTargets) {
		const normalized = raw
			.trim()
			.toLowerCase()
			.replace(/^\/+|\/+$/g, "");
		if (accepted.has(normalized)) return true;
	}
	return false;
}

export function computeBacklinksFromContext(
	ctx: AdminPreviewContext,
	targetCollection: "wiki" | "performers",
	slug: string,
): AdminPreviewBacklinkItem[] {
	const cleanSlug = (slug || "")
		.trim()
		.replace(/\.(?:md|mdx|markdown)$/i, "")
		.toLowerCase();
	if (!cleanSlug) return [];

	const results: AdminPreviewBacklinkItem[] = [];
	const seenHrefs = new Set<string>();
	const pushUnique = (item: AdminPreviewBacklinkItem): void => {
		if (!item.href || seenHrefs.has(item.href)) return;
		seenHrefs.add(item.href);
		results.push(item);
	};

	for (const ev of Object.values(ctx.events)) {
		const inLineup =
			targetCollection === "performers" &&
			ev.lineupSlugs.some((s) => s.toLowerCase() === cleanSlug);
		if (
			inLineup ||
			matchesBodyTarget(ev.bodyTargets, targetCollection, cleanSlug)
		) {
			pushUnique({
				title: ev.title,
				href: ev.href,
				typeLabel: "Event",
				subtitle: [ev.dateRange, ev.city].filter(Boolean).join(" · "),
			});
		}
	}

	for (const ed of Object.values(ctx.editions)) {
		const inLineup =
			targetCollection === "performers" &&
			(ed.wikiLineupSlugs.some((s) => s.toLowerCase() === cleanSlug) ||
				ed.guestWikiSlugs.some((s) => s.toLowerCase() === cleanSlug));
		if (
			inLineup ||
			matchesBodyTarget(ed.bodyTargets, targetCollection, cleanSlug)
		) {
			pushUnique({
				title: ed.title,
				href: ed.href,
				typeLabel: "Event",
				subtitle: [ed.dateRange, ed.city].filter(Boolean).join(" · "),
			});
		}
	}

	for (const entry of Object.values(ctx.wiki)) {
		if (targetCollection === "wiki" && entry.slug.toLowerCase() === cleanSlug) {
			continue;
		}
		if (matchesBodyTarget(entry.bodyTargets, targetCollection, cleanSlug)) {
			pushUnique({
				title: entry.title,
				href: entry.href,
				typeLabel: "Wiki",
				subtitle: entry.category,
			});
		}
	}

	for (const performer of Object.values(ctx.performers)) {
		if (
			targetCollection === "performers" &&
			performer.slug.toLowerCase() === cleanSlug
		) {
			continue;
		}
		if (matchesBodyTarget(performer.bodyTargets, targetCollection, cleanSlug)) {
			pushUnique({
				title: performer.name,
				href: performer.href,
				typeLabel: "Performer",
				subtitle: performer.category || performer.role,
			});
		}
	}

	for (const post of Object.values(ctx.posts)) {
		if (matchesBodyTarget(post.bodyTargets, targetCollection, cleanSlug)) {
			pushUnique({
				title: post.title,
				href: post.href,
				typeLabel: "Post",
				subtitle: post.category || "Article",
			});
		}
	}

	return results;
}

function parseUtcDayMs(ymd: string): number {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((ymd || "").trim());
	if (!match) return Number.NaN;
	return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function computeJakartaCountdown(
	startYmd: string,
	endYmd?: string,
	todayYmdOverride?: string,
): string {
	let todayYmd = todayYmdOverride || "";
	if (!todayYmd) {
		try {
			todayYmd = new Intl.DateTimeFormat("en-CA", {
				timeZone: "Asia/Jakarta",
			}).format(new Date());
		} catch {
			todayYmd = new Date().toISOString().slice(0, 10);
		}
	}

	const resolvedEnd = (endYmd || "").trim() || startYmd;
	const todayMs = parseUtcDayMs(todayYmd);
	const startMs = parseUtcDayMs(startYmd);
	const endMs = parseUtcDayMs(resolvedEnd);
	if (Number.isNaN(todayMs) || Number.isNaN(startMs) || Number.isNaN(endMs)) {
		return "";
	}

	const diffStart = Math.round((startMs - todayMs) / 86400000);
	const diffEnd = Math.round((endMs - todayMs) / 86400000);

	if (diffEnd < 0) return "Ended";
	if (diffStart <= 0 && diffEnd >= 0) {
		return startYmd === resolvedEnd ? "Today" : "Ongoing";
	}
	if (diffStart === 1) return "Tomorrow";
	if (diffStart <= 6) {
		const todayDow = new Date(todayMs).getUTCDay();
		const startDow = new Date(startMs).getUTCDay();
		const daysUntilSat = (6 - todayDow + 7) % 7;
		return (startDow === 0 || startDow === 6) && diffStart <= daysUntilSat + 1
			? "This Weekend"
			: `H-${diffStart}`;
	}
	if (diffStart <= 60) return `H-${diffStart}`;
	return "";
}

const EMPTY_CONTEXT: AdminPreviewContext = {
	generatedAt: "",
	bundledIconSets: [],
	assetMap: {},
	performers: {},
	wiki: {},
	events: {},
	editions: {},
	posts: {},
	galleryAlbums: {},
};

function asStr(val: unknown, fallback = ""): string {
	if (typeof val === "string") return val;
	if (val instanceof Date && !Number.isNaN(val.getTime())) {
		return val.toISOString();
	}
	if (typeof val === "number" && Number.isFinite(val)) return String(val);
	return fallback;
}

function asBool(val: unknown, fallback = false): boolean {
	if (typeof val === "boolean") return val;
	if (val === "true") return true;
	if (val === "false") return false;
	return fallback;
}

function asStrArray(val: unknown): string[] {
	if (!Array.isArray(val)) return [];
	return val
		.map((item) => (typeof item === "string" ? item.trim() : ""))
		.filter(Boolean);
}

function asRecord(val: unknown): Record<string, unknown> {
	return val && typeof val === "object" && !Array.isArray(val)
		? (val as Record<string, unknown>)
		: {};
}

function toYmd(raw: unknown): string {
	const str = asStr(raw).trim();
	if (!str) return "";
	const direct = /^(\d{4}-\d{2}-\d{2})/.exec(str);
	if (direct) return direct[1] ?? "";
	const parsed = new Date(str);
	if (!Number.isNaN(parsed.getTime())) {
		return parsed.toISOString().slice(0, 10);
	}
	return "";
}

function formatYmdRange(startYmd: string, endYmd: string): string {
	if (!startYmd) return "Date TBA";
	const startMs = parseUtcDayMs(startYmd);
	if (Number.isNaN(startMs)) return startYmd;
	const startDate = new Date(startMs);
	const fmt = (d: Date, includeYear: boolean): string =>
		new Intl.DateTimeFormat("en-US", {
			month: "short",
			day: "numeric",
			...(includeYear ? { year: "numeric" } : {}),
			timeZone: "UTC",
		}).format(d);

	if (!endYmd || endYmd === startYmd) {
		return fmt(startDate, true);
	}
	const endMs = parseUtcDayMs(endYmd);
	if (Number.isNaN(endMs)) return fmt(startDate, true);
	const endDate = new Date(endMs);
	const sameYear = startYmd.slice(0, 4) === endYmd.slice(0, 4);
	const sameMonth = sameYear && startYmd.slice(5, 7) === endYmd.slice(5, 7);
	if (sameMonth) {
		const month = new Intl.DateTimeFormat("en-US", {
			month: "short",
			timeZone: "UTC",
		}).format(startDate);
		const sDay = new Intl.DateTimeFormat("en-US", {
			day: "numeric",
			timeZone: "UTC",
		}).format(startDate);
		const eDay = new Intl.DateTimeFormat("en-US", {
			day: "numeric",
			timeZone: "UTC",
		}).format(endDate);
		return `${month} ${sDay} - ${eDay}, ${startYmd.slice(0, 4)}`;
	}
	return `${fmt(startDate, !sameYear)} - ${fmt(endDate, true)}`;
}

function getEventStatusPresentation(status: string): {
	label: string;
	className: string;
} {
	switch (status) {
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

function getAdmissionPresentation(
	entryType: string,
	htm: string,
): { label: string; className: string } {
	const cleaned = htm.trim();
	if (entryType === "free") {
		return {
			label: cleaned || "Free Entry",
			className:
				"bg-emerald-100 text-emerald-900 border border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700/60",
		};
	}
	if (entryType === "paid") {
		const paidLabel = cleaned
			? /^htm\b/i.test(cleaned)
				? cleaned
				: `HTM ${cleaned}`
			: "Paid HTM";
		return {
			label: paidLabel,
			className:
				"bg-amber-100 text-amber-950 border border-amber-300 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700/60",
		};
	}
	return {
		label: cleaned || "HTM TBA",
		className:
			"bg-neutral-100 text-neutral-800 border border-neutral-300 dark:bg-neutral-800/80 dark:text-neutral-200 dark:border-neutral-700",
	};
}

function getEventTone(eventType: string): string {
	switch (eventType) {
		case "Idol / Anisong Live":
			return "live";
		case "Matsuri / Bunkasai":
		case "Cosplay Event":
		case "Community Gathering":
			return "matsuri";
		case "Anikura / DJ Night":
			return "anikura";
		case "Convention / Expo":
		case "Doujin / Creator Market":
			return "expo";
		default:
			return "blog";
	}
}

function getWikiTone(category: string): string {
	switch (category) {
		case "Event Series & Organizers":
			return "expo";
		case "ACG & Jejepangan Scene":
			return "anikura";
		case "Communities & Circles":
			return "matsuri";
		default:
			return "blog";
	}
}

function computeInitials(name: string): string {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return "?";
	if (parts.length === 1) return (parts[0] || "?").slice(0, 2).toUpperCase();
	return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
}

function normalizeInstagram(
	raw: string,
): { handle: string; url: string } | null {
	const trimmed = raw.trim();
	if (!trimmed) return null;
	if (/^https?:\/\//i.test(trimmed)) {
		try {
			const parsed = new URL(trimmed);
			const seg = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
			return {
				handle: seg ? `@${seg.replace(/^@/, "")}` : "Instagram",
				url: parsed.toString(),
			};
		} catch {
			return null;
		}
	}
	const clean = trimmed.replace(/^@+/, "").split(/[/?#]/)[0] ?? "";
	if (!clean) return null;
	return {
		handle: `@${clean}`,
		url: `https://www.instagram.com/${encodeURIComponent(clean)}/`,
	};
}

function getBacklinkBadgeClass(kind: string): string {
	switch (kind) {
		case "Event":
			return "bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950/70 dark:text-sky-200 dark:border-sky-700/60";
		case "Wiki":
			return "bg-violet-100 text-violet-900 border-violet-300 dark:bg-violet-950/70 dark:text-violet-200 dark:border-violet-700/60";
		case "Performer":
			return "bg-pink-100 text-pink-900 border-pink-300 dark:bg-pink-950/70 dark:text-pink-200 dark:border-pink-700/60";
		default:
			return "bg-neutral-100 text-neutral-800 border-neutral-300 dark:bg-neutral-800 dark:text-neutral-200 dark:border-neutral-700";
	}
}

function setImgOrHide(
	img: HTMLImageElement | null,
	src: string,
	alt: string,
	wrapper?: HTMLElement | null,
): void {
	if (!img) return;
	if (src) {
		img.src = src;
		img.alt = alt;
		img.hidden = false;
		img.style.opacity = "1";
		if (wrapper) wrapper.hidden = false;
	} else {
		img.removeAttribute("src");
		img.hidden = true;
		if (wrapper) wrapper.hidden = true;
	}
}

function mountProseBody(
	container: HTMLElement | null,
	renderedBodyHtml: string,
	emptyLabel = "Start writing in the Markdown body editor to preview formatted content here.",
): void {
	if (!container) return;
	container.replaceChildren();

	if (!renderedBodyHtml?.trim()) {
		const emptyNote = document.createElement("p");
		emptyNote.className =
			"text-sm italic text-neutral-500 dark:text-neutral-400 my-2";
		emptyNote.textContent = emptyLabel;
		container.appendChild(emptyNote);
		return;
	}

	const frag = scrubPreviewHtmlFragment(renderedBodyHtml, document);
	container.appendChild(frag);

	for (const img of Array.from(container.querySelectorAll("img"))) {
		img.style.opacity = "1";
	}

	for (const group of Array.from(container.querySelectorAll(".code-group"))) {
		const tabs = Array.from(
			group.querySelectorAll<HTMLButtonElement>(".code-group-tab"),
		);
		const blocksWrap = group.querySelector(".code-group-blocks");
		const blocks = blocksWrap
			? (Array.from(blocksWrap.children) as HTMLElement[])
			: [];
		if (tabs.length === 0) continue;

		const activate = (nextIdx: number, focusBtn: boolean): void => {
			const clamped = ((nextIdx % tabs.length) + tabs.length) % tabs.length;
			tabs.forEach((t, j) => {
				const active = j === clamped;
				t.classList.toggle("active", active);
				t.setAttribute("aria-selected", active ? "true" : "false");
				t.tabIndex = active ? 0 : -1;
				if (active && focusBtn) t.focus();
			});
			blocks.forEach((b, j) => {
				const active = j === clamped;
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
	}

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

function estimateWordStats(renderedHtml: string): {
	words: number;
	minutes: number;
} {
	if (!renderedHtml?.trim()) {
		return { words: 0, minutes: 0 };
	}
	const temp = document.createElement("div");
	temp.appendChild(scrubPreviewHtmlFragment(renderedHtml, document));
	const plain = (temp.textContent || "").trim();
	if (!plain) return { words: 0, minutes: 0 };
	const words = plain.split(/\s+/).filter(Boolean).length;
	const minutes = Math.max(1, Math.ceil(words / 200));
	return { words, minutes };
}

function renderInfoboxDom(opts: {
	aside: HTMLElement | null;
	title: string;
	category: string;
	tone: string;
	subtitle: string;
	imageUrl: string;
	initials: string;
	rows: Array<{ label: string; value: string }>;
	links: Array<{ label: string; url: string }>;
}): void {
	const { aside } = opts;
	if (!aside) return;

	const catEl = aside.querySelector<HTMLElement>("[data-infobox-category]");
	if (catEl) catEl.textContent = opts.category;
	const toneEl = aside.querySelector<HTMLElement>("[data-infobox-tone]");
	if (toneEl) toneEl.setAttribute("data-cat-tone", opts.tone);

	const mediaWrap = aside.querySelector<HTMLElement>("[data-infobox-media]");
	const imgEl = aside.querySelector<HTMLImageElement>("[data-infobox-img]");
	const initialsEl = aside.querySelector<HTMLElement>(
		"[data-infobox-initials]",
	);
	if (opts.imageUrl) {
		if (mediaWrap) mediaWrap.hidden = false;
		setImgOrHide(imgEl, opts.imageUrl, opts.title);
		if (initialsEl) initialsEl.hidden = true;
	} else if (opts.initials) {
		if (mediaWrap) mediaWrap.hidden = false;
		setImgOrHide(imgEl, "", "");
		if (initialsEl) {
			initialsEl.textContent = opts.initials;
			initialsEl.hidden = false;
		}
	} else {
		if (mediaWrap) mediaWrap.hidden = true;
	}

	for (const t of Array.from(
		aside.querySelectorAll<HTMLElement>("[data-infobox-title]"),
	)) {
		t.textContent = opts.title;
	}
	for (const s of Array.from(
		aside.querySelectorAll<HTMLElement>("[data-infobox-subtitle]"),
	)) {
		s.textContent = opts.subtitle;
		s.hidden = !opts.subtitle;
	}

	const dl = aside.querySelector<HTMLElement>("[data-infobox-rows]");
	if (dl) {
		dl.replaceChildren();
		const validRows = opts.rows.filter(
			(r) => r.label.trim().length > 0 && r.value.trim().length > 0,
		);
		dl.hidden = validRows.length === 0;
		for (const row of validRows) {
			const wrap = document.createElement("div");
			wrap.className = "py-2 flex items-start justify-between gap-3";
			const dt = document.createElement("dt");
			dt.className =
				"font-bold uppercase tracking-wider text-[#4a5170] dark:text-slate-400 shrink-0";
			dt.textContent = row.label;
			const dd = document.createElement("dd");
			dd.className =
				"text-right font-medium text-[#2b314a] dark:text-slate-200 break-words min-w-0";
			dd.textContent = row.value;
			wrap.append(dt, dd);
			dl.appendChild(wrap);
		}
	}

	const linksBox = aside.querySelector<HTMLElement>("[data-infobox-links]");
	if (linksBox) {
		linksBox.replaceChildren();
		const validLinks = opts.links.filter(
			(l) => l.label.trim().length > 0 && l.url.trim().length > 0,
		);
		linksBox.hidden = validLinks.length === 0;
		for (const link of validLinks) {
			const a = document.createElement("a");
			a.href = isAllowedPreviewUrl(link.url, "href") ? link.url : "#";
			a.className =
				"inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold bg-(--btn-regular-bg) text-(--btn-content) hover:bg-(--btn-regular-bg-hover) transition-colors";
			const span = document.createElement("span");
			span.textContent = link.label;
			a.appendChild(span);
			linksBox.appendChild(a);
		}
	}
}

function renderBacklinksDom(
	section: HTMLElement | null,
	items: AdminPreviewBacklinkItem[],
): void {
	if (!section) return;
	const list = section.querySelector<HTMLElement>("[data-backlinks-list]");
	const heading = section.querySelector<HTMLElement>(
		"[data-backlinks-heading]",
	);
	if (heading) {
		heading.textContent = `Referenced By (${items.length})`;
	}
	if (!list) return;
	list.replaceChildren();

	if (items.length === 0) {
		section.hidden = true;
		return;
	}
	section.hidden = false;

	for (const item of items) {
		const li = document.createElement("li");
		const a = document.createElement("a");
		a.href = isAllowedPreviewUrl(item.href, "href") ? item.href : "#";
		a.className =
			"flex flex-col gap-1.5 p-3.5 rounded-xl border border-(--line-divider) bg-(--page-bg)/60 dark:bg-white/[0.03] hover:border-(--primary) transition-colors min-h-[64px]";

		const top = document.createElement("div");
		top.className = "flex items-center justify-between gap-2";
		const badge = document.createElement("span");
		badge.className = `inline-flex items-center px-2 py-0.5 rounded text-[0.68rem] font-bold uppercase tracking-wider border ${getBacklinkBadgeClass(item.typeLabel)}`;
		badge.textContent = item.typeLabel;
		top.appendChild(badge);

		const titleEl = document.createElement("div");
		titleEl.className =
			"font-bold text-sm text-[#2b314a] dark:text-slate-100 leading-snug";
		titleEl.textContent = item.title;

		a.append(top, titleEl);
		if (item.subtitle) {
			const sub = document.createElement("div");
			sub.className = "text-xs text-[#4a5170] dark:text-slate-300 truncate";
			sub.textContent = item.subtitle;
			a.appendChild(sub);
		}
		li.appendChild(a);
		list.appendChild(li);
	}
}

function buildPostMetaContent(
	container: HTMLElement | null,
	opts: {
		publishedYmd: string;
		updatedYmd: string;
		category: string;
		tags: string[];
		pinned: boolean;
		variant: "default" | "cover";
	},
): void {
	if (!container) return;
	container.replaceChildren();

	if (opts.pinned) {
		const pin = document.createElement("div");
		pin.className =
			"pinned-btn flex items-center gap-1 bg-(--btn-regular-bg) text-(--btn-content) rounded-md px-2 py-1.5 font-bold text-sm";
		pin.textContent = "Pinned";
		container.appendChild(pin);
	}

	const makeStat = (text: string): HTMLElement => {
		const wrap = document.createElement("div");
		wrap.className = "flex items-center";
		const span = document.createElement("span");
		span.className = "text-50 text-sm font-medium";
		span.textContent = text;
		wrap.appendChild(span);
		return wrap;
	};

	if (opts.publishedYmd) {
		container.appendChild(makeStat(opts.publishedYmd));
	}
	if (opts.updatedYmd && opts.updatedYmd !== opts.publishedYmd) {
		container.appendChild(makeStat(`Updated ${opts.updatedYmd}`));
	}

	const catWrap = document.createElement("div");
	catWrap.className = "flex items-center";
	const catLink = document.createElement("a");
	catLink.href = "#";
	catLink.className =
		"link-lg transition text-50 text-sm font-medium hover:text-(--primary) whitespace-nowrap";
	catLink.textContent = opts.category || "Uncategorized";
	catWrap.appendChild(catLink);
	container.appendChild(catWrap);

	const tagsWrap = document.createElement("div");
	tagsWrap.className = "post-meta-tags flex items-center flex-wrap gap-1";
	if (opts.tags.length > 0) {
		opts.tags.forEach((tag, idx) => {
			if (idx > 0) {
				const sep = document.createElement("span");
				sep.className = "meta-divider mx-1 text-(--meta-divider) text-sm";
				sep.setAttribute("aria-hidden", "true");
				sep.textContent = "/";
				tagsWrap.appendChild(sep);
			}
			const a = document.createElement("a");
			a.href = "#";
			a.className =
				"link-lg transition text-50 text-sm font-medium hover:text-(--primary) whitespace-nowrap";
			a.textContent = `#${tag}`;
			tagsWrap.appendChild(a);
		});
	} else {
		const none = document.createElement("span");
		none.className = "text-50 text-sm font-medium";
		none.textContent = "No Tags";
		tagsWrap.appendChild(none);
	}
	container.appendChild(tagsWrap);
}

function renderPostShell(
	msg: AxiaPreviewUpdateMessage,
	ctx: AdminPreviewContext,
): void {
	const d = msg.data;
	const title = asStr(d.title) || "Untitled Post";
	const description = asStr(d.description);
	const publishedYmd =
		toYmd(d.published) || new Date().toISOString().slice(0, 10);
	const updatedYmd = toYmd(d.updated);
	const category = asStr(d.category).trim();
	const tags = asStrArray(d.tags);
	const pinned = asBool(d.pinned);
	const password = asStr(d.password).trim();
	const passwordHint = asStr(d.passwordHint).trim();
	const series = asStr(d.series).trim();
	const author = asStr(d.author).trim();
	const sourceLink = asStr(d.sourceLink).trim();
	const licenseName = asStr(d.licenseName).trim();
	const licenseUrl = asStr(d.licenseUrl).trim();
	const useRandomCover = asBool(d.useRandomCover);

	let coverUrl = resolvePreviewAssetUrl(
		asStr(d.image),
		msg.assetUrls,
		ctx.assetMap,
	);
	if (!coverUrl && useRandomCover) {
		coverUrl =
			ctx.posts[msg.slug]?.image ||
			ctx.assetMap["assets/images/DesktopWallpaper/axia-d01-prism-sky.webp"] ||
			"";
	}

	const { words, minutes } = estimateWordStats(msg.renderedBodyHtml);

	const bannerTitle = document.querySelector<HTMLElement>(".banner-post-title");
	if (bannerTitle) bannerTitle.textContent = title;
	const bannerDesc = document.querySelector<HTMLElement>(
		".banner-post-description",
	);
	if (bannerDesc) bannerDesc.textContent = description;

	for (const el of Array.from(
		document.querySelectorAll<HTMLElement>("[data-post-words]"),
	)) {
		el.textContent = `${words} words`;
	}
	for (const el of Array.from(
		document.querySelectorAll<HTMLElement>("[data-post-minutes]"),
	)) {
		el.textContent = `${minutes} min`;
	}
	for (const el of Array.from(
		document.querySelectorAll<HTMLElement>("[data-post-lock-pill]"),
	)) {
		el.hidden = !password;
	}

	const overlayWrap = document.querySelector<HTMLElement>(
		"[data-post-cover-overlay]",
	);
	const standardWrap = document.querySelector<HTMLElement>(
		"[data-post-standard-header]",
	);
	const coverImg = document.querySelector<HTMLImageElement>(
		"[data-post-cover-img]",
	);

	if (coverUrl) {
		if (overlayWrap) overlayWrap.hidden = false;
		if (standardWrap) standardWrap.hidden = true;
		setImgOrHide(coverImg, coverUrl, title);
		const overlayTitle = document.querySelector<HTMLElement>(
			"[data-post-overlay-title]",
		);
		if (overlayTitle) overlayTitle.textContent = title;
		buildPostMetaContent(
			document.querySelector<HTMLElement>("[data-post-overlay-meta]"),
			{
				publishedYmd,
				updatedYmd,
				category,
				tags,
				pinned,
				variant: "cover",
			},
		);
	} else {
		if (overlayWrap) overlayWrap.hidden = true;
		if (standardWrap) standardWrap.hidden = false;
		setImgOrHide(coverImg, "", "");
		const stdTitle = document.querySelector<HTMLElement>(
			"[data-post-standard-title]",
		);
		if (stdTitle) stdTitle.textContent = title;
		buildPostMetaContent(
			document.querySelector<HTMLElement>("[data-post-standard-meta]"),
			{
				publishedYmd,
				updatedYmd,
				category,
				tags,
				pinned,
				variant: "default",
			},
		);
	}

	const seriesBox = document.querySelector<HTMLElement>("[data-post-series]");
	if (seriesBox) {
		if (series) {
			seriesBox.hidden = false;
			const seriesLabel = seriesBox.querySelector<HTMLElement>(
				"[data-post-series-name]",
			);
			if (seriesLabel) seriesLabel.textContent = `Part of series: ${series}`;
			const matching = Object.values(ctx.posts).filter(
				(p) => p.series === series && p.slug !== msg.slug,
			);
			const countEl = seriesBox.querySelector<HTMLElement>(
				"[data-post-series-count]",
			);
			if (countEl) countEl.textContent = String(matching.length + 1);
		} else {
			seriesBox.hidden = true;
		}
	}

	const encryptedBanner = document.querySelector<HTMLElement>(
		"[data-post-encrypted-banner]",
	);
	if (encryptedBanner) {
		encryptedBanner.hidden = !password;
		const hintEl = encryptedBanner.querySelector<HTMLElement>(
			"[data-post-encrypted-hint]",
		);
		if (hintEl) {
			hintEl.textContent = passwordHint
				? `Password protection enabled (Hint: ${passwordHint}). Body remains unlocked below for authoring.`
				: "Password protection enabled. Body remains unlocked below for authoring.";
		}
	}

	mountProseBody(
		document.querySelector<HTMLElement>("[data-post-body]"),
		msg.renderedBodyHtml,
	);

	const licTitle = document.querySelector<HTMLElement>(
		"[data-post-license-title]",
	);
	if (licTitle) licTitle.textContent = title;
	const licAuthor = document.querySelector<HTMLElement>(
		"[data-post-license-author]",
	);
	if (licAuthor && author) licAuthor.textContent = author;
	const licDate = document.querySelector<HTMLElement>(
		"[data-post-license-date]",
	);
	if (licDate) licDate.textContent = publishedYmd;
	const licSource = document.querySelector<HTMLAnchorElement>(
		"[data-post-license-source]",
	);
	if (licSource) {
		licSource.textContent =
			sourceLink || `${window.location.origin}/posts/${msg.slug || "draft"}/`;
	}
	const licNameEl = document.querySelector<HTMLAnchorElement>(
		"[data-post-license-name]",
	);
	if (licNameEl) {
		if (licenseName) licNameEl.textContent = licenseName;
		if (licenseUrl && isAllowedPreviewUrl(licenseUrl, "href")) {
			licNameEl.href = licenseUrl;
		}
	}

	const outdatedDate = document.querySelector<HTMLElement>(
		"[data-post-modified-date]",
	);
	if (outdatedDate) {
		outdatedDate.textContent = updatedYmd || publishedYmd;
	}
}

function renderEventShell(
	msg: AxiaPreviewUpdateMessage,
	ctx: AdminPreviewContext,
): void {
	const d = msg.data;
	const title = asStr(d.title) || "Untitled Event";
	const startYmd = toYmd(d.startDate);
	const endYmd = toYmd(d.endDate) || startYmd;
	const venue = asStr(d.venue) || "Venue TBA";
	const city = asStr(d.city) || "City TBA";
	const region = asStr(d.region).trim();
	const eventType = asStr(d.eventType).trim();
	const entryType = asStr(d.entryType, "tba").trim();
	const htm = asStr(d.htm);
	const time = asStr(d.time).trim();
	const timezone = asStr(d.timezone, "WIB").trim() || "WIB";
	const organizer = asStr(d.organizer).trim();
	const instagram = normalizeInstagram(asStr(d.instagram));
	const officialUrl = asStr(d.officialUrl).trim();
	const mapsUrl = asStr(d.mapsUrl).trim();
	const ticketUrl = asStr(d.ticketUrl).trim();
	const status = asStr(d.status, "upcoming").trim();
	const description = asStr(d.description).trim();
	const highlights = asStrArray(d.highlights);
	const tags = asStrArray(d.tags);
	const lineupSlugs = Array.isArray(d.lineup)
		? d.lineup
				.map((item) => {
					if (typeof item === "string") return item.trim();
					if (item && typeof item === "object" && "id" in item) {
						return asStr((item as { id?: unknown }).id).trim();
					}
					return "";
				})
				.filter(Boolean)
		: [];

	const statusMeta = getEventStatusPresentation(status);
	const admissionMeta = getAdmissionPresentation(entryType, htm);
	const tone = getEventTone(eventType);
	const dateRange = formatYmdRange(startYmd, endYmd);
	const countdown = computeJakartaCountdown(startYmd, endYmd);

	const splitDate = document.querySelector<HTMLElement>(
		"[data-event-dot-date]",
	);
	if (splitDate) {
		splitDate.textContent = startYmd
			? startYmd.replaceAll("-", ".")
			: "DATE.TBA";
	}
	const splitTypeWrap = document.querySelector<HTMLElement>(
		"[data-event-split-type]",
	);
	if (splitTypeWrap) splitTypeWrap.setAttribute("data-cat-tone", tone);
	const splitTypeLabel = document.querySelector<HTMLElement>(
		"[data-event-split-type-label]",
	);
	if (splitTypeLabel) splitTypeLabel.textContent = eventType || "ACG Event";
	const splitStatus = document.querySelector<HTMLElement>(
		"[data-event-split-status]",
	);
	if (splitStatus) splitStatus.textContent = statusMeta.label;

	const titleEl = document.querySelector<HTMLElement>("[data-event-title]");
	if (titleEl) titleEl.textContent = title;

	const statusPill = document.querySelector<HTMLElement>(
		"[data-event-status-pill]",
	);
	if (statusPill) {
		statusPill.className = `inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${statusMeta.className}`;
		statusPill.textContent = statusMeta.label;
	}

	const countdownPill = document.querySelector<HTMLElement>(
		"[data-event-countdown-pill]",
	);
	if (countdownPill) {
		if (countdown) {
			countdownPill.textContent = countdown;
			countdownPill.hidden = false;
			countdownPill.classList.remove("hidden");
			countdownPill.classList.add("inline-flex");
		} else {
			countdownPill.hidden = true;
			countdownPill.classList.add("hidden");
			countdownPill.classList.remove("inline-flex");
		}
	}

	const typePill = document.querySelector<HTMLElement>(
		"[data-event-type-pill]",
	);
	if (typePill) {
		typePill.textContent = eventType;
		typePill.hidden = !eventType;
	}

	const admPill = document.querySelector<HTMLElement>(
		"[data-event-admission-pill]",
	);
	if (admPill) {
		admPill.className = `inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${admissionMeta.className}`;
		admPill.textContent = admissionMeta.label;
	}

	const descEl = document.querySelector<HTMLElement>(
		"[data-event-description]",
	);
	if (descEl) {
		descEl.textContent = description;
		descEl.hidden = !description;
	}

	const dateDd = document.querySelector<HTMLElement>("[data-event-date-range]");
	if (dateDd) dateDd.textContent = dateRange;
	const hoursEl = document.querySelector<HTMLElement>("[data-event-hours]");
	if (hoursEl) {
		hoursEl.textContent = time ? `${time} ${timezone}` : "";
		hoursEl.hidden = !time;
	}

	const venueText = document.querySelector<HTMLElement>(
		"[data-event-venue-text]",
	);
	if (venueText) {
		venueText.textContent = `${venue}, ${city}${region ? ` (${region})` : ""}`;
	}
	const mapsLink = document.querySelector<HTMLAnchorElement>(
		"[data-event-maps-link]",
	);
	if (mapsLink) {
		mapsLink.hidden = !mapsUrl;
		mapsLink.href = isAllowedPreviewUrl(mapsUrl, "href") ? mapsUrl : "#";
	}

	const admDd = document.querySelector<HTMLElement>(
		"[data-event-admission-dd]",
	);
	if (admDd) admDd.textContent = admissionMeta.label;

	const orgCell = document.querySelector<HTMLElement>(
		"[data-event-organizer-cell]",
	);
	const orgDd = document.querySelector<HTMLElement>(
		"[data-event-organizer-dd]",
	);
	if (orgCell && orgDd) {
		orgDd.replaceChildren();
		const hasAny = Boolean(organizer || instagram || officialUrl);
		orgCell.hidden = !hasAny;
		if (organizer) {
			const span = document.createElement("span");
			span.textContent = organizer;
			orgDd.appendChild(span);
		}
		if (instagram) {
			const ig = document.createElement("a");
			ig.href = instagram.url;
			ig.className =
				"inline-flex items-center gap-1 text-xs font-semibold text-(--primary) hover:underline";
			ig.textContent = instagram.handle;
			orgDd.appendChild(ig);
		}
		if (officialUrl) {
			const off = document.createElement("a");
			off.href = isAllowedPreviewUrl(officialUrl, "href") ? officialUrl : "#";
			off.className =
				"inline-flex items-center gap-1 text-xs font-semibold text-(--primary) hover:underline";
			off.textContent = "Official Link";
			orgDd.appendChild(off);
		}
	}

	const hlWrap = document.querySelector<HTMLElement>(
		"[data-event-highlights-wrap]",
	);
	const hlList = document.querySelector<HTMLElement>(
		"[data-event-highlights-list]",
	);
	if (hlWrap && hlList) {
		hlList.replaceChildren();
		hlWrap.hidden = highlights.length === 0;
		for (const item of highlights) {
			const li = document.createElement("li");
			li.className =
				"px-2.5 py-1 rounded-md text-xs font-medium border border-(--line-divider) text-neutral-800 dark:text-neutral-200";
			li.textContent = item;
			hlList.appendChild(li);
		}
	}

	const tagsList = document.querySelector<HTMLElement>(
		"[data-event-tags-list]",
	);
	if (tagsList) {
		tagsList.replaceChildren();
		tagsList.hidden = tags.length === 0;
		for (const tag of tags) {
			const li = document.createElement("li");
			li.className =
				"px-2.5 py-0.5 rounded-md text-xs font-medium bg-(--btn-regular-bg) text-(--btn-content)";
			li.textContent = `#${tag}`;
			tagsList.appendChild(li);
		}
	}

	const ticketBtn = document.querySelector<HTMLAnchorElement>(
		"[data-event-ticket-btn]",
	);
	if (ticketBtn) {
		ticketBtn.hidden = !ticketUrl;
		ticketBtn.href = isAllowedPreviewUrl(ticketUrl, "href") ? ticketUrl : "#";
	}

	const posterUrl = resolvePreviewAssetUrl(
		asStr(d.image),
		msg.assetUrls,
		ctx.assetMap,
	);
	setImgOrHide(
		document.querySelector<HTMLImageElement>("[data-event-poster-img]"),
		posterUrl,
		title,
		document.querySelector<HTMLElement>("[data-event-poster-wrap]"),
	);

	const lineupHeading = document.querySelector<HTMLElement>(
		"[data-event-lineup-heading]",
	);
	if (lineupHeading) {
		lineupHeading.textContent = `Lineup (${lineupSlugs.length})`;
	}
	const lineupList = document.querySelector<HTMLElement>(
		"[data-event-lineup-list]",
	);
	const lineupEmpty = document.querySelector<HTMLElement>(
		"[data-event-lineup-empty]",
	);
	if (lineupList && lineupEmpty) {
		lineupList.replaceChildren();
		if (lineupSlugs.length === 0) {
			lineupList.hidden = true;
			lineupEmpty.hidden = false;
		} else {
			lineupList.hidden = false;
			lineupEmpty.hidden = true;
			for (const rawSlug of lineupSlugs) {
				const clean = rawSlug
					.replace(/^.*\//, "")
					.replace(/\.(?:md|mdx)$/i, "");
				const p = ctx.performers[clean];
				const name = p?.name || clean;
				const role = p?.role || "Performer";
				const avatar = p?.avatar
					? resolvePreviewAssetUrl(p.avatar, msg.assetUrls, ctx.assetMap)
					: "";

				const li = document.createElement("li");
				const a = document.createElement("a");
				a.href = p?.href || "#";
				a.className =
					"flex items-center gap-3 p-3 rounded-xl border border-(--line-divider) bg-(--page-bg)/60 dark:bg-white/[0.03] hover:border-(--primary) transition-colors min-h-[60px]";

				if (avatar) {
					const img = document.createElement("img");
					img.src = avatar;
					img.alt = name;
					img.width = 44;
					img.height = 44;
					img.className =
						"w-11 h-11 rounded-lg object-cover shrink-0 bg-(--btn-regular-bg)";
					a.appendChild(img);
				} else {
					const badge = document.createElement("div");
					badge.setAttribute("aria-hidden", "true");
					badge.className =
						"w-11 h-11 rounded-lg bg-(--btn-regular-bg) text-(--btn-content) flex items-center justify-center text-sm font-bold shrink-0";
					badge.textContent = p?.initials || computeInitials(name);
					a.appendChild(badge);
				}

				const textCol = document.createElement("div");
				textCol.className = "min-w-0";
				const nameEl = document.createElement("div");
				nameEl.className =
					"font-bold text-sm text-neutral-900 dark:text-neutral-100 truncate";
				nameEl.textContent = name;
				const roleEl = document.createElement("div");
				roleEl.className =
					"text-xs text-neutral-600 dark:text-neutral-300 truncate";
				roleEl.textContent = role;
				textCol.append(nameEl, roleEl);
				a.appendChild(textCol);
				li.appendChild(a);
				lineupList.appendChild(li);
			}
		}
	}

	mountProseBody(
		document.querySelector<HTMLElement>("[data-event-body]"),
		msg.renderedBodyHtml,
	);
}

function renderWikiShell(
	msg: AxiaPreviewUpdateMessage,
	ctx: AdminPreviewContext,
): void {
	const d = msg.data;
	const title = asStr(d.title) || "Untitled Wiki Article";
	const category = asStr(d.category, "ACG & Jejepangan Scene");
	const summary = asStr(d.summary).trim();
	const aliases = asStrArray(d.aliases);
	const city = asStr(d.city).trim();
	const status = asStr(d.status, "Active").trim();
	const founded = asStr(d.founded).trim();
	const updatedYmd = toYmd(d.updated);
	const tags = asStrArray(d.tags);
	const customRows = Array.isArray(d.infobox)
		? d.infobox.map((r) => ({
				label: asStr(asRecord(r).label),
				value: asStr(asRecord(r).value),
			}))
		: [];
	const links = Array.isArray(d.links)
		? d.links.map((l) => ({
				label: asStr(asRecord(l).label),
				url: asStr(asRecord(l).url),
			}))
		: [];

	const tone = getWikiTone(category);
	const imageUrl = resolvePreviewAssetUrl(
		asStr(d.image),
		msg.assetUrls,
		ctx.assetMap,
	);

	const splitCity = document.querySelector<HTMLElement>(
		"[data-wiki-split-city]",
	);
	if (splitCity) splitCity.textContent = city || "Wiki";
	const splitType = document.querySelector<HTMLElement>(
		"[data-wiki-split-type]",
	);
	if (splitType) splitType.setAttribute("data-cat-tone", tone);
	const splitCat = document.querySelector<HTMLElement>(
		"[data-wiki-split-category]",
	);
	if (splitCat) splitCat.textContent = category;
	const splitStatus = document.querySelector<HTMLElement>(
		"[data-wiki-split-status]",
	);
	if (splitStatus) {
		splitStatus.textContent = status;
		splitStatus.hidden = !status;
	}
	const bcCat = document.querySelector<HTMLElement>("[data-wiki-bc-category]");
	if (bcCat) bcCat.textContent = category;

	const titleEl = document.querySelector<HTMLElement>("[data-wiki-title]");
	if (titleEl) titleEl.textContent = title;

	const aliasesEl = document.querySelector<HTMLElement>("[data-wiki-aliases]");
	if (aliasesEl) {
		aliasesEl.textContent =
			aliases.length > 0 ? `Also known as: ${aliases.join(", ")}` : "";
		aliasesEl.hidden = aliases.length === 0;
	}

	const summaryEl = document.querySelector<HTMLElement>("[data-wiki-summary]");
	if (summaryEl) {
		summaryEl.textContent = summary;
		summaryEl.hidden = !summary;
	}

	const tagsList = document.querySelector<HTMLElement>("[data-wiki-tags]");
	if (tagsList) {
		tagsList.replaceChildren();
		tagsList.hidden = tags.length === 0;
		for (const tag of tags) {
			const li = document.createElement("li");
			li.className =
				"px-2.5 py-0.5 rounded-md text-xs font-medium bg-(--btn-regular-bg) text-(--btn-content)";
			li.textContent = `#${tag}`;
			tagsList.appendChild(li);
		}
	}

	const rows: Array<{ label: string; value: string }> = [
		{ label: "Category", value: category },
		...(aliases.length > 0
			? [{ label: "Aliases", value: aliases.join(", ") }]
			: []),
		...(city ? [{ label: "City / Area", value: city }] : []),
		...(founded ? [{ label: "Founded / Era", value: founded }] : []),
		...(status ? [{ label: "Status", value: status }] : []),
		...(updatedYmd ? [{ label: "Updated", value: updatedYmd }] : []),
		...customRows,
	];

	renderInfoboxDom({
		aside: document.querySelector<HTMLElement>("[data-wiki-infobox]"),
		title,
		category,
		tone,
		subtitle: aliases[0] || "",
		imageUrl,
		initials: computeInitials(title),
		rows,
		links,
	});

	mountProseBody(
		document.querySelector<HTMLElement>("[data-wiki-body]"),
		msg.renderedBodyHtml,
	);

	const backlinks = computeBacklinksFromContext(ctx, "wiki", msg.slug);
	renderBacklinksDom(
		document.querySelector<HTMLElement>("[data-wiki-backlinks]"),
		backlinks,
	);
}

function renderPerformerShell(
	msg: AxiaPreviewUpdateMessage,
	ctx: AdminPreviewContext,
): void {
	const d = msg.data;
	const name = asStr(d.name) || "Untitled Performer";
	const role = asStr(d.role) || "Performer";
	const category = asStr(d.category).trim();
	const bio = asStr(d.bio).trim();
	const aliases = asStrArray(d.aliases);
	const city = asStr(d.city).trim();
	const activeYears = asStr(d.activeYears).trim();
	const affiliation = asStr(d.affiliation).trim();
	const status = asStr(d.status, "Active").trim();
	const tags = asStrArray(d.tags);
	const customRows = Array.isArray(d.infobox)
		? d.infobox.map((r) => ({
				label: asStr(asRecord(r).label),
				value: asStr(asRecord(r).value),
			}))
		: [];
	const socials = Array.isArray(d.socials)
		? d.socials.map((s) => ({
				label: asStr(asRecord(s).label),
				url: asStr(asRecord(s).url),
			}))
		: [];

	const avatarUrl = resolvePreviewAssetUrl(
		asStr(d.avatar),
		msg.assetUrls,
		ctx.assetMap,
	);
	const initials = computeInitials(name);

	const splitCat = document.querySelector<HTMLElement>(
		"[data-performer-split-cat]",
	);
	if (splitCat) splitCat.textContent = category || "Performer";
	const splitRole = document.querySelector<HTMLElement>(
		"[data-performer-split-role]",
	);
	if (splitRole) splitRole.textContent = role;

	const nameEl = document.querySelector<HTMLElement>("[data-performer-name]");
	if (nameEl) nameEl.textContent = name;
	const catPill = document.querySelector<HTMLElement>(
		"[data-performer-cat-pill]",
	);
	if (catPill) {
		catPill.textContent = category;
		catPill.hidden = !category;
	}
	const roleEl = document.querySelector<HTMLElement>("[data-performer-role]");
	if (roleEl) roleEl.textContent = role;
	const bioEl = document.querySelector<HTMLElement>("[data-performer-bio]");
	if (bioEl) {
		bioEl.textContent = bio;
		bioEl.hidden = !bio;
	}

	const tagsList = document.querySelector<HTMLElement>("[data-performer-tags]");
	if (tagsList) {
		tagsList.replaceChildren();
		tagsList.hidden = tags.length === 0;
		for (const tag of tags) {
			const li = document.createElement("li");
			li.className =
				"px-2.5 py-0.5 rounded-md text-xs font-medium bg-(--btn-regular-bg) text-(--btn-content)";
			li.textContent = `#${tag}`;
			tagsList.appendChild(li);
		}
	}

	const rows: Array<{ label: string; value: string }> = [
		{ label: "Category", value: category || "Performer" },
		{ label: "Role", value: role },
		...(aliases.length > 0
			? [{ label: "Aliases", value: aliases.join(", ") }]
			: []),
		...(city ? [{ label: "Base City", value: city }] : []),
		...(activeYears ? [{ label: "Active Years", value: activeYears }] : []),
		...(affiliation ? [{ label: "Affiliation", value: affiliation }] : []),
		...(status ? [{ label: "Status", value: status }] : []),
		...customRows,
	];

	renderInfoboxDom({
		aside: document.querySelector<HTMLElement>("[data-performer-infobox]"),
		title: name,
		category: category || "Performer",
		tone: "blog",
		subtitle: role,
		imageUrl: avatarUrl,
		initials,
		rows,
		links: socials,
	});

	mountProseBody(
		document.querySelector<HTMLElement>("[data-performer-body]"),
		msg.renderedBodyHtml,
	);

	const cleanSlug = (msg.slug || "")
		.trim()
		.replace(/\.(?:md|mdx|markdown)$/i, "")
		.toLowerCase();
	const todayYmd = new Date().toISOString().slice(0, 10);

	interface AppearanceRow {
		title: string;
		href: string;
		isEdition: boolean;
		dateRange: string;
		startYmd: string;
		venue: string;
		city: string;
		region: string;
		eventType: string;
		admissionLabel: string;
		admissionClass: string;
		statusLabel: string;
		statusClass: string;
		ticketUrl: string;
		isUpcoming: boolean;
	}

	const appearances: AppearanceRow[] = [];
	if (cleanSlug) {
		for (const ed of Object.values(ctx.editions)) {
			const matched =
				ed.wikiLineupSlugs.some((s) => s.toLowerCase() === cleanSlug) ||
				ed.guestWikiSlugs.some((s) => s.toLowerCase() === cleanSlug);
			if (!matched) continue;
			const isUp =
				ed.status !== "completed" &&
				ed.status !== "cancelled" &&
				(ed.endYmd || ed.startYmd) >= todayYmd;
			appearances.push({
				title: ed.title,
				href: ed.href,
				isEdition: true,
				dateRange: ed.dateRange,
				startYmd: ed.startYmd,
				venue: ed.venue,
				city: ed.city,
				region: ed.region,
				eventType: ed.eventType,
				admissionLabel: ed.admissionLabel,
				admissionClass: ed.admissionClass,
				statusLabel: ed.statusLabel,
				statusClass: ed.statusClass,
				ticketUrl: ed.ticketUrl,
				isUpcoming: isUp,
			});
		}
		for (const ev of Object.values(ctx.events)) {
			if (!ev.lineupSlugs.some((s) => s.toLowerCase() === cleanSlug)) continue;
			const isUp =
				ev.status !== "completed" &&
				ev.status !== "cancelled" &&
				(ev.endYmd || ev.startYmd) >= todayYmd;
			appearances.push({
				title: ev.title,
				href: ev.href,
				isEdition: false,
				dateRange: ev.dateRange,
				startYmd: ev.startYmd,
				venue: ev.venue,
				city: ev.city,
				region: ev.region,
				eventType: ev.eventType,
				admissionLabel: ev.admissionLabel,
				admissionClass: ev.admissionClass,
				statusLabel: ev.statusLabel,
				statusClass: ev.statusClass,
				ticketUrl: ev.ticketUrl,
				isUpcoming: isUp,
			});
		}
	}

	const upcoming = appearances
		.filter((a) => a.isUpcoming)
		.sort((a, b) => a.startYmd.localeCompare(b.startYmd));
	const past = appearances
		.filter((a) => !a.isUpcoming)
		.sort((a, b) => b.startYmd.localeCompare(a.startYmd));

	const renderAppearanceList = (
		listEl: HTMLElement | null,
		emptyEl: HTMLElement | null,
		countEl: HTMLElement | null,
		labelPrefix: string,
		emptyMsg: string,
		items: AppearanceRow[],
	): void => {
		if (countEl) countEl.textContent = `${labelPrefix} (${items.length})`;
		if (!listEl || !emptyEl) return;
		listEl.replaceChildren();
		if (items.length === 0) {
			listEl.hidden = true;
			emptyEl.hidden = false;
			emptyEl.textContent = emptyMsg;
			return;
		}
		listEl.hidden = false;
		emptyEl.hidden = true;
		for (const item of items) {
			const li = document.createElement("li");
			li.className =
				"rounded-xl border border-(--line-divider) p-4 bg-(--page-bg)/60 dark:bg-white/[0.03]";
			const top = document.createElement("div");
			top.className = "flex flex-wrap items-center justify-between gap-2";
			const a = document.createElement("a");
			a.href = item.href || "#";
			a.className =
				"text-base font-bold text-neutral-900 dark:text-neutral-100 hover:text-(--primary) transition-colors";
			a.textContent = item.title;

			const badges = document.createElement("div");
			badges.className = "flex flex-wrap items-center gap-1.5";
			if (item.isEdition) {
				const edBadge = document.createElement("span");
				edBadge.className =
					"px-2 py-0.5 rounded-md text-xs font-semibold bg-[#2f3550] text-white dark:bg-[#0c6fc4]";
				edBadge.textContent = "Official Project";
				badges.appendChild(edBadge);
			}
			const stBadge = document.createElement("span");
			stBadge.className = `px-2 py-0.5 rounded-md text-xs font-medium ${item.statusClass}`;
			stBadge.textContent = item.statusLabel;
			badges.appendChild(stBadge);
			top.append(a, badges);

			const chips = document.createElement("div");
			chips.className = "flex flex-wrap items-center gap-1.5 mt-2";
			if (item.eventType) {
				const tChip = document.createElement("span");
				tChip.className =
					"px-2 py-0.5 rounded-md text-xs font-medium bg-neutral-200/75 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200";
				tChip.textContent = item.eventType;
				chips.appendChild(tChip);
			}
			const admChip = document.createElement("span");
			admChip.className = `px-2 py-0.5 rounded-md text-xs font-semibold ${item.admissionClass}`;
			admChip.textContent = item.admissionLabel;
			chips.appendChild(admChip);

			const metaLine = document.createElement("p");
			metaLine.className =
				"text-sm text-neutral-600 dark:text-neutral-300 mt-1.5";
			metaLine.textContent = `${item.dateRange} · ${item.venue}, ${item.city}${item.region ? ` (${item.region})` : ""}`;

			li.append(top, chips, metaLine);
			listEl.appendChild(li);
		}
	};

	renderAppearanceList(
		document.querySelector<HTMLElement>("[data-performer-upcoming-list]"),
		document.querySelector<HTMLElement>("[data-performer-upcoming-empty]"),
		document.querySelector<HTMLElement>("[data-performer-upcoming-heading]"),
		"Upcoming Appearances",
		`No upcoming events listed for ${name} yet.`,
		upcoming,
	);
	renderAppearanceList(
		document.querySelector<HTMLElement>("[data-performer-past-list]"),
		document.querySelector<HTMLElement>("[data-performer-past-empty]"),
		document.querySelector<HTMLElement>("[data-performer-past-heading]"),
		"Past Appearances",
		"No past appearances recorded yet.",
		past,
	);

	const backlinks = computeBacklinksFromContext(ctx, "performers", msg.slug);
	renderBacklinksDom(
		document.querySelector<HTMLElement>("[data-performer-backlinks]"),
		backlinks,
	);
}

function renderDynamicShell(
	msg: AxiaPreviewUpdateMessage,
	ctx: AdminPreviewContext,
): void {
	const d = msg.data;
	const rawPublished = asStr(d.published).trim();
	const location = asStr(d.location).trim();
	const pinned = asBool(d.pinned);

	const avatarEl = document.querySelector<HTMLImageElement>(
		"[data-dynamic-avatar-img]",
	);
	if (avatarEl && !avatarEl.getAttribute("src")) {
		const defaultAvatar = resolvePreviewAssetUrl(
			avatarEl.dataset.defaultAvatar || "",
			msg.assetUrls,
			ctx.assetMap,
		);
		setImgOrHide(avatarEl, defaultAvatar, avatarEl.alt || "Author");
	}

	const timeEl = document.querySelector<HTMLElement>("[data-dynamic-time]");
	if (timeEl) {
		const formatted = rawPublished
			? rawPublished.replace("T", " ").replace(/\.\d+Z?$/, "")
			: new Date().toISOString().slice(0, 19).replace("T", " ");
		timeEl.textContent = formatted;
	}

	const locWrap = document.querySelector<HTMLElement>(
		"[data-dynamic-location]",
	);
	const locText = document.querySelector<HTMLElement>(
		"[data-dynamic-location-text]",
	);
	if (locWrap && locText) {
		locText.textContent = location;
		locWrap.hidden = !location;
	}

	const pinBadge = document.querySelector<HTMLElement>("[data-dynamic-pinned]");
	if (pinBadge) {
		pinBadge.hidden = !pinned;
	}

	const contentBox = document.querySelector<HTMLElement>(
		"[data-dynamic-content]",
	);
	mountProseBody(
		contentBox,
		msg.renderedBodyHtml,
		"Write a moment update in the Markdown body editor to preview it here.",
	);

	const galleryWrap = document.querySelector<HTMLElement>(
		"[data-dynamic-gallery]",
	);
	const galleryGrid = document.querySelector<HTMLElement>(
		"[data-dynamic-gallery-grid]",
	);
	if (galleryWrap && galleryGrid && contentBox) {
		galleryGrid.replaceChildren();
		const imgs = Array.from(contentBox.querySelectorAll("img"));
		if (imgs.length === 0) {
			galleryWrap.hidden = true;
		} else {
			galleryWrap.hidden = false;
			for (const bodyImg of imgs) {
				const src = bodyImg.getAttribute("src") || "";
				if (!src) continue;
				const cell = document.createElement("div");
				cell.className = "rounded-xl overflow-hidden aspect-square bg-black/5";
				const thumb = document.createElement("img");
				thumb.src = src;
				thumb.alt = bodyImg.alt || "";
				thumb.width = 240;
				thumb.height = 240;
				thumb.className = "w-full h-full object-cover";
				cell.appendChild(thumb);
				galleryGrid.appendChild(cell);
			}
		}
	}
}

function getProjectStatusPresentation(status: string): {
	label: string;
	className: string;
} | null {
	const trimmed = status.trim();
	if (!trimmed) return null;
	switch (trimmed) {
		case "planning":
			return {
				label: "Planning",
				className:
					"bg-neutral-200/80 text-neutral-700 dark:bg-neutral-700/60 dark:text-neutral-200",
			};
		case "developing":
			return {
				label: "In Development",
				className: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
			};
		case "published":
			return {
				label: "Published",
				className: "bg-green-500/15 text-green-800 dark:text-green-300",
			};
		case "archived":
			return {
				label: "Archived",
				className:
					"bg-neutral-200/80 text-neutral-700 dark:bg-neutral-700/60 dark:text-neutral-200",
			};
		default:
			return {
				label: trimmed,
				className:
					"bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-200",
			};
	}
}

function renderProjectShell(
	msg: AxiaPreviewUpdateMessage,
	ctx: AdminPreviewContext,
): void {
	const d = msg.data;
	const title = asStr(d.title) || "Untitled Project";
	const description = asStr(d.description).trim();
	const publishedYmd =
		toYmd(d.published) || new Date().toISOString().slice(0, 10);
	const tags = asStrArray(d.tags);
	const statusMeta = getProjectStatusPresentation(asStr(d.status));
	const links = Array.isArray(d.link)
		? d.link.map((item) => ({
				label: asStr(asRecord(item).label),
				value: asStr(asRecord(item).value),
			}))
		: [];

	const titleEl = document.querySelector<HTMLElement>("[data-project-title]");
	if (titleEl) titleEl.textContent = title;

	const statusEl = document.querySelector<HTMLElement>("[data-project-status]");
	if (statusEl) {
		if (statusMeta) {
			statusEl.hidden = false;
			statusEl.className = `inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold ${statusMeta.className}`;
			statusEl.textContent = statusMeta.label;
		} else {
			statusEl.hidden = true;
		}
	}

	const dateEl = document.querySelector<HTMLElement>("[data-project-date]");
	if (dateEl) dateEl.textContent = publishedYmd;

	const tagsWrap = document.querySelector<HTMLElement>(
		"[data-project-tags-wrap]",
	);
	const tagsList = document.querySelector<HTMLElement>(
		"[data-project-tags-list]",
	);
	if (tagsWrap && tagsList) {
		tagsList.replaceChildren();
		tagsWrap.hidden = tags.length === 0;
		tags.forEach((tag, idx) => {
			if (idx > 0) {
				const sep = document.createElement("span");
				sep.className = "mx-1.5 text-sm font-medium text-(--meta-divider)";
				sep.setAttribute("aria-hidden", "true");
				sep.textContent = "/";
				tagsList.appendChild(sep);
			}
			const span = document.createElement("span");
			span.className = "text-50 text-sm font-medium whitespace-nowrap";
			span.textContent = tag;
			tagsList.appendChild(span);
		});
	}

	const descEl = document.querySelector<HTMLElement>(
		"[data-project-description]",
	);
	if (descEl) {
		descEl.textContent = description;
		descEl.hidden = !description;
	}

	const linksWrap = document.querySelector<HTMLElement>("[data-project-links]");
	if (linksWrap) {
		linksWrap.replaceChildren();
		const validLinks = links.filter((l) => l.label && l.value);
		linksWrap.hidden = validLinks.length === 0;
		validLinks.forEach((l, idx) => {
			const a = document.createElement("a");
			a.href = isAllowedPreviewUrl(l.value, "href") ? l.value : "#";
			a.className =
				idx === 0
					? "inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors bg-(--primary) text-white dark:text-black/80 hover:bg-(--primary)/80"
					: "inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors border border-(--primary)/40 text-(--primary) hover:bg-(--primary)/10";
			a.textContent = l.label;
			linksWrap.appendChild(a);
		});
	}

	let coverUrl = resolvePreviewAssetUrl(
		asStr(d.image),
		msg.assetUrls,
		ctx.assetMap,
	);
	if (!coverUrl && asBool(d.useRandomCover)) {
		coverUrl =
			ctx.assetMap["assets/images/DesktopWallpaper/axia-d01-prism-sky.webp"] ||
			"";
	}
	setImgOrHide(
		document.querySelector<HTMLImageElement>("[data-project-cover-img]"),
		coverUrl,
		title,
		document.querySelector<HTMLElement>("[data-project-cover-wrap]"),
	);

	mountProseBody(
		document.querySelector<HTMLElement>("[data-project-body]"),
		msg.renderedBodyHtml,
	);
}

function renderSpecShell(msg: AxiaPreviewUpdateMessage): void {
	const kind = (msg.fileName || msg.slug || "about").toLowerCase();
	const isFriends = kind.includes("friend");
	const isGuestbook = kind.includes("guestbook");

	const friendsPanel = document.querySelector<HTMLElement>(
		"[data-spec-friends-panel]",
	);
	const guestbookHeading = document.querySelector<HTMLElement>(
		"[data-spec-guestbook-heading]",
	);
	const guestbookFooter = document.querySelector<HTMLElement>(
		"[data-spec-guestbook-footer]",
	);

	if (friendsPanel) friendsPanel.hidden = !isFriends;
	if (guestbookHeading) guestbookHeading.hidden = !isGuestbook;
	if (guestbookFooter) guestbookFooter.hidden = !isGuestbook;

	mountProseBody(
		document.querySelector<HTMLElement>("[data-spec-body]"),
		msg.renderedBodyHtml,
	);
}

function renderSponsorPreviewCard(
	sponsorWrap: HTMLElement | null,
	sponsorData: Record<string, unknown>,
	msg: AxiaPreviewUpdateMessage,
	ctx: AdminPreviewContext,
): void {
	if (!sponsorWrap) return;

	const title = asStr(sponsorData.title).trim() || "Support & Sponsor";
	const description =
		asStr(sponsorData.description).trim() ||
		"Dukungan komunitas untuk perawatan situs dan dokumentasi event Axia Zone ID.";
	const usage = asStr(sponsorData.usage).trim();
	const showSponsorsList = sponsorData.showSponsorsList !== false;

	const titleEl = sponsorWrap.querySelector<HTMLElement>(
		"[data-sponsor-title]",
	);
	if (titleEl) titleEl.textContent = title;
	const descEl = sponsorWrap.querySelector<HTMLElement>("[data-sponsor-desc]");
	if (descEl) descEl.textContent = description;

	const usageBox = sponsorWrap.querySelector<HTMLElement>(
		"[data-sponsor-usage-box]",
	);
	const usageText = sponsorWrap.querySelector<HTMLElement>(
		"[data-sponsor-usage-text]",
	);
	if (usageBox && usageText) {
		usageText.textContent = usage;
		usageBox.hidden = !usage;
	}

	const methodsGrid = sponsorWrap.querySelector<HTMLElement>(
		"[data-sponsor-methods]",
	);
	if (methodsGrid) {
		methodsGrid.replaceChildren();
		const rawMethods = Array.isArray(sponsorData.methods)
			? sponsorData.methods
			: [];
		const enabled = rawMethods
			.map((m) => asRecord(m))
			.filter((m) => m.enabled !== false && asStr(m.name).trim().length > 0);
		if (enabled.length === 0) {
			const empty = document.createElement("p");
			empty.className =
				"col-span-full text-sm text-neutral-600 dark:text-neutral-300 rounded-xl border border-dashed border-(--line-divider) p-4 text-center";
			empty.textContent =
				"No active support methods configured yet. Add a method under Sponsor Methods to preview it here.";
			methodsGrid.appendChild(empty);
		} else {
			for (const method of enabled) {
				const card = document.createElement("div");
				card.className =
					"flex flex-col items-center card-base p-6 rounded-lg bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800";
				const h3 = document.createElement("h3");
				h3.className =
					"text-xl font-semibold text-neutral-900 dark:text-neutral-100 mb-2";
				h3.textContent = asStr(method.name);
				card.appendChild(h3);

				const mDesc = asStr(method.description).trim();
				if (mDesc) {
					const p = document.createElement("p");
					p.className =
						"text-sm text-neutral-600 dark:text-neutral-400 mb-4 text-center";
					p.textContent = mDesc;
					card.appendChild(p);
				}

				const qrSrc = resolvePreviewAssetUrl(
					asStr(method.qrCode),
					msg.assetUrls,
					ctx.assetMap,
				);
				if (qrSrc) {
					const qrBox = document.createElement("div");
					qrBox.className =
						"relative w-full max-w-[200px] aspect-square bg-white rounded-lg p-4 shadow-md mb-4 overflow-hidden";
					const qrImg = document.createElement("img");
					qrImg.src = qrSrc;
					qrImg.alt = `${asStr(method.name)} QR`;
					qrImg.width = 168;
					qrImg.height = 168;
					qrImg.className = "w-full h-full object-contain";
					qrBox.appendChild(qrImg);
					card.appendChild(qrBox);
				}

				const mLink = asStr(method.link).trim();
				if (mLink) {
					const a = document.createElement("a");
					a.href = isAllowedPreviewUrl(mLink, "href") ? mLink : "#";
					a.className =
						"inline-flex items-center gap-2 px-4 py-2 bg-(--primary) text-white dark:text-black/80 rounded-lg font-medium";
					a.textContent = "Open Support Link";
					card.appendChild(a);
				}
				methodsGrid.appendChild(card);
			}
		}
	}

	const supportersPanel = sponsorWrap.querySelector<HTMLElement>(
		"[data-sponsor-supporters-panel]",
	);
	const supportersGrid = sponsorWrap.querySelector<HTMLElement>(
		"[data-sponsor-supporters-grid]",
	);
	if (supportersPanel && supportersGrid) {
		supportersPanel.hidden = !showSponsorsList;
		supportersGrid.replaceChildren();
		const rawSponsors = Array.isArray(sponsorData.sponsors)
			? sponsorData.sponsors
			: [];
		const list = rawSponsors
			.map((s) => asRecord(s))
			.filter((s) => asStr(s.name).trim().length > 0);
		if (list.length === 0) {
			const empty = document.createElement("p");
			empty.className =
				"col-span-full text-sm text-neutral-500 dark:text-neutral-400 text-center py-4";
			empty.textContent = "No supporters listed yet.";
			supportersGrid.appendChild(empty);
		} else {
			for (const sp of list) {
				const row = document.createElement("div");
				row.className =
					"flex items-center gap-3 p-3 rounded-xl border border-(--line-divider)";
				const spName = asStr(sp.name).trim();
				const spAvatar = resolvePreviewAssetUrl(
					asStr(sp.avatar),
					msg.assetUrls,
					ctx.assetMap,
				);
				if (spAvatar) {
					const img = document.createElement("img");
					img.src = spAvatar;
					img.alt = spName;
					img.width = 36;
					img.height = 36;
					img.className = "w-9 h-9 rounded-full object-cover shrink-0";
					row.appendChild(img);
				} else {
					const init = document.createElement("div");
					init.className =
						"w-9 h-9 rounded-full bg-(--primary)/15 text-(--primary) flex items-center justify-center text-sm font-bold shrink-0";
					init.textContent = spName.charAt(0).toUpperCase();
					row.appendChild(init);
				}
				const info = document.createElement("div");
				info.className = "flex-1 min-w-0";
				const topLine = document.createElement("div");
				topLine.className = "flex items-center gap-2";
				const nSpan = document.createElement("span");
				nSpan.className =
					"font-semibold text-sm text-neutral-900 dark:text-neutral-100 truncate";
				nSpan.textContent = spName;
				topLine.appendChild(nSpan);
				const amount = asStr(sp.amount).trim();
				if (amount) {
					const aSpan = document.createElement("span");
					aSpan.className = "shrink-0 text-xs font-bold text-(--primary)";
					aSpan.textContent = amount;
					topLine.appendChild(aSpan);
				}
				info.appendChild(topLine);
				const dt = toYmd(sp.date);
				if (dt) {
					const dSpan = document.createElement("span");
					dSpan.className =
						"block text-[0.7rem] text-neutral-500 dark:text-neutral-400";
					dSpan.textContent = dt;
					info.appendChild(dSpan);
				}
				row.appendChild(info);
				supportersGrid.appendChild(row);
			}
		}
	}
}

function renderSettingsHomeShell(
	msg: AxiaPreviewUpdateMessage,
	ctx: AdminPreviewContext,
): void {
	const d = msg.data;
	const fileName = msg.fileName || "";

	const sponsorWrap = document.querySelector<HTMLElement>(
		"[data-home-sponsor-preview]",
	);
	const musicWrap = document.querySelector<HTMLElement>(
		"[data-home-music-preview]",
	);
	if (sponsorWrap) {
		sponsorWrap.hidden = fileName !== "settings_profile_sponsor";
	}
	if (musicWrap) {
		musicWrap.hidden = fileName !== "settings_music";
	}

	const site = asRecord(d.site);
	if (Object.keys(site).length > 0 || fileName === "settings_site") {
		const themeHue = Number(site.themeHue);
		if (Number.isFinite(themeHue)) {
			document.documentElement.style.setProperty("--hue", String(themeHue));
		}
		const pageWidth = Number(site.pageWidth);
		if (Number.isFinite(pageWidth) && pageWidth > 0) {
			document.documentElement.style.setProperty(
				"--page-width",
				`${pageWidth}rem`,
			);
		}
		const brandLabel =
			asStr(site.navbarTitle).trim() || asStr(site.title).trim();
		if (brandLabel) {
			const navBrand = document.querySelector<HTMLElement>(
				"#navbar a[href] div",
			);
			if (navBrand) {
				const textNodes = Array.from(navBrand.childNodes).filter(
					(n) => n.nodeType === 3 && (n.textContent || "").trim().length > 0,
				);
				if (textNodes.length > 0 && textNodes[0]) {
					textNodes[0].textContent = ` ${brandLabel} `;
				}
			}
		}
		const catBar = document.getElementById("category-bar-wrapper");
		if (catBar && "categoryBar" in site) {
			catBar.hidden = site.categoryBar === false;
		}
		const schedWrap = document.querySelector<HTMLElement>(
			"[data-home-schedule-wrap]",
		);
		if (schedWrap && "showHomeSchedule" in site) {
			schedWrap.hidden = site.showHomeSchedule === false;
		}
		const wikiSpotWrap = document.querySelector<HTMLElement>(
			"[data-home-wiki-spotlight-wrap]",
		);
		if (wikiSpotWrap && "showHomeWikiSpotlight" in site) {
			wikiSpotWrap.hidden = site.showHomeWikiSpotlight !== true;
		}
	}

	const banner = asRecord(d.banner);
	if (Object.keys(banner).length > 0 || fileName === "settings_banner") {
		const mode = asStr(banner.mode).trim();
		if (mode) {
			document.documentElement.setAttribute("data-wallpaper-mode", mode);
			document.body.classList.toggle(
				"wallpaper-transparent",
				mode === "overlay" ||
					(mode === "fullscreen" &&
						document.documentElement.getAttribute("data-fullscreen-layout") ===
							"hero"),
			);
		}

		const desktopList = asStrArray(banner.desktopImages);
		const mobileList = asStrArray(banner.mobileImages);
		const position = asStr(banner.position, "50% 20%").trim() || "50% 20%";

		const wallpaperImgs = Array.from(
			document.querySelectorAll<HTMLImageElement>("#wallpaper-wrapper img"),
		);
		const desktopUrl = desktopList[0]
			? resolvePreviewAssetUrl(desktopList[0], msg.assetUrls, ctx.assetMap)
			: "";
		const mobileUrl = mobileList[0]
			? resolvePreviewAssetUrl(mobileList[0], msg.assetUrls, ctx.assetMap)
			: "";

		for (const img of wallpaperImgs) {
			const isMobileSlot = Boolean(img.closest(".lg\\:hidden"));
			const nextSrc = isMobileSlot
				? mobileUrl || desktopUrl
				: desktopUrl || mobileUrl;
			if (nextSrc) {
				img.src = nextSrc;
				img.removeAttribute("srcset");
				img.style.opacity = "1";
			}
			img.style.objectPosition = position;
		}

		const dimContainer = document.getElementById("banner-dim-container");
		if (dimContainer && "dimOpacity" in banner) {
			const op = Math.min(1, Math.max(0, Number(banner.dimOpacity) || 0));
			let dimOverlay = dimContainer.querySelector<HTMLElement>(
				".banner-dim-overlay",
			);
			if (!dimOverlay) {
				dimOverlay = document.createElement("div");
				dimOverlay.className = "banner-dim-overlay absolute inset-0";
				dimContainer.appendChild(dimOverlay);
			}
			dimOverlay.style.background = `rgba(0, 0, 0, ${op})`;
		}

		const wavesEl = document.getElementById("header-waves");
		if (wavesEl && "wavesEnable" in banner) {
			wavesEl.style.display = banner.wavesEnable === false ? "none" : "";
		}

		const homeOverlay = document.querySelector<HTMLElement>(
			".banner-home-text-overlay",
		);
		if (homeOverlay) {
			if ("homeTextEnable" in banner) {
				homeOverlay.classList.toggle("hidden", banner.homeTextEnable === false);
			}
			const bTitle = homeOverlay.querySelector<HTMLElement>(".banner-title");
			if (bTitle && "title" in banner) {
				bTitle.textContent = asStr(banner.title);
			}
			const bSub = document.getElementById("banner-subtitle");
			const subs = asStrArray(banner.subtitles);
			if (bSub && subs.length > 0) {
				bSub.textContent = subs[0] ?? "";
			}
		}
	}

	const announcement = asRecord(d.announcement);
	if (Object.keys(announcement).length > 0 || fileName === "settings_banner") {
		document
			.querySelectorAll<HTMLElement>('[id="announcement"]')
			.forEach((annWidget) => {
				const contentDiv = annWidget.querySelector<HTMLElement>(
					"div.text-neutral-600",
				);
				if (contentDiv && "content" in announcement) {
					contentDiv.textContent = asStr(announcement.content);
				}
				const linkEl =
					annWidget.querySelector<HTMLAnchorElement>("a.btn-regular");
				if (linkEl) {
					const enabled = announcement.linkEnable !== false;
					const text = asStr(announcement.linkText).trim();
					const href = asStr(announcement.linkUrl).trim();
					linkEl.hidden = !enabled || !text;
					if (text) linkEl.textContent = text;
					if (href && isAllowedPreviewUrl(href, "href")) linkEl.href = href;
				}
			});
	}

	if (fileName === "settings_music" && musicWrap) {
		const navMusicBtn = document.getElementById("music-player-switch");
		if (navMusicBtn && "showInNavbar" in d) {
			navMusicBtn.style.display = d.showInNavbar === false ? "none" : "";
		}
		const modeText = musicWrap.querySelector<HTMLElement>("[data-music-mode]");
		if (modeText) {
			const mode = asStr(d.mode, "local");
			modeText.textContent = `Mode: ${mode} · Navbar: ${d.showInNavbar !== false ? "Visible" : "Hidden"} · Sidebar: ${d.showInSidebar !== false ? "Visible" : "Hidden"}`;
		}
		const listEl = musicWrap.querySelector<HTMLElement>(
			"[data-music-playlist]",
		);
		if (listEl) {
			listEl.replaceChildren();
			const tracks = Array.isArray(d.playlist) ? d.playlist : [];
			if (tracks.length === 0) {
				const li = document.createElement("li");
				li.className = "text-sm text-neutral-500 dark:text-neutral-400";
				li.textContent = "Playlist is currently empty.";
				listEl.appendChild(li);
			} else {
				for (const rawTrack of tracks) {
					const t = asRecord(rawTrack);
					const li = document.createElement("li");
					li.className =
						"flex items-center gap-3 p-2.5 rounded-xl border border-(--line-divider)";
					const cover = resolvePreviewAssetUrl(
						asStr(t.cover),
						msg.assetUrls,
						ctx.assetMap,
					);
					if (cover) {
						const img = document.createElement("img");
						img.src = cover;
						img.alt = asStr(t.name);
						img.width = 40;
						img.height = 40;
						img.className = "w-10 h-10 rounded-lg object-cover shrink-0";
						li.appendChild(img);
					}
					const info = document.createElement("div");
					info.className = "min-w-0";
					const n = document.createElement("div");
					n.className =
						"text-sm font-bold text-neutral-900 dark:text-neutral-100 truncate";
					n.textContent = asStr(t.name) || "Untitled Track";
					const ar = document.createElement("div");
					ar.className =
						"text-xs text-neutral-500 dark:text-neutral-400 truncate";
					ar.textContent = asStr(t.artist) || "Unknown Artist";
					info.append(n, ar);
					li.appendChild(info);
					listEl.appendChild(li);
				}
			}
		}
	}

	const profile = asRecord(d.profile);
	if (
		Object.keys(profile).length > 0 ||
		fileName === "settings_profile_sponsor"
	) {
		document
			.querySelectorAll<HTMLImageElement>(".profile-avatar-image img")
			.forEach((avatarImg) => {
				if ("avatar" in profile) {
					const resolved = resolvePreviewAssetUrl(
						asStr(profile.avatar),
						msg.assetUrls,
						ctx.assetMap,
					);
					if (resolved) {
						avatarImg.src = resolved;
						avatarImg.removeAttribute("srcset");
						avatarImg.style.opacity = "1";
					}
				}
				const profileCard = avatarImg.closest(".card-base");
				if (profileCard) {
					const nameDiv =
						profileCard.querySelector<HTMLElement>(".font-bold.text-xl");
					if (nameDiv && "name" in profile) {
						nameDiv.textContent = asStr(profile.name);
					}
					const bioDiv = profileCard.querySelector<HTMLElement>(
						".text-center.text-sm",
					);
					if (bioDiv && "bio" in profile) {
						bioDiv.textContent = asStr(profile.bio);
					}
				}
			});
	}

	if (fileName === "settings_profile_sponsor") {
		renderSponsorPreviewCard(sponsorWrap, asRecord(d.sponsor), msg, ctx);
	}
}

function renderDirectoryShell(
	msg: AxiaPreviewUpdateMessage,
	ctx: AdminPreviewContext,
): void {
	const d = msg.data;
	const fileName = msg.fileName || "";

	const friendsSection =
		document.querySelector<HTMLElement>("[data-dir-friends]");
	const booknavSection =
		document.querySelector<HTMLElement>("[data-dir-booknav]");
	const gallerySection =
		document.querySelector<HTMLElement>("[data-dir-gallery]");

	const mode =
		fileName === "settings_booknav" || Array.isArray(d.booknav)
			? "booknav"
			: fileName === "settings_gallery" || Array.isArray(d.albums)
				? "gallery"
				: "friends";

	if (friendsSection) friendsSection.hidden = mode !== "friends";
	if (booknavSection) booknavSection.hidden = mode !== "booknav";
	if (gallerySection) gallerySection.hidden = mode !== "gallery";

	if (mode === "friends" && friendsSection) {
		const grid = friendsSection.querySelector<HTMLElement>(
			"[data-dir-friends-grid]",
		);
		if (!grid) return;
		grid.replaceChildren();

		const items = (Array.isArray(d.friends) ? d.friends : [])
			.map((raw) => asRecord(raw))
			.filter(
				(item) => item.enabled !== false && asStr(item.title).trim().length > 0,
			)
			.sort((a, b) => (Number(b.weight) || 0) - (Number(a.weight) || 0));

		if (items.length === 0) {
			const empty = document.createElement("div");
			empty.className =
				"col-span-full flex flex-col items-center justify-center py-12 px-6 text-center rounded-2xl border border-dashed border-(--line-divider)";
			empty.textContent =
				"No enabled friend or community partner cards yet. Add an item in Friends List to preview it here.";
			grid.appendChild(empty);
			return;
		}

		for (const item of items) {
			const title = asStr(item.title).trim();
			const desc = asStr(item.desc).trim();
			const siteurl = asStr(item.siteurl).trim();
			const tags = asStrArray(item.tags);
			const imgUrl = resolvePreviewAssetUrl(
				asStr(item.imgurl),
				msg.assetUrls,
				ctx.assetMap,
			);

			const a = document.createElement("a");
			a.href = isAllowedPreviewUrl(siteurl, "href") ? siteurl : "#";
			a.className =
				"friend-card group flex items-center gap-3 p-2.5 rounded-xl border border-(--line-divider) hover:border-(--primary) hover:bg-(--card-bg) transition-all duration-300 relative overflow-hidden";

			const avatarWrap = document.createElement("div");
			avatarWrap.className =
				"relative w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-black/5 dark:border-white/5 flex items-center justify-center";
			if (imgUrl) {
				const img = document.createElement("img");
				img.src = imgUrl;
				img.alt = title;
				img.width = 64;
				img.height = 64;
				img.className = "w-full h-full object-cover";
				avatarWrap.appendChild(img);
			} else {
				const init = document.createElement("span");
				init.className = "text-lg font-bold text-(--primary)";
				init.textContent = computeInitials(title);
				avatarWrap.appendChild(init);
			}

			const body = document.createElement("div");
			body.className = "grow min-w-0 flex flex-col justify-center gap-0.5";
			const tEl = document.createElement("div");
			tEl.className =
				"font-bold text-base text-neutral-900 dark:text-neutral-100 group-hover:text-(--primary) truncate pr-4";
			tEl.textContent = title;
			const dEl = document.createElement("div");
			dEl.className =
				"text-sm text-neutral-500 dark:text-neutral-400 line-clamp-1";
			dEl.textContent = desc;
			body.append(tEl, dEl);

			if (tags.length > 0) {
				const tagRow = document.createElement("div");
				tagRow.className = "flex flex-wrap gap-1 mt-1";
				for (const tag of tags.slice(0, 3)) {
					const span = document.createElement("span");
					span.className =
						"text-[0.65rem] px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300";
					span.textContent = tag;
					tagRow.appendChild(span);
				}
				body.appendChild(tagRow);
			}

			a.append(avatarWrap, body);
			grid.appendChild(a);
		}
		return;
	}

	if (mode === "booknav" && booknavSection) {
		const pillsWrap = booknavSection.querySelector<HTMLElement>(
			"[data-dir-booknav-pills]",
		);
		const groupsWrap = booknavSection.querySelector<HTMLElement>(
			"[data-dir-booknav-groups]",
		);
		if (!groupsWrap) return;
		if (pillsWrap) pillsWrap.replaceChildren();
		groupsWrap.replaceChildren();

		const groups = (Array.isArray(d.booknav) ? d.booknav : [])
			.map((g) => asRecord(g))
			.filter((g) => g.enabled !== false)
			.map((g) => ({
				id: asStr(g.id) || "group",
				name: asStr(g.name) || "Untitled Group",
				desc: asStr(g.desc),
				weight: Number(g.weight) || 0,
				items: (Array.isArray(g.items) ? g.items : [])
					.map((it) => asRecord(it))
					.filter(
						(it) => it.enabled !== false && asStr(it.title).trim().length > 0,
					)
					.sort((a, b) => (Number(b.weight) || 0) - (Number(a.weight) || 0)),
			}))
			.filter((g) => g.items.length > 0)
			.sort((a, b) => b.weight - a.weight);

		if (groups.length === 0) {
			const empty = document.createElement("p");
			empty.className =
				"text-sm text-neutral-500 dark:text-neutral-400 py-10 text-center";
			empty.textContent = "No active bookmark groups or items configured yet.";
			groupsWrap.appendChild(empty);
			return;
		}

		for (const group of groups) {
			if (pillsWrap) {
				const pill = document.createElement("a");
				pill.href = `#${group.id}`;
				pill.className =
					"category-pill px-3 py-1.5 rounded-full text-sm font-medium inline-flex items-center gap-1.5";
				pill.textContent = group.name;
				const count = document.createElement("span");
				count.className = "pill-count";
				count.textContent = String(group.items.length);
				pill.appendChild(count);
				pillsWrap.appendChild(pill);
			}

			const sec = document.createElement("section");
			sec.id = group.id;
			sec.className = "booknav-group mb-8 last:mb-2";

			const heading = document.createElement("div");
			heading.className =
				"booknav-group-heading flex items-baseline gap-2 mb-3 pb-2 border-b border-(--line-divider)";
			const h2 = document.createElement("h2");
			h2.className =
				"text-lg font-bold text-neutral-900 dark:text-neutral-100 shrink-0";
			h2.textContent = group.name;
			heading.appendChild(h2);
			if (group.desc) {
				const dSpan = document.createElement("span");
				dSpan.className =
					"text-xs text-neutral-500 dark:text-neutral-400 truncate";
				dSpan.textContent = group.desc;
				heading.appendChild(dSpan);
			}

			const bGrid = document.createElement("div");
			bGrid.className = "booknav-grid";

			for (const item of group.items) {
				const title = asStr(item.title).trim();
				const itemUrl = asStr(item.url).trim();
				const desc = asStr(item.desc).trim();
				const rawIcon = asStr(item.icon).trim();

				let domain = "";
				try {
					domain = new URL(itemUrl).hostname;
				} catch {
					domain = "";
				}

				const a = document.createElement("a");
				a.href = isAllowedPreviewUrl(itemUrl, "href") ? itemUrl : "#";
				a.className =
					"booknav-card group flex items-center gap-3 p-3 rounded-xl border border-(--line-divider) hover:border-(--primary) hover:bg-(--card-bg) transition-all duration-300 relative overflow-hidden";

				const iconBox = document.createElement("div");
				iconBox.className =
					"booknav-icon relative w-14 h-14 shrink-0 rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-black/5 dark:border-white/5 flex items-center justify-center";

				if (
					rawIcon &&
					(rawIcon.startsWith("/") || /^https?:\/\//i.test(rawIcon))
				) {
					const img = document.createElement("img");
					img.src = resolvePreviewAssetUrl(
						rawIcon,
						msg.assetUrls,
						ctx.assetMap,
					);
					img.alt = title;
					img.width = 56;
					img.height = 56;
					img.className = "w-full h-full object-contain";
					iconBox.appendChild(img);
				} else {
					const letter = document.createElement("span");
					letter.className = "booknav-letter";
					letter.textContent = title.charAt(0).toUpperCase() || "?";
					iconBox.appendChild(letter);
				}

				const textWrap = document.createElement("div");
				textWrap.className = "grow min-w-0 flex flex-col justify-center";
				const tEl = document.createElement("div");
				tEl.className =
					"font-bold text-base text-neutral-900 dark:text-neutral-100 group-hover:text-(--primary) truncate pr-4";
				tEl.textContent = title;
				const dEl = document.createElement("div");
				dEl.className =
					"text-sm text-neutral-500 dark:text-neutral-400 truncate";
				dEl.textContent = desc || domain;
				textWrap.append(tEl, dEl);

				a.append(iconBox, textWrap);
				bGrid.appendChild(a);
			}

			sec.append(heading, bGrid);
			groupsWrap.appendChild(sec);
		}
		return;
	}

	if (mode === "gallery" && gallerySection) {
		const grid = gallerySection.querySelector<HTMLElement>(
			"[data-dir-gallery-grid]",
		);
		if (!grid) return;
		grid.replaceChildren();

		const albums = (Array.isArray(d.albums) ? d.albums : [])
			.map((a) => asRecord(a))
			.filter(
				(a) => asStr(a.id).trim().length > 0 || asStr(a.name).trim().length > 0,
			);

		if (albums.length === 0) {
			const empty = document.createElement("div");
			empty.className =
				"col-span-full card-base flex flex-col items-center justify-center py-12 px-6 text-center";
			empty.textContent = "No gallery albums configured yet.";
			grid.appendChild(empty);
			return;
		}

		for (const album of albums) {
			const id = asStr(album.id).trim();
			const name = asStr(album.name).trim() || id || "Untitled Album";
			const desc = asStr(album.description).trim();
			const date = toYmd(album.date) || asStr(album.date).trim();
			const location = asStr(album.location).trim();
			const tags = asStrArray(album.tags);
			const encrypted = asStr(album.password).trim().length > 0;

			const scanned = id ? ctx.galleryAlbums[id] : undefined;
			const photoCount = scanned?.photoCount ?? 0;
			const explicitCover = resolvePreviewAssetUrl(
				asStr(album.cover),
				msg.assetUrls,
				ctx.assetMap,
			);
			const coverUrl = explicitCover || scanned?.photos[0] || "";

			const card = document.createElement("div");
			card.className =
				"album-card card-base flex flex-col w-full rounded-(--radius-large) overflow-hidden relative";

			const coverLink = document.createElement("a");
			coverLink.href = "#";
			coverLink.className =
				"album-card-image group relative block aspect-2/1 overflow-hidden mx-4 mt-4 rounded-xl bg-neutral-200 dark:bg-neutral-800";

			if (coverUrl) {
				const img = document.createElement("img");
				img.src = coverUrl;
				img.alt = name;
				img.width = 640;
				img.height = 320;
				img.className = "w-full h-full object-cover";
				coverLink.appendChild(img);
			}

			const countBadge = document.createElement("div");
			countBadge.className =
				"absolute top-3 right-3 z-30 px-2.5 py-1 rounded-full text-xs text-white font-medium bg-black/65";
			countBadge.textContent = `${photoCount} photos`;
			coverLink.appendChild(countBadge);

			if (encrypted) {
				const lockBadge = document.createElement("div");
				lockBadge.className =
					"absolute top-3 left-3 z-30 px-2.5 py-1 rounded-full text-xs text-white font-medium bg-black/65";
				lockBadge.textContent = "Locked";
				coverLink.appendChild(lockBadge);
			}

			const content = document.createElement("div");
			content.className = "p-4 flex flex-col flex-1 min-h-0";
			const titleLink = document.createElement("a");
			titleLink.href = "#";
			titleLink.className =
				"album-card-title font-bold text-[1.35rem] leading-[1.75rem] text-black/90 dark:text-white/90 line-clamp-1";
			titleLink.textContent = name;
			content.appendChild(titleLink);

			if (date || tags.length > 0) {
				const metaRow = document.createElement("div");
				metaRow.className =
					"flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-50 text-sm font-medium";
				if (date) {
					const dSpan = document.createElement("span");
					dSpan.textContent = date;
					metaRow.appendChild(dSpan);
				}
				if (tags.length > 0) {
					const tSpan = document.createElement("span");
					tSpan.textContent = tags.map((t) => `#${t}`).join(" ");
					metaRow.appendChild(tSpan);
				}
				content.appendChild(metaRow);
			}

			if (desc) {
				const p = document.createElement("p");
				p.className =
					"album-card-desc text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed mt-2";
				p.textContent = desc;
				content.appendChild(p);
			}

			if (location) {
				const footer = document.createElement("div");
				footer.className =
					"mt-auto pt-3 flex items-center justify-between text-50 text-sm font-medium";
				footer.textContent = location;
				content.appendChild(footer);
			}

			card.append(coverLink, content);
			grid.appendChild(card);
		}
	}
}

export function initMainAdminPreview(shell: string): void {
	if (typeof window === "undefined" || typeof document === "undefined") {
		return;
	}

	// Belt-and-suspenders removal of fullscreen gates inside preview shells
	document.getElementById("axia-dev-gate")?.remove();
	document.getElementById("axia-loading-screen")?.remove();

	const eventSaveBtn = document.querySelector<HTMLButtonElement>(
		"[data-event-save-btn]",
	);
	if (eventSaveBtn) {
		eventSaveBtn.addEventListener("click", () => {
			const nextSaved = eventSaveBtn.getAttribute("aria-pressed") !== "true";
			eventSaveBtn.setAttribute("aria-pressed", nextSaved ? "true" : "false");
			const labelEl = eventSaveBtn.querySelector<HTMLElement>(
				"[data-event-save-label]",
			);
			if (labelEl) {
				labelEl.textContent = nextSaved
					? "Saved to Schedule"
					: "Save to My Schedule";
			}
		});
	}

	let cachedContext: AdminPreviewContext = EMPTY_CONTEXT;
	let latestMessage: AxiaPreviewUpdateMessage | null = null;
	let latestRequestId = -1;
	let currentInspectMode = false;

	const dispatchRender = (msg: AxiaPreviewUpdateMessage): void => {
		switch (shell) {
			case "post":
				renderPostShell(msg, cachedContext);
				break;
			case "event":
				renderEventShell(msg, cachedContext);
				break;
			case "wiki":
				renderWikiShell(msg, cachedContext);
				break;
			case "performer":
				renderPerformerShell(msg, cachedContext);
				break;
			case "dynamic":
				renderDynamicShell(msg, cachedContext);
				break;
			case "project":
				renderProjectShell(msg, cachedContext);
				break;
			case "spec":
				renderSpecShell(msg);
				break;
			case "settings-home":
				renderSettingsHomeShell(msg, cachedContext);
				break;
			case "directory":
				renderDirectoryShell(msg, cachedContext);
				break;
		}
	};

	fetch("/admin-preview/context.json", { credentials: "same-origin" })
		.then((res) =>
			res.ok ? (res.json() as Promise<AdminPreviewContext>) : null,
		)
		.then((json) => {
			if (json && typeof json === "object") {
				cachedContext = json;
				if (latestMessage) {
					dispatchRender(latestMessage);
				}
			}
		})
		.catch(() => {
			// Keep EMPTY_CONTEXT fallback if offline
		});

	const syncAltAttribute = (pressed: boolean): void => {
		document.documentElement.setAttribute(
			"data-preview-alt",
			pressed ? "true" : "false",
		);
	};

	window.addEventListener("keydown", (e) => {
		if (e.key === "Alt") syncAltAttribute(true);
	});
	window.addEventListener("keyup", (e) => {
		if (e.key === "Alt") syncAltAttribute(false);
	});
	window.addEventListener("blur", () => syncAltAttribute(false));

	document.addEventListener(
		"click",
		(e) => {
			const target = e.target instanceof Element ? e.target : null;
			if (!target) return;

			if (currentInspectMode || e.altKey) {
				const fieldRegion = target.closest<HTMLElement>("[data-preview-field]");
				const fieldPath = fieldRegion?.dataset.previewField?.trim() || "";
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

			const anchor = target.closest<HTMLAnchorElement>("a[href]");
			if (!anchor) return;
			const rawHref = anchor.getAttribute("href") || "";
			if (rawHref.startsWith("#")) {
				e.preventDefault();
				e.stopPropagation();
				if (rawHref.length > 1) {
					const targetEl = document.getElementById(rawHref.slice(1));
					targetEl?.scrollIntoView({ behavior: "smooth", block: "start" });
				}
				return;
			}

			e.preventDefault();
			e.stopPropagation();
		},
		true,
	);

	window.addEventListener("message", (event: MessageEvent) => {
		if (event.origin !== window.location.origin) return;
		const payload = event.data as Partial<AxiaPreviewUpdateMessage> | null;
		if (payload?.type !== "axia:preview:update") return;

		const reqId = typeof payload.requestId === "number" ? payload.requestId : 0;
		if (reqId < latestRequestId) return;
		latestRequestId = reqId;

		const msg: AxiaPreviewUpdateMessage = {
			type: "axia:preview:update",
			requestId: reqId,
			collection: asStr(payload.collection),
			fileName: asStr(payload.fileName),
			slug: asStr(payload.slug),
			theme: payload.theme === "dark" ? "dark" : "light",
			hue: typeof payload.hue === "number" ? payload.hue : 244,
			inspectMode: Boolean(payload.inspectMode),
			data: asRecord(payload.data),
			renderedBodyHtml: asStr(payload.renderedBodyHtml),
			assetUrls: asRecord(payload.assetUrls) as Record<string, string>,
		};

		const isDark = msg.theme === "dark";
		document.documentElement.classList.toggle("dark", isDark);
		document.documentElement.style.colorScheme = isDark ? "dark" : "light";
		document.documentElement.setAttribute(
			"data-theme",
			isDark ? "one-dark-pro" : "one-light",
		);
		if (Number.isFinite(msg.hue)) {
			document.documentElement.style.setProperty("--hue", String(msg.hue));
		}

		currentInspectMode = msg.inspectMode;
		document.documentElement.setAttribute(
			"data-preview-inspect",
			currentInspectMode ? "true" : "false",
		);

		latestMessage = msg;
		dispatchRender(msg);
	});

	if (window.parent && window.parent !== window) {
		const readyMsg: AxiaPreviewReadyMessage = {
			type: "axia:preview:ready",
			shell,
		};
		window.parent.postMessage(readyMsg, window.location.origin);
	}
}
