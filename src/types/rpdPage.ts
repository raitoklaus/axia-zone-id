export type RpdPageMode = "request-open" | "setlist-final" | "post-event";

export type RpdSetlistItem = {
	title: string;
	artist: string;
	fandom: string;
	youtubeUrl: string;
	thumbnail: string;
	note: string;
};

export type RpdRecapVideo = {
	title: string;
	url: string;
	label: string;
	credit: string;
	thumbnail: string;
	featured: boolean;
};

export type RpdPhotoAlbum = {
	title: string;
	url: string;
	photographer: string;
	photoCountLabel: string;
	note: string;
	coverImage: string;
};

export type RpdHighlightPhoto = {
	image: string;
	caption: string;
	credit: string;
};

export type RpdPageConfig = {
	slug: string;
	editionSlug: string;
	pageMode: RpdPageMode;
	eventName: string;
	eventDate: string;
	venue: string;
	address: string;
	city: string;
	eventInstagram: string;
	eventUrl: string;
	coverImage: string;
	accentColor: string;
	draft: boolean;
	pageTitle: string;
	heroDescription: string;
	sessionDateLabel: string;
	sessionTimeLabel: string;
	hostName: string;
	hostInstagram: string;
	requestStatusLabel: string;
	requestStatusSubLabel: string;
	guidelinesTitle: string;
	guidelinesIntro: string;
	guidelines: string[];
	showPadletEmbed: boolean;
	padletTitle: string;
	padletIntro: string;
	padletEmbedUrl: string;
	padletDirectUrl: string;
	padletHeightPx: number;
	setlistTitle: string;
	setlistIntro: string;
	setlist: RpdSetlistItem[];
	recapSectionTitle: string;
	recapSectionIntro: string;
	recapVideos: RpdRecapVideo[];
	photoAlbums: RpdPhotoAlbum[];
	highlightPhotos: RpdHighlightPhoto[];
	contactPrompt: string;
};
