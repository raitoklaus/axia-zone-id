export type BoothAreaNote = {
	title: string;
	description: string;
};

export type BoothAreaPhoto = {
	image: string;
	caption: string;
};

export type BoothPackageRow = {
	name: string;
	price1Day: string;
	price2Days: string;
	dp50: string;
	tableSpec: string;
	freepass: string;
	extras: string;
};

export type BoothSlotMode = "full" | "half";

export type BoothSlotStatus = "available" | "reserved" | "filled";

export type BoothSlotEligibility = "both" | "circle" | "community";

export type BoothSlotItem = {
	code: string;
	zone: string;
	mode: BoothSlotMode;
	eligible: BoothSlotEligibility;
	status: BoothSlotStatus;
	occupant: string;
	halfAStatus: BoothSlotStatus;
	halfAOccupant: string;
	halfBStatus: BoothSlotStatus;
	halfBOccupant: string;
	note: string;
	rainRisk: boolean;
	elevatedDeck: boolean;
};

export type BoothLogisticsItem = {
	title: string;
	summary: string;
	detail: string;
	icon: string;
};

export type BoothFaqItem = {
	question: string;
	answer: string;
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
	areaPhotosTitle: string;
	areaPhotos: BoothAreaPhoto[];
	slotStatusTitle: string;
	slotStatusIntro: string;
	slotStatusUpdatedLabel: string;
	boothSlots: BoothSlotItem[];
	packagesIntro: string;
	packages: BoothPackageRow[];
	communityDonationTitle: string;
	communityDonationText: string;
	tableElectricityTitle: string;
	tableElectricityText: string;
	wireframeIntro: string;
	deskPhotoImage: string;
	deskPhotoCaption: string;
	deskPhotoImage2: string;
	deskPhotoCaption2: string;
	fullTableWidthLabel: string;
	halfTableWidthLabel: string;
	tableDepthLabel: string;
	wireframeFootnote: string;
	curationIntro: string;
	curationSteps: BoothCurationStep[];
	logisticsTitle: string;
	logisticsIntro: string;
	logisticsItems: BoothLogisticsItem[];
	rulesIntro: string;
	ruleGroups: BoothRuleGroup[];
	faqTitle: string;
	faqIntro: string;
	faq: BoothFaqItem[];
	registrationIntro: string;
	circlePriceSummary: string;
	communityPriceSummary: string;
	circleFormUrlOverride: string;
	communityFormUrlOverride: string;
	contactPrompt: string;
	contactWhatsappUrl: string;
	contactWhatsappLabel: string;
	recommendedFandomTitle: string;
	recommendedFandomIntro: string;
	recommendedFandomNote: string;
	recommendedFandomsOverride: string[];
};
