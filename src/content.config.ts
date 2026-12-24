import { defineCollection, reference } from "astro:content";
import type { CollectionConfig } from "astro/content/config";
import { glob } from "astro/loaders";
import { type ZodType, z } from "astro/zod";
import type { EventEditionData } from "@/types/eventPortal";
import type { RpdPageConfig } from "@/types/rpdPage";

type PostData = {
	title: string;
	published: Date;
	updated?: Date;
	draft: boolean;
	description: string;
	image: string;
	useRandomCover: boolean;
	tags: string[];
	category: string | null;
	lang: string;
	pinned: boolean;
	author: string;
	sourceLink: string;
	licenseName: string;
	licenseUrl: string;
	comment: boolean;
	password: string;
	passwordHint: string;
	series: string;
	seriesOrder?: number;
	prevTitle: string;
	prevSlug: string;
	nextTitle: string;
	nextSlug: string;
};

type DynamicData = {
	published: Date;
	pinned: boolean;
	location: string;
};

type ProjectLink = {
	label: string;
	icon: string;
	value: string;
};

type ProjectData = {
	title: string;
	published: Date;
	draft: boolean;
	order?: number;
	description: string;
	image: string;
	useRandomCover: boolean;
	tags: string[];
	link: ProjectLink[];
	status: string;
	lang: string;
};

export type PerformerSocial = {
	label: string;
	url: string;
	icon: string;
};

export const PERFORMER_CATEGORIES: readonly [
	"Anisong Vocalist",
	"Band",
	"Chika Idol",
	"Fandom Idol",
	"Anikura DJ",
	"Collective Group",
	"Cosplayer",
	"Creator / Other",
] = [
	"Anisong Vocalist",
	"Band",
	"Chika Idol",
	"Fandom Idol",
	"Anikura DJ",
	"Collective Group",
	"Cosplayer",
	"Creator / Other",
] as const;

export const WIKI_CATEGORIES: readonly [
	"Event Series & Organizers",
	"Axia Lore & Community",
	"ACG & Jejepangan Scene",
	"Communities & Circles",
] = [
	"Event Series & Organizers",
	"Axia Lore & Community",
	"ACG & Jejepangan Scene",
	"Communities & Circles",
] as const;

export type WikiCategory = (typeof WIKI_CATEGORIES)[number];

export type WikiInfoboxItem = {
	label: string;
	value: string;
};

export type WikiLinkItem = {
	label: string;
	url: string;
	icon: string;
};

export type WikiData = {
	title: string;
	category: WikiCategory;
	summary: string;
	aliases: string[];
	city: string;
	status: string;
	founded: string;
	infobox: WikiInfoboxItem[];
	links: WikiLinkItem[];
	tags: string[];
	image: string;
	updated?: Date;
	featured: boolean;
	draft: boolean;
};

export type PerformerData = {
	name: string;
	role: string;
	category: string;
	bio: string;
	socials: PerformerSocial[];
	tags: string[];
	avatar: string;
	aliases: string[];
	city: string;
	activeYears: string;
	affiliation: string;
	status: string;
	infobox: WikiInfoboxItem[];
	draft: boolean;
};

export const EVENT_REGIONS: readonly [
	"Jabodetabek",
	"Jawa Barat",
	"Jawa Tengah & DIY",
	"Jawa Timur",
	"Bali & Nusa Tenggara",
	"Sumatera",
	"Kalimantan",
	"Sulawesi",
	"Maluku & Papua",
	"Online",
] = [
	"Jabodetabek",
	"Jawa Barat",
	"Jawa Tengah & DIY",
	"Jawa Timur",
	"Bali & Nusa Tenggara",
	"Sumatera",
	"Kalimantan",
	"Sulawesi",
	"Maluku & Papua",
	"Online",
] as const;

export const EVENT_TYPES: readonly [
	"Convention / Expo",
	"Matsuri / Bunkasai",
	"Idol / Anisong Live",
	"Anikura / DJ Night",
	"Cosplay Event",
	"Doujin / Creator Market",
	"Community Gathering",
] = [
	"Convention / Expo",
	"Matsuri / Bunkasai",
	"Idol / Anisong Live",
	"Anikura / DJ Night",
	"Cosplay Event",
	"Doujin / Creator Market",
	"Community Gathering",
] as const;

export const EVENT_ENTRY_TYPES: readonly ["free", "paid", "tba"] = [
	"free",
	"paid",
	"tba",
] as const;

export const EVENT_TIMEZONES: readonly ["WIB", "WITA", "WIT"] = [
	"WIB",
	"WITA",
	"WIT",
] as const;

export type EventRegion = (typeof EVENT_REGIONS)[number] | "";
export type EventType = (typeof EVENT_TYPES)[number] | "";
export type EventEntryType = (typeof EVENT_ENTRY_TYPES)[number];
export type EventTimezone = (typeof EVENT_TIMEZONES)[number];

export type EventStatus =
	| "upcoming"
	| "ongoing"
	| "completed"
	| "cancelled"
	| "postponed";

export type EventData = {
	title: string;
	startDate: Date;
	endDate?: Date;
	venue: string;
	city: string;
	region: EventRegion;
	eventType: EventType;
	entryType: EventEntryType;
	htm: string;
	time: string;
	timezone: EventTimezone;
	organizer: string;
	instagram: string;
	officialUrl: string;
	mapsUrl: string;
	highlights: string[];
	status: EventStatus;
	majorEvent: boolean;
	ticketUrl: string;
	lineup: { collection: "performers"; id: string }[];
	description: string;
	tags: string[];
	image: string;
	draft: boolean;
};

type ContentCollection<T> = CollectionConfig<
	ZodType<T>,
	ReturnType<typeof glob>
>;

const optionalDate = z.preprocess(
	(val) => (val === "" || val === null || val === undefined ? undefined : val),
	z.coerce.date().optional(),
);

const coerceDateString = (defaultVal = "") =>
	z.preprocess((val) => {
		if (val instanceof Date) {
			return Number.isNaN(val.getTime())
				? defaultVal
				: val.toISOString().slice(0, 10);
		}
		if (val === null || val === undefined) return defaultVal;
		return String(val);
	}, z.string());

const optionalNumber = z.preprocess(
	(val) =>
		val === "" || val === null || val === undefined ? undefined : Number(val),
	z.number().optional(),
);

const postsCollection: ContentCollection<PostData> = defineCollection({
	loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/posts" }),
	schema: z.object({
		title: z.string(),
		published: z.coerce.date(),
		updated: optionalDate,
		draft: z.boolean().optional().default(false),
		description: z.string().optional().default(""),
		image: z.string().optional().default(""),
		useRandomCover: z.boolean().optional().default(false),
		tags: z.array(z.string()).optional().default([]),
		category: z.string().optional().nullable().default(""),
		lang: z.string().optional().default(""),
		pinned: z.boolean().optional().default(false),
		author: z.string().optional().default(""),
		sourceLink: z.string().optional().default(""),
		licenseName: z.string().optional().default(""),
		licenseUrl: z.string().optional().default(""),
		comment: z.boolean().optional().default(true),
		password: z.string().optional().default(""),
		passwordHint: z.string().optional().default(""),
		series: z.string().optional().default(""),
		seriesOrder: optionalNumber,

		/* For internal use */
		prevTitle: z.string().default(""),
		prevSlug: z.string().default(""),
		nextTitle: z.string().default(""),
		nextSlug: z.string().default(""),
	}),
});

type SpecData = {
	title?: string;
	description?: string;
	[key: string]: unknown;
};

const specCollection: ContentCollection<SpecData> = defineCollection({
	loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/spec" }),
	schema: z
		.object({
			title: z.string().optional(),
			description: z.string().optional(),
		})
		.passthrough(),
});

const dynamicCollection: ContentCollection<DynamicData> = defineCollection({
	loader: glob({ pattern: "**/*.md", base: "./src/content/dynamic" }),
	schema: z.object({
		published: z.coerce.date(),
		pinned: z.boolean().optional().default(false),
		location: z.string().optional().default(""),
	}),
});

const projectsCollection: ContentCollection<ProjectData> = defineCollection({
	loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/projects" }),
	schema: z.object({
		title: z.string(),
		published: z.coerce.date(),
		draft: z.boolean().optional().default(false),
		order: optionalNumber,
		description: z.string().optional().default(""),
		image: z.string().optional().default(""),
		useRandomCover: z.boolean().optional().default(false),
		tags: z.array(z.string()).optional().default([]),
		link: z
			.array(
				z.object({
					label: z.string(),
					icon: z.string().optional().default(""),
					value: z.string(),
				}),
			)
			.optional()
			.default([]),
		status: z.string().optional().default(""),
		lang: z.string().optional().default(""),
	}),
});

const performersCollection: ContentCollection<PerformerData> = defineCollection(
	{
		loader: glob({
			pattern: "**/*.{md,mdx}",
			base: "./src/content/performers",
		}),
		schema: z.object({
			name: z.string(),
			role: z.string(),
			category: z.string().optional().default(""),
			bio: z.string().optional().default(""),
			socials: z
				.array(
					z.object({
						label: z.string(),
						url: z.string(),
						icon: z.string().optional().default(""),
					}),
				)
				.optional()
				.default([]),
			tags: z.array(z.string()).optional().default([]),
			avatar: z.string().optional().default(""),
			aliases: z.array(z.string()).optional().default([]),
			city: z.string().optional().default(""),
			activeYears: z.string().optional().default(""),
			affiliation: z.string().optional().default(""),
			status: z.string().optional().default("Active"),
			infobox: z
				.array(
					z.object({
						label: z.string(),
						value: z.string(),
					}),
				)
				.optional()
				.default([]),
			draft: z.boolean().optional().default(false),
		}),
	},
);

const wikiCollection: ContentCollection<WikiData> = defineCollection({
	loader: glob({
		pattern: "**/*.{md,mdx}",
		base: "./src/content/wiki",
	}),
	schema: z.object({
		title: z.string(),
		category: z
			.enum(WIKI_CATEGORIES)
			.optional()
			.default("ACG & Jejepangan Scene"),
		summary: z.string().optional().default(""),
		aliases: z.array(z.string()).optional().default([]),
		city: z.string().optional().default(""),
		status: z.string().optional().default("Active"),
		founded: z.string().optional().default(""),
		infobox: z
			.array(
				z.object({
					label: z.string(),
					value: z.string(),
				}),
			)
			.optional()
			.default([]),
		links: z
			.array(
				z.object({
					label: z.string(),
					url: z.string(),
					icon: z.string().optional().default(""),
				}),
			)
			.optional()
			.default([]),
		tags: z.array(z.string()).optional().default([]),
		image: z.string().optional().default(""),
		updated: optionalDate,
		featured: z.boolean().optional().default(false),
		draft: z.boolean().optional().default(false),
	}),
});

const performerRef = z.preprocess(
	(val) =>
		typeof val === "string"
			? val
					.trim()
					.replace(/^.*\//, "")
					.replace(/\.(md|mdx|markdown)$/i, "")
			: val,
	reference("performers"),
);

const eventsCollection: ContentCollection<EventData> = defineCollection({
	loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/events" }),
	schema: z.object({
		title: z.string(),
		startDate: z.coerce.date(),
		endDate: optionalDate,
		venue: z.string(),
		city: z.string(),
		region: z.enum(EVENT_REGIONS).or(z.literal("")).optional().default(""),
		eventType: z.enum(EVENT_TYPES).or(z.literal("")).optional().default(""),
		entryType: z.enum(EVENT_ENTRY_TYPES).optional().default("tba"),
		htm: z.string().optional().default(""),
		time: z.string().optional().default(""),
		timezone: z.enum(EVENT_TIMEZONES).optional().default("WIB"),
		organizer: z.string().optional().default(""),
		instagram: z.string().optional().default(""),
		officialUrl: z.string().optional().default(""),
		mapsUrl: z.string().optional().default(""),
		highlights: z.array(z.string()).optional().default([]),
		status: z
			.enum(["upcoming", "ongoing", "completed", "cancelled", "postponed"])
			.optional()
			.default("upcoming"),
		majorEvent: z.boolean().optional().default(false),
		ticketUrl: z.string().optional().default(""),
		lineup: z.array(performerRef).optional().default([]),
		description: z.string().optional().default(""),
		tags: z.array(z.string()).optional().default([]),
		image: z.string().optional().default(""),
		draft: z.boolean().optional().default(false),
	}),
});

const editionsCollection: ContentCollection<EventEditionData> =
	defineCollection({
		loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/editions" }),
		schema: z.object({
			title: z.string(),
			editionCode: z.string().optional().default(""),
			urlSlug: z.string().optional().default(""),
			shortUrl: z.boolean().optional().default(false),
			bypassPasswordGate: z.boolean().optional().default(false),
			subtitle: z.string().optional().default(""),
			startDate: z.coerce.date(),
			endDate: optionalDate,
			venue: z.string(),
			city: z.string(),
			region: z.enum(EVENT_REGIONS).or(z.literal("")).optional().default(""),
			eventType: z.enum(EVENT_TYPES).or(z.literal("")).optional().default(""),
			entryType: z.enum(EVENT_ENTRY_TYPES).optional().default("tba"),
			htm: z.string().optional().default(""),
			time: z.string().optional().default(""),
			timezone: z.enum(EVENT_TIMEZONES).optional().default("WIB"),
			organizer: z.string().optional().default(""),
			instagram: z.string().optional().default(""),
			officialUrl: z.string().optional().default(""),
			ticketUrl: z.string().optional().default(""),
			ticketing: z
				.object({
					mode: z
						.enum(["auto", "appscript", "external"])
						.optional()
						.default("auto"),
					appScriptUrl: z.string().optional().default(""),
					qrisImage: z.string().optional().default(""),
				})
				.optional()
				.default({
					mode: "auto",
					appScriptUrl: "",
					qrisImage: "",
				}),
			status: z
				.enum(["upcoming", "ongoing", "completed", "cancelled", "postponed"])
				.optional()
				.default("upcoming"),
			featured: z.boolean().optional().default(false),
			syncToCalendar: z.boolean().optional().default(true),
			majorEvent: z.boolean().optional().default(true),
			themeMode: z.enum(["dark", "light"]).optional().default("dark"),
			primaryColor: z.string().optional().default("#38bdf8"),
			secondaryColor: z.string().optional().default("#ff6b9d"),
			surfaceTint: z.string().optional().default(""),
			logoImage: z.string().optional().default(""),
			favicon: z.string().optional().default(""),
			headerBrandDisplay: z
				.enum(["logo", "both", "title"])
				.optional()
				.default("both"),
			heroTitleDisplay: z.enum(["logo", "text"]).optional().default("text"),
			heroLogoImage: z.string().optional().default(""),
			heroLayout: z.enum(["split", "centerpiece"]).optional().default("split"),
			heroArtStyle: z
				.enum(["render", "medallion", "fullbleed"])
				.optional()
				.default("fullbleed"),
			heroImage: z.string().optional().default(""),
			heroMobileImage: z.string().optional().default(""),
			heroBackdropImage: z.string().optional().default(""),
			heroPosition: z.string().optional().default("50% 25%"),
			illustratorCredit: z.string().optional().default(""),
			description: z.string().optional().default(""),
			tags: z.array(z.string()).optional().default([]),
			highlights: z.array(z.string()).optional().default([]),
			sections: z
				.object({
					news: z.boolean().optional().default(true),
					mascot: z.boolean().optional().default(true),
					lineup: z.boolean().optional().default(true),
					rundown: z.boolean().optional().default(true),
					tickets: z.boolean().optional().default(true),
					registration: z.boolean().optional().default(true),
					floorMap: z.boolean().optional().default(true),
					tenants: z.boolean().optional().default(false),
					merch: z.boolean().optional().default(false),
					access: z.boolean().optional().default(true),
					partners: z.boolean().optional().default(true),
					faq: z.boolean().optional().default(true),
				})
				.optional()
				.default({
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
				}),
			tbaNotes: z
				.object({
					news: z.string().optional().default(""),
					mascot: z.string().optional().default(""),
					lineup: z.string().optional().default(""),
					rundown: z.string().optional().default(""),
					tickets: z.string().optional().default(""),
					registration: z.string().optional().default(""),
					floorMap: z.string().optional().default(""),
					tenants: z.string().optional().default(""),
					merch: z.string().optional().default(""),
					access: z.string().optional().default(""),
					partners: z.string().optional().default(""),
					faq: z.string().optional().default(""),
				})
				.optional()
				.default({
					news: "",
					mascot: "",
					lineup: "",
					rundown: "",
					tickets: "",
					registration: "",
					floorMap: "",
					tenants: "",
					merch: "",
					access: "",
					partners: "",
					faq: "",
				}),
			mascot: z
				.object({
					name: z.string().optional().default(""),
					title: z.string().optional().default(""),
					artwork: z.string().optional().default(""),
					illustrator: z.string().optional().default(""),
					conceptNote: z.string().optional().default(""),
					themeSongTitle: z.string().optional().default(""),
					themeSongArtist: z.string().optional().default(""),
					themeSongUrl: z.string().optional().default(""),
				})
				.optional()
				.default({
					name: "",
					title: "",
					artwork: "",
					illustrator: "",
					conceptNote: "",
					themeSongTitle: "",
					themeSongArtist: "",
					themeSongUrl: "",
				}),
			news: z
				.array(
					z.object({
						date: coerceDateString(),
						category: z.string().optional().default("Update"),
						title: z.string(),
						summary: z.string().optional().default(""),
						url: z.string().optional().default(""),
					}),
				)
				.optional()
				.default([]),
			wikiLineup: z.array(performerRef).optional().default([]),
			guests: z
				.array(
					z.object({
						name: z.string(),
						logo: z.string().optional().default(""),
						nameDisplay: z
							.enum(["title", "logo", "both"])
							.optional()
							.default("title"),
						role: z.string().optional().default(""),
						tier: z.string().optional().default("Performer"),
						day: z.string().optional().default(""),
						photo: z.string().optional().default(""),
						bio: z.string().optional().default(""),
						wikiSlug: z.string().optional().default(""),
						socialLabel: z.string().optional().default(""),
						socialUrl: z.string().optional().default(""),
						socials: z
							.array(
								z.object({
									label: z.string().optional().default(""),
									url: z.string().optional().default(""),
									platform: z
										.enum([
											"",
											"instagram",
											"x",
											"tiktok",
											"youtube",
											"facebook",
											"spotify",
											"soundcloud",
											"discord",
											"web",
										])
										.optional()
										.default(""),
								}),
							)
							.optional()
							.default([]),
						memberSocials: z
							.array(
								z.object({
									label: z.string().optional().default(""),
									url: z.string().optional().default(""),
									platform: z
										.enum([
											"",
											"instagram",
											"x",
											"tiktok",
											"youtube",
											"facebook",
											"spotify",
											"soundcloud",
											"discord",
											"web",
										])
										.optional()
										.default(""),
								}),
							)
							.optional()
							.default([]),
					}),
				)
				.optional()
				.default([]),
			rundown: z
				.array(
					z.object({
						day: z.string().optional().default("Day 1"),
						time: z.string(),
						stage: z.string().optional().default("Main Stage"),
						title: z.string(),
						performer: z.string().optional().default(""),
						note: z.string().optional().default(""),
					}),
				)
				.optional()
				.default([]),
			tickets: z
				.array(
					z.object({
						name: z.string(),
						price: z.string(),
						badge: z.string().optional().default(""),
						status: z
							.enum(["available", "limited", "sold-out", "tba"])
							.optional()
							.default("available"),
						perks: z.array(z.string()).optional().default([]),
						buyUrl: z.string().optional().default(""),
						note: z.string().optional().default(""),
					}),
				)
				.optional()
				.default([]),
			registrations: z
				.array(
					z.object({
						title: z.string(),
						category: z.string().optional().default("Competition"),
						status: z
							.enum(["open", "closing-soon", "closed", "tba"])
							.optional()
							.default("open"),
						deadline: coerceDateString().optional().default(""),
						fee: z.string().optional().default(""),
						prizePool: z.string().optional().default(""),
						description: z.string().optional().default(""),
						formUrl: z.string().optional().default(""),
						rulesUrl: z.string().optional().default(""),
					}),
				)
				.optional()
				.default([]),
			floorMap: z
				.object({
					maps: z
						.array(
							z.object({
								label: z.string().optional().default("Main Hall"),
								image: z.string(),
								caption: z.string().optional().default(""),
							}),
						)
						.optional()
						.default([]),
					zones: z
						.array(
							z.object({
								code: z.string(),
								name: z.string(),
								description: z.string().optional().default(""),
							}),
						)
						.optional()
						.default([]),
				})
				.optional()
				.default({
					maps: [],
					zones: [],
				}),
			tenants: z
				.array(
					z.object({
						boothCode: z.string(),
						name: z.string(),
						category: z.string().optional().default("Creator Booth"),
						day: z.string().optional().default(""),
						summary: z.string().optional().default(""),
						link: z.string().optional().default(""),
					}),
				)
				.optional()
				.default([]),
			merch: z
				.array(
					z.object({
						name: z.string(),
						price: z.string(),
						image: z.string().optional().default(""),
						status: z
							.enum(["available", "preorder", "sold-out", "tba"])
							.optional()
							.default("available"),
						description: z.string().optional().default(""),
						buyUrl: z.string().optional().default(""),
					}),
				)
				.optional()
				.default([]),
			access: z
				.object({
					address: z.string().optional().default(""),
					mapsUrl: z.string().optional().default(""),
					mapsEmbedUrl: z.string().optional().default(""),
					transportTips: z.array(z.string()).optional().default([]),
					rules: z.array(z.string()).optional().default([]),
				})
				.optional()
				.default({
					address: "",
					mapsUrl: "",
					mapsEmbedUrl: "",
					transportTips: [],
					rules: [],
				}),
			partners: z
				.array(
					z.object({
						name: z.string(),
						tier: z
							.enum([
								"Main Sponsor",
								"Official Partner",
								"Media Partner",
								"Community Partner",
							])
							.optional()
							.default("Media Partner"),
						logo: z.string().optional().default(""),
						url: z.string().optional().default(""),
					}),
				)
				.optional()
				.default([]),
			faq: z
				.array(
					z.object({
						category: z.string().optional().default("General"),
						question: z.string(),
						answer: z.string(),
					}),
				)
				.optional()
				.default([]),
			draft: z.boolean().optional().default(false),
		}),
	});

const rpdCollection: ContentCollection<RpdPageConfig> = defineCollection({
	loader: glob({ pattern: "**/*.json", base: "./src/content/rpd" }),
	schema: z.object({
		slug: z.string().optional().default(""),
		editionSlug: z.string().optional().default(""),
		pageMode: z
			.enum(["request-open", "setlist-final", "post-event"])
			.optional()
			.default("request-open"),
		eventName: z.string().optional().default(""),
		eventDate: z
			.union([z.string(), z.date()])
			.optional()
			.default("")
			.transform((val) => {
				if (val instanceof Date) {
					return Number.isNaN(val.getTime())
						? ""
						: val.toISOString().slice(0, 10);
				}
				return val.trim();
			}),
		venue: z.string().optional().default(""),
		address: z.string().optional().default(""),
		city: z.string().optional().default(""),
		eventInstagram: z.string().optional().default(""),
		eventUrl: z.string().optional().default(""),
		coverImage: z.string().optional().default(""),
		accentColor: z.string().optional().default(""),
		draft: z.boolean().optional().default(false),
		pageTitle: z.string().optional().default("Random Play Dance (RPD)"),
		heroDescription: z.string().optional().default(""),
		sessionDateLabel: z.string().optional().default(""),
		sessionTimeLabel: z.string().optional().default(""),
		hostName: z.string().optional().default("UtaOdo"),
		hostInstagram: z.string().optional().default("@hayu.utaodo"),
		requestStatusLabel: z.string().optional().default("Request Dibuka"),
		requestStatusSubLabel: z.string().optional().default(""),
		guidelinesTitle: z.string().optional().default("Panduan Request Lagu RPD"),
		guidelinesIntro: z.string().optional().default(""),
		guidelines: z.array(z.string()).optional().default([]),
		showPadletEmbed: z.boolean().optional().default(true),
		padletTitle: z.string().optional().default("Papan Request Lagu (Padlet)"),
		padletIntro: z.string().optional().default(""),
		padletEmbedUrl: z.string().optional().default(""),
		padletDirectUrl: z.string().optional().default(""),
		padletHeightPx: z.coerce
			.number()
			.optional()
			.default(780)
			.transform((n) =>
				Number.isFinite(n) ? Math.min(1400, Math.max(360, Math.round(n))) : 780,
			),
		setlistTitle: z.string().optional().default("Setlist RPD"),
		setlistIntro: z.string().optional().default(""),
		setlist: z
			.array(
				z.object({
					title: z.string(),
					artist: z.string().optional().default(""),
					fandom: z.string().optional().default(""),
					youtubeUrl: z.string().optional().default(""),
					thumbnail: z.string().optional().default(""),
					note: z.string().optional().default(""),
				}),
			)
			.optional()
			.default([]),
		recapSectionTitle: z.string().optional().default("Dokumentasi RPD"),
		recapSectionIntro: z
			.string()
			.optional()
			.default("Rekaman video dan foto dokumentasi sesi Random Play Dance."),
		recapVideos: z
			.array(
				z.object({
					title: z.string(),
					url: z.string(),
					label: z.string().optional().default(""),
					credit: z.string().optional().default(""),
					thumbnail: z.string().optional().default(""),
					featured: z.boolean().optional().default(false),
				}),
			)
			.optional()
			.default([]),
		photoAlbums: z
			.array(
				z.object({
					title: z.string(),
					url: z.string(),
					photographer: z.string().optional().default(""),
					photoCountLabel: z.string().optional().default(""),
					note: z.string().optional().default(""),
					coverImage: z.string().optional().default(""),
				}),
			)
			.optional()
			.default([]),
		highlightPhotos: z
			.array(
				z.object({
					image: z.string(),
					caption: z.string().optional().default(""),
					credit: z.string().optional().default(""),
				}),
			)
			.optional()
			.default([]),
		contactPrompt: z.string().optional().default(""),
	}),
});

export const collections: {
	dynamic: typeof dynamicCollection;
	posts: typeof postsCollection;
	spec: typeof specCollection;
	projects: typeof projectsCollection;
	performers: typeof performersCollection;
	wiki: typeof wikiCollection;
	events: typeof eventsCollection;
	editions: typeof editionsCollection;
	rpd: typeof rpdCollection;
} = {
	dynamic: dynamicCollection,
	posts: postsCollection,
	spec: specCollection,
	projects: projectsCollection,
	performers: performersCollection,
	wiki: wikiCollection,
	events: eventsCollection,
	editions: editionsCollection,
	rpd: rpdCollection,
};
