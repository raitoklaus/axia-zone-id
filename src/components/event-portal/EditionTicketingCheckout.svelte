<script lang="ts">
import { onMount } from "svelte";
import type { EditionTicketTier } from "@/types/eventPortal";
import type {
	OrderCartItem,
	OrderSubmitPayload,
	OrderSubmitResponse,
	PromoValidationResult,
	PublicTicketConfig,
	TicketCatalogItem,
	TicketCatalogResponse,
} from "@/types/ticketing";

interface Props {
	scriptUrl: string;
	eventTitle: string;
	dateRange: string;
	venueLine: string;
	htmLabel?: string;
	qrisImageUrl?: string;
	fallbackTiers?: EditionTicketTier[];
}

let {
	scriptUrl,
	eventTitle,
	dateRange,
	venueLine,
	htmLabel = "",
	qrisImageUrl = "",
	fallbackTiers = [],
}: Props = $props();

const MAX_RECEIPT_BYTES = 5 * 1024 * 1024;
const MAX_RAW_IMAGE_BYTES = 12 * 1024 * 1024;
const COMPRESS_THRESHOLD_BYTES = 350 * 1024;
const MAX_RECEIPT_DIMENSION = 1600;
const ALLOWED_MIME_TYPES = new Set([
	"image/jpeg",
	"image/png",
	"image/webp",
	"application/pdf",
]);

type CatalogMode = "loading" | "live" | "empty" | "fallback";

let mode = $state<CatalogMode>("loading");
let isRefreshing = $state<boolean>(false);
let fallbackReason = $state<string>("");
let remoteConfig = $state<PublicTicketConfig | null>(null);
let catalog = $state<TicketCatalogItem[]>([]);
let quantities = $state<Record<string, number>>({});

// Buyer fields
let buyerName = $state<string>("");
let buyerEmail = $state<string>("");
let buyerWhatsapp = $state<string>("");

// Field touch & error states
let touched = $state<{
	name: boolean;
	email: boolean;
	whatsapp: boolean;
}>({
	name: false,
	email: false,
	whatsapp: false,
});

let errors = $state<{
	cart: string;
	name: string;
	email: string;
	whatsapp: string;
	receipt: string;
}>({
	cart: "",
	name: "",
	email: "",
	whatsapp: "",
	receipt: "",
});

let liveAnnouncement = $state<string>("");

// Element refs for focus management and dialogs
let nameInputEl = $state<HTMLInputElement | null>(null);
let emailInputEl = $state<HTMLInputElement | null>(null);
let whatsappInputEl = $state<HTMLInputElement | null>(null);
let receiptInputEl = $state<HTMLInputElement | null>(null);
let catalogSectionEl = $state<HTMLElement | null>(null);
let fallbackDialogEl = $state<HTMLDialogElement | null>(null);
let confirmDialogEl = $state<HTMLDialogElement | null>(null);

// Promo state
let promoInput = $state<string>("");
let promoLoading = $state<boolean>(false);
let promoResult = $state<PromoValidationResult | null>(null);
let appliedPromoCode = $state<string>("");
let lastValidatedSubtotal = $state<number>(-1);

// QRIS image state
let qrisLoadError = $state<boolean>(false);
let qrisFallbackActive = $state<boolean>(false);

// Receipt file state
let receiptFileName = $state<string>("");
let receiptMimeType = $state<string>("");
let receiptFileSize = $state<number>(0);
let receiptBase64 = $state<string>("");
let receiptPreviewUrl = $state<string>("");
let isDraggingFile = $state<boolean>(false);
let isCompressingReceipt = $state<boolean>(false);
let receiptWasCompressed = $state<boolean>(false);

// Submit state
let checkoutIdempotencyKey = $state<string>(createIdempotencyKey());
let isSubmitting = $state<boolean>(false);
let submitError = $state<string>("");
let confirmedOrder = $state<OrderSubmitResponse | null>(null);
let confirmedBuyerSummary = $state<{
	name: string;
	email: string;
	whatsapp: string;
	itemsSummary: string;
} | null>(null);

// Copy feedback
let copiedNominal = $state<boolean>(false);
let copiedOrderId = $state<boolean>(false);

function createIdempotencyKey(): string {
	if (
		typeof crypto !== "undefined" &&
		typeof crypto.randomUUID === "function"
	) {
		return crypto.randomUUID();
	}
	return `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function formatIdr(amount: number): string {
	return new Intl.NumberFormat("id-ID", {
		style: "currency",
		currency: "IDR",
		maximumFractionDigits: 0,
	}).format(Math.max(0, Math.round(amount)));
}

function formatFileSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function normalizeWhatsapp(raw: string): string {
	const digits = raw.replace(/\D/g, "");
	if (!digits) return "";
	if (digits.startsWith("62")) return digits;
	if (digits.startsWith("0")) return `62${digits.slice(1)}`;
	if (digits.startsWith("8")) return `62${digits}`;
	return digits;
}

function formatWhatsappPreview(normalized: string): string {
	if (!normalized) return "";
	if (normalized.startsWith("62")) {
		return `+62 ${normalized.slice(2)}`;
	}
	return `+${normalized}`;
}

function getFallbackPerks(tierName: string): string[] {
	const target = tierName.trim().toLowerCase();
	const matched = fallbackTiers.find(
		(tier) => tier.name.trim().toLowerCase() === target,
	);
	return matched?.perks ?? [];
}

function getQuotaBadgeInfo(item: TicketCatalogItem): {
	label: string;
	tone: "soldout" | "low" | "available";
} {
	if (item.isSoldOut || item.remainingQuota <= 0) {
		return { label: "Habis Terjual", tone: "soldout" };
	}
	if (item.remainingQuota <= 10) {
		return { label: `Sisa ${item.remainingQuota} tiket`, tone: "low" };
	}
	return { label: `Tersedia: ${item.remainingQuota} kuota`, tone: "available" };
}

const cartItems = $derived<OrderCartItem[]>(
	catalog
		.filter((item) => (quantities[item.ticketId] ?? 0) > 0)
		.map((item) => {
			const qty = quantities[item.ticketId] ?? 0;
			return {
				ticketId: item.ticketId,
				name: item.name,
				price: item.price,
				quantity: qty,
				subtotal: item.price * qty,
			};
		}),
);

const totalTicketsSelected = $derived<number>(
	cartItems.reduce((sum, item) => sum + item.quantity, 0),
);

const cartSubtotal = $derived<number>(
	cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
);

const discountAmount = $derived<number>(
	promoResult?.valid && appliedPromoCode
		? Math.min(cartSubtotal, Math.max(0, promoResult.discountAmount || 0))
		: 0,
);

const totalPrice = $derived<number>(Math.max(0, cartSubtotal - discountAmount));

const normalizedWhatsapp = $derived<string>(normalizeWhatsapp(buyerWhatsapp));

const effectiveQrisUrl = $derived.by<string>(() => {
	if (qrisFallbackActive && qrisImageUrl) {
		return qrisImageUrl;
	}
	const remote = remoteConfig?.qrisImageUrl ?? "";
	if (remote) {
		if (remote.toLowerCase().includes("imgur.com") && qrisImageUrl) {
			return qrisImageUrl;
		}
		return remote;
	}
	return qrisImageUrl || "";
});

function handleQrisError(): void {
	if (
		!qrisFallbackActive &&
		qrisImageUrl &&
		effectiveQrisUrl !== qrisImageUrl
	) {
		qrisFallbackActive = true;
		return;
	}
	qrisLoadError = true;
}

// Auto-revalidate promo when cart subtotal changes
$effect(() => {
	const currentSubtotal = cartSubtotal;
	if (
		appliedPromoCode &&
		lastValidatedSubtotal !== -1 &&
		currentSubtotal !== lastValidatedSubtotal
	) {
		if (currentSubtotal <= 0) {
			promoResult = null;
			appliedPromoCode = "";
			lastValidatedSubtotal = -1;
		} else {
			void revalidatePromo(appliedPromoCode, currentSubtotal);
		}
	}
});

async function fetchCatalog(options?: { background?: boolean }): Promise<void> {
	const isBackground = Boolean(options?.background) || catalog.length > 0;
	if (isBackground) {
		isRefreshing = true;
	} else {
		mode = "loading";
		fallbackReason = "";
		qrisLoadError = false;
		qrisFallbackActive = false;
	}

	if (!scriptUrl?.trim()) {
		if (!isBackground || catalog.length === 0) {
			mode = "fallback";
			fallbackReason =
				"Endpoint pemesanan belum dikonfigurasi. Gunakan informasi tier di bawah ini.";
		}
		isRefreshing = false;
		return;
	}

	try {
		const separator = scriptUrl.includes("?") ? "&" : "?";
		const response = await fetch(
			`${scriptUrl}${separator}action=catalog&_t=${Date.now()}`,
			{
				method: "GET",
				headers: { Accept: "application/json, text/html;q=0.9" },
			},
		);

		const contentType = (
			response.headers.get("content-type") ?? ""
		).toLowerCase();
		const text = await response.text();

		if (contentType.includes("text/html") || text.trim().startsWith("<")) {
			if (!isBackground || catalog.length === 0) {
				mode = "fallback";
				fallbackReason =
					"Sistem pemesanan masih menggunakan form v1. Klik tombol di bawah untuk membuka form pemesanan.";
			}
			return;
		}

		const data = JSON.parse(text) as TicketCatalogResponse;
		if (!response.ok || !data.ok) {
			if (!isBackground || catalog.length === 0) {
				mode = "fallback";
				fallbackReason =
					data.message ||
					"Layanan katalog tiket sedang tidak merespons. Anda dapat menggunakan form alternatif.";
			}
			return;
		}

		remoteConfig = data.config ?? null;
		const items = Array.isArray(data.catalog) ? data.catalog : [];
		catalog = items;

		// Clamp existing quantities to updated remainingQuota
		const nextQuantities: Record<string, number> = {};
		for (const item of items) {
			const prev = quantities[item.ticketId] ?? 0;
			const maxAllowed = item.isSoldOut ? 0 : Math.max(0, item.remainingQuota);
			if (prev > 0 && maxAllowed > 0) {
				nextQuantities[item.ticketId] = Math.min(prev, maxAllowed);
			} else {
				nextQuantities[item.ticketId] = 0;
			}
		}
		quantities = nextQuantities;

		mode = items.length > 0 ? "live" : "empty";
	} catch {
		if (!isBackground || catalog.length === 0) {
			mode = "fallback";
			fallbackReason =
				"Gagal terhubung ke server kuota tiket. Periksa koneksi internet atau buka form pemesanan langsung.";
		}
	} finally {
		isRefreshing = false;
	}
}

onMount(() => {
	void fetchCatalog();
});

function updateQuantity(item: TicketCatalogItem, delta: number): void {
	const current = quantities[item.ticketId] ?? 0;
	const maxAllowed = item.isSoldOut ? 0 : Math.max(0, item.remainingQuota);
	const next = Math.max(0, Math.min(maxAllowed, current + delta));
	quantities = { ...quantities, [item.ticketId]: next };
	if (next !== current) {
		checkoutIdempotencyKey = createIdempotencyKey();
	}
	if (next > 0 && errors.cart) {
		errors.cart = "";
	}
}

function validateName(value: string): string {
	const trimmed = value.trim();
	if (!trimmed) return "Nama lengkap wajib diisi.";
	if (trimmed.length < 3) return "Nama lengkap minimal 3 karakter.";
	return "";
}

function validateEmail(value: string): string {
	const trimmed = value.trim();
	if (!trimmed) return "Alamat email wajib diisi.";
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
		return "Format email tidak valid. Contoh: nama@email.com";
	}
	return "";
}

function validateWhatsapp(raw: string): string {
	const normalized = normalizeWhatsapp(raw);
	if (!normalized) return "Nomor WhatsApp wajib diisi.";
	if (!/^628\d{7,13}$/.test(normalized)) {
		return "Gunakan nomor WhatsApp Indonesia yang valid (contoh: 81234567890).";
	}
	return "";
}

function handleFieldBlur(field: "name" | "email" | "whatsapp"): void {
	touched[field] = true;
	let message = "";
	if (field === "name") {
		message = validateName(buyerName);
		errors.name = message;
	} else if (field === "email") {
		message = validateEmail(buyerEmail);
		errors.email = message;
	} else {
		message = validateWhatsapp(buyerWhatsapp);
		errors.whatsapp = message;
	}
	if (message) {
		liveAnnouncement = message;
	}
}

function handleFieldInput(field: "name" | "email" | "whatsapp"): void {
	if (errors[field]) {
		errors[field] = "";
	}
}

async function revalidatePromo(code: string, subtotal: number): Promise<void> {
	if (!scriptUrl || !code || subtotal <= 0) return;
	promoLoading = true;
	try {
		const response = await fetch(scriptUrl, {
			method: "POST",
			headers: { "Content-Type": "text/plain;charset=utf-8" },
			body: JSON.stringify({
				action: "validatePromo",
				code,
				subtotal,
			}),
		});
		const data = (await response.json()) as PromoValidationResult;
		promoResult = data;
		lastValidatedSubtotal = subtotal;
		if (data.valid) {
			appliedPromoCode = data.code || code;
		} else {
			appliedPromoCode = "";
		}
	} catch {
		promoResult = {
			valid: false,
			discountAmount: 0,
			message: "Gagal memvalidasi ulang kode promo. Coba terapkan kembali.",
		};
	} finally {
		promoLoading = false;
	}
}

async function handleApplyPromo(): Promise<void> {
	const code = promoInput.trim().toUpperCase();
	if (!code) {
		promoResult = {
			valid: false,
			discountAmount: 0,
			message: "Masukkan kode promo terlebih dahulu.",
		};
		return;
	}
	if (cartSubtotal <= 0) {
		promoResult = {
			valid: false,
			discountAmount: 0,
			message: "Pilih minimal satu tiket sebelum menerapkan kode promo.",
		};
		return;
	}
	promoInput = code;
	checkoutIdempotencyKey = createIdempotencyKey();
	await revalidatePromo(code, cartSubtotal);
}

function handleRemovePromo(): void {
	promoInput = "";
	appliedPromoCode = "";
	promoResult = null;
	lastValidatedSubtotal = -1;
	checkoutIdempotencyKey = createIdempotencyKey();
}

function estimateBase64Bytes(base64: string): number {
	const clean = base64.replace(/=+$/, "");
	return Math.floor((clean.length * 3) / 4);
}

function readFileAsDataUrl(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result === "string" && reader.result) {
				resolve(reader.result);
			} else {
				reject(new Error("Empty file result"));
			}
		};
		reader.onerror = () => reject(new Error("File read error"));
		reader.readAsDataURL(file);
	});
}

function compressImageDataUrl(
	dataUrl: string,
): Promise<{ dataUrl: string; byteLength: number } | null> {
	return new Promise((resolve) => {
		const img = new Image();
		img.onload = () => {
			try {
				const maxSide = Math.max(img.width, img.height);
				const scale =
					maxSide > MAX_RECEIPT_DIMENSION ? MAX_RECEIPT_DIMENSION / maxSide : 1;
				const targetWidth = Math.max(1, Math.round(img.width * scale));
				const targetHeight = Math.max(1, Math.round(img.height * scale));
				const canvas = document.createElement("canvas");
				canvas.width = targetWidth;
				canvas.height = targetHeight;
				const ctx = canvas.getContext("2d");
				if (!ctx) {
					resolve(null);
					return;
				}
				ctx.fillStyle = "#ffffff";
				ctx.fillRect(0, 0, targetWidth, targetHeight);
				ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
				const compressedUrl = canvas.toDataURL("image/jpeg", 0.84);
				const commaIndex = compressedUrl.indexOf(",");
				const b64 =
					commaIndex >= 0 ? compressedUrl.slice(commaIndex + 1) : compressedUrl;
				resolve({
					dataUrl: compressedUrl,
					byteLength: estimateBase64Bytes(b64),
				});
			} catch {
				resolve(null);
			}
		};
		img.onerror = () => resolve(null);
		img.src = dataUrl;
	});
}

async function processReceiptFile(
	file: File | null | undefined,
): Promise<void> {
	if (!file) return;
	errors.receipt = "";

	if (!ALLOWED_MIME_TYPES.has(file.type)) {
		errors.receipt =
			"Format file tidak didukung. Gunakan JPG, PNG, WEBP, atau PDF.";
		liveAnnouncement = errors.receipt;
		return;
	}

	const isImage = file.type.startsWith("image/");
	if (isImage && file.size > MAX_RAW_IMAGE_BYTES) {
		errors.receipt = "Ukuran gambar mentah melebihi batas maksimal 12 MB.";
		liveAnnouncement = errors.receipt;
		return;
	}
	if (!isImage && file.size > MAX_RECEIPT_BYTES) {
		errors.receipt = "Ukuran file PDF melebihi batas maksimal 5 MB.";
		liveAnnouncement = errors.receipt;
		return;
	}

	isCompressingReceipt = isImage && file.size > COMPRESS_THRESHOLD_BYTES;
	try {
		const rawDataUrl = await readFileAsDataUrl(file);
		let finalDataUrl = rawDataUrl;
		let finalMimeType = file.type;
		let finalFileName = file.name;
		let finalSize = file.size;
		let wasCompressed = false;

		if (isImage && file.size > COMPRESS_THRESHOLD_BYTES) {
			const compressed = await compressImageDataUrl(rawDataUrl);
			if (compressed && compressed.byteLength < file.size) {
				finalDataUrl = compressed.dataUrl;
				finalMimeType = "image/jpeg";
				finalFileName = /\.(png|webp|jpe?g)$/i.test(file.name)
					? file.name.replace(/\.(png|webp|jpe?g)$/i, ".jpg")
					: `${file.name}.jpg`;
				finalSize = compressed.byteLength;
				wasCompressed = true;
			}
		}

		const commaIndex = finalDataUrl.indexOf(",");
		const base64Body =
			commaIndex >= 0 ? finalDataUrl.slice(commaIndex + 1) : finalDataUrl;
		const encodedBytes = estimateBase64Bytes(base64Body);

		if (encodedBytes > MAX_RECEIPT_BYTES) {
			errors.receipt =
				"Ukuran file setelah optimasi masih melebihi batas maksimal 5 MB.";
			liveAnnouncement = errors.receipt;
			return;
		}

		receiptBase64 = base64Body;
		receiptFileName = finalFileName;
		receiptMimeType = finalMimeType;
		receiptFileSize = finalSize;
		receiptPreviewUrl = isImage ? finalDataUrl : "";
		receiptWasCompressed = wasCompressed;
		checkoutIdempotencyKey = createIdempotencyKey();
		errors.receipt = "";
	} catch {
		errors.receipt = "Terjadi kesalahan saat membaca file bukti pembayaran.";
		liveAnnouncement = errors.receipt;
	} finally {
		isCompressingReceipt = false;
	}
}

function handleFileInputChange(event: Event): void {
	const target = event.currentTarget as HTMLInputElement;
	void processReceiptFile(target.files?.[0]);
}

function handleFileDrop(event: DragEvent): void {
	event.preventDefault();
	isDraggingFile = false;
	void processReceiptFile(event.dataTransfer?.files?.[0]);
}

function clearReceipt(): void {
	receiptFileName = "";
	receiptMimeType = "";
	receiptFileSize = 0;
	receiptBase64 = "";
	receiptPreviewUrl = "";
	receiptWasCompressed = false;
	errors.receipt = "";
	checkoutIdempotencyKey = createIdempotencyKey();
	if (receiptInputEl) {
		receiptInputEl.value = "";
	}
}

async function copyText(
	text: string,
	target: "nominal" | "orderId",
): Promise<void> {
	if (!text || typeof navigator === "undefined" || !navigator.clipboard) return;
	try {
		await navigator.clipboard.writeText(text);
		if (target === "nominal") {
			copiedNominal = true;
			setTimeout(() => {
				copiedNominal = false;
			}, 2000);
		} else {
			copiedOrderId = true;
			setTimeout(() => {
				copiedOrderId = false;
			}, 2000);
		}
	} catch {
		// Clipboard write failed silently
	}
}

async function handleSubmit(event: SubmitEvent): Promise<void> {
	event.preventDefault();
	submitError = "";

	const cartErr =
		cartItems.length === 0 ? "Pilih minimal 1 tiket terlebih dahulu." : "";
	const nameErr = validateName(buyerName);
	const emailErr = validateEmail(buyerEmail);
	const whatsappErr = validateWhatsapp(buyerWhatsapp);
	const receiptErr = !receiptBase64
		? "Unggah bukti transfer / QRIS terlebih dahulu."
		: "";

	touched = { name: true, email: true, whatsapp: true };
	errors = {
		cart: cartErr,
		name: nameErr,
		email: emailErr,
		whatsapp: whatsappErr,
		receipt: receiptErr,
	};

	if (cartErr || nameErr || emailErr || whatsappErr || receiptErr) {
		if (cartErr) {
			catalogSectionEl?.scrollIntoView({ behavior: "smooth", block: "center" });
			liveAnnouncement = cartErr;
		} else if (nameErr) {
			nameInputEl?.focus();
			liveAnnouncement = nameErr;
		} else if (emailErr) {
			emailInputEl?.focus();
			liveAnnouncement = emailErr;
		} else if (whatsappErr) {
			whatsappInputEl?.focus();
			liveAnnouncement = whatsappErr;
		} else if (receiptErr) {
			receiptInputEl?.focus();
			liveAnnouncement = receiptErr;
		}
		return;
	}

	isSubmitting = true;

	const payload: OrderSubmitPayload = {
		name: buyerName.trim(),
		email: buyerEmail.trim(),
		whatsapp: normalizedWhatsapp,
		items: cartItems.map((item) => ({
			ticketId: item.ticketId,
			name: item.name,
			price: item.price,
			quantity: item.quantity,
			subtotal: item.price * item.quantity,
		})),
		redeemCode: appliedPromoCode,
		uniqueCode: 0,
		idempotencyKey: checkoutIdempotencyKey,
		receiptBase64,
		receiptFileName,
		receiptMimeType,
	};

	try {
		const response = await fetch(scriptUrl, {
			method: "POST",
			headers: { "Content-Type": "text/plain;charset=utf-8" },
			body: JSON.stringify({ action: "submitOrder", ...payload }),
		});

		const data = (await response.json()) as OrderSubmitResponse;
		if (!response.ok || !data.success) {
			submitError =
				data.message ||
				"Pemesanan gagal diproses. Periksa kembali data atau kuota tiket.";
			return;
		}

		const itemsSummary = cartItems
			.map((item) => `${item.name} x${item.quantity}`)
			.join(", ");

		const finalTotal = data.totalPrice ?? totalPrice;

		confirmedOrder = {
			...data,
			totalPrice: finalTotal,
		};
		confirmedBuyerSummary = {
			name: buyerName.trim(),
			email: buyerEmail.trim(),
			whatsapp: formatWhatsappPreview(normalizedWhatsapp),
			itemsSummary,
		};

		confirmDialogEl?.showModal();
	} catch {
		submitError =
			"Gagal mengirim pesanan karena gangguan jaringan. Silakan coba lagi.";
	} finally {
		isSubmitting = false;
	}
}

function resetAfterOrder(): void {
	confirmedOrder = null;
	confirmedBuyerSummary = null;
	if (confirmDialogEl?.open) {
		confirmDialogEl.close();
	}
	quantities = {};
	buyerName = "";
	buyerEmail = "";
	buyerWhatsapp = "";
	touched = { name: false, email: false, whatsapp: false };
	errors = { cart: "", name: "", email: "", whatsapp: "", receipt: "" };
	handleRemovePromo();
	clearReceipt();
	checkoutIdempotencyKey = createIdempotencyKey();
	submitError = "";
	void fetchCatalog({ background: true });
	catalogSectionEl?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function handleConfirmDialogClose(): void {
	if (confirmedOrder) {
		resetAfterOrder();
	}
}
</script>

<div class="flex flex-col gap-6">
	<!-- Polite Screen Reader Live Region for Blur/Submit Validation -->
	<div class="sr-only" aria-live="polite">
		{liveAnnouncement}
	</div>

	{#if mode === "loading"}
		<div
			class="axia-sekai-card p-6 md:p-8"
			role="status"
			aria-live="polite"
		>
			<div class="flex items-center gap-3 mb-5">
				<span
					class="inline-block w-3 h-3 rounded-full bg-(--ep-accent) animate-pulse"
					aria-hidden="true"
				></span>
				<p class="m-0 text-sm md:text-base font-bold text-(--ep-ink) ep-heading-font">
					Memuat katalog dan kuota tiket terbaru...
				</p>
			</div>
			<div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-6">
				<div class="flex flex-col gap-4">
					<div class="h-32 rounded-xl bg-(--ep-surface-alt) border border-(--ep-border)"></div>
					<div class="h-32 rounded-xl bg-(--ep-surface-alt) border border-(--ep-border)"></div>
					<div class="h-44 rounded-xl bg-(--ep-surface-alt) border border-(--ep-border)"></div>
				</div>
				<div class="h-96 rounded-xl bg-(--ep-surface-alt) border border-(--ep-border)"></div>
			</div>
		</div>
	{:else if mode === "empty"}
		<div class="axia-sekai-card p-6 md:p-8 text-center flex flex-col items-center gap-4">
			<div class="axia-split-bar w-full max-w-md rounded-lg overflow-hidden">
				<span class="axia-split-date">TICKETING</span>
				<span class="axia-split-type" data-cat-tone="live">
					<span>{eventTitle}</span>
					<span>Standby</span>
				</span>
			</div>
			<p class="m-0 text-base font-bold text-(--ep-ink)">
				Belum ada kategori tiket yang dibuka saat ini.
			</p>
			<p class="m-0 text-sm text-(--ep-muted) max-w-md">
				{dateRange} · {venueLine}
			</p>
			<button
				type="button"
				onclick={() => void fetchCatalog()}
				class="ep-btn-outline"
			>
				Muat Ulang Kuota
			</button>
		</div>
	{:else if mode === "fallback"}
		<div class="flex flex-col gap-5">
			<div class="axia-sekai-card p-5 md:p-6 border-l-4 border-l-(--ep-accent)">
				<div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
					<div class="min-w-0">
						<p class="m-0 text-xs font-extrabold uppercase tracking-wider text-(--ep-accent-text) ep-heading-font">
							Mode Form Alternatif
						</p>
						<h3 class="mt-1 mb-1 text-lg font-extrabold text-(--ep-ink) ep-heading-font">
							{eventTitle}
						</h3>
						<p class="m-0 text-sm text-(--ep-muted)">
							{fallbackReason}
						</p>
						{#if htmLabel}
							<p class="mt-2 mb-0 text-xs font-bold text-(--ep-ink)">
								Info HTM: {htmLabel}
							</p>
						{/if}
					</div>
					<div class="flex flex-wrap gap-2.5 shrink-0">
						{#if scriptUrl}
							<button
								type="button"
								onclick={() => fallbackDialogEl?.showModal()}
								class="ep-btn-primary"
							>
								Buka Form Pemesanan Tiket
							</button>
						{/if}
						<button
							type="button"
							onclick={() => void fetchCatalog()}
							class="ep-btn-outline"
						>
							Muat Ulang Kuota
						</button>
					</div>
				</div>
			</div>

			{#if fallbackTiers.length > 0}
				<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
					{#each fallbackTiers as tier}
						<article class="axia-sekai-card flex flex-col">
							<div class="axia-split-bar">
								<span class="axia-split-date">{tier.badge || "TIKET"}</span>
								<span class="axia-split-type" data-cat-tone="live">
									<span class="truncate">{tier.name}</span>
									<span>{tier.status.toUpperCase()}</span>
								</span>
							</div>
							<div class="p-5 flex-1 flex flex-col gap-3">
								<p class="m-0 text-xl font-extrabold text-(--ep-accent-text) ep-heading-font">
									{tier.price}
								</p>
								{#if tier.perks && tier.perks.length > 0}
									<ul class="m-0 pl-4 text-sm text-(--ep-muted) flex flex-col gap-1">
										{#each tier.perks as perk}
											<li>{perk}</li>
										{/each}
									</ul>
								{/if}
								{#if tier.note}
									<p class="m-0 text-xs text-(--ep-muted)">
										{tier.note}
									</p>
								{/if}
								{#if tier.buyUrl}
									<div class="mt-auto pt-2">
										<a
											href={tier.buyUrl}
											target="_blank"
											rel="noopener noreferrer"
											class="ep-btn-outline w-full text-center"
										>
											Buka Tautan Tiket
										</a>
									</div>
								{/if}
							</div>
						</article>
					{/each}
				</div>
			{/if}
		</div>
	{:else}
		<!-- Live JSON Checkout Workbench -->
		<form novalidate onsubmit={handleSubmit} class="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-6 items-start">
			<!-- Left Column: Ticket Catalog + Buyer Details + Promo -->
			<div class="flex flex-col gap-6 min-w-0">
				<!-- Step 1: Ticket Selection -->
				<section
					bind:this={catalogSectionEl}
					aria-labelledby="ep-checkout-tiers-heading"
					class="axia-sekai-card overflow-hidden"
				>
					<div class="axia-split-bar">
						<span class="axia-split-date">LANGKAH 1</span>
						<span class="axia-split-type" data-cat-tone="live">
							<span>Pilih Kategori Tiket</span>
							<span>{catalog.length} Kategori</span>
						</span>
					</div>

					<div class="p-4 sm:p-6 flex flex-col gap-4">
						<div class="flex flex-wrap items-center justify-between gap-2">
							<div>
								<h3 id="ep-checkout-tiers-heading" class="m-0 text-base sm:text-lg font-extrabold text-(--ep-ink) ep-heading-font">
									{remoteConfig?.eventName || eventTitle}
								</h3>
								<p class="mt-0.5 mb-0 text-xs sm:text-sm text-(--ep-muted)">
									{remoteConfig?.eventDateLocation || `${dateRange} · ${venueLine}`}
								</p>
							</div>
							<button
								type="button"
								onclick={() => void fetchCatalog({ background: true })}
								disabled={isRefreshing}
								class="ep-btn-outline text-xs py-1.5 px-3"
							>
								{isRefreshing ? "Memperbarui..." : "Muat Ulang Kuota"}
							</button>
						</div>

						{#if errors.cart}
							<div
								role="alert"
								class="px-3.5 py-2.5 rounded-lg border border-red-600/40 bg-red-500/10 text-sm font-semibold text-red-700 dark:text-red-300"
							>
								{errors.cart}
							</div>
						{/if}

						<div class="flex flex-col gap-3">
							{#each catalog as item (item.ticketId)}
								{@const qty = quantities[item.ticketId] ?? 0}
								{@const quotaBadge = getQuotaBadgeInfo(item)}
								{@const perks = getFallbackPerks(item.name)}
								{@const soldOut = item.isSoldOut || item.remainingQuota <= 0}
								<div
									class="rounded-xl border p-4 transition-colors"
									class:border-(--ep-accent)={qty > 0}
									class:bg-(--ep-surface-alt)={qty > 0}
									class:border-(--ep-border)={qty === 0}
									class:opacity-75={soldOut}
								>
									<div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
										<div class="min-w-0 flex-1">
											<div class="flex flex-wrap items-center gap-2">
												<h4 class="m-0 text-base font-extrabold text-(--ep-ink) ep-heading-font">
													{item.name}
												</h4>
												{#if item.labelBadge}
													<span class="px-2 py-0.5 rounded text-xs font-bold bg-(--axia-slate) text-white ep-heading-font">
														{item.labelBadge}
													</span>
												{/if}
												<span
													class="px-2 py-0.5 rounded text-xs font-bold"
													class:ep-quota-soldout={quotaBadge.tone === "soldout"}
													class:ep-quota-low={quotaBadge.tone === "low"}
													class:ep-quota-ok={quotaBadge.tone === "available"}
												>
													{quotaBadge.label}
												</span>
											</div>

											<p class="mt-1.5 mb-0 text-base font-extrabold text-(--ep-accent-text) ep-heading-font">
												{formatIdr(item.price)}
											</p>

											{#if item.description}
												<p class="mt-1.5 mb-0 text-sm text-(--ep-muted)">
													{item.description}
												</p>
											{/if}

											{#if perks.length > 0}
												<ul class="mt-2 mb-0 pl-4 text-xs sm:text-sm text-(--ep-muted) flex flex-col gap-0.5">
													{#each perks as perk}
														<li>{perk}</li>
													{/each}
												</ul>
											{/if}
										</div>

										<!-- Quantity Stepper (>= 44x44px touch targets, >= 6px gap) -->
										<div class="flex items-center gap-2 shrink-0 self-start sm:self-center">
											<button
												type="button"
												onclick={() => updateQuantity(item, -1)}
												disabled={qty <= 0}
												aria-label={`Kurangi jumlah tiket ${item.name}`}
												class="min-h-[44px] min-w-[44px] rounded-lg border ep-control-border bg-(--ep-surface) text-(--ep-ink) font-extrabold text-lg flex items-center justify-center disabled:opacity-40"
											>
												-
											</button>
											<span
												class="min-w-[2.25rem] text-center font-extrabold text-base text-(--ep-ink) ep-heading-font"
												aria-live="polite"
											>
												{qty}
											</span>
											<button
												type="button"
												onclick={() => updateQuantity(item, 1)}
												disabled={soldOut || qty >= item.remainingQuota}
												aria-label={`Tambah jumlah tiket ${item.name}`}
												class="min-h-[44px] min-w-[44px] rounded-lg border border-(--ep-accent) bg-(--ep-accent) text-(--ep-on-accent) font-extrabold text-lg flex items-center justify-center disabled:opacity-40"
											>
												+
											</button>
										</div>
									</div>
								</div>
							{/each}
						</div>
					</div>
				</section>

				<!-- Step 2: Buyer Data -->
				<section
					aria-labelledby="ep-checkout-buyer-heading"
					class="axia-sekai-card overflow-hidden"
				>
					<div class="axia-split-bar">
						<span class="axia-split-date">LANGKAH 2</span>
						<span class="axia-split-type" data-cat-tone="expo">
							<span>Data Pemesan & Pengiriman E-Ticket</span>
							<span>Wajib Diisi</span>
						</span>
					</div>

					<div class="p-4 sm:p-6 flex flex-col gap-4">
						<h3 id="ep-checkout-buyer-heading" class="sr-only">
							Data Pemesan
						</h3>

						<!-- Full Name -->
						<div class="flex flex-col gap-1">
							<label for="ep-buyer-name" class="text-sm font-bold text-(--ep-ink)">
								Nama Lengkap <span class="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
							</label>
							<p id="ep-buyer-name-hint" class="m-0 text-xs text-(--ep-muted)">
								Digunakan untuk verifikasi saat penukaran tiket di lokasi.
							</p>
							<input
								bind:this={nameInputEl}
								id="ep-buyer-name"
								type="text"
								autocomplete="name"
								required
								bind:value={buyerName}
								onblur={() => handleFieldBlur("name")}
								oninput={() => handleFieldInput("name")}
								placeholder="Nama sesuai KTP atau kartu pelajar"
								aria-invalid={errors.name ? "true" : "false"}
								aria-describedby={errors.name ? "ep-buyer-name-hint ep-buyer-name-error" : "ep-buyer-name-hint"}
								class="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg border bg-(--ep-surface-alt) text-(--ep-ink) text-base"
								class:border-red-600={Boolean(errors.name)}
								class:ep-control-border={!errors.name}
							/>
							{#if errors.name}
								<p id="ep-buyer-name-error" class="m-0 text-xs font-semibold text-red-700 dark:text-red-300">
									{errors.name}
								</p>
							{/if}
						</div>

						<!-- Email -->
						<div class="flex flex-col gap-1">
							<label for="ep-buyer-email" class="text-sm font-bold text-(--ep-ink)">
								Alamat Email <span class="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
							</label>
							<p id="ep-buyer-email-hint" class="m-0 text-xs text-(--ep-muted)">
								E-ticket PDF akan dikirim ke alamat email ini setelah pembayaran diverifikasi.
							</p>
							<input
								bind:this={emailInputEl}
								id="ep-buyer-email"
								type="email"
								autocomplete="email"
								inputmode="email"
								required
								bind:value={buyerEmail}
								onblur={() => handleFieldBlur("email")}
								oninput={() => handleFieldInput("email")}
								placeholder="nama@email.com"
								aria-invalid={errors.email ? "true" : "false"}
								aria-describedby={errors.email ? "ep-buyer-email-hint ep-buyer-email-error" : "ep-buyer-email-hint"}
								class="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg border bg-(--ep-surface-alt) text-(--ep-ink) text-base"
								class:border-red-600={Boolean(errors.email)}
								class:ep-control-border={!errors.email}
							/>
							{#if errors.email}
								<p id="ep-buyer-email-error" class="m-0 text-xs font-semibold text-red-700 dark:text-red-300">
									{errors.email}
								</p>
							{/if}
						</div>

						<!-- WhatsApp -->
						<div class="flex flex-col gap-1">
							<label for="ep-buyer-wa" class="text-sm font-bold text-(--ep-ink)">
								Nomor WhatsApp Aktif <span class="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
							</label>
							<p id="ep-buyer-wa-hint" class="m-0 text-xs text-(--ep-muted)">
								Format Indonesia: 08..., +628..., atau 8... akan otomatis dinormalisasi ke 628...
							</p>
							<input
								bind:this={whatsappInputEl}
								id="ep-buyer-wa"
								type="tel"
								inputmode="tel"
								autocomplete="tel"
								required
								bind:value={buyerWhatsapp}
								onblur={() => handleFieldBlur("whatsapp")}
								oninput={() => handleFieldInput("whatsapp")}
								placeholder="81234567890"
								aria-invalid={errors.whatsapp ? "true" : "false"}
								aria-describedby={errors.whatsapp ? "ep-buyer-wa-hint ep-buyer-wa-error" : "ep-buyer-wa-hint"}
								class="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg border bg-(--ep-surface-alt) text-(--ep-ink) text-base"
								class:border-red-600={Boolean(errors.whatsapp)}
								class:ep-control-border={!errors.whatsapp}
							/>
							{#if normalizedWhatsapp}
								<p class="m-0 text-xs font-semibold text-(--ep-accent-text)">
									Tersimpan sebagai: {formatWhatsappPreview(normalizedWhatsapp)}
								</p>
							{/if}
							{#if errors.whatsapp}
								<p id="ep-buyer-wa-error" class="m-0 text-xs font-semibold text-red-700 dark:text-red-300">
									{errors.whatsapp}
								</p>
							{/if}
						</div>
					</div>
				</section>

				<!-- Step 3: Promo Voucher -->
				<section
					aria-labelledby="ep-checkout-promo-heading"
					class="axia-sekai-card overflow-hidden"
				>
					<div class="axia-split-bar">
						<span class="axia-split-date">OPSIONAL</span>
						<span class="axia-split-type" data-cat-tone="anikura">
							<span>Kode Promo / Voucher</span>
							<span>{appliedPromoCode ? "Aktif" : "Tersedia"}</span>
						</span>
					</div>

					<div class="p-4 sm:p-6 flex flex-col gap-3">
						<h3 id="ep-checkout-promo-heading" class="sr-only">
							Kode Promo
						</h3>
						<label for="ep-promo-code" class="text-sm font-bold text-(--ep-ink)">
							Masukkan Kode Promo
						</label>
						<div class="flex flex-col sm:flex-row gap-2.5">
							<input
								id="ep-promo-code"
								type="text"
								autocorrect="off"
								autocapitalize="characters"
								spellcheck="false"
								bind:value={promoInput}
								placeholder="KODEPROMO"
								disabled={promoLoading}
								class="flex-1 min-w-0 min-h-[48px] px-3.5 py-2.5 rounded-lg border ep-control-border bg-(--ep-surface-alt) text-(--ep-ink) text-base uppercase tracking-wider font-bold"
							/>
							<div class="flex gap-2 shrink-0">
								<button
									type="button"
									onclick={() => void handleApplyPromo()}
									disabled={promoLoading}
									class="ep-btn-outline min-h-[48px] px-4"
								>
									{promoLoading ? "Memeriksa..." : "Terapkan Kode"}
								</button>
								{#if appliedPromoCode}
									<button
										type="button"
										onclick={handleRemovePromo}
										class="min-h-[48px] px-3.5 rounded-full border border-red-600/40 text-xs font-bold text-red-700 dark:text-red-300 hover:bg-red-500/10"
									>
										Hapus
									</button>
								{/if}
							</div>
						</div>

						{#if promoResult}
							<p
								role="status"
								class="m-0 text-xs sm:text-sm font-semibold"
								class:text-emerald-700={promoResult.valid}
								class:dark:text-emerald-300={promoResult.valid}
								class:text-red-700={!promoResult.valid}
								class:dark:text-red-300={!promoResult.valid}
							>
								{promoResult.message}
							</p>
						{/if}
					</div>
				</section>
			</div>

			<!-- Right Column: Sticky Payment Summary, QRIS & Receipt Upload -->
			<aside class="lg:sticky lg:top-24 flex flex-col gap-6 min-w-0">
				<section
					aria-labelledby="ep-checkout-summary-heading"
					class="axia-sekai-card overflow-hidden"
				>
					<div class="axia-split-bar">
						<span class="axia-split-date">RINGKASAN</span>
						<span class="axia-split-type" data-cat-tone="matsuri">
							<span>Pembayaran & Bukti QRIS</span>
							<span>{totalTicketsSelected} Tiket</span>
						</span>
					</div>

					<div class="p-4 sm:p-6 flex flex-col gap-5">
						<h3 id="ep-checkout-summary-heading" class="sr-only">
							Ringkasan Pembayaran
						</h3>

						<!-- Itemized Breakdown -->
						{#if cartItems.length === 0}
							<p class="m-0 text-sm text-(--ep-muted) py-3 border-b border-(--ep-border)">
								Belum ada tiket dipilih. Pilih jumlah tiket pada langkah 1.
							</p>
						{:else}
							<ul class="m-0 p-0 list-none flex flex-col gap-2 border-b border-(--ep-border) pb-3">
								{#each cartItems as item (item.ticketId)}
									<li class="flex items-center justify-between gap-3 text-sm">
										<span class="text-(--ep-ink) font-medium min-w-0 truncate">
											{item.name} x{item.quantity}
										</span>
										<span class="text-(--ep-ink) font-bold shrink-0">
											{formatIdr(item.price * item.quantity)}
										</span>
									</li>
								{/each}
							</ul>
						{/if}

						<div class="flex flex-col gap-2 text-sm">
							<div class="flex items-center justify-between gap-2">
								<span class="text-(--ep-muted)">Subtotal</span>
								<span class="font-bold text-(--ep-ink)">{formatIdr(cartSubtotal)}</span>
							</div>

							{#if discountAmount > 0}
								<div class="flex items-center justify-between gap-2 text-emerald-700 dark:text-emerald-300">
									<span>Diskon Promo ({appliedPromoCode})</span>
									<span class="font-bold">-{formatIdr(discountAmount)}</span>
								</div>
							{/if}

							<div class="pt-2 mt-1 border-t border-(--ep-border) flex flex-wrap items-center justify-between gap-2">
								<div>
									<span class="block text-xs font-bold uppercase tracking-wider text-(--ep-muted) ep-heading-font">
										Total Tagihan
									</span>
									<span class="text-xl sm:text-2xl font-extrabold text-(--ep-accent-text) ep-heading-font">
										{formatIdr(totalPrice)}
									</span>
								</div>
								{#if totalPrice > 0}
									<button
										type="button"
										onclick={() => void copyText(String(totalPrice), "nominal")}
										class="ep-btn-outline text-xs py-1.5 px-3"
									>
										{copiedNominal ? "Tersalin" : "Salin Nominal"}
									</button>
								{/if}
							</div>
						</div>

						<!-- QRIS Display Plate -->
						<div class="flex flex-col items-center gap-2.5 pt-2 border-t border-(--ep-border)">
							<p class="m-0 text-xs font-extrabold uppercase tracking-wider text-(--ep-muted) ep-heading-font">
								Scan QRIS Resmi Panitia
							</p>
							{#if effectiveQrisUrl && !qrisLoadError}
								<div class="ep-partner-plate p-3 inline-flex flex-col items-center gap-1.5">
									<img
										src={effectiveQrisUrl}
										alt={`QRIS Pembayaran ${eventTitle}`}
										width="224"
										height="224"
										loading="lazy"
										onerror={handleQrisError}
										class="w-56 h-56 object-contain rounded"
									/>
									<span class="text-xs font-bold text-slate-700">
										Transfer sesuai nominal total di atas
									</span>
								</div>
							{:else}
								<div class="w-full rounded-xl border border-(--ep-border) bg-(--ep-surface-alt) p-4 text-center text-xs sm:text-sm text-(--ep-muted)">
									Gambar QRIS belum tersedia atau gagal dimuat. Hubungi panitia melalui kanal resmi event jika membutuhkan kode QRIS.
								</div>
							{/if}
						</div>

						<!-- Receipt File Upload -->
						<div class="flex flex-col gap-2 pt-2 border-t border-(--ep-border)">
							<label for="ep-receipt-file" class="text-sm font-bold text-(--ep-ink)">
								Unggah Bukti Pembayaran <span class="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
							</label>
							<p id="ep-receipt-hint" class="m-0 text-xs text-(--ep-muted)">
								Format JPG, PNG, WEBP (maks. 12 MB, dioptimalkan otomatis ke maks. 5 MB) atau PDF (maks. 5 MB).
							</p>

							<input
								bind:this={receiptInputEl}
								id="ep-receipt-file"
								type="file"
								accept="image/jpeg,image/png,image/webp,application/pdf"
								onchange={handleFileInputChange}
								aria-invalid={errors.receipt ? "true" : "false"}
								aria-describedby={errors.receipt ? "ep-receipt-hint ep-receipt-error" : "ep-receipt-hint"}
								class="sr-only"
							/>

							{#if !receiptBase64}
								<div
									role="region"
									aria-label="Area unggah bukti pembayaran"
									ondragover={(e) => {
										e.preventDefault();
										isDraggingFile = true;
									}}
									ondragleave={() => {
										isDraggingFile = false;
									}}
									ondrop={handleFileDrop}
									class="rounded-xl border-2 border-dashed p-5 text-center transition-colors flex flex-col items-center gap-2.5"
									class:border-(--ep-accent)={isDraggingFile}
									class:bg-(--ep-surface-alt)={isDraggingFile}
									class:border-red-600={Boolean(errors.receipt) && !isDraggingFile}
									class:ep-control-border={!errors.receipt && !isDraggingFile}
								>
									<p class="m-0 text-xs sm:text-sm text-(--ep-muted)">
										Seret file ke sini atau pilih langsung dari perangkat Anda.
									</p>
									<button
										type="button"
										onclick={() => receiptInputEl?.click()}
										class="ep-btn-outline text-xs"
									>
										Pilih File Bukti
									</button>
								</div>
							{:else}
								<div class="rounded-xl border border-(--ep-border) bg-(--ep-surface-alt) p-3 flex items-center gap-3">
									{#if receiptPreviewUrl}
										<img
											src={receiptPreviewUrl}
											alt="Pratinjau bukti pembayaran"
											class="w-14 h-14 object-cover rounded-lg border border-(--ep-border) shrink-0"
										/>
									{:else}
										<div class="w-14 h-14 rounded-lg bg-(--axia-slate) text-white flex items-center justify-center text-xs font-extrabold ep-heading-font shrink-0">
											PDF
										</div>
									{/if}
									<div class="min-w-0 flex-1">
										<p class="m-0 text-xs sm:text-sm font-bold text-(--ep-ink) truncate">
											{receiptFileName}
										</p>
										<p class="m-0 text-xs text-(--ep-muted)">
											{formatFileSize(receiptFileSize)}{receiptWasCompressed ? " (Dioptimalkan)" : ""}
										</p>
									</div>
									<button
										type="button"
										onclick={clearReceipt}
										class="min-h-[44px] px-3 rounded-lg border border-red-600/40 text-xs font-bold text-red-700 dark:text-red-300 hover:bg-red-500/10 shrink-0"
									>
										Hapus Bukti
									</button>
								</div>
							{/if}

							{#if errors.receipt}
								<p id="ep-receipt-error" class="m-0 text-xs font-semibold text-red-700 dark:text-red-300">
									{errors.receipt}
								</p>
							{/if}
						</div>

						{#if submitError}
							<div
								role="alert"
								class="px-3.5 py-2.5 rounded-lg border border-red-600/40 bg-red-500/10 text-sm font-semibold text-red-700 dark:text-red-300"
							>
								{submitError}
							</div>
						{/if}

						<button
							type="submit"
							disabled={isSubmitting || isCompressingReceipt}
							class="ep-btn-primary w-full min-h-[48px] text-center"
						>
							{#if isCompressingReceipt}
								Mengoptimalkan Gambar...
							{:else if isSubmitting}
								Mengirim Pesanan...
							{:else if totalPrice > 0}
								Kirim Bukti Pembayaran ({formatIdr(totalPrice)})
							{:else}
								Kirim Bukti & Ajukan Pesanan
							{/if}
						</button>
					</div>
				</section>
			</aside>
		</form>
	{/if}
</div>

<!-- Native <dialog closedby="any"> for Legacy v1 HTML Form Fallback -->
<dialog
	bind:this={fallbackDialogEl}
	closedby="any"
	class="ep-dialog w-full max-w-[720px]"
	aria-labelledby="ep-fallback-dialog-title"
>
	<div class="flex items-center justify-between gap-3 px-4 py-3 border-b border-(--ep-border)">
		<h3 id="ep-fallback-dialog-title" class="m-0 text-base font-extrabold text-(--ep-ink) ep-heading-font truncate">
			Form Pemesanan Tiket: {eventTitle}
		</h3>
		<div class="flex items-center gap-2 shrink-0">
			{#if scriptUrl}
				<a
					href={scriptUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="ep-btn-outline text-xs py-1.5 px-3"
				>
					Buka di Tab Baru
				</a>
			{/if}
			<button
				type="button"
				onclick={() => fallbackDialogEl?.close()}
				aria-label="Tutup dialog form pemesanan"
				class="min-h-[44px] min-w-[44px] rounded-lg border ep-control-border bg-(--ep-surface-alt) text-(--ep-ink) font-bold text-sm"
			>
				Tutup
			</button>
		</div>
	</div>
	<div class="p-0 overflow-auto flex justify-center bg-white">
		{#if scriptUrl}
			<iframe
				src={scriptUrl}
				title={`Form Pemesanan Tiket ${eventTitle}`}
				width="680"
				height="760"
				class="w-full max-w-[680px] h-[72dvh] max-h-[760px] border-0"
			></iframe>
		{/if}
	</div>
</dialog>

<!-- Native <dialog closedby="any"> for Order Confirmation -->
<dialog
	bind:this={confirmDialogEl}
	closedby="any"
	onclose={handleConfirmDialogClose}
	class="ep-dialog w-full max-w-lg"
	aria-labelledby="ep-confirm-title"
>
	{#if confirmedOrder}
		<div class="axia-split-bar">
			<span class="axia-split-date">PESANAN DITERIMA</span>
			<span class="axia-split-type" data-cat-tone="live">
				<span>{eventTitle}</span>
				<span>Tersimpan</span>
			</span>
		</div>
		<div class="p-5 sm:p-6 flex flex-col gap-4">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<h3 id="ep-confirm-title" class="m-0 text-lg font-extrabold text-(--ep-ink) ep-heading-font">
					Bukti Pembayaran Terkirim
				</h3>
				<span class="px-2.5 py-1 rounded text-xs font-bold ep-status-pending">
					Menunggu Verifikasi Panitia
				</span>
			</div>

			{#if confirmedOrder.orderId}
				<div class="rounded-xl border border-(--ep-border) bg-(--ep-surface-alt) p-3.5 flex items-center justify-between gap-3">
					<div class="min-w-0">
						<span class="block text-xs font-bold uppercase tracking-wider text-(--ep-muted)">
							Order ID
						</span>
						<span class="text-base font-extrabold text-(--ep-accent-text) ep-heading-font break-all">
							{confirmedOrder.orderId}
						</span>
					</div>
					<button
						type="button"
						onclick={() => void copyText(confirmedOrder?.orderId || "", "orderId")}
						class="ep-btn-outline text-xs py-1.5 px-3 shrink-0"
					>
						{copiedOrderId ? "Tersalin" : "Salin ID"}
					</button>
				</div>
			{/if}

			{#if confirmedBuyerSummary}
				<div class="text-sm flex flex-col gap-1.5 border-y border-(--ep-border) py-3">
					<div class="flex justify-between gap-2">
						<span class="text-(--ep-muted)">Nama</span>
						<span class="font-bold text-(--ep-ink) text-right">{confirmedBuyerSummary.name}</span>
					</div>
					<div class="flex justify-between gap-2">
						<span class="text-(--ep-muted)">Email</span>
						<span class="font-bold text-(--ep-ink) text-right break-all">{confirmedBuyerSummary.email}</span>
					</div>
					<div class="flex justify-between gap-2">
						<span class="text-(--ep-muted)">WhatsApp</span>
						<span class="font-bold text-(--ep-ink) text-right">{confirmedBuyerSummary.whatsapp}</span>
					</div>
					<div class="flex justify-between gap-2">
						<span class="text-(--ep-muted)">Tiket</span>
						<span class="font-bold text-(--ep-ink) text-right">{confirmedBuyerSummary.itemsSummary}</span>
					</div>
					<div class="flex justify-between gap-2 pt-1">
						<span class="text-(--ep-muted)">Total Dibayar</span>
						<span class="font-extrabold text-(--ep-accent-text)">
							{formatIdr(confirmedOrder.totalPrice ?? 0)}
						</span>
					</div>
				</div>
			{/if}

			<p class="m-0 text-xs sm:text-sm text-(--ep-muted)">
				{confirmedOrder.message ||
					"Panitia akan memverifikasi bukti pembayaran Anda dan mengirimkan e-ticket ke email terdaftar. Simpan Order ID sebagai bukti pemesanan Anda."}
			</p>

			<button
				type="button"
				onclick={resetAfterOrder}
				class="ep-btn-primary w-full"
			>
				Selesai & Tutup
			</button>
		</div>
	{/if}
</dialog>

<style>
	.ep-control-border {
		border-color: #7c859e;
	}
	:global(:root.dark) .ep-control-border {
		border-color: #64748b;
	}

	.ep-quota-ok {
		background-color: #e6f5fd;
		color: #09589c;
	}
	.ep-quota-low {
		background-color: #fef3c7;
		color: #92400e;
	}
	.ep-quota-soldout {
		background-color: #fee2e2;
		color: #991b1b;
	}
	:global(:root.dark) .ep-quota-ok {
		background-color: rgba(24, 152, 242, 0.2);
		color: #bae6fd;
	}
	:global(:root.dark) .ep-quota-low {
		background-color: rgba(245, 158, 11, 0.2);
		color: #fde68a;
	}
	:global(:root.dark) .ep-quota-soldout {
		background-color: rgba(239, 68, 68, 0.22);
		color: #fecaca;
	}

	.ep-status-pending {
		background-color: #fef3c7;
		color: #92400e;
	}
	:global(:root.dark) .ep-status-pending {
		background-color: rgba(245, 158, 11, 0.22);
		color: #fde68a;
	}
</style>
