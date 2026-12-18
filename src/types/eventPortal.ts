import type {
	EventEntryType,
	EventRegion,
	EventStatus,
	EventTimezone,
	EventType,
} from "@/content.config";

export type PortalEditionCardItem = {
	slug: string;
	href: string;
	title: string;
	editionCode: string;
	subtitle: string;
	description: string;
	startYmd: string;
	dateRange: string;
	timeLabel: string;
	venue: string;
	city: string;
	statusLabel: string;
	statusClass: string;
	admissionLabel: string;
	admissionClass: string;
	poster: string;
	isUpcoming: boolean;
	ticketUrl: string;
};

export type EditionThemeMode = "dark" | "light";

export type EditionHeroLayout = "split" | "centerpiece";

export type EditionHeroArtStyle = "render" | "medallion" | "fullbleed";

export type EditionHeaderBrandDisplay = "logo" | "both" | "title";

export type EditionHeroTitleDisplay = "logo" | "text";

export type EventPortalAnnouncement = {
	date: string;
	category: string;
	title: string;
	url: string;
};

export type EventPortalSocial = {
	label: string;
	url: string;
	icon: string;
};

export type EventPortalConfig = {
	brandName: string;
	brandSubtitle: string;
	tagline: string;
	description: string;
	logoImage: string;
	mascotName: string;
	mascotTitle: string;
	mascotImage: string;
	mascotBio: string;
	themeMode: EditionThemeMode;
	accentColor: string;
	secondaryColor: string;
	featuredEditionSlug: string;
	heroFallbackImage: string;
	announcements: EventPortalAnnouncement[];
	socials: EventPortalSocial[];
	footerNote: string;
};

export type EditionSectionToggles = {
	news: boolean;
	mascot: boolean;
	lineup: boolean;
	rundown: boolean;
	tickets: boolean;
	registration: boolean;
	floorMap: boolean;
	tenants: boolean;
	merch: boolean;
	access: boolean;
	partners: boolean;
	faq: boolean;
};

export type EditionTbaNotes = {
	news: string;
	mascot: string;
	lineup: string;
	rundown: string;
	tickets: string;
	registration: string;
	floorMap: string;
	tenants: string;
	merch: string;
	access: string;
	partners: string;
	faq: string;
};

export type EditionMascot = {
	name: string;
	title: string;
	artwork: string;
	illustrator: string;
	conceptNote: string;
	themeSongTitle: string;
	themeSongArtist: string;
	themeSongUrl: string;
};

export type EditionNewsItem = {
	date: string;
	category: string;
	title: string;
	summary: string;
	url: string;
};

export type EditionGuestTier = string;

export type EditionGuestNameDisplay = "title" | "logo" | "both";

export type EditionSocialPlatform =
	| ""
	| "instagram"
	| "x"
	| "tiktok"
	| "youtube"
	| "facebook"
	| "spotify"
	| "soundcloud"
	| "discord"
	| "web";

export type EditionGuestSocialLink = {
	label: string;
	url: string;
	platform: EditionSocialPlatform;
};

export type EditionGuestItem = {
	name: string;
	logo: string;
	nameDisplay: EditionGuestNameDisplay;
	role: string;
	tier: EditionGuestTier;
	day: string;
	photo: string;
	bio: string;
	wikiSlug: string;
	socialLabel: string;
	socialUrl: string;
	socials: EditionGuestSocialLink[];
	memberSocials: EditionGuestSocialLink[];
};

export type EditionRundownItem = {
	day: string;
	time: string;
	stage: string;
	title: string;
	performer: string;
	note: string;
};

export type EditionTicketStatus = "available" | "limited" | "sold-out" | "tba";

export type EditionTicketingMode = "auto" | "appscript" | "external";

export type EditionTicketingConfig = {
	mode: EditionTicketingMode;
	appScriptUrl: string;
	qrisImage: string;
};

export type EditionTicketTier = {
	name: string;
	price: string;
	badge: string;
	status: EditionTicketStatus;
	perks: string[];
	buyUrl: string;
	note: string;
};

export type EditionRegistrationStatus =
	| "open"
	| "closing-soon"
	| "closed"
	| "tba";

export type EditionRegistrationItem = {
	title: string;
	category: string;
	status: EditionRegistrationStatus;
	deadline: string;
	fee: string;
	prizePool: string;
	description: string;
	formUrl: string;
	rulesUrl: string;
};

export type EditionFloorMapAsset = {
	label: string;
	image: string;
	caption: string;
};

export type EditionFloorMapZone = {
	code: string;
	name: string;
	description: string;
};

export type EditionFloorMapConfig = {
	maps: EditionFloorMapAsset[];
	zones: EditionFloorMapZone[];
};

export type EditionTenantItem = {
	boothCode: string;
	name: string;
	category: string;
	day: string;
	summary: string;
	link: string;
};

export type EditionMerchStatus = "available" | "preorder" | "sold-out" | "tba";

export type EditionMerchItem = {
	name: string;
	price: string;
	image: string;
	status: EditionMerchStatus;
	description: string;
	buyUrl: string;
};

export type EditionAccessConfig = {
	address: string;
	mapsUrl: string;
	mapsEmbedUrl: string;
	transportTips: string[];
	rules: string[];
};

export type EditionPartnerTier =
	| "Main Sponsor"
	| "Official Partner"
	| "Media Partner"
	| "Community Partner";

export type EditionPartnerItem = {
	name: string;
	tier: EditionPartnerTier;
	logo: string;
	url: string;
};

export type EditionFaqItem = {
	category: string;
	question: string;
	answer: string;
};

export type EventEditionData = {
	title: string;
	editionCode: string;
	urlSlug: string;
	shortUrl: boolean;
	bypassPasswordGate: boolean;
	subtitle: string;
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
	ticketUrl: string;
	ticketing: EditionTicketingConfig;
	status: EventStatus;
	featured: boolean;
	syncToCalendar: boolean;
	majorEvent: boolean;
	themeMode: EditionThemeMode;
	primaryColor: string;
	secondaryColor: string;
	surfaceTint: string;
	logoImage: string;
	favicon: string;
	headerBrandDisplay: EditionHeaderBrandDisplay;
	heroTitleDisplay: EditionHeroTitleDisplay;
	heroLogoImage: string;
	heroLayout: EditionHeroLayout;
	heroArtStyle: EditionHeroArtStyle;
	heroImage: string;
	heroMobileImage: string;
	heroBackdropImage: string;
	heroPosition: string;
	illustratorCredit: string;
	description: string;
	tags: string[];
	highlights: string[];
	sections: EditionSectionToggles;
	tbaNotes: EditionTbaNotes;
	mascot: EditionMascot;
	news: EditionNewsItem[];
	wikiLineup: { collection: "performers"; id: string }[];
	guests: EditionGuestItem[];
	rundown: EditionRundownItem[];
	tickets: EditionTicketTier[];
	registrations: EditionRegistrationItem[];
	floorMap: EditionFloorMapConfig;
	tenants: EditionTenantItem[];
	merch: EditionMerchItem[];
	access: EditionAccessConfig;
	partners: EditionPartnerItem[];
	faq: EditionFaqItem[];
	draft: boolean;
};
