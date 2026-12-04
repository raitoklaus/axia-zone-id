import bannerSettings from "../data/settings/banner.json";
import type { AnnouncementConfig } from "../types/announcementConfig";

export const announcementConfig: AnnouncementConfig = {
	title: bannerSettings.announcement.title,
	content: bannerSettings.announcement.content,
	closable: bannerSettings.announcement.closable,
	link: {
		enable: bannerSettings.announcement.linkEnable,
		text: bannerSettings.announcement.linkText,
		url: bannerSettings.announcement.linkUrl,
		external: bannerSettings.announcement.linkExternal,
	},
};
