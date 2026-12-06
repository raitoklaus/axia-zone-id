import { getCollection } from "astro:content";
import fs from "node:fs";
import path from "node:path";
import type { APIRoute } from "astro";
import gallerySettings from "@/data/settings/gallery.json";
import type {
	AdminPreviewContext,
	AdminPreviewEditionItem,
	AdminPreviewEventItem,
	AdminPreviewGalleryAlbumItem,
	AdminPreviewPerformerItem,
	AdminPreviewPostItem,
	AdminPreviewWikiItem,
} from "@/types/adminPreview";
import { formatDateToYYYYMMDD } from "@/utils/date-utils";
import { getAllEditions, getEditionSlug } from "@/utils/event-portal-utils";
import { scanAlbumPhotos } from "@/utils/gallery-utils";
import {
	processCoverImageSync,
	resolvePostCoverInput,
} from "@/utils/image-utils";
import {
	getEventEditionUrl,
	getEventUrl,
	getPerformerUrl,
	getPostUrlBySlug,
	getWikiUrl,
	removeFileExtension,
} from "@/utils/url-utils";
import {
	formatEventDateRange,
	getAdmissionMeta,
	getAllEvents,
	getAllPerformers,
	getAllWikiEntries,
	getEventStatusMeta,
	getPerformerInitials,
} from "@/utils/wiki-utils";

export const prerender: boolean = true;

export const BUNDLED_ICON_SETS: readonly string[] = [
	"material-symbols",
	"fa7-brands",
	"fa7-regular",
	"fa7-solid",
	"simple-icons",
	"mdi",
	"mingcute",
];

const FENCED_CODE_RE = /(```|~~~)[\s\S]*?\1/g;
const INLINE_CODE_RE = /`[^`\n]+`/g;
const WIKI_LINK_RE = /!?\[\[([^[\]\n]+)\]\]/g;
const INTERNAL_ROUTE_RE =
	/\/(wiki\/performers|wiki|eventcalendar|events|posts)\/([a-zA-Z0-9._/-]+)/g;

export function extractWikiLinkTargetsFromBody(
	body: string | undefined,
): string[] {
	if (!body) return [];
	const stripped = body
		.replace(FENCED_CODE_RE, " ")
		.replace(INLINE_CODE_RE, " ");
	const targets = new Set<string>();

	for (const match of stripped.matchAll(WIKI_LINK_RE)) {
		if (match[0].startsWith("!")) continue;
		const inner = match[1] ?? "";
		const beforePipe = inner.split("|")[0] ?? "";
		const beforeHash = beforePipe.split("#")[0] ?? "";
		const normalized = beforeHash
			.trim()
			.replaceAll("\\", "/")
			.replace(/^\.?\//, "")
			.replace(/\/+$/, "")
			.replace(/\.(?:md|mdx|markdown)$/i, "")
			.toLowerCase();
		if (normalized) {
			targets.add(normalized);
		}
	}

	for (const match of stripped.matchAll(INTERNAL_ROUTE_RE)) {
		const prefix = (match[1] ?? "").toLowerCase();
		const rest = (match[2] ?? "")
			.split(/[?#]/)[0]
			?.replace(/\/+$/, "")
			.replace(/\.(?:md|mdx|markdown)$/i, "")
			.toLowerCase();
		if (prefix && rest) {
			targets.add(`${prefix}/${rest}`);
		}
	}

	return Array.from(targets);
}

export function normalizeAssetMap(
	globResult: Record<string, unknown>,
): Record<string, string> {
	const map: Record<string, string> = {};
	for (const [rawKey, rawMod] of Object.entries(globResult)) {
		const unwrapped =
			rawMod && typeof rawMod === "object" && "default" in rawMod
				? (rawMod as { default: unknown }).default
				: rawMod;
		const resolvedSrc =
			typeof unwrapped === "string"
				? unwrapped
				: unwrapped &&
						typeof unwrapped === "object" &&
						"src" in unwrapped &&
						typeof (unwrapped as { src?: unknown }).src === "string"
					? (unwrapped as { src: string }).src
					: "";
		if (!resolvedSrc) continue;

		const normalizedKey = rawKey.replaceAll("\\", "/");
		map[normalizedKey] = resolvedSrc;
		const withoutLeadingSlash = normalizedKey.replace(/^\/+/, "");
		map[withoutLeadingSlash] = resolvedSrc;
		if (withoutLeadingSlash.startsWith("src/")) {
			const assetRel = withoutLeadingSlash.slice("src/".length);
			map[assetRel] = resolvedSrc;
			map[`/${assetRel}`] = resolvedSrc;
		}
	}
	return map;
}

function resolveBundledOrRawAsset(
	rawPath: string | undefined,
	assetMap: Record<string, string>,
): string {
	const trimmed = (rawPath || "").trim();
	if (!trimmed) return "";
	const clean = trimmed.replaceAll("\\", "/").replace(/^\.\//, "");
	return (
		assetMap[clean] ??
		assetMap[clean.replace(/^\/+/, "")] ??
		assetMap[`/src/${clean.replace(/^\/+/, "")}`] ??
		trimmed
	);
}

const rawAssetGlob: Record<string, unknown> = import.meta.glob(
	"/src/assets/images/**/*",
	{ eager: true },
);

function collectGalleryAlbums(): Record<string, AdminPreviewGalleryAlbumItem> {
	const albums: Record<string, AdminPreviewGalleryAlbumItem> = {};
	const albumIds = new Set<string>();

	for (const album of gallerySettings.albums ?? []) {
		if (album.id) albumIds.add(album.id);
	}

	const galleryRoot = path.join(process.cwd(), "public", "gallery");
	if (fs.existsSync(galleryRoot)) {
		for (const entry of fs.readdirSync(galleryRoot, { withFileTypes: true })) {
			if (entry.isDirectory() && entry.name !== "_thumbs") {
				albumIds.add(entry.name);
			}
		}
	}

	for (const id of albumIds) {
		const photos = scanAlbumPhotos(id);
		albums[id] = {
			photoCount: photos.length,
			photos,
		};
	}

	return albums;
}

export const GET: APIRoute = async () => {
	const assetMap = normalizeAssetMap(rawAssetGlob);

	const [
		performerEntries,
		wikiEntries,
		eventEntries,
		editionEntries,
		postEntries,
	] = await Promise.all([
		getAllPerformers(),
		getAllWikiEntries(),
		getAllEvents(),
		getAllEditions(),
		getCollection("posts", ({ data }) =>
			import.meta.env.PROD ? data.draft !== true : true,
		),
	]);

	const performers: Record<string, AdminPreviewPerformerItem> = {};
	for (const entry of performerEntries) {
		const slug = removeFileExtension(entry.id);
		performers[slug] = {
			slug,
			href: getPerformerUrl(entry.id),
			name: entry.data.name,
			role: entry.data.role,
			category: entry.data.category,
			bio: entry.data.bio,
			avatar: resolveBundledOrRawAsset(entry.data.avatar, assetMap),
			initials: getPerformerInitials(entry.data.name),
			city: entry.data.city,
			status: entry.data.status,
			socials: entry.data.socials.map((s) => ({
				label: s.label,
				url: s.url,
				...(s.icon ? { icon: s.icon } : {}),
			})),
			bodyTargets: extractWikiLinkTargetsFromBody(entry.body),
		};
	}

	const wiki: Record<string, AdminPreviewWikiItem> = {};
	for (const entry of wikiEntries) {
		const slug = removeFileExtension(entry.id);
		wiki[slug] = {
			slug,
			href: getWikiUrl(entry.id),
			title: entry.data.title,
			category: entry.data.category,
			summary: entry.data.summary,
			city: entry.data.city,
			status: entry.data.status,
			image: resolveBundledOrRawAsset(entry.data.image, assetMap),
			updatedYmd: entry.data.updated
				? formatDateToYYYYMMDD(entry.data.updated)
				: "",
			featured: Boolean(entry.data.featured),
			tags: entry.data.tags,
			bodyTargets: extractWikiLinkTargetsFromBody(entry.body),
		};
	}

	const events: Record<string, AdminPreviewEventItem> = {};
	for (const entry of eventEntries) {
		const slug = removeFileExtension(entry.id);
		const startYmd = formatDateToYYYYMMDD(entry.data.startDate);
		const endYmd = entry.data.endDate
			? formatDateToYYYYMMDD(entry.data.endDate)
			: startYmd;
		const admissionMeta = getAdmissionMeta(
			entry.data.entryType,
			entry.data.htm,
		);
		const statusMeta = getEventStatusMeta(entry.data.status);

		events[slug] = {
			slug,
			href: getEventUrl(entry.id),
			title: entry.data.title,
			description: entry.data.description,
			startYmd,
			endYmd,
			dateRange: formatEventDateRange(entry.data.startDate, entry.data.endDate),
			venue: entry.data.venue,
			city: entry.data.city,
			region: entry.data.region,
			eventType: entry.data.eventType,
			entryType: entry.data.entryType,
			htm: entry.data.htm,
			admissionLabel: admissionMeta.label,
			admissionClass: admissionMeta.className,
			time: entry.data.time,
			timezone: entry.data.timezone,
			status: entry.data.status,
			statusLabel: statusMeta.label,
			statusClass: statusMeta.className,
			majorEvent: Boolean(entry.data.majorEvent),
			ticketUrl: entry.data.ticketUrl,
			image: resolveBundledOrRawAsset(entry.data.image, assetMap),
			tags: entry.data.tags,
			lineupSlugs: entry.data.lineup.map((ref) => removeFileExtension(ref.id)),
			bodyTargets: extractWikiLinkTargetsFromBody(entry.body),
		};
	}

	const editions: Record<string, AdminPreviewEditionItem> = {};
	for (const entry of editionEntries) {
		const slug = removeFileExtension(entry.id);
		const urlSlug = getEditionSlug(entry);
		const startYmd = formatDateToYYYYMMDD(entry.data.startDate);
		const endYmd = entry.data.endDate
			? formatDateToYYYYMMDD(entry.data.endDate)
			: startYmd;
		const admissionMeta = getAdmissionMeta(
			entry.data.entryType,
			entry.data.htm,
		);
		const statusMeta = getEventStatusMeta(entry.data.status);

		editions[slug] = {
			slug,
			urlSlug,
			href: getEventEditionUrl(urlSlug),
			title: entry.data.title,
			editionCode: entry.data.editionCode,
			subtitle: entry.data.subtitle,
			description: entry.data.description,
			startYmd,
			endYmd,
			dateRange: formatEventDateRange(entry.data.startDate, entry.data.endDate),
			venue: entry.data.venue,
			city: entry.data.city,
			region: entry.data.region,
			eventType: entry.data.eventType,
			entryType: entry.data.entryType,
			htm: entry.data.htm,
			admissionLabel: admissionMeta.label,
			admissionClass: admissionMeta.className,
			time: entry.data.time,
			timezone: entry.data.timezone,
			status: entry.data.status,
			statusLabel: statusMeta.label,
			statusClass: statusMeta.className,
			featured: Boolean(entry.data.featured),
			syncToCalendar: entry.data.syncToCalendar !== false,
			majorEvent: Boolean(entry.data.majorEvent),
			ticketUrl: entry.data.ticketUrl,
			heroImage: resolveBundledOrRawAsset(entry.data.heroImage, assetMap),
			tags: entry.data.tags,
			wikiLineupSlugs: entry.data.wikiLineup.map((ref) =>
				removeFileExtension(ref.id),
			),
			guestWikiSlugs: entry.data.guests
				.map((g) => removeFileExtension(g.wikiSlug || "").trim())
				.filter(Boolean),
			bodyTargets: extractWikiLinkTargetsFromBody(entry.body),
		};
	}

	const posts: Record<string, AdminPreviewPostItem> = {};
	for (const entry of postEntries) {
		const slug = removeFileExtension(entry.id);
		const coverInput = resolvePostCoverInput(
			entry.data.image,
			entry.data.useRandomCover,
		);
		const resolvedCover =
			coverInput === "api"
				? processCoverImageSync(coverInput, entry.id)
				: resolveBundledOrRawAsset(coverInput, assetMap);

		posts[slug] = {
			slug,
			href: getPostUrlBySlug(entry.id),
			title: entry.data.title,
			publishedYmd: formatDateToYYYYMMDD(entry.data.published),
			updatedYmd: entry.data.updated
				? formatDateToYYYYMMDD(entry.data.updated)
				: "",
			description: entry.data.description,
			category: entry.data.category || "",
			tags: entry.data.tags,
			image: resolvedCover,
			useRandomCover: Boolean(entry.data.useRandomCover),
			encrypted: Boolean(entry.data.password),
			series: entry.data.series,
			...(typeof entry.data.seriesOrder === "number"
				? { seriesOrder: entry.data.seriesOrder }
				: {}),
			bodyTargets: extractWikiLinkTargetsFromBody(entry.body),
		};
	}

	const payload: AdminPreviewContext = {
		generatedAt: new Date().toISOString(),
		bundledIconSets: BUNDLED_ICON_SETS,
		assetMap,
		performers,
		wiki,
		events,
		editions,
		posts,
		galleryAlbums: collectGalleryAlbums(),
	};

	return new Response(JSON.stringify(payload), {
		headers: {
			"Content-Type": "application/json; charset=utf-8",
		},
	});
};
