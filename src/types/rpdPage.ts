export type RpdSetlistItem = {
	title: string;
	artist: string;
	fandom: string;
	youtubeUrl: string;
	thumbnail: string;
	note: string;
};

export type RpdPageConfig = {
	editionSlug: string;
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
	contactPrompt: string;
};
