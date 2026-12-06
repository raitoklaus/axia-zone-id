export type PublicTicketConfig = {
	eventName: string;
	eventDateLocation: string;
	eventLogoUrl: string;
	qrisImageUrl: string;
};

export type TicketCatalogItem = {
	ticketId: string;
	name: string;
	labelBadge: string;
	description: string;
	price: number;
	totalQuota: number;
	soldCount: number;
	remainingQuota: number;
	isSoldOut: boolean;
};

export type TicketCatalogResponse = {
	ok: boolean;
	config?: PublicTicketConfig;
	catalog?: TicketCatalogItem[];
	message?: string;
};

export type PromoValidationResult = {
	ok?: boolean;
	valid: boolean;
	code?: string;
	discountType?: string;
	discountValue?: number;
	discountAmount: number;
	message: string;
};

export type OrderCartItem = {
	ticketId: string;
	name: string;
	price: number;
	quantity: number;
	subtotal?: number;
};

export type OrderSubmitPayload = {
	name: string;
	email: string;
	whatsapp: string;
	items: OrderCartItem[];
	redeemCode: string;
	uniqueCode: number;
	idempotencyKey?: string;
	receiptBase64: string;
	receiptFileName: string;
	receiptMimeType: string;
};

export type OrderSubmitResponse = {
	ok?: boolean;
	success: boolean;
	orderId?: string;
	subtotal?: number;
	discountAmount?: number;
	uniqueCode?: number;
	totalPrice?: number;
	status?: string;
	message: string;
};
