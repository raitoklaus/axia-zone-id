import type {
	BoothAreaNote,
	BoothAreaPhoto,
	BoothCurationStep,
	BoothFaqItem,
	BoothGuideConfig,
	BoothLogisticsItem,
	BoothPackageRow,
	BoothRuleGroup,
	BoothSlotEligibility,
	BoothSlotItem,
	BoothSlotMode,
	BoothSlotStatus,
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
		dp50: "Rp 75.000 (1 hari) / Rp 125.000 (2 hari)",
		tableSpec: "1/2 meja panjang (120 x 120 cm, berbagi), 2 kursi",
		freepass: "2 freepass",
		extras: "Tanpa taplak meja",
	},
	{
		name: "Circle Booth: Full Table",
		price1Day: "Rp 200.000",
		price2Days: "Rp 350.000",
		dp50: "Rp 100.000 (1 hari) / Rp 175.000 (2 hari)",
		tableSpec: "1 meja panjang penuh (240 x 120 cm), 4 kursi",
		freepass: "4 freepass",
		extras: "Tanpa taplak meja",
	},
	{
		name: "Community Booth",
		price1Day: "Gratis (opsi donasi)",
		price2Days: "Gratis (opsi donasi)",
		dp50: "Tanpa DP (opsi donasi sukarela)",
		tableSpec: "1 meja panjang penuh (240 x 120 cm), 4 kursi",
		freepass: "3 freepass (menyesuaikan hari hadir; prioritas 2 hari)",
		extras: "Tanpa taplak meja",
	},
];

const VALID_SLOT_MODES: readonly BoothSlotMode[] = ["full", "half"];
const VALID_SLOT_STATUSES: readonly BoothSlotStatus[] = [
	"available",
	"reserved",
	"filled",
];
const VALID_SLOT_ELIGIBILITIES: readonly BoothSlotEligibility[] = [
	"both",
	"circle",
	"community",
];

const normalizeSlotMode = (value: unknown): BoothSlotMode =>
	typeof value === "string" && VALID_SLOT_MODES.includes(value as BoothSlotMode)
		? (value as BoothSlotMode)
		: "full";

const normalizeSlotStatus = (value: unknown): BoothSlotStatus =>
	typeof value === "string" &&
	VALID_SLOT_STATUSES.includes(value as BoothSlotStatus)
		? (value as BoothSlotStatus)
		: "available";

const normalizeSlotEligibility = (value: unknown): BoothSlotEligibility =>
	typeof value === "string" &&
	VALID_SLOT_ELIGIBILITIES.includes(value as BoothSlotEligibility)
		? (value as BoothSlotEligibility)
		: "both";

const makeDefaultSlot = (
	code: string,
	zone: string,
	note: string,
	rainRisk: boolean,
	elevatedDeck: boolean,
	eligible: BoothSlotEligibility = "both",
): BoothSlotItem => ({
	code,
	zone,
	mode: "full",
	eligible,
	status: "available",
	occupant: "",
	halfAStatus: "available",
	halfAOccupant: "",
	halfBStatus: "available",
	halfBOccupant: "",
	note,
	rainRisk,
	elevatedDeck,
});

const defaultBoothSlots: BoothSlotItem[] = [
	makeDefaultSlot("A1", "Deretan A", "Elevated deck", true, true, "community"),
	makeDefaultSlot("A2", "Deretan A", "Elevated deck", true, true, "community"),
	makeDefaultSlot("A3", "Deretan A", "Elevated deck", true, true, "community"),
	makeDefaultSlot(
		"A4",
		"Deretan A",
		"Elevated deck, tepi belakang rawan kena hujan",
		true,
		true,
		"community",
	),
	makeDefaultSlot(
		"B1",
		"Deretan B",
		"Lantai datar, sudut bawah rawan kena hujan",
		true,
		false,
		"circle",
	),
	makeDefaultSlot("B2", "Deretan B", "Lantai datar", false, false, "circle"),
	makeDefaultSlot("B3", "Deretan B", "Lantai datar", false, false, "circle"),
	makeDefaultSlot("B4", "Deretan B", "Lantai datar", false, false, "circle"),
	makeDefaultSlot("B5", "Deretan B", "Lantai datar", false, false, "circle"),
	makeDefaultSlot(
		"X",
		"Ujung Belakang",
		"Area belakang dekat pintu",
		true,
		false,
		"community",
	),
];

const defaultLogisticsItems: BoothLogisticsItem[] = [
	{
		title: "Load-in, Setup & Check-in Freepass",
		summary: "Dikonfirmasi H-7 via WhatsApp",
		detail:
			"Jadwal pembukaan loading barang, meja registrasi penjaga booth, serta pembagian wristband/freepass akan diinformasikan langsung melalui WhatsApp panitia paling lambat H-7 acara.",
		icon: "material-symbols:schedule-outline-rounded",
	},
	{
		title: "Titip Barang 2 Hari & Keamanan Semalam",
		summary: "Dikonfirmasi H-7 via WhatsApp",
		detail:
			"Ketentuan penitipan display atau stok barang semalam bagi booth 2 hari akan dikonfirmasi H-7 via WhatsApp. Barang berharga dan uang tunai wajib tetap dibawa pulang setiap hari.",
		icon: "material-symbols:inventory-2-outline-rounded",
	},
	{
		title: "Tambahan Penjaga Booth",
		summary: "Tiket pengunjung Presale / OTS",
		detail:
			"Anggota tambahan di luar jatah freepass wajib membeli tiket pengunjung reguler (Presale atau OTS) melalui sistem tiket resmi acara.",
		icon: "material-symbols:badge-outline-rounded",
	},
	{
		title: "Parkir & Akses Drop-off Venue",
		summary: "Flat: Motor Rp 2.000 · Mobil Rp 5.000",
		detail:
			"Area parkir motor dan mobil tersedia di dalam kompleks Bhumi Kiwari dengan tarif flat sepanjang hari (motor Rp 2.000, mobil Rp 5.000). Akses drop-off barang akan diarahkan panitia di lokasi.",
		icon: "material-symbols:local-parking-rounded",
	},
	{
		title: "Makan & Minum Penjaga Booth",
		summary: "Tumbler pribadi diperbolehkan",
		detail:
			"Mengikuti tata tertib Bhumi Kiwari, dilarang membawa makanan dan minuman dari luar ke area venue kecuali botol minum pribadi (tumbler).",
		icon: "material-symbols:local-cafe-outline-rounded",
	},
];

const defaultFaqItems: BoothFaqItem[] = [
	{
		question: "Apakah Community Booth bisa ikut 1 hari saja atau wajib 2 hari?",
		answer:
			"Community Booth dapat memilih hadir 1 hari maupun 2 hari, namun panitia memprioritaskan komunitas yang hadir penuh 2 hari. Jatah 3 freepass menyesuaikan hari kehadiran.",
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

const defaultAreaPhotos: BoothAreaPhoto[] = [
	{
		image: "/assets/images/booth/2.5d-fanstage/foto-area-saung-b-1.webp",
		caption:
			"Tampak keseluruhan Saung B: lantai datar untuk area B dan elevated deck di pinggir kolam untuk area A.",
	},
	{
		image: "/assets/images/booth/2.5d-fanstage/foto-area-saung-b-2.webp",
		caption:
			"Beda tinggi elevated deck (kanan) dibanding lantai datar (kiri) terlihat dari arah depan.",
	},
	{
		image: "/assets/images/booth/2.5d-fanstage/foto-area-saung-b-3.webp",
		caption:
			"Sudut pandang dari atas elevated deck (deretan A) menghadap ke ujung belakang dan area kolam terbuka.",
	},
];

const normalizeAreaPhotos = (items: unknown): BoothAreaPhoto[] => {
	if (!Array.isArray(items)) return defaultAreaPhotos;
	return items
		.map((item): BoothAreaPhoto | null => {
			if (!item || typeof item !== "object") return null;
			const photo = item as Partial<BoothAreaPhoto>;
			const image = (photo.image || "").trim();
			if (!image) return null;
			return {
				image,
				caption: (photo.caption || "").trim(),
			};
		})
		.filter((p): p is BoothAreaPhoto => p !== null);
};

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
				dp50: (pkg.dp50 || "").trim() || "-",
				tableSpec: (pkg.tableSpec || "").trim() || "-",
				freepass: (pkg.freepass || "").trim() || "-",
				extras: (pkg.extras || "").trim() || "-",
			};
		})
		.filter((p): p is BoothPackageRow => p !== null);
	return parsed.length > 0 ? parsed : defaultPackages;
};

const normalizeBoothSlots = (items: unknown): BoothSlotItem[] => {
	if (!Array.isArray(items)) return defaultBoothSlots;
	const parsed = items
		.map((item): BoothSlotItem | null => {
			if (!item || typeof item !== "object") return null;
			const slot = item as Partial<BoothSlotItem>;
			const code = (slot.code || "").trim();
			if (!code) return null;
			return {
				code,
				zone: (slot.zone || "").trim() || "Saung B",
				mode: normalizeSlotMode(slot.mode),
				eligible: normalizeSlotEligibility(slot.eligible),
				status: normalizeSlotStatus(slot.status),
				occupant: (slot.occupant || "").trim(),
				halfAStatus: normalizeSlotStatus(slot.halfAStatus),
				halfAOccupant: (slot.halfAOccupant || "").trim(),
				halfBStatus: normalizeSlotStatus(slot.halfBStatus),
				halfBOccupant: (slot.halfBOccupant || "").trim(),
				note: (slot.note || "").trim(),
				rainRisk: Boolean(slot.rainRisk),
				elevatedDeck: Boolean(slot.elevatedDeck),
			};
		})
		.filter((s): s is BoothSlotItem => s !== null);
	return parsed.length > 0 ? parsed : defaultBoothSlots;
};

const normalizeLogisticsItems = (items: unknown): BoothLogisticsItem[] => {
	if (!Array.isArray(items)) return defaultLogisticsItems;
	const parsed = items
		.map((item): BoothLogisticsItem | null => {
			if (!item || typeof item !== "object") return null;
			const row = item as Partial<BoothLogisticsItem>;
			const title = (row.title || "").trim();
			const detail = (row.detail || "").trim();
			if (!title && !detail) return null;
			return {
				title: title || "Info Logistik",
				summary: (row.summary || "").trim(),
				detail,
				icon:
					(row.icon || "").trim() || "material-symbols:info-outline-rounded",
			};
		})
		.filter((l): l is BoothLogisticsItem => l !== null);
	return parsed.length > 0 ? parsed : defaultLogisticsItems;
};

const normalizeFaqItems = (items: unknown): BoothFaqItem[] => {
	if (!Array.isArray(items)) return defaultFaqItems;
	const parsed = items
		.map((item): BoothFaqItem | null => {
			if (!item || typeof item !== "object") return null;
			const faq = item as Partial<BoothFaqItem>;
			const question = (faq.question || "").trim();
			const answer = (faq.answer || "").trim();
			if (!question || !answer) return null;
			return { question, answer };
		})
		.filter((f): f is BoothFaqItem => f !== null);
	return parsed.length > 0 ? parsed : defaultFaqItems;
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
		(raw?.pageTitle || "").trim() || "Panduan Booth Circle & Komunitas",
	heroDescription:
		(raw?.heroDescription || "").trim() ||
		"Info pendaftaran, denah, harga, dan aturan Circle Booth & Community Booth.",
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
		"Area Rawan Kena Hujan (Arsir Merah)",
	rainWarningText:
		(raw?.rainWarningText || "").trim() ||
		"Bagian arsir merah rawan kena hujan kalau hujan deras.",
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
	areaPhotosTitle: (raw?.areaPhotosTitle || "").trim() || "Foto Area Saung B",
	areaPhotos: normalizeAreaPhotos(raw?.areaPhotos),
	slotStatusTitle: (raw?.slotStatusTitle || "").trim() || "Status Slot Saung B",
	slotStatusIntro:
		(raw?.slotStatusIntro || "").trim() ||
		"Setiap kode area mewakili 1 meja panjang. Deretan B diprioritaskan untuk Circle Booth, sedangkan Deretan A dan X untuk Community Booth agar alur pengunjung tetap rapi. Jika satu meja digunakan untuk Half Table, slotnya terbagi menjadi -A (kiri) dan -B (kanan).",
	slotStatusUpdatedLabel:
		(raw?.slotStatusUpdatedLabel || "").trim() ||
		"Diperbarui rutin oleh panitia",
	boothSlots: normalizeBoothSlots(raw?.boothSlots),
	packagesIntro:
		(raw?.packagesIntro || "").trim() ||
		"Meja yang digunakan adalah meja panjang food court Bhumi Kiwari ukuran 240 x 120 cm. Circle bisa memilih setengah meja (120 x 120 cm) atau meja penuh, sedangkan Komunitas mendapat satu meja penuh.",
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
		"Meja tanpa taplak. Listrik tersedia, tapi bawa colokan cabang / roll kabel sendiri.",
	wireframeIntro:
		(raw?.wireframeIntro || "").trim() ||
		"Perbandingan ruang meja dan posisi kursi Full Table dan Half Table.",
	deskPhotoImage: (raw?.deskPhotoImage || "").trim(),
	deskPhotoCaption: (raw?.deskPhotoCaption || "").trim(),
	deskPhotoImage2: (raw?.deskPhotoImage2 || "").trim(),
	deskPhotoCaption2: (raw?.deskPhotoCaption2 || "").trim(),
	fullTableWidthLabel: (raw?.fullTableWidthLabel || "").trim() || "240 cm",
	halfTableWidthLabel: (raw?.halfTableWidthLabel || "").trim() || "120 cm",
	tableDepthLabel: (raw?.tableDepthLabel || "").trim() || "120 cm",
	wireframeFootnote:
		(raw?.wireframeFootnote || "").trim() ||
		"Acuan ukuran meja panjang food court Bhumi Kiwari: 240 x 120 cm untuk Full Table, dan 120 x 120 cm per peserta untuk Half Table (-A kiri / -B kanan).",
	curationIntro:
		(raw?.curationIntro || "").trim() ||
		"Alur daftar sampai kunci slot jalan bertahap.",
	curationSteps: normalizeCurationSteps(raw?.curationSteps),
	logisticsTitle: (raw?.logisticsTitle || "").trim() || "Info Teknis Hari-H",
	logisticsIntro:
		(raw?.logisticsIntro || "").trim() ||
		"Catatan soal loading barang, titip barang semalam, parkir, dan aturan penjaga booth.",
	logisticsItems: normalizeLogisticsItems(raw?.logisticsItems),
	rulesIntro:
		(raw?.rulesIntro || "").trim() ||
		"Mengikuti etika art market lokal pada umumnya serta aturan venue.",
	ruleGroups: normalizeRuleGroups(raw?.ruleGroups),
	faqTitle: (raw?.faqTitle || "").trim() || "FAQ Booth",
	faqIntro:
		(raw?.faqIntro || "").trim() ||
		"Beberapa pertanyaan yang sering ditanyakan seputar paket, kode slot, dan teknis di lokasi.",
	faq: normalizeFaqItems(raw?.faq),
	registrationIntro:
		(raw?.registrationIntro || "").trim() ||
		"Tautan formulir di bawah terhubung langsung dengan halaman utama event.",
	circlePriceSummary:
		(raw?.circlePriceSummary || "").trim() ||
		"Half Table (Rp 150k / Rp 250k) · Full Table (Rp 200k / Rp 350k)",
	communityPriceSummary:
		(raw?.communityPriceSummary || "").trim() ||
		"Gratis (opsi donasi) · 1 Meja Penuh · 3 Freepass",
	circleFormUrlOverride: (raw?.circleFormUrlOverride || "").trim(),
	communityFormUrlOverride: (raw?.communityFormUrlOverride || "").trim(),
	contactPrompt:
		(raw?.contactPrompt || "").trim() ||
		"Masih ada pertanyaan seputar kurasi, slot, atau teknis booth? Hubungi panitia lewat kanal resmi di samping.",
	contactWhatsappUrl: (raw?.contactWhatsappUrl || "").trim(),
	contactWhatsappLabel:
		(raw?.contactWhatsappLabel || "").trim() || "WhatsApp Panitia Booth",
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
