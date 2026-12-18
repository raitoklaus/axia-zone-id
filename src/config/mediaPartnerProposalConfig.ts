import type { CollectionEntry } from "astro:content";
import type {
	MediaPartnerFaqItem,
	MediaPartnerPackage,
	MediaPartnerPressAsset,
	MediaPartnerProposalConfig,
} from "@/types/mediaPartnerProposal";
import { formatEventDateRange } from "@/utils/wiki-utils";
import rawProposalSettings from "../data/settings/media-partner-proposal.json";

const raw = rawProposalSettings as Partial<MediaPartnerProposalConfig>;

const cleanStringList = (items: unknown, fallback: string[]): string[] => {
	if (!Array.isArray(items)) return fallback;
	const filtered = items
		.map((item) => (typeof item === "string" ? item.trim() : ""))
		.filter(Boolean);
	return filtered.length > 0 ? filtered : fallback;
};

const defaultPackages: MediaPartnerPackage[] = [
	{
		id: "media-partner",
		name: "Media Partner",
		badge: "Media & Pers",
		summary:
			"Untuk portal berita ACG, kanal konten jejepangan, fotografer event, dan media digital aktif.",
		visible: true,
		requirements: [
			"Minimal 10.000 reach/views dalam 30 hari terakhir.",
			"Kanal media sosial atau portal aktif minimal 3 bulan terakhir.",
		],
		obligations: [
			"Publikasi materi promosi pra-acara pada Feeds/Stories/Reels.",
			"Liputan on-site atau olah aset panitia + 1 post after-event maksimal H+7.",
		],
		benefits: [
			"3x 2-Day Free Pass untuk tim peliput terdaftar.",
			"Logo di poster, banner, dan LED panggung + collab/mention IG + MC adlibs.",
		],
	},
	{
		id: "community-partner",
		name: "Community Partner",
		badge: "Komunitas Hobi",
		summary:
			"Untuk komunitas fandom 2.5D, cosplay, dance cover, band, dan lingkaran hobi Bandung/Jawa Barat.",
		visible: true,
		requirements: [
			"Komunitas hobi aktif Bandung atau Jawa Barat dengan minimal 25 anggota.",
		],
		obligations: [
			"Membagikan update informasi acara & mendorong kehadiran minimal 10 peserta.",
		],
		benefits: [
			"2-3x 2-Day PIC Free Pass, logo, MC shoutouts, prioritas slot gathering/mini-booth, dan kode redeem diskon tiket komunitas.",
		],
	},
];

const defaultPressAssets: MediaPartnerPressAsset[] = [
	{
		label: "Logo Resmi 2.5D Fan Stage (PNG/WebP)",
		description:
			"Logo utama transparan untuk penempatan di poster, thumbnail, dan materi publikasi.",
	},
	{
		label: "Key Visual & Poster Promosi",
		description:
			"Aset key visual resolusi tinggi untuk kebutuhan Feeds, Stories, Reels, dan artikel berita.",
	},
];

const defaultFaq: MediaPartnerFaqItem[] = [
	{
		question: "Berapa lama proses kurasi setelah mengisi Google Form?",
		answer:
			"Tim panitia melakukan kurasi dalam 3-5 hari kerja dan menghubungi PIC melalui WhatsApp atau Email.",
	},
];

const normalizePackages = (items: unknown): MediaPartnerPackage[] => {
	if (!Array.isArray(items) || items.length === 0) return defaultPackages;
	const parsed = items
		.map((item, idx): MediaPartnerPackage | null => {
			if (!item || typeof item !== "object") return null;
			const pkg = item as Partial<MediaPartnerPackage>;
			const name = (pkg.name || "").trim();
			if (!name) return null;
			return {
				id:
					(pkg.id || "").trim() ||
					name
						.toLowerCase()
						.replace(/[^a-z0-9]+/g, "-")
						.replace(/^-|-$/g, "") ||
					`paket-${idx + 1}`,
				name,
				badge: (pkg.badge || "").trim(),
				summary: (pkg.summary || "").trim(),
				visible: pkg.visible !== false,
				requirements: cleanStringList(pkg.requirements, []),
				obligations: cleanStringList(pkg.obligations, []),
				benefits: cleanStringList(pkg.benefits, []),
			};
		})
		.filter((pkg): pkg is MediaPartnerPackage => pkg !== null);
	return parsed.length > 0 ? parsed : defaultPackages;
};

const normalizePressAssets = (items: unknown): MediaPartnerPressAsset[] => {
	if (!Array.isArray(items)) return defaultPressAssets;
	const parsed = items
		.map((item): MediaPartnerPressAsset | null => {
			if (!item || typeof item !== "object") return null;
			const asset = item as Partial<MediaPartnerPressAsset>;
			const label = (asset.label || "").trim();
			if (!label) return null;
			return {
				label,
				description: (asset.description || "").trim(),
			};
		})
		.filter((asset): asset is MediaPartnerPressAsset => asset !== null);
	return parsed.length > 0 ? parsed : defaultPressAssets;
};

const normalizeFaq = (items: unknown): MediaPartnerFaqItem[] => {
	if (!Array.isArray(items)) return defaultFaq;
	const parsed = items
		.map((item): MediaPartnerFaqItem | null => {
			if (!item || typeof item !== "object") return null;
			const entry = item as Partial<MediaPartnerFaqItem>;
			const question = (entry.question || "").trim();
			const answer = (entry.answer || "").trim();
			if (!question || !answer) return null;
			return { question, answer };
		})
		.filter((entry): entry is MediaPartnerFaqItem => entry !== null);
	return parsed.length > 0 ? parsed : defaultFaq;
};

export const mediaPartnerProposalConfig: MediaPartnerProposalConfig = {
	editionSlug: (raw?.editionSlug || "").trim() || "2.5D-Fanstage",
	status: raw?.status === "CLOSED" ? "CLOSED" : "OPEN",
	deadlineLabel: (raw?.deadlineLabel || "").trim() || "16 Januari 2027 (H-14)",
	closedMessage:
		(raw?.closedMessage || "").trim() ||
		"Pendaftaran Media Partner dan Community Partner untuk edisi ini telah ditutup. Terima kasih atas antusiasme rekan-rekan media dan komunitas.",
	proposalTitle:
		(raw?.proposalTitle || "").trim() || "Proposal Kemitraan Media & Komunitas",
	heroSubtitle:
		(raw?.heroSubtitle || "").trim() ||
		"Ajak audiens dan komunitasmu menjadi bagian dari perayaan panggung cover 2.5D dua hari di Bhumi Kiwari, Bandung.",
	keyVisualImage: (raw?.keyVisualImage || "").trim(),
	googleFormUrl: (raw?.googleFormUrl || "").trim(),
	pressKitUrl: (raw?.pressKitUrl || "").trim(),
	pressKitAssets: normalizePressAssets(raw?.pressKitAssets),
	factSheetOverride: (raw?.factSheetOverride || "").trim(),
	day1Highlight:
		(raw?.day1Highlight || "").trim() ||
		"Panggung cover fandom, band fandom, dan penampilan spesial Day 1.",
	day2Highlight:
		(raw?.day2Highlight || "").trim() ||
		"Panggung cover fandom, unit DJ/idol, serta sesi Random Play Dance Day 2.",
	parkingHighlight:
		(raw?.parkingHighlight || "").trim() || "Pasteur - parkir flat Rp 2.000",
	packages: normalizePackages(raw?.packages),
	coverageRules: {
		allowed: cleanStringList(raw?.coverageRules?.allowed, [
			"Mengambil foto dan video di area publik dan area panggung tanpa lampu flash.",
			"Mengajukan permintaan wawancara maksimal H-5 sebelum acara.",
		]),
		prohibited: cleanStringList(raw?.coverageRules?.prohibited, [
			"Menggunakan lampu flash di area panggung dan kompetisi.",
			"Memindahtangankan Media/PIC Pass (non-transferable).",
			"Memotong antrean atau memotret pengunjung yang menolak.",
			"Registrasi pers on-site tidak tersedia.",
		]),
	},
	picChecklist: cleanStringList(raw?.picChecklist, [
		"Tunjuk 1 orang PIC utama per media atau komunitas untuk mengisi Google Form.",
		"Siapkan logo resolusi tinggi dan bukti insight/jumlah anggota.",
	]),
	faq: normalizeFaq(raw?.faq),
};

export function buildAutoFactSheet(
	edition: CollectionEntry<"editions">,
	lineupCount: number,
	fandoms: string[],
	competitionNames: string[],
	proposal: MediaPartnerProposalConfig,
): string {
	const d = edition.data;
	const dateRange = formatEventDateRange(d.startDate, d.endDate);
	const timeLabel = d.time ? `${d.time} ${d.timezone}` : "10:00 - 21:00 WIB";
	const address = d.access.address
		? `${d.venue} (${d.access.address})`
		: `${d.venue}, ${d.city}`;
	const igHandle = (d.instagram || "").trim();
	const lines = [
		`FACT SHEET - ${d.title.toUpperCase()}`,
		`Tanggal: ${dateRange}`,
		`Jam Operasional: ${timeLabel}`,
		`Venue: ${address}`,
		`HTM: ${d.htm || "Lihat info tiket resmi"}`,
		`Penyelenggara: ${d.organizer || "Wibu Baleendah"}${igHandle ? ` (Instagram: ${igHandle})` : ""}`,
		`Program & Lineup: ${lineupCount} penampil lintas 2 hari, ${competitionNames.length > 0 ? competitionNames.join(" & ") : "Lomba Cover Sing & Cover Dance"}, Random Play Dance`,
		fandoms.length > 0 ? `Fandom Sorotan: ${fandoms.join(", ")}` : "",
		`Status Kemitraan: ${proposal.status} (Batas pengajuan: ${proposal.deadlineLabel})`,
		d.officialUrl ? `Portal Resmi: ${d.officialUrl}` : "",
	].filter(Boolean);
	return lines.join("\n");
}
