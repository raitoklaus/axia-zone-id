import { type CollectionEntry, getCollection, getEntries } from "astro:content";
import type {
	EditionGuestNameDisplay,
	EditionGuestSocialLink,
	EditionGuestTier,
	EditionSocialPlatform,
} from "@/types/eventPortal";
import { formatDateToYYYYMMDD } from "@/utils/date-utils";
import {
	getEventEditionUrl,
	getPerformerUrl,
	removeFileExtension,
	url,
} from "@/utils/url-utils";

export type EditionJumpLink = {
	id: string;
	label: string;
};

export type ResolvedEditionLineupMember = {
	name: string;
	logo: string;
	nameDisplay: EditionGuestNameDisplay;
	role: string;
	tier: EditionGuestTier;
	day: string;
	photo: string;
	bio: string;
	wikiUrl: string;
	socialLabel: string;
	socialUrl: string;
	socials: EditionGuestSocialLink[];
	memberSocials: EditionGuestSocialLink[];
	isHeadliner: boolean;
};

export function detectSocialPlatform(
	rawUrl: string,
	explicit?: string,
): Exclude<EditionSocialPlatform, ""> {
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

function normalizeGuestSocials(
	items:
		| { label?: string; url?: string; platform?: EditionSocialPlatform }[]
		| undefined,
): EditionGuestSocialLink[] {
	if (!Array.isArray(items)) return [];
	const out: EditionGuestSocialLink[] = [];
	for (const item of items) {
		const linkUrl = (item?.url || "").trim();
		if (!linkUrl) continue;
		const platform = detectSocialPlatform(linkUrl, item?.platform);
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
			label: (item?.label || "").trim() || fallbackLabel,
			url: linkUrl,
			platform,
		});
	}
	return out;
}

export function sanitizeHexColor(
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

export function getReadableOnColor(hex: string): "#090d1a" | "#ffffff" {
	const normalized = sanitizeHexColor(hex, "#38bdf8");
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

export function extractYouTubeEmbedUrl(url: string): string | null {
	const raw = (url || "").trim();
	if (!raw) return null;
	let id = "";
	const shortMatch = /youtu\.be\/([a-zA-Z0-9_-]{6,})/.exec(raw);
	if (shortMatch) id = shortMatch[1];
	else {
		const watchMatch = /[?&]v=([a-zA-Z0-9_-]{6,})/.exec(raw);
		if (watchMatch) id = watchMatch[1];
		else {
			const embedMatch = /\/embed\/([a-zA-Z0-9_-]{6,})/.exec(raw);
			if (embedMatch) id = embedMatch[1];
		}
	}
	return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}

export function isEditionUpcoming(
	edition: CollectionEntry<"editions">,
	referenceDate: Date = new Date(),
): boolean {
	const { status, startDate, endDate } = edition.data;
	if (status === "completed" || status === "cancelled") {
		return false;
	}
	const comparisonDate = endDate ?? startDate;
	return (
		formatDateToYYYYMMDD(comparisonDate) >= formatDateToYYYYMMDD(referenceDate)
	);
}

export async function getAllEditions(): Promise<CollectionEntry<"editions">[]> {
	const entries = await getCollection("editions", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});

	return entries.sort((a, b) => {
		const aUp = isEditionUpcoming(a);
		const bUp = isEditionUpcoming(b);
		if (aUp !== bUp) return aUp ? -1 : 1;
		if (aUp && bUp) {
			return a.data.startDate.getTime() - b.data.startDate.getTime();
		}
		return b.data.startDate.getTime() - a.data.startDate.getTime();
	});
}

const RESERVED_ROOT_SLUGS = new Set([
	"404",
	"about",
	"admin",
	"admin-preview",
	"api",
	"archive",
	"atom",
	"bangumi",
	"bilibili",
	"booknav",
	"categories",
	"dynamic",
	"eventcalendar",
	"events",
	"friends",
	"gallery",
	"guestbook",
	"myanimelist",
	"og",
	"posts",
	"projects",
	"rss",
	"search",
	"series",
	"sponsor",
	"tags",
	"utaodo",
	"vndb",
	"wiki",
]);

export function getEditionSlug(edition: CollectionEntry<"editions">): string {
	const custom = (edition.data.urlSlug || "")
		.trim()
		.replace(/^\/+|\/+$/g, "")
		.replace(/[^a-zA-Z0-9._-]+/g, "-");
	return custom || removeFileExtension(edition.id);
}

export function isReservedRootSlug(slug: string): boolean {
	const normalized = slug.trim().toLowerCase();
	if (!normalized) return true;
	if (/^\d+$/.test(normalized)) return true;
	return RESERVED_ROOT_SLUGS.has(normalized);
}

export function canUseShortRootUrl(
	edition: CollectionEntry<"editions">,
): boolean {
	if (!edition.data.shortUrl) return false;
	return !isReservedRootSlug(getEditionSlug(edition));
}

export function getEditionHref(edition: CollectionEntry<"editions">): string {
	const slug = getEditionSlug(edition);
	return canUseShortRootUrl(edition)
		? url(`/${slug}/`)
		: getEventEditionUrl(slug);
}

export function getFeaturedEdition(
	editions: CollectionEntry<"editions">[],
	overrideSlug?: string,
): CollectionEntry<"editions"> | undefined {
	if (editions.length === 0) return undefined;

	const cleanOverride = (overrideSlug || "").trim();
	if (cleanOverride) {
		const matched = editions.find(
			(ed) =>
				removeFileExtension(ed.id) === cleanOverride ||
				getEditionSlug(ed) === cleanOverride,
		);
		if (matched) return matched;
	}

	const featuredUpcoming = editions.find(
		(ed) => ed.data.featured && isEditionUpcoming(ed),
	);
	if (featuredUpcoming) return featuredUpcoming;

	const firstUpcoming = editions.find((ed) => isEditionUpcoming(ed));
	if (firstUpcoming) return firstUpcoming;

	const featuredPast = editions.find((ed) => ed.data.featured);
	return featuredPast ?? editions[0];
}

export async function resolveEditionLineup(
	edition: CollectionEntry<"editions">,
): Promise<ResolvedEditionLineupMember[]> {
	const wikiEntries =
		edition.data.wikiLineup.length > 0
			? await getEntries(edition.data.wikiLineup)
			: [];

	const validWiki = wikiEntries.filter(
		(entry): entry is CollectionEntry<"performers"> =>
			Boolean(entry) &&
			(import.meta.env.PROD ? entry.data.draft !== true : true),
	);

	const result: ResolvedEditionLineupMember[] = [];
	const seenWikiSlugs = new Set<string>();

	for (const guest of edition.data.guests) {
		const cleanWikiSlug = removeFileExtension(guest.wikiSlug || "").trim();
		if (cleanWikiSlug) {
			seenWikiSlugs.add(cleanWikiSlug);
		}
		const matchedWiki = cleanWikiSlug
			? validWiki.find((p) => removeFileExtension(p.id) === cleanWikiSlug)
			: undefined;

		const tier: EditionGuestTier = (guest.tier || "").trim() || "Performer";
		const tierLower = tier.toLowerCase();
		const explicitSocials = normalizeGuestSocials(guest.socials);
		const legacyUrl = (guest.socialUrl || "").trim();
		const legacySocials =
			explicitSocials.length === 0 && legacyUrl
				? normalizeGuestSocials([
						{ label: guest.socialLabel || "", url: legacyUrl },
					])
				: [];
		const wikiSocials =
			explicitSocials.length === 0 &&
			legacySocials.length === 0 &&
			matchedWiki?.data.socials?.length
				? normalizeGuestSocials(matchedWiki.data.socials)
				: [];
		const resolvedSocials =
			explicitSocials.length > 0
				? explicitSocials
				: legacySocials.length > 0
					? legacySocials
					: wikiSocials;
		const resolvedMemberSocials = normalizeGuestSocials(guest.memberSocials);
		result.push({
			name: guest.name || matchedWiki?.data.name || "Performer",
			logo: guest.logo || "",
			nameDisplay: guest.nameDisplay || "title",
			role: guest.role || matchedWiki?.data.role || "Performer",
			tier,
			day: guest.day || "",
			photo: guest.photo || matchedWiki?.data.avatar || "",
			bio: guest.bio || matchedWiki?.data.bio || "",
			wikiUrl: matchedWiki ? getPerformerUrl(matchedWiki.id) : "",
			socialLabel:
				guest.socialLabel ||
				resolvedSocials[0]?.label ||
				matchedWiki?.data.socials?.[0]?.label ||
				"",
			socialUrl:
				guest.socialUrl ||
				resolvedSocials[0]?.url ||
				matchedWiki?.data.socials?.[0]?.url ||
				"",
			socials: resolvedSocials,
			memberSocials: resolvedMemberSocials,
			isHeadliner:
				tierLower === "guest star" ||
				tierLower === "special performer" ||
				tierLower === "headliner",
		});
	}

	for (const performer of validWiki) {
		const slug = removeFileExtension(performer.id);
		if (seenWikiSlugs.has(slug)) continue;
		const firstSocial = performer.data.socials?.[0];
		const wikiSocials = normalizeGuestSocials(performer.data.socials);
		result.push({
			name: performer.data.name,
			logo: "",
			nameDisplay: "title",
			role: performer.data.role,
			tier: "Performer",
			day: "",
			photo: performer.data.avatar || "",
			bio: performer.data.bio || "",
			wikiUrl: getPerformerUrl(performer.id),
			socialLabel: firstSocial?.label || "",
			socialUrl: firstSocial?.url || "",
			socials: wikiSocials,
			memberSocials: [],
			isHeadliner: false,
		});
	}

	return result;
}

export function buildEditionJumpLinks(
	edition: CollectionEntry<"editions">,
): EditionJumpLink[] {
	const s = edition.data.sections;
	const links: EditionJumpLink[] = [];
	if (s.news) links.push({ id: "news", label: "Updates" });
	if (s.mascot) links.push({ id: "mascot", label: "Character & PV" });
	if (s.lineup) links.push({ id: "lineup", label: "Lineup" });
	if (s.rundown) links.push({ id: "rundown", label: "Rundown" });
	if (s.tickets) links.push({ id: "tickets", label: "Tickets" });
	if (s.registration) links.push({ id: "registration", label: "Registration" });
	if (s.floorMap) links.push({ id: "floormap", label: "Floor Map" });
	if (s.tenants) links.push({ id: "tenants", label: "Tenants" });
	if (s.merch) links.push({ id: "merch", label: "Goods" });
	if (s.access) links.push({ id: "access", label: "Access & Rules" });
	if (s.partners) links.push({ id: "partners", label: "Partners" });
	if (s.faq) links.push({ id: "faq", label: "FAQ" });
	return links;
}

export function buildEditionCalendarUrls(
	edition: CollectionEntry<"editions">,
	absoluteUrl: string,
): { googleCalendarUrl: string; icsContent: string } {
	const startYmd = formatDateToYYYYMMDD(edition.data.startDate);
	const endYmd = edition.data.endDate
		? formatDateToYYYYMMDD(edition.data.endDate)
		: startYmd;
	const compact = (ymd: string) => ymd.replaceAll("-", "");

	const addDay = (ymd: string): string => {
		const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
		if (!m) return ymd;
		const dt = new Date(
			Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + 1),
		);
		return dt.toISOString().slice(0, 10);
	};

	const dtStart = compact(startYmd);
	const dtEnd = compact(addDay(endYmd));
	const details = [
		edition.data.description,
		edition.data.htm ? `Admission: ${edition.data.htm}` : "",
		`Event page: ${absoluteUrl}`,
	]
		.filter(Boolean)
		.join("\n");

	const params = new URLSearchParams({
		action: "TEMPLATE",
		text: edition.data.title,
		dates: `${dtStart}/${dtEnd}`,
		location: `${edition.data.venue}, ${edition.data.city}`,
		details,
	});

	const escapeIcs = (v: string): string =>
		v
			.replaceAll("\\", "\\\\")
			.replaceAll(";", "\\;")
			.replaceAll(",", "\\,")
			.replaceAll("\r\n", "\\n")
			.replaceAll("\n", "\\n");

	const stamp = new Date()
		.toISOString()
		.replace(/[-:]/g, "")
		.replace(/\.\d{3}Z$/, "Z");

	const icsLines = [
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//Axia Zone ID//Event Portal//EN",
		"CALSCALE:GREGORIAN",
		"BEGIN:VEVENT",
		`UID:${removeFileExtension(edition.id)}@axia-zone-id`,
		`DTSTAMP:${stamp}`,
		`DTSTART;VALUE=DATE:${dtStart}`,
		`DTEND;VALUE=DATE:${dtEnd}`,
		`SUMMARY:${escapeIcs(edition.data.title)}`,
		`LOCATION:${escapeIcs(`${edition.data.venue}, ${edition.data.city}`)}`,
		`DESCRIPTION:${escapeIcs(details)}`,
		`URL:${absoluteUrl}`,
		"END:VEVENT",
		"END:VCALENDAR",
	];

	return {
		googleCalendarUrl: `https://calendar.google.com/calendar/render?${params.toString()}`,
		icsContent: `${icsLines.join("\r\n")}\r\n`,
	};
}

export function getEditionPortalHref(id: string): string {
	return getEventEditionUrl(id);
}
