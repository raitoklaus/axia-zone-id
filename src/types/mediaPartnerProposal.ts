export type MediaPartnerStatus = "OPEN" | "CLOSED";

export type MediaPartnerPackage = {
	id: string;
	name: string;
	badge: string;
	summary: string;
	visible: boolean;
	requirements: string[];
	obligations: string[];
	benefits: string[];
};

export type MediaPartnerCoverageRules = {
	allowed: string[];
	prohibited: string[];
};

export type MediaPartnerPressAsset = {
	label: string;
	description: string;
};

export type MediaPartnerFaqItem = {
	question: string;
	answer: string;
};

export type MediaPartnerProposalConfig = {
	editionSlug: string;
	status: MediaPartnerStatus;
	deadlineLabel: string;
	closedMessage: string;
	proposalTitle: string;
	heroSubtitle: string;
	keyVisualImage: string;
	googleFormUrl: string;
	pressKitUrl: string;
	pressKitAssets: MediaPartnerPressAsset[];
	factSheetOverride: string;
	day1Highlight: string;
	day2Highlight: string;
	parkingHighlight: string;
	packages: MediaPartnerPackage[];
	coverageRules: MediaPartnerCoverageRules;
	picChecklist: string[];
	faq: MediaPartnerFaqItem[];
};
