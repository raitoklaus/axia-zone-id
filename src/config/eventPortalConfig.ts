import type { EventPortalConfig } from "@/types/eventPortal";
import siteSettings from "../data/siteSettings.json";

const rawPortal = (siteSettings as { eventPortal?: Partial<EventPortalConfig> })
	.eventPortal;

export const eventPortalConfig: EventPortalConfig = {
	brandName: rawPortal?.brandName || "Axia Stage",
	brandSubtitle: rawPortal?.brandSubtitle || "Official Event Project Portal",
	tagline:
		rawPortal?.tagline ||
		"Perayaan musik anisong, panggung kreator, dan budaya ACG dari Bandung untuk komunitas Indonesia.",
	description:
		rawPortal?.description ||
		"Portal resmi proyek event utama dari Axia Zone ID. Jelajahi edisi terbaru beserta detail jadwal, lineup, tiket, denah venue, dan panduan acara.",
	logoImage: rawPortal?.logoImage || "/favicon/axia-192.png",
	mascotName: rawPortal?.mascotName || "Axia",
	mascotTitle: rawPortal?.mascotTitle || "Official Stage Navigator",
	mascotImage:
		rawPortal?.mascotImage ||
		"/gallery/axia-showcase/02-axia-keyvisual-prism.webp",
	mascotBio:
		rawPortal?.mascotBio ||
		"Axia menjadi pemandu utama setiap edisi panggung dan festival komunitas.",
	themeMode: rawPortal?.themeMode === "light" ? "light" : "dark",
	accentColor: rawPortal?.accentColor || "#38bdf8",
	secondaryColor: rawPortal?.secondaryColor || "#ff6b9d",
	featuredEditionSlug: rawPortal?.featuredEditionSlug || "",
	heroFallbackImage:
		rawPortal?.heroFallbackImage ||
		"/gallery/axia-wallpapers/01-desktop-stage-shards.webp",
	announcements: Array.isArray(rawPortal?.announcements)
		? rawPortal.announcements
		: [],
	socials: Array.isArray(rawPortal?.socials) ? rawPortal.socials : [],
	footerNote:
		rawPortal?.footerNote ||
		"Axia Stage Portal dikelola bersama Axia Zone ID, Wibu_Baleendah, dan Hayu UtaOdo.",
};
