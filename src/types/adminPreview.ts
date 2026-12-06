export type AdminPreviewMainShell =
	| "post"
	| "event"
	| "wiki"
	| "performer"
	| "dynamic"
	| "project"
	| "spec"
	| "settings-home"
	| "directory";

export type AdminPreviewShell =
	| AdminPreviewMainShell
	| "edition"
	| "event-portal";

export interface AdminPreviewPerformerSocial {
	label: string;
	url: string;
	icon?: string;
}

export interface AdminPreviewPerformerItem {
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
	socials: AdminPreviewPerformerSocial[];
	bodyTargets: string[];
}

export interface AdminPreviewWikiItem {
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

export interface AdminPreviewEventItem {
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

export interface AdminPreviewEditionItem {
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

export interface AdminPreviewPostItem {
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

export interface AdminPreviewGalleryAlbumItem {
	photoCount: number;
	photos: string[];
}

export interface AdminPreviewContext {
	generatedAt: string;
	bundledIconSets: readonly string[];
	assetMap: Record<string, string>;
	performers: Record<string, AdminPreviewPerformerItem>;
	wiki: Record<string, AdminPreviewWikiItem>;
	events: Record<string, AdminPreviewEventItem>;
	editions: Record<string, AdminPreviewEditionItem>;
	posts: Record<string, AdminPreviewPostItem>;
	galleryAlbums: Record<string, AdminPreviewGalleryAlbumItem>;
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

export interface AdminPreviewBacklinkItem {
	title: string;
	href: string;
	typeLabel: "Event" | "Wiki" | "Performer" | "Post";
	subtitle: string;
}
