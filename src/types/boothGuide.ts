export type BoothAreaNote = {
	title: string;
	description: string;
};

export type BoothPackageRow = {
	name: string;
	price1Day: string;
	price2Days: string;
	tableSpec: string;
	freepass: string;
	extras: string;
};

export type BoothCurationStep = {
	title: string;
	description: string;
};

export type BoothRuleGroup = {
	title: string;
	items: string[];
};

export type BoothGuideConfig = {
	editionSlug: string;
	pageTitle: string;
	heroDescription: string;
	boothLocationLabel: string;
	deadlineLabel: string;
	curationCadenceLabel: string;
	paymentSchemeLabel: string;
	paymentSubLabel: string;
	mapsIntro: string;
	boothMapTitle: string;
	boothMapImage: string;
	rainWarningTitle: string;
	rainWarningText: string;
	boothAreaNotes: BoothAreaNote[];
	fullVenueMapTitle: string;
	fullVenueMapDescription: string;
	fullVenueMapImage: string;
	fullVenueMapPdfUrl: string;
	packagesIntro: string;
	packages: BoothPackageRow[];
	communityDonationTitle: string;
	communityDonationText: string;
	tableElectricityTitle: string;
	tableElectricityText: string;
	wireframeIntro: string;
	deskPhotoImage: string;
	deskPhotoCaption: string;
	fullTableWidthLabel: string;
	halfTableWidthLabel: string;
	tableDepthLabel: string;
	wireframeFootnote: string;
	curationIntro: string;
	curationSteps: BoothCurationStep[];
	rulesIntro: string;
	ruleGroups: BoothRuleGroup[];
	registrationIntro: string;
	circlePriceSummary: string;
	communityPriceSummary: string;
	circleFormUrlOverride: string;
	communityFormUrlOverride: string;
	contactPrompt: string;
	recommendedFandomTitle: string;
	recommendedFandomIntro: string;
	recommendedFandomNote: string;
	recommendedFandomsOverride: string[];
};
