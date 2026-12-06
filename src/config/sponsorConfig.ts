import profileSponsorSettings from "../data/settings/profile-sponsor.json";
import type { SponsorConfig } from "../types/sponsorConfig";

export const sponsorConfig: SponsorConfig = {
	title: profileSponsorSettings.sponsor.title,
	description: profileSponsorSettings.sponsor.description,
	usage: profileSponsorSettings.sponsor.usage,
	showSponsorsList: profileSponsorSettings.sponsor.showSponsorsList,
	showComment: profileSponsorSettings.sponsor.showComment,
	showButtonInPost: profileSponsorSettings.sponsor.showButtonInPost,
	methods: profileSponsorSettings.sponsor.methods ?? [],
	sponsors: profileSponsorSettings.sponsor.sponsors ?? [],
};
