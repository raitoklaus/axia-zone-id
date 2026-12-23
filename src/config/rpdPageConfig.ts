import type { RpdPageConfig, RpdSetlistItem } from "@/types/rpdPage";
import rawRpdPageSettings from "../data/settings/rpd-page.json";

const raw = rawRpdPageSettings as Partial<RpdPageConfig>;

const defaultGuidelines: string[] = [
	"Utamakan lagu bertema 2.5D, Anisong, Vocaloid, Idol, dan ACG (lagu J-Pop atau fandom lain yang cocok dengan suasana acara tetap diperbolehkan).",
	"Tidak ada batas ketat jumlah request per orang, namun cantumkan judul lagu serta nama artis atau fandomnya dengan jelas.",
	"Cek papan Padlet terlebih dahulu agar tidak mengirim lagu yang sama berulang kali; cukup beri reaksi atau dukungan jika lagu sudah ada.",
	"Setlist final akan dikurasi oleh panitia bersama UtaOdo dan ditampilkan di halaman ini setelah proses kurasi selesai.",
];

const cleanStringList = (items: unknown, fallback: string[]): string[] => {
	if (!Array.isArray(items)) return fallback;
	return items
		.map((item) => (typeof item === "string" ? item.trim() : ""))
		.filter(Boolean);
};

const normalizeSetlist = (items: unknown): RpdSetlistItem[] => {
	if (!Array.isArray(items)) return [];
	return items
		.map((item): RpdSetlistItem | null => {
			if (!item || typeof item !== "object") return null;
			const row = item as Partial<RpdSetlistItem>;
			const title = (row.title || "").trim();
			if (!title) return null;
			return {
				title,
				artist: (row.artist || "").trim(),
				fandom: (row.fandom || "").trim(),
				youtubeUrl: (row.youtubeUrl || "").trim(),
				thumbnail: (row.thumbnail || "").trim(),
				note: (row.note || "").trim(),
			};
		})
		.filter((s): s is RpdSetlistItem => s !== null);
};

const rawHeight = Number(raw?.padletHeightPx);
const clampedHeight = Number.isFinite(rawHeight)
	? Math.min(1400, Math.max(360, Math.round(rawHeight)))
	: 608;

export const rpdPageConfig: RpdPageConfig = {
	editionSlug: (raw?.editionSlug || "").trim() || "2.5D-Fanstage",
	pageTitle: (raw?.pageTitle || "").trim() || "Random Play Dance (RPD) Request",
	heroDescription:
		(raw?.heroDescription || "").trim() ||
		"Kirim usulan lagu untuk sesi Random Play Dance (RPD) Day 2 pada 2.5D Fan Stage di Bhumi Kiwari, Bandung.",
	sessionDateLabel:
		(raw?.sessionDateLabel || "").trim() || "Day 2 · 31 Januari 2027",
	sessionTimeLabel:
		(raw?.sessionTimeLabel || "").trim() || "Jam sesi diumumkan di rundown",
	hostName: (raw?.hostName || "").trim() || "UtaOdo",
	hostInstagram: (raw?.hostInstagram || "").trim() || "@hayu.utaodo",
	requestStatusLabel:
		(raw?.requestStatusLabel || "").trim() || "Request Dibuka",
	requestStatusSubLabel:
		(raw?.requestStatusSubLabel || "").trim() ||
		"Setlist dikurasi panitia & UtaOdo",
	guidelinesTitle:
		(raw?.guidelinesTitle || "").trim() || "Panduan Request Lagu RPD",
	guidelinesIntro:
		(raw?.guidelinesIntro || "").trim() ||
		"Beberapa catatan singkat sebelum menambahkan lagu ke papan Padlet.",
	guidelines: cleanStringList(raw?.guidelines, defaultGuidelines),
	showPadletEmbed: raw?.showPadletEmbed !== false,
	padletTitle: (raw?.padletTitle || "").trim() || "Papan Request Lagu (Padlet)",
	padletIntro:
		(raw?.padletIntro || "").trim() ||
		"Tambahkan judul lagu, artis/fandom, atau link referensi langsung di papan Padlet di bawah ini.",
	padletEmbedUrl:
		(raw?.padletEmbedUrl || "").trim() ||
		"https://padlet.com/embed/s026nhqdc9ip1ve7i7do",
	padletDirectUrl:
		(raw?.padletDirectUrl || "").trim() ||
		"https://padlet.com/embed/s026nhqdc9ip1ve7i7do",
	padletHeightPx: clampedHeight,
	setlistTitle: (raw?.setlistTitle || "").trim() || "Setlist RPD",
	setlistIntro:
		(raw?.setlistIntro || "").trim() ||
		"Daftar lagu final hasil kurasi panitia dan UtaOdo untuk sesi Random Play Dance Day 2.",
	setlist: normalizeSetlist(raw?.setlist),
	contactPrompt:
		(raw?.contactPrompt || "").trim() ||
		"Ada pertanyaan seputar sesi Random Play Dance atau kurasi lagu? Hubungi UtaOdo atau panitia melalui Instagram resmi.",
};
