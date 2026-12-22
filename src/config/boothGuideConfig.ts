import type {
	BoothAreaNote,
	BoothCurationStep,
	BoothGuideConfig,
	BoothPackageRow,
	BoothRuleGroup,
} from "@/types/boothGuide";
import rawBoothGuideSettings from "../data/settings/booth-guide.json";

const raw = rawBoothGuideSettings as Partial<BoothGuideConfig>;

const cleanStringList = (items: unknown, fallback: string[]): string[] => {
	if (!Array.isArray(items)) return fallback;
	const filtered = items
		.map((item) => (typeof item === "string" ? item.trim() : ""))
		.filter(Boolean);
	return filtered.length > 0 ? filtered : fallback;
};

const defaultAreaNotes: BoothAreaNote[] = [
	{
		title: "Catatan Booth A1 sampai A4 (Elevated Deck)",
		description:
			"Deretan Booth A berada di atas dek yang lebih tinggi dari lantai utama sehingga pengunjung mungkin terasa sedikit kurang nyaman saat mendekati meja.",
	},
];

const defaultPackages: BoothPackageRow[] = [
	{
		name: "Circle Booth: Half Table",
		price1Day: "Rp 150.000",
		price2Days: "Rp 250.000",
		tableSpec: "1/2 meja panjang (berbagi), 2 kursi",
		freepass: "2 freepass",
		extras: "Tanpa taplak meja",
	},
	{
		name: "Circle Booth: Full Table",
		price1Day: "Rp 200.000",
		price2Days: "Rp 350.000",
		tableSpec: "1 meja panjang penuh, 4 kursi",
		freepass: "4 freepass",
		extras: "Tanpa taplak meja",
	},
	{
		name: "Community Booth",
		price1Day: "Gratis (opsi donasi)",
		price2Days: "Gratis (opsi donasi)",
		tableSpec: "1 meja panjang penuh, 4 kursi",
		freepass: "3 freepass (2 hari)",
		extras: "Tanpa taplak meja",
	},
];

const defaultCurationSteps: BoothCurationStep[] = [
	{
		title: "Isi formulir pendaftaran (batas akhir 11 Januari 2027)",
		description:
			"Kirim data circle atau komunitas melalui tautan formulir resmi sebelum batas akhir.",
	},
];

const defaultRuleGroups: BoothRuleGroup[] = [
	{
		title: "Karya, Konten & Hak Cipta",
		items: [
			"Karya yang dijual atau dipamerkan wajib berupa karya orisinal atau fanmade buatan kreator sendiri.",
		],
	},
];

const normalizeAreaNotes = (items: unknown): BoothAreaNote[] => {
	if (!Array.isArray(items)) return defaultAreaNotes;
	const parsed = items
		.map((item): BoothAreaNote | null => {
			if (!item || typeof item !== "object") return null;
			const note = item as Partial<BoothAreaNote>;
			const title = (note.title || "").trim();
			const description = (note.description || "").trim();
			if (!title && !description) return null;
			return { title: title || "Catatan Area", description };
		})
		.filter((n): n is BoothAreaNote => n !== null);
	return parsed.length > 0 ? parsed : defaultAreaNotes;
};

const normalizePackages = (items: unknown): BoothPackageRow[] => {
	if (!Array.isArray(items)) return defaultPackages;
	const parsed = items
		.map((item): BoothPackageRow | null => {
			if (!item || typeof item !== "object") return null;
			const pkg = item as Partial<BoothPackageRow>;
			const name = (pkg.name || "").trim();
			if (!name) return null;
			return {
				name,
				price1Day: (pkg.price1Day || "").trim() || "-",
				price2Days: (pkg.price2Days || "").trim() || "-",
				tableSpec: (pkg.tableSpec || "").trim() || "-",
				freepass: (pkg.freepass || "").trim() || "-",
				extras: (pkg.extras || "").trim() || "-",
			};
		})
		.filter((p): p is BoothPackageRow => p !== null);
	return parsed.length > 0 ? parsed : defaultPackages;
};

const normalizeCurationSteps = (items: unknown): BoothCurationStep[] => {
	if (!Array.isArray(items)) return defaultCurationSteps;
	const parsed = items
		.map((item): BoothCurationStep | null => {
			if (!item || typeof item !== "object") return null;
			const step = item as Partial<BoothCurationStep>;
			const title = (step.title || "").trim();
			if (!title) return null;
			return {
				title,
				description: (step.description || "").trim(),
			};
		})
		.filter((s): s is BoothCurationStep => s !== null);
	return parsed.length > 0 ? parsed : defaultCurationSteps;
};

const normalizeRuleGroups = (items: unknown): BoothRuleGroup[] => {
	if (!Array.isArray(items)) return defaultRuleGroups;
	const parsed = items
		.map((item): BoothRuleGroup | null => {
			if (!item || typeof item !== "object") return null;
			const grp = item as Partial<BoothRuleGroup>;
			const title = (grp.title || "").trim();
			const ruleItems = cleanStringList(grp.items, []);
			if (!title || ruleItems.length === 0) return null;
			return { title, items: ruleItems };
		})
		.filter((g): g is BoothRuleGroup => g !== null);
	return parsed.length > 0 ? parsed : defaultRuleGroups;
};

export const boothGuideConfig: BoothGuideConfig = {
	editionSlug: (raw?.editionSlug || "").trim() || "2.5D-Fanstage",
	pageTitle:
		(raw?.pageTitle || "").trim() ||
		"Panduan & Ketentuan Booth Circle dan Komunitas",
	heroDescription:
		(raw?.heroDescription || "").trim() ||
		"Dokumen acuan resmi pendaftaran Circle Booth dan Community Booth.",
	boothLocationLabel:
		(raw?.boothLocationLabel || "").trim() || "Saung B, Bhumi Kiwari",
	deadlineLabel: (raw?.deadlineLabel || "").trim() || "11 Januari 2027",
	curationCadenceLabel:
		(raw?.curationCadenceLabel || "").trim() || "Kurasi tiap 7 hari",
	paymentSchemeLabel:
		(raw?.paymentSchemeLabel || "").trim() || "DP 50% setelah kurasi",
	paymentSubLabel:
		(raw?.paymentSubLabel || "").trim() || "Kunci area via WhatsApp",
	mapsIntro:
		(raw?.mapsIntro || "").trim() ||
		"Buka dropdown di bawah untuk melihat denah area booth dan denah venue.",
	boothMapTitle:
		(raw?.boothMapTitle || "").trim() || "Denah Area Booth (Saung B)",
	boothMapImage:
		(raw?.boothMapImage || "").trim() ||
		"/assets/images/booth/2.5d-fanstage/denah-saung-b.webp",
	rainWarningTitle:
		(raw?.rainWarningTitle || "").trim() ||
		"Peringatan Area Rawan Basah (Arsir Merah)",
	rainWarningText:
		(raw?.rainWarningText || "").trim() ||
		"Penanda garis arsir merah menunjukkan area yang berpotensi basah saat hujan deras.",
	boothAreaNotes: normalizeAreaNotes(raw?.boothAreaNotes),
	fullVenueMapTitle:
		(raw?.fullVenueMapTitle || "").trim() ||
		"Denah Keseluruhan Venue Bhumi Kiwari",
	fullVenueMapDescription:
		(raw?.fullVenueMapDescription || "").trim() ||
		"Tata letak keseluruhan kompleks Bhumi Kiwari.",
	fullVenueMapImage:
		(raw?.fullVenueMapImage || "").trim() ||
		"/assets/images/booth/2.5d-fanstage/denah-venue-bhumi-kiwari.webp",
	fullVenueMapPdfUrl:
		(raw?.fullVenueMapPdfUrl || "").trim() ||
		"/assets/images/booth/2.5d-fanstage/denah-venue-bhumi-kiwari.pdf",
	packagesIntro:
		(raw?.packagesIntro || "").trim() ||
		"Spesifikasi meja panjang food court kapasitas 4 orang.",
	packages: normalizePackages(raw?.packages),
	communityDonationTitle:
		(raw?.communityDonationTitle || "").trim() ||
		"Skema Donasi Sukarela Community Booth",
	communityDonationText:
		(raw?.communityDonationText || "").trim() ||
		"Community Booth tidak dikenakan biaya sewa meja.",
	tableElectricityTitle:
		(raw?.tableElectricityTitle || "").trim() || "Kondisi Meja & Akses Listrik",
	tableElectricityText:
		(raw?.tableElectricityText || "").trim() ||
		"Meja tanpa taplak, akses listrik tersedia dengan terminal listrik pribadi.",
	wireframeIntro:
		(raw?.wireframeIntro || "").trim() ||
		"Perbandingan ruang meja dan posisi kursi Full Table dan Half Table.",
	deskPhotoImage: (raw?.deskPhotoImage || "").trim(),
	deskPhotoCaption: (raw?.deskPhotoCaption || "").trim(),
	fullTableWidthLabel:
		(raw?.fullTableWidthLabel || "").trim() || "±120 cm (estimasi)",
	halfTableWidthLabel:
		(raw?.halfTableWidthLabel || "").trim() || "±60 cm (estimasi)",
	tableDepthLabel: (raw?.tableDepthLabel || "").trim() || "±70 cm (est.)",
	wireframeFootnote:
		(raw?.wireframeFootnote || "").trim() ||
		"Ilustrasi di atas merupakan sketsa skematis sementara.",
	curationIntro:
		(raw?.curationIntro || "").trim() ||
		"Proses seleksi dan penentuan lokasi booth berjalan bertahap.",
	curationSteps: normalizeCurationSteps(raw?.curationSteps),
	rulesIntro:
		(raw?.rulesIntro || "").trim() ||
		"Mengacu pada standar etika dan operasional art market serta ketentuan venue.",
	ruleGroups: normalizeRuleGroups(raw?.ruleGroups),
	registrationIntro:
		(raw?.registrationIntro || "").trim() ||
		"Tautan formulir terhubung dengan halaman utama event.",
	circlePriceSummary:
		(raw?.circlePriceSummary || "").trim() ||
		"Half Table (Rp 150k / Rp 250k) · Full Table (Rp 200k / Rp 350k)",
	communityPriceSummary:
		(raw?.communityPriceSummary || "").trim() ||
		"Gratis (opsi donasi sukarela) · 1 Meja Penuh · 3 Freepass (2 hari)",
	circleFormUrlOverride: (raw?.circleFormUrlOverride || "").trim(),
	communityFormUrlOverride: (raw?.communityFormUrlOverride || "").trim(),
	contactPrompt:
		(raw?.contactPrompt || "").trim() ||
		"Ada pertanyaan? Hubungi panitia melalui Instagram resmi penyelenggara.",
	recommendedFandomTitle:
		(raw?.recommendedFandomTitle || "").trim() ||
		"Fandom yang Direkomendasikan",
	recommendedFandomIntro:
		(raw?.recommendedFandomIntro || "").trim() ||
		"Daftar fandom utama yang menjadi sorotan pada acara ini.",
	recommendedFandomNote:
		(raw?.recommendedFandomNote || "").trim() ||
		"Karya orisinal maupun fandom 2.5D dan ACG lainnya tetap diperbolehkan sesuai ketentuan kurasi.",
	recommendedFandomsOverride: cleanStringList(
		raw?.recommendedFandomsOverride,
		[],
	),
};
