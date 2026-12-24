import { type CollectionEntry, getCollection } from "astro:content";
import { eventPortalConfig } from "@/config/eventPortalConfig";
import type { RpdPageConfig, RpdPageMode } from "@/types/rpdPage";
import {
	canUseShortRootUrl,
	getAllEditions,
	getEditionHref,
	getEditionSlug,
} from "@/utils/event-portal-utils";
import { removeFileExtension, url } from "@/utils/url-utils";

export interface ResolvedRpdPage {
	id: string;
	slug: string;
	href: string;
	isStandalone: boolean;
	ogImagePath: string;
	ogSlug: string;
	eventTitle: string;
	eventDateMs: number;
	venue: string;
	address: string;
	city: string;
	backHref: string;
	backLabel: string;
	logoSrc: string;
	eventInstagram: string;
	eventUrl: string;
	themeMode: "light" | "dark";
	primaryColor: string;
	secondaryColor: string;
	surfaceTint: string;
	favicon: string;
	bypassPasswordGate: boolean;
	coverImage: string;
	organizer: string;
	footerLinks: Array<{ label: string; href: string }>;
	rpd: RpdPageConfig;
}

const MODE_ORDER: Record<RpdPageMode, number> = {
	"request-open": 0,
	"setlist-final": 1,
	"post-event": 2,
};

export function getRpdPageModeLabel(mode: RpdPageMode): string {
	switch (mode) {
		case "setlist-final":
			return "Setlist Final";
		case "post-event":
			return "Dokumentasi";
		default:
			return "Request Dibuka";
	}
}

export function getRpdEditionLinkLabel(mode: RpdPageMode): string {
	switch (mode) {
		case "setlist-final":
			return "Setlist RPD";
		case "post-event":
			return "Dokumentasi RPD";
		default:
			return "RPD Request";
	}
}

export function getRpdSlug(entry: CollectionEntry<"rpd">): string {
	const custom = (entry.data.slug || "")
		.trim()
		.replace(/^\/+|\/+$/g, "")
		.replace(/[^a-zA-Z0-9._-]+/g, "-");
	return custom || removeFileExtension(entry.id);
}

export async function getAllRpdEntries(): Promise<CollectionEntry<"rpd">[]> {
	return getCollection("rpd", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});
}

function parseDateMs(value: string): number {
	const trimmed = value.trim();
	if (!trimmed) return 0;
	const parsed = Date.parse(trimmed);
	return Number.isNaN(parsed) ? 0 : parsed;
}

function resolveAsset(pathOrUrl: string): string {
	const clean = (pathOrUrl || "").trim();
	if (!clean) return "";
	return clean.startsWith("/") ? url(clean) : clean;
}

export function resolveRpdPage(
	entry: CollectionEntry<"rpd">,
	editions: CollectionEntry<"editions">[],
): ResolvedRpdPage {
	const raw = entry.data;
	const rpdSlug = getRpdSlug(entry);
	const targetEditionSlug = raw.editionSlug.trim();
	const matchedEdition = targetEditionSlug
		? editions.find(
				(ed) =>
					canUseShortRootUrl(ed) &&
					(getEditionSlug(ed) === targetEditionSlug ||
						removeFileExtension(ed.id) === targetEditionSlug),
			)
		: undefined;

	const rpd: RpdPageConfig = {
		slug: raw.slug,
		editionSlug: raw.editionSlug,
		pageMode: raw.pageMode,
		eventName: raw.eventName,
		eventDate: raw.eventDate,
		venue: raw.venue,
		address: raw.address,
		city: raw.city,
		eventInstagram: raw.eventInstagram,
		eventUrl: raw.eventUrl,
		coverImage: raw.coverImage,
		accentColor: raw.accentColor,
		draft: raw.draft,
		pageTitle: raw.pageTitle,
		heroDescription: raw.heroDescription,
		sessionDateLabel: raw.sessionDateLabel,
		sessionTimeLabel: raw.sessionTimeLabel,
		hostName: raw.hostName,
		hostInstagram: raw.hostInstagram,
		requestStatusLabel: raw.requestStatusLabel,
		requestStatusSubLabel: raw.requestStatusSubLabel,
		guidelinesTitle: raw.guidelinesTitle,
		guidelinesIntro: raw.guidelinesIntro,
		guidelines: raw.guidelines,
		showPadletEmbed: raw.showPadletEmbed,
		padletTitle: raw.padletTitle,
		padletIntro: raw.padletIntro,
		padletEmbedUrl: raw.padletEmbedUrl,
		padletDirectUrl: raw.padletDirectUrl,
		padletHeightPx: raw.padletHeightPx,
		setlistTitle: raw.setlistTitle,
		setlistIntro: raw.setlistIntro,
		setlist: raw.setlist,
		recapSectionTitle: raw.recapSectionTitle,
		recapSectionIntro: raw.recapSectionIntro,
		recapVideos: raw.recapVideos,
		photoAlbums: raw.photoAlbums,
		highlightPhotos: raw.highlightPhotos,
		contactPrompt: raw.contactPrompt,
	};

	if (matchedEdition) {
		const ed = matchedEdition.data;
		const edSlug = getEditionSlug(matchedEdition);
		const edHref = getEditionHref(matchedEdition);
		const hasBooth = Boolean(
			ed.registrations?.some((reg) =>
				(reg.rulesUrl || "").trim().includes("/booth"),
			),
		);
		const hasMediaPartner = edSlug === "2.5D-Fanstage";
		const footerLinks: Array<{ label: string; href: string }> = [
			{ label: `Halaman Utama ${ed.title}`, href: edHref },
		];
		if (hasBooth) {
			footerLinks.push({
				label: "Panduan Booth",
				href: url(`/${edSlug}/booth/`),
			});
		}
		if (hasMediaPartner) {
			footerLinks.push({
				label: "Media Partner",
				href: url(`/${edSlug}/media-partner/`),
			});
		}
		footerLinks.push({
			label: "UtaOdo RPD Hub",
			href: url("/utaodo/"),
		});

		const ogSlug = `events/${edSlug}-rpd.jpg`;
		return {
			id: entry.id,
			slug: edSlug,
			href: url(`/${edSlug}/rpd/`),
			isStandalone: false,
			ogImagePath: `/og/${ogSlug}`,
			ogSlug,
			eventTitle: raw.eventName.trim() || ed.title,
			eventDateMs: parseDateMs(raw.eventDate) || ed.startDate.getTime(),
			venue: raw.venue.trim() || ed.venue,
			address: raw.address.trim() || ed.access.address || ed.city,
			city: raw.city.trim() || ed.city,
			backHref: edHref,
			backLabel: `Kembali ke ${ed.title}`,
			logoSrc: resolveAsset(ed.logoImage || eventPortalConfig.logoImage),
			eventInstagram: raw.eventInstagram.trim() || ed.instagram,
			eventUrl: raw.eventUrl.trim() || edHref,
			themeMode: ed.themeMode,
			primaryColor: raw.accentColor.trim() || ed.primaryColor || "#0c6fc4",
			secondaryColor: ed.secondaryColor || "#14b8a6",
			surfaceTint: ed.surfaceTint || "#f3f9ff",
			favicon: ed.favicon || "",
			bypassPasswordGate: ed.bypassPasswordGate,
			coverImage: raw.coverImage.trim() || ed.heroImage,
			organizer: ed.organizer || "UtaOdo",
			footerLinks,
			rpd,
		};
	}

	const ogSlug = `utaodo/${rpdSlug}.jpg`;
	return {
		id: entry.id,
		slug: rpdSlug,
		href: url(`/utaodo/${rpdSlug}/`),
		isStandalone: true,
		ogImagePath: `/og/${ogSlug}`,
		ogSlug,
		eventTitle: raw.eventName.trim() || raw.pageTitle,
		eventDateMs: parseDateMs(raw.eventDate),
		venue: raw.venue.trim() || "TBA",
		address: raw.address.trim() || raw.city.trim(),
		city: raw.city.trim(),
		backHref: url("/utaodo/"),
		backLabel: "Kembali ke UtaOdo RPD",
		logoSrc: "",
		eventInstagram: raw.eventInstagram.trim(),
		eventUrl: raw.eventUrl.trim(),
		themeMode: "light",
		primaryColor: raw.accentColor.trim() || "#0c6fc4",
		secondaryColor: "#14b8a6",
		surfaceTint: "#f3f9ff",
		favicon: "",
		bypassPasswordGate: true,
		coverImage: raw.coverImage.trim(),
		organizer: raw.hostName.trim() || "UtaOdo",
		footerLinks: [
			{ label: "UtaOdo RPD Hub", href: url("/utaodo/") },
			{ label: "Event Portal", href: url("/events/") },
			{ label: "Axia Zone ID", href: url("/") },
		],
		rpd,
	};
}

export async function getAllResolvedRpdPages(
	editionsInput?: CollectionEntry<"editions">[],
): Promise<ResolvedRpdPage[]> {
	const [entries, editions] = await Promise.all([
		getAllRpdEntries(),
		editionsInput ? Promise.resolve(editionsInput) : getAllEditions(),
	]);

	return entries
		.map((entry) => resolveRpdPage(entry, editions))
		.sort((a, b) => {
			const modeDiff = MODE_ORDER[a.rpd.pageMode] - MODE_ORDER[b.rpd.pageMode];
			if (modeDiff !== 0) return modeDiff;
			return b.eventDateMs - a.eventDateMs;
		});
}

export function getRpdForEdition(
	edition: CollectionEntry<"editions">,
	resolvedPages: ResolvedRpdPage[],
): ResolvedRpdPage | undefined {
	const edSlug = getEditionSlug(edition);
	const edId = removeFileExtension(edition.id);
	return resolvedPages.find(
		(item) =>
			!item.isStandalone &&
			(item.rpd.editionSlug.trim() === edSlug ||
				item.rpd.editionSlug.trim() === edId ||
				item.slug === edSlug),
	);
}
