import profileSponsorSettings from "../data/settings/profile-sponsor.json";
import type { ProfileConfig } from "../types/profileConfig";

export const profileConfig: ProfileConfig = {
	avatar: profileSponsorSettings.profile.avatar,
	name: profileSponsorSettings.profile.name,
	bio: profileSponsorSettings.profile.bio,
	links: profileSponsorSettings.profile.links,
};
