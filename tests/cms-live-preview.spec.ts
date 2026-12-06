import path from "node:path";
import {
	type BrowserContext,
	expect,
	type FrameLocator,
	type Page,
	test,
} from "@playwright/test";

const ALL_SHELLS = [
	"post",
	"event",
	"edition",
	"wiki",
	"performer",
	"dynamic",
	"project",
	"spec",
	"settings-home",
	"event-portal",
	"directory",
] as const;

type ShellName = (typeof ALL_SHELLS)[number];

const SCREENSHOT_DIR = process.env.AXIA_SCREENSHOT_DIR?.trim() || "";

function getJakartaOffsetDateYmd(offsetDays: number): string {
	const todayJakarta = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Jakarta",
	}).format(new Date());
	const [y = 2026, m = 12, d = 6] = todayJakarta
		.split("-")
		.map((part) => Number(part));
	const target = new Date(Date.UTC(y, m - 1, d + offsetDays));
	return target.toISOString().slice(0, 10);
}

async function installDeterministicEmbedStubs(
	context: BrowserContext,
): Promise<void> {
	const stubHtml =
		'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Embed Stub</title></head><body><p>Embed Ready</p></body></html>';

	for (const pattern of [
		"https://www.youtube-nocookie.com/embed/**",
		"https://www.youtube.com/embed/**",
		"https://www.google.com/maps/embed**",
		"https://www.openstreetmap.org/export/embed.html**",
	]) {
		await context.route(pattern, async (route) => {
			await route.fulfill({
				status: 200,
				contentType: "text/html; charset=utf-8",
				body: stubHtml,
			});
		});
	}

	await context.route("**/__e2e-shell-host/", async (route) => {
		await route.fulfill({
			status: 200,
			contentType: "text/html; charset=utf-8",
			body: [
				"<!doctype html>",
				'<html lang="en">',
				'<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
				"<title>Preview Host</title>",
				"<style>html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden}#shell-frame{width:100vw;height:100vh;border:0;display:block}</style>",
				"</head>",
				"<body>",
				"<script>",
				"window.__readyMessages = [];",
				"window.__focusMessages = [];",
				"window.addEventListener('message', (ev) => {",
				"  if (ev.origin !== window.location.origin) return;",
				"  const d = ev.data;",
				"  if (!d || typeof d !== 'object') return;",
				"  if (d.type === 'axia:preview:ready') window.__readyMessages.push(d);",
				"  if (d.type === 'axia:preview:focus-field') window.__focusMessages.push(d);",
				"});",
				"window.__mountShell = (src) => {",
				"  window.__readyMessages = [];",
				"  window.__focusMessages = [];",
				"  let f = document.getElementById('shell-frame');",
				"  if (f) f.remove();",
				"  f = document.createElement('iframe');",
				"  f.id = 'shell-frame';",
				"  f.title = 'Preview Shell Frame';",
				"  f.width = String(window.innerWidth);",
				"  f.height = String(window.innerHeight);",
				"  f.src = src;",
				"  document.body.appendChild(f);",
				"};",
				"window.__sendPreviewUpdate = (payload) => {",
				"  const f = document.getElementById('shell-frame');",
				"  if (f && f.contentWindow) {",
				"    f.contentWindow.postMessage(payload, window.location.origin);",
				"  }",
				"};",
				"</script>",
				"</body></html>",
			].join(""),
		});
	});
}

function trackPageErrors(page: Page): string[] {
	const errors: string[] = [];
	page.on("pageerror", (err) => {
		errors.push(`pageerror: ${err.message}`);
	});
	page.on("console", (msg) => {
		if (msg.type() === "error") {
			errors.push(`console.error: ${msg.text()}`);
		}
	});
	return errors;
}

async function mountShellInHost(
	page: Page,
	shell: ShellName,
	bootTheme: "light" | "dark" = "light",
): Promise<FrameLocator> {
	if (!page.url().endsWith("/__e2e-shell-host/")) {
		await page.goto("/__e2e-shell-host/");
	}
	await page.evaluate(
		({ s, t }) => {
			const w = window as unknown as {
				__mountShell: (src: string) => void;
			};
			w.__mountShell(`/admin-preview/${s}/?theme=${t}`);
		},
		{ s: shell, t: bootTheme },
	);
	await expect
		.poll(async () => {
			return page.evaluate(() => {
				const w = window as unknown as {
					__readyMessages: Array<{ shell: string }>;
				};
				return w.__readyMessages.map((m) => m.shell);
			});
		})
		.toContain(shell);
	return page.frameLocator("#shell-frame");
}

async function sendShellUpdate(
	page: Page,
	payload: {
		requestId: number;
		collection: string;
		fileName?: string;
		slug?: string;
		theme: "light" | "dark";
		hue?: number;
		inspectMode?: boolean;
		data: Record<string, unknown>;
		renderedBodyHtml?: string;
		assetUrls?: Record<string, string>;
	},
): Promise<void> {
	await page.evaluate((msg) => {
		const w = window as unknown as {
			__sendPreviewUpdate: (p: Record<string, unknown>) => void;
		};
		w.__sendPreviewUpdate({
			type: "axia:preview:update",
			requestId: msg.requestId,
			collection: msg.collection,
			fileName: msg.fileName ?? "",
			slug: msg.slug ?? "",
			theme: msg.theme,
			hue: msg.hue ?? 244,
			inspectMode: msg.inspectMode ?? false,
			data: msg.data,
			renderedBodyHtml: msg.renderedBodyHtml ?? "",
			assetUrls: msg.assetUrls ?? {},
		});
	}, payload);
}

test("context.json and all 11 /admin-preview/* shells boot cleanly with zero gates, noindex, and zero horizontal overflow across Desktop, Tablet, and Mobile in Light and Dark themes", async ({
	browser,
	request,
}) => {
	const res = await request.get("/admin-preview/context.json");
	expect(res.status()).toBe(200);
	expect(res.headers()["content-type"]).toContain("application/json");
	const ctxJson = (await res.json()) as {
		generatedAt: string;
		bundledIconSets: string[];
		assetMap: Record<string, string>;
		performers: Record<string, { name: string; href: string }>;
		wiki: Record<string, { title: string }>;
		events: Record<string, { title: string }>;
		editions: Record<string, { title: string }>;
		posts: Record<string, { title: string }>;
		galleryAlbums: Record<string, { photoCount: number }>;
	};
	expect(ctxJson.generatedAt.length).toBeGreaterThan(10);
	expect(ctxJson.bundledIconSets).toHaveLength(7);
	expect(Object.keys(ctxJson.assetMap).length).toBeGreaterThan(10);
	expect(ctxJson.performers["hana-minase"]?.href).toBe(
		"/wiki/performers/hana-minase/",
	);
	expect(ctxJson.performers["ren-takahashi"]?.href).toBe(
		"/wiki/performers/ren-takahashi/",
	);
	expect(ctxJson.wiki["hayu-utaodo"]).toBeTruthy();
	expect(ctxJson.events["axia-winter-live-2026"]).toBeTruthy();
	expect(ctxJson.editions["axia-stage-2026"]).toBeTruthy();
	expect(ctxJson.posts["axia-zone-feature-showcase"]).toBeTruthy();
	expect(ctxJson.galleryAlbums["axia-showcase"]?.photoCount).toBeGreaterThan(0);

	const profiles = [
		{
			label: "Desktop 1440x900",
			viewport: { width: 1440, height: 900 },
			hasTouch: false,
			isMobile: false,
		},
		{
			label: "Tablet 820x1080",
			viewport: { width: 820, height: 1080 },
			hasTouch: false,
			isMobile: false,
		},
		{
			label: "Mobile 390x844 coarse",
			viewport: { width: 390, height: 844 },
			hasTouch: true,
			isMobile: true,
		},
	] as const;

	for (const profile of profiles) {
		const context = await browser.newContext({
			viewport: profile.viewport,
			hasTouch: profile.hasTouch,
			isMobile: profile.isMobile,
		});
		await installDeterministicEmbedStubs(context);
		const page = await context.newPage();
		const errors = trackPageErrors(page);

		if (profile.hasTouch) {
			await page.goto("/__e2e-shell-host/");
			expect(
				await page.evaluate(
					() => window.matchMedia("(pointer: coarse)").matches,
				),
			).toBe(true);
		}

		let reqSeq = 1;
		for (const shell of ALL_SHELLS) {
			await mountShellInHost(page, shell, "light");

			const bootAudit = await page.evaluate(() => {
				const frame = document.getElementById(
					"shell-frame",
				) as HTMLIFrameElement | null;
				const doc = frame?.contentDocument;
				const win = frame?.contentWindow;
				if (!doc || !win) throw new Error("Missing shell iframe document");
				return {
					robots:
						doc.querySelector('meta[name="robots"]')?.getAttribute("content") ??
						"",
					devGateCount: doc.querySelectorAll("#axia-dev-gate").length,
					loadingCount: doc.querySelectorAll("#axia-loading-screen").length,
					passwordGateCount: doc.querySelectorAll("#axia-password-gate").length,
				};
			});

			expect(bootAudit.robots, `${profile.label} ${shell} robots meta`).toBe(
				"noindex, nofollow",
			);
			expect(bootAudit.devGateCount).toBe(0);
			expect(bootAudit.loadingCount).toBe(0);
			expect(bootAudit.passwordGateCount).toBe(0);

			for (const theme of ["light", "dark"] as const) {
				reqSeq += 1;
				await sendShellUpdate(page, {
					requestId: reqSeq,
					collection: shell,
					slug: "axia-stage-2026",
					theme,
					data: {
						title: `Preview ${shell} ${theme}`,
						name: `Performer ${theme}`,
						venue: "Bhumi Kiwari",
						city: "Kota Bandung",
						startDate: "2027-01-30",
					},
				});

				await expect
					.poll(async () => {
						return page.evaluate(() => {
							const frame = document.getElementById(
								"shell-frame",
							) as HTMLIFrameElement | null;
							return Boolean(
								frame?.contentDocument?.documentElement.classList.contains(
									"dark",
								),
							);
						});
					})
					.toBe(theme === "dark");

				const metrics = await page.evaluate(() => {
					const frame = document.getElementById(
						"shell-frame",
					) as HTMLIFrameElement | null;
					const doc = frame?.contentDocument;
					const win = frame?.contentWindow;
					if (!doc || !win) throw new Error("Missing shell window");
					return {
						scrollWidth: doc.documentElement.scrollWidth,
						innerWidth: win.innerWidth,
					};
				});
				expect(
					metrics.scrollWidth,
					`${profile.label} ${shell} (${theme}) overflow: ${metrics.scrollWidth} > ${metrics.innerWidth}`,
				).toBeLessThanOrEqual(metrics.innerWidth);
			}
		}

		expect(errors, `${profile.label} console/page errors`).toEqual([]);
		await context.close();
	}
});

test("edition shell hydrates all 12 modules, split vs centerpiece hero, accent contrast tokens, settled opacity 1, and interactive modals/tabs/filters/FAQ across Light, Dark, Desktop, and Mobile", async ({
	browser,
}) => {
	const context = await browser.newContext({
		viewport: { width: 1440, height: 900 },
	});
	await installDeterministicEmbedStubs(context);
	const page = await context.newPage();
	const errors = trackPageErrors(page);

	const frame = await mountShellInHost(page, "edition", "light");

	const fullEditionData: Record<string, unknown> = {
		title: "Axia Stage 2027: Prism Horizon",
		editionCode: "AXIA STAGE 2027",
		urlSlug: "axia-stage-2027",
		subtitle:
			"Perayaan panggung idola, anisong, dan pasar kreator komunitas Bandung.",
		startDate: getJakartaOffsetDateYmd(14),
		endDate: getJakartaOffsetDateYmd(15),
		status: "upcoming",
		venue: "Bhumi Kiwari",
		city: "Kota Bandung",
		region: "Jawa Barat",
		eventType: "Idol / Anisong Live",
		entryType: "paid",
		htm: "Presale Rp 35.000",
		time: "10:00 - 21:00",
		timezone: "WIB",
		organizer: "Wibu_Baleendah x Hayu UtaOdo",
		officialUrl: "https://axia.zone.id/events/",
		primaryColor: "#38bdf8",
		secondaryColor: "#c22774",
		heroLayout: "split",
		heroArtStyle: "fullbleed",
		heroImage: "/gallery/axia-wallpapers/01-desktop-stage-shards.webp",
		heroPosition: "50% 25%",
		illustratorCredit: "Raitoklaus Studio",
		highlights: ["Anisong Stage", "Creator Alley", "Coswalk Showcase"],
		sections: {
			registration: true,
			lineup: true,
			floorMap: true,
			mascot: true,
			rundown: true,
			tickets: true,
			tenants: true,
			merch: true,
			news: true,
			access: true,
			partners: true,
			faq: true,
		},
		registrations: [
			{
				title: "Creator Market Booth",
				category: "Creator Booth",
				status: "open",
				deadline: "2027-01-10",
				fee: "Rp 150.000",
				description: "Slot meja komunitas ilustrator dan fanmerch.",
				formUrl: "https://axia.zone.id/register-booth",
				rulesUrl: "https://axia.zone.id/rules-booth",
			},
			{
				title: "Anisong Vocal Competition",
				category: "Competition",
				status: "closed",
				deadline: "2026-12-20",
			},
		],
		guests: [
			{
				name: "Aria Prism",
				wikiSlug: "hana-minase",
				tier: "Guest Star",
				role: "Anisong Headliner",
				day: "Day 1",
				photo: "/gallery/axia-showcase/01-axia-portrait.webp",
				bio: "Penampil utama panggung malam dengan setlist kolaborasi band.",
				socialLabel: "YouTube",
				socialUrl: "https://youtube.com/@ariaprism",
			},
			{
				name: "DJ Kaze",
				tier: "DJ",
				role: "Anikura Closer",
				day: "Day 2",
				bio: "Penutup panggung anikura hari kedua.",
			},
		],
		wikiLineup: ["hana-minase", "ren-takahashi"],
		floorMap: {
			maps: [
				{
					label: "Main Hall",
					image: "/gallery/axia-wallpapers/01-desktop-stage-shards.webp",
					caption: "Denah panggung utama dan FOH.",
				},
				{
					label: "Creator Hall",
					image: "/gallery/axia-showcase/02-axia-keyvisual-prism.webp",
					caption: "Area deretan booth kreator A01 hingga B20.",
				},
			],
			zones: [
				{
					code: "A",
					name: "Main Stage Arena",
					description: "Area penonton depan panggung utama.",
				},
				{
					code: "B",
					name: "Creator Alley",
					description: "Lorong belanja fanmerch dan komik independen.",
				},
			],
		},
		mascot: {
			name: "Axia Navigator",
			title: "Stage Mascot",
			artwork: "/gallery/axia-showcase/02-axia-keyvisual-prism.webp",
			conceptNote: "Visual edisi panggung kristal musim dingin Bandung.",
			illustrator: "Raitoklaus",
			themeSongTitle: "Prism Overture",
			themeSongUrl: "https://youtu.be/dQw4w9WgXcQ",
		},
		rundown: [
			{
				day: "Day 1",
				time: "10:30 - 11:30",
				stage: "Main Stage",
				title: "Opening Ceremony",
				performer: "MC Duo",
				note: "Sambutan pembuka",
			},
			{
				day: "Day 1",
				time: "13:00 - 14:00",
				stage: "Creator Stage",
				title: "Live Drawing Talkshow",
				performer: "Circle Bandung",
			},
			{
				day: "Day 2",
				time: "19:00 - 20:30",
				stage: "Main Stage",
				title: "Grand Anikura Finale",
				performer: "DJ Kaze & Consectetur Elit",
			},
		],
		tickets: [
			{
				name: "Presale 1-Day Pass",
				price: "Rp 35.000",
				badge: "Presale",
				status: "available",
				perks: ["Akses seluruh hall", "Stiker edisi khusus"],
				buyUrl: "https://axia.zone.id/tickets/presale",
			},
			{
				name: "2-Day Supporter Bundle",
				price: "Rp 85.000",
				badge: "Bundle",
				status: "available",
				perks: ["Akses 2 hari penuh", "Lanyard & poster A3"],
				buyUrl: "https://axia.zone.id/tickets/bundle",
			},
		],
		tenants: [
			{
				boothCode: "A-01",
				name: "Atelier Sora",
				category: "Creator Booth",
				day: "Both Days",
				summary: "Artbook orisinal dan gantungan kunci akrilik.",
				link: "https://axia.zone.id/tenants/atelier-sora",
			},
			{
				boothCode: "B-04",
				name: "Neko Fanworks",
				category: "Fanmerch",
				day: "Day 1",
				summary: "Poster ilustrasi dan pin karakter ritme gim.",
			},
			{
				boothCode: "C-02",
				name: "Matcha Corner",
				category: "F&B",
				day: "Both Days",
				summary: "Minuman dingin dan onigiri segar.",
			},
		],
		merch: [
			{
				name: "Prism Acrylic Standee",
				price: "Rp 75.000",
				status: "available",
				image: "/gallery/axia-showcase/01-axia-portrait.webp",
				description: "Standee akrilik tebal dua sisi edisi 2027.",
				buyUrl: "https://axia.zone.id/merch/standee",
			},
		],
		news: [
			{
				date: "2026-12-05",
				category: "Announcement",
				title: "Pendaftaran Creator Market Resmi Dibuka",
				summary: "Kuota gelombang pertama tersedia untuk 40 lingkar kreator.",
				url: "https://axia.zone.id/posts/axia-zone-feature-showcase/",
			},
		],
		access: {
			address: "",
			mapsEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12",
			mapsUrl: "https://maps.google.com/?q=Bhumi+Kiwari+Bandung",
			transportTips: ["15 menit dari tol Buah Batu."],
			rules: ["Dilarang membawa prop tajam berbahan logam."],
		},
		partners: [
			{
				name: "Wibu_Baleendah",
				tier: "Main Sponsor",
				logo: "/favicon/axia-192.png",
				url: "https://axia.zone.id/",
			},
			{
				name: "Hayu UtaOdo",
				tier: "Community Partner",
				logo: "/favicon/axia-180.png",
				url: "https://axia.zone.id/wiki/hayu-utaodo/",
			},
		],
		faq: [
			{
				category: "Tickets",
				question: "Apakah tiket tersedia langsung di lokasi acara?",
				answer:
					"Tiket On The Spot tersedia selama kuota kapasitas gedung masih mencukupi.",
			},
			{
				category: "Cosplay & Rules",
				question: "Apakah tersedia ruang ganti dan penitipan tas?",
				answer:
					"Tersedia area ruang ganti terpisah serta loker penitipan koper di dekat pintu utama.",
			},
		],
	};

	await sendShellUpdate(page, {
		requestId: 10,
		collection: "editions",
		slug: "axia-stage-2026",
		theme: "light",
		data: fullEditionData,
		renderedBodyHtml:
			"<h2>Catatan Tambahan Pengunjung</h2><p>Pastikan baterai ponsel terisi sebelum memasuki antrean.</p>",
	});

	const hero = frame.locator("#ep-preview-hero");
	await expect(hero).toHaveClass(/ep-hero-shown/);
	await expect(hero).toHaveClass(/ep-hero-split/);
	await expect(hero.locator("h1")).toHaveText("Axia Stage 2027: Prism Horizon");

	const tokenCheckLight = await page.evaluate(() => {
		const frameEl = document.getElementById(
			"shell-frame",
		) as HTMLIFrameElement | null;
		const doc = frameEl?.contentDocument;
		const win = frameEl?.contentWindow;
		if (!doc || !win) throw new Error("Missing edition shell document");
		const rootStyle = doc.documentElement.style;
		const heroEl = doc.getElementById("ep-preview-hero");
		const regSection = doc.getElementById("registration");
		const firstRevealCard = doc.querySelector(".ep-reveal-card");
		if (!heroEl || !regSection || !firstRevealCard) {
			throw new Error("Missing edition hero or reveal elements");
		}
		return {
			accent: rootStyle.getPropertyValue("--ep-accent").trim(),
			onAccent: rootStyle.getPropertyValue("--ep-on-accent").trim(),
			heroOpacity: win.getComputedStyle(heroEl).opacity,
			sectionOpacity: win.getComputedStyle(regSection).opacity,
			cardOpacity: win.getComputedStyle(firstRevealCard).opacity,
		};
	});
	expect(tokenCheckLight).toEqual({
		accent: "#38bdf8",
		onAccent: "#090d1a",
		heroOpacity: "1",
		sectionOpacity: "1",
		cardOpacity: "1",
	});

	for (const modId of [
		"registration",
		"lineup",
		"floormap",
		"mascot",
		"rundown",
		"tickets",
		"tenants",
		"merch",
		"news",
		"access",
		"partners",
		"faq",
		"edition-body-section",
	]) {
		await expect(frame.locator(`#${modId}`)).toBeVisible();
	}

	await expect(frame.locator("#registration")).toContainText(
		"Creator Market Booth",
	);
	await expect(frame.locator("#registration button:disabled")).toHaveText(
		"Registration Closed",
	);

	await expect
		.poll(async () => frame.locator("#lineup .ep-guest-card").count())
		.toBe(3);
	await expect(frame.locator("#lineup")).toContainText("Aria Prism");
	await expect(frame.locator("#lineup")).toContainText("DJ Kaze");
	await expect(frame.locator("#lineup")).toContainText("Consectetur Elit");

	const tierGroup = frame.getByRole("group", { name: "Filter lineup by tier" });
	await tierGroup.getByRole("button", { name: "DJ", exact: true }).click();
	await expect(frame.locator("#lineup .ep-guest-card")).toHaveCount(1);
	await tierGroup.getByRole("button", { name: "All", exact: true }).click();
	await expect(frame.locator("#lineup .ep-guest-card")).toHaveCount(3);

	await frame
		.locator("#lineup .ep-guest-card")
		.first()
		.getByRole("button", { name: /Read More/i })
		.click();
	const guestDialog = frame.locator("#ep-guest-detail-dialog");
	await expect(guestDialog).toHaveAttribute("open", "");
	await expect(guestDialog).toContainText("Aria Prism");
	await expect(
		guestDialog.getByRole("link", { name: "View Wiki Profile" }),
	).toHaveAttribute("href", "/wiki/performers/hana-minase/");
	await guestDialog
		.getByRole("button", { name: "Close guest details" })
		.focus();
	await page.keyboard.press("Escape");
	await expect(guestDialog).not.toHaveAttribute("open", "");

	const mapTabs = frame.getByRole("tablist", { name: "Floor map halls" });
	await mapTabs.getByRole("tab", { name: "Creator Hall" }).click();
	await expect(
		mapTabs.getByRole("tab", { name: "Creator Hall" }),
	).toHaveAttribute("aria-selected", "true");
	await expect(frame.locator("#floormap")).toContainText(
		"Area deretan booth kreator A01 hingga B20.",
	);
	await frame
		.locator("#floormap")
		.getByRole("button", { name: "View Full Map" })
		.click();
	const openMapDialog = frame.locator("#floormap dialog[open]");
	await expect(openMapDialog).toHaveCount(1);
	await openMapDialog
		.getByRole("button", { name: "Close floor map zoom" })
		.focus();
	await page.keyboard.press("Escape");
	await expect(frame.locator("#floormap dialog[open]")).toHaveCount(0);

	await expect(frame.locator("#mascot iframe")).toHaveAttribute(
		"src",
		"https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
	);

	const stageGroup = frame.getByRole("group", {
		name: "Filter rundown by stage",
	});
	await stageGroup
		.getByRole("button", { name: "Creator Stage", exact: true })
		.click();
	await expect(frame.locator("#rundown")).toContainText(
		"Live Drawing Talkshow",
	);
	await expect(frame.locator("#rundown")).not.toContainText("Opening Ceremony");

	const dayTabs = frame.getByRole("tablist", { name: "Event rundown days" });
	await dayTabs.getByRole("tab", { name: "Day 2" }).click();
	await expect(dayTabs.getByRole("tab", { name: "Day 2" })).toHaveAttribute(
		"aria-selected",
		"true",
	);
	await expect(frame.locator("#rundown")).toContainText("Grand Anikura Finale");

	await expect(frame.locator("#tickets")).toContainText("Presale 1-Day Pass");
	await expect(frame.locator("#tickets")).toContainText(
		"2-Day Supporter Bundle",
	);

	const tenantSearch = frame.locator("#ep-preview-tenant-search");
	await tenantSearch.fill("Matcha");
	await expect(frame.locator("#tenants article")).toHaveCount(1);
	await expect(frame.locator("#tenants")).toContainText("Matcha Corner");

	await tenantSearch.fill("TidakAdaBooth999");
	await expect(frame.locator("#tenants article")).toHaveCount(0);
	await frame
		.locator("#tenants")
		.getByRole("button", { name: "Reset Filters" })
		.click();
	await expect(frame.locator("#tenants article")).toHaveCount(3);

	const boothCats = frame.getByRole("group", {
		name: "Filter booths by category",
	});
	await boothCats
		.getByRole("button", { name: "Fanmerch", exact: true })
		.click();
	await expect(frame.locator("#tenants article")).toHaveCount(1);
	await expect(frame.locator("#tenants")).toContainText("Neko Fanworks");
	await boothCats.getByRole("button", { name: "All", exact: true }).click();

	await expect(frame.locator("#merch")).toContainText("Prism Acrylic Standee");
	await expect(frame.locator("#news")).toContainText(
		"Pendaftaran Creator Market Resmi Dibuka",
	);
	await expect(frame.locator("#access iframe")).toHaveAttribute(
		"src",
		"https://www.google.com/maps/embed?pb=!1m18!1m12",
	);
	await expect(frame.locator("#partners")).toContainText("Wibu_Baleendah");
	await expect(frame.locator("#partners")).toContainText("Hayu UtaOdo");

	const firstFaq = frame.locator("#faq details.ep-faq-item").first();
	await firstFaq.locator("summary").click();
	await expect(firstFaq).toHaveAttribute("open", "");

	const faqToggleBtn = frame
		.locator("#faq")
		.getByRole("button", { name: /Expand all|Collapse all/ });
	await faqToggleBtn.click();
	await expect(faqToggleBtn).toHaveText("Collapse all");
	expect(await frame.locator("#faq details.ep-faq-item[open]").count()).toBe(2);
	await faqToggleBtn.click();
	await expect(faqToggleBtn).toHaveText("Expand all");
	expect(await frame.locator("#faq details.ep-faq-item[open]").count()).toBe(0);

	if (SCREENSHOT_DIR) {
		await sendShellUpdate(page, {
			requestId: 105,
			collection: "editions",
			slug: "axia-stage-2026",
			theme: "light",
			data: {
				...fullEditionData,
				primaryColor: "#0c6fc4",
			},
			renderedBodyHtml:
				"<h2>Catatan Tambahan Pengunjung</h2><p>Pastikan baterai ponsel terisi sebelum memasuki antrean.</p>",
		});
		await expect
			.poll(async () =>
				page.evaluate(() => {
					const f = document.getElementById(
						"shell-frame",
					) as HTMLIFrameElement | null;
					return (
						f?.contentDocument?.documentElement.style
							.getPropertyValue("--ep-accent")
							.trim() ?? ""
					);
				}),
			)
			.toBe("#0c6fc4");
		await frame.locator("#registration").evaluate((el) => {
			el.scrollIntoView({ behavior: "instant", block: "start" });
		});
		await page.screenshot({
			path: path.join(SCREENSHOT_DIR, "03-edition-modules-hydrated.png"),
			fullPage: false,
		});
	}

	await sendShellUpdate(page, {
		requestId: 110,
		collection: "editions",
		slug: "axia-stage-2026",
		theme: "dark",
		data: {
			...fullEditionData,
			primaryColor: "#0c6fc4",
			heroLayout: "centerpiece",
			ticketing: {
				mode: "auto",
				appScriptUrl: "https://script.google.com/macros/s/AKfycbDemo/exec",
				qrisImage: "/favicon/axia-192.png",
			},
		},
	});

	await expect(hero).toHaveClass(/ep-hero-centerpiece/);
	await expect(frame.locator("#tickets")).toContainText("QRIS CHECKOUT");
	const darkTokens = await page.evaluate(() => {
		const frameEl = document.getElementById(
			"shell-frame",
		) as HTMLIFrameElement | null;
		const doc = frameEl?.contentDocument;
		if (!doc) throw new Error("Missing edition dark document");
		return {
			isDark: doc.documentElement.classList.contains("dark"),
			accent: doc.documentElement.style.getPropertyValue("--ep-accent").trim(),
			onAccent: doc.documentElement.style
				.getPropertyValue("--ep-on-accent")
				.trim(),
		};
	});
	expect(darkTokens).toEqual({
		isDark: true,
		accent: "#0c6fc4",
		onAccent: "#ffffff",
	});

	await page.setViewportSize({ width: 390, height: 844 });
	await page.evaluate(() => {
		const f = document.getElementById("shell-frame") as HTMLIFrameElement;
		f.width = "390";
		f.height = "844";
	});
	const marqueeBtn = frame.locator("#ep-marquee-toggle");
	await marqueeBtn.click();
	await expect(marqueeBtn).toHaveAttribute("aria-pressed", "true");
	await marqueeBtn.click();
	await expect(marqueeBtn).toHaveAttribute("aria-pressed", "false");

	await frame.locator("#ep-mobile-menu-open").click();
	const mobileDrawer = frame.locator("#ep-mobile-nav-dialog");
	await expect(mobileDrawer).toHaveAttribute("open", "");
	await mobileDrawer.locator("#ep-theme-toggle").click();
	await page.keyboard.press("Escape");
	await expect(mobileDrawer).not.toHaveAttribute("open", "");

	expect(errors).toEqual([]);
	await context.close();
});

test("post, event, performer, wiki, settings-home, event-portal, directory, spec, dynamic, and project shells hydrate 1:1 with Firefly prose, Click-to-Focus, link interception, and XSS rejection", async ({
	browser,
}) => {
	const context = await browser.newContext({
		viewport: { width: 1440, height: 900 },
	});
	await installDeterministicEmbedStubs(context);
	const page = await context.newPage();
	const errors = trackPageErrors(page);

	const prosePage = await context.newPage();
	const proseErrors = trackPageErrors(prosePage);
	await prosePage.goto("/admin/");
	await prosePage.waitForFunction(() =>
		Boolean(
			(window as unknown as { AxiaStudioProse?: unknown }).AxiaStudioProse,
		),
	);

	const compiledSampleHtml = await prosePage.evaluate(async () => {
		const api = (
			window as unknown as {
				AxiaStudioProse: {
					loadPreviewContext: () => Promise<Record<string, unknown>>;
					renderFireflyProseSync: (
						md: string,
						opts: { ctx: Record<string, unknown> },
					) => { html: string };
				};
			}
		).AxiaStudioProse;
		const ctx = await api.loadPreviewContext();
		const md = [
			'import { Badge, Steps, StepItem, Timeline, TimelineItem, TabGroup } from "@components/firefly-mdx";',
			"",
			'Kolaborasi komunitas bersama [[wiki/hayu-utaodo|Komunitas Hayu UtaOdo]] dan <Badge type="tip">Terverifikasi</Badge>.',
			"",
			"[[performers/hana-minase]]",
			"",
			"> [!TIP] Panduan Antrean Pagi",
			"> Siapkan kode QR tiket sebelum memasuki lobi utama.",
			"",
			"Kejutan penutup panggung: :spoiler[Kolaborasi Akustik Rahasia].",
			"",
			"[grid]",
			"![Visual Satu](/favicon/axia-192.png)",
			"![Visual Dua](/favicon/axia-180.png)",
			"[/grid]",
			"",
			"<Steps>",
			'  <StepItem title="Registrasi Ulang" type="tip">',
			"    Tukarkan bukti tiket digital dengan gelang akses.",
			"  </StepItem>",
			'  <StepItem title="Masuk Area Panggung" type="note">',
			"    Ikuti jalur antrean sesuai nomor zona.",
			"  </StepItem>",
			"</Steps>",
			"",
			"<Timeline>",
			'  <TimelineItem date="10:00 WIB" title="Open Gate" type="tip">',
			"    Pintu utama dibuka untuk pemegang tiket presale.",
			"  </TimelineItem>",
			"</Timeline>",
			"",
			'<TabGroup labels={["Jadwal Pagi", "Jadwal Malam"]} client:load>',
			"  Sesi talkshow komunitas dan pameran ilustrasi.",
			"",
			"  Konser anisong utama dan penutupan DJ anikura.",
			"</TabGroup>",
		].join("\n");
		return api.renderFireflyProseSync(md, { ctx }).html;
	});
	expect(proseErrors).toEqual([]);
	await prosePage.close();

	let frame = await mountShellInHost(page, "post", "light");
	await sendShellUpdate(page, {
		requestId: 20,
		collection: "posts",
		slug: "axia-zone-feature-showcase",
		theme: "light",
		data: {
			title: "Panduan Lengkap Menghadiri Panggung Komunitas Bandung",
			description:
				"Ringkasan persiapan tiket, transportasi, dan etika menonton.",
			published: "2026-12-06",
			updated: "2026-12-07",
			category: "Scene Guide",
			tags: ["Bandung", "Guide"],
			image: "/gallery/axia-wallpapers/01-desktop-stage-shards.webp",
			series: "Getting Started",
			password: "demo",
			passwordHint: "Komunitas",
		},
		renderedBodyHtml: compiledSampleHtml,
	});

	const postBody = frame.locator("[data-post-body]");
	await expect(frame.locator("[data-post-overlay-title]")).toHaveText(
		"Panduan Lengkap Menghadiri Panggung Komunitas Bandung",
	);
	await expect(frame.locator("[data-post-series]")).toBeVisible();
	await expect(frame.locator("[data-post-encrypted-banner]")).toBeVisible();
	await expect(postBody.locator("a.card-wiki-link")).toHaveAttribute(
		"href",
		"/wiki/performers/hana-minase/",
	);
	await expect(postBody.locator("a.axia-wiki-inline")).toHaveText(
		"Komunitas Hayu UtaOdo",
	);
	await expect(postBody.locator('.callout[data-callout="tip"]')).toContainText(
		"Panduan Antrean Pagi",
	);
	await expect(postBody.locator(".image-grid img")).toHaveCount(2);
	await expect(postBody.locator(".steps .step-item")).toHaveCount(2);
	await expect(postBody.locator(".timeline .timeline-item")).toHaveCount(1);

	const spoiler = postBody.locator(".axia-spoiler");
	await expect(spoiler).toHaveAttribute("aria-pressed", "false");
	await spoiler.click();
	await expect(spoiler).toHaveClass(/is-revealed/);
	await expect(spoiler).toHaveAttribute("aria-pressed", "true");
	await spoiler.focus();
	await page.keyboard.press("Enter");
	await expect(spoiler).toHaveAttribute("aria-pressed", "false");

	const tabGroup = postBody.locator(".code-group");
	const tabs = tabGroup.getByRole("tab");
	await expect(tabs).toHaveCount(2);
	await expect(tabGroup.locator(".axia-tab-panel").nth(0)).toBeVisible();
	await expect(tabGroup.locator(".axia-tab-panel").nth(1)).toBeHidden();
	await tabs.nth(1).click();
	await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
	await expect(tabGroup.locator(".axia-tab-panel").nth(1)).toContainText(
		"Konser anisong utama",
	);
	await tabs.nth(1).focus();
	await page.keyboard.press("ArrowLeft");
	await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");

	if (SCREENSHOT_DIR) {
		await page.evaluate(() => {
			const f = document.getElementById(
				"shell-frame",
			) as HTMLIFrameElement | null;
			f?.contentWindow?.scrollTo({ top: 0, behavior: "instant" });
		});
		await page.screenshot({
			path: path.join(SCREENSHOT_DIR, "04-post-mdx-prose-preview.png"),
			fullPage: false,
		});
	}

	await sendShellUpdate(page, {
		requestId: 21,
		collection: "posts",
		slug: "xss-probe",
		theme: "light",
		data: {
			title: "Security Sanitization Probe",
			licenseUrl: "javascript:alert(1)",
		},
		renderedBodyHtml: [
			"<p>Aman</p>",
			"<script>window.__xssExecuted = true;</script>",
			'<img src="/favicon/axia-32.png" onerror="window.__xssExecuted = true" alt="Icon">',
			'<a id="bad-js-link" href="javascript:alert(1)">Bad Link</a>',
			'<a id="bad-ctrl-link" href="java\tscript:alert(1)">Bad Tab Link</a>',
			'<iframe src="https://evil.example/frame" title="Evil"></iframe>',
		].join(""),
	});

	const xssAudit = await page.evaluate(() => {
		const frameEl = document.getElementById(
			"shell-frame",
		) as HTMLIFrameElement | null;
		const doc = frameEl?.contentDocument;
		const win = frameEl?.contentWindow as unknown as
			| { __xssExecuted?: boolean }
			| null
			| undefined;
		const body = doc?.querySelector("[data-post-body]");
		if (!doc || !win || !body) throw new Error("Missing post body in shell");
		return {
			xssExecuted: Boolean(win.__xssExecuted),
			scriptCount: body.querySelectorAll("script").length,
			onerrorCount: body.querySelectorAll("[onerror]").length,
			badJsHref:
				doc.getElementById("bad-js-link")?.getAttribute("href") ?? null,
			badCtrlHref:
				doc.getElementById("bad-ctrl-link")?.getAttribute("href") ?? null,
			evilIframeCount: body.querySelectorAll('iframe[src*="evil.example"]')
				.length,
		};
	});
	expect(xssAudit).toEqual({
		xssExecuted: false,
		scriptCount: 0,
		onerrorCount: 0,
		badJsHref: null,
		badCtrlHref: null,
		evilIframeCount: 0,
	});

	await page.evaluate(() => {
		const f = document.getElementById(
			"shell-frame",
		) as HTMLIFrameElement | null;
		if (!f?.contentWindow) throw new Error("Missing shell-frame window");
		f.contentWindow.postMessage(
			{
				type: "axia:preview:update",
				requestId: 999,
				collection: "posts",
				theme: "light",
				data: { title: "Valid Same Origin" },
			},
			window.location.origin,
		);
	});
	await expect(frame.locator("[data-post-standard-title]")).toHaveText(
		"Valid Same Origin",
	);

	frame = await mountShellInHost(page, "event", "light");
	const tomorrowYmd = getJakartaOffsetDateYmd(1);
	await sendShellUpdate(page, {
		requestId: 30,
		collection: "events",
		slug: "bandung-mall-matsuri-2026",
		theme: "light",
		data: {
			title: "Bandung Creator Matsuri",
			startDate: tomorrowYmd,
			endDate: tomorrowYmd,
			venue: "Braga CityWalk",
			city: "Kota Bandung",
			region: "Jawa Barat",
			eventType: "Matsuri / Bunkasai",
			entryType: "free",
			htm: "Free Entry",
			time: "10:00 - 20:00",
			timezone: "WIB",
			organizer: "Wibu_Baleendah",
			instagram: "@wibu_baleendah",
			ticketUrl: "https://axia.zone.id/events/",
			highlights: ["Coswalk", "Creator Market"],
			lineup: ["hana-minase", "ren-takahashi"],
		},
		renderedBodyHtml: "<p>Informasi acara komunitas akhir pekan.</p>",
	});

	await expect(frame.locator("[data-event-title]")).toHaveText(
		"Bandung Creator Matsuri",
	);
	await expect(frame.locator("[data-event-countdown-pill]")).toHaveText(
		"Tomorrow",
	);
	await expect(frame.locator("[data-event-lineup-heading]")).toHaveText(
		"Lineup (2)",
	);
	await expect(frame.locator("[data-event-lineup-list] li")).toHaveCount(2);

	const saveBtn = frame.locator("[data-event-save-btn]");
	await expect(saveBtn).toHaveAttribute("aria-pressed", "false");
	await saveBtn.click();
	await expect(saveBtn).toHaveAttribute("aria-pressed", "true");
	await expect(saveBtn).toContainText("Saved to Schedule");
	await saveBtn.click();
	await expect(saveBtn).toHaveAttribute("aria-pressed", "false");

	const beforeEventUrl = await page.evaluate(() => {
		const frameEl = document.getElementById(
			"shell-frame",
		) as HTMLIFrameElement | null;
		return frameEl?.contentWindow?.location.pathname ?? "";
	});
	await frame
		.getByRole("navigation", { name: "Event navigation" })
		.getByRole("link", { name: "Wiki Hub" })
		.click();
	const afterEventUrl = await page.evaluate(() => {
		const frameEl = document.getElementById(
			"shell-frame",
		) as HTMLIFrameElement | null;
		return frameEl?.contentWindow?.location.pathname ?? "";
	});
	expect(afterEventUrl).toBe(beforeEventUrl);

	await frame.locator("[data-event-title]").click({ modifiers: ["Alt"] });
	await expect
		.poll(async () =>
			page.evaluate(() => {
				const w = window as unknown as {
					__focusMessages: Array<{ fieldPath: string }>;
				};
				return w.__focusMessages.map((m) => m.fieldPath);
			}),
		)
		.toContain("title");

	await sendShellUpdate(page, {
		requestId: 31,
		collection: "events",
		slug: "bandung-mall-matsuri-2026",
		theme: "light",
		inspectMode: true,
		data: {
			title: "Bandung Creator Matsuri",
			startDate: tomorrowYmd,
			venue: "Braga CityWalk",
			city: "Kota Bandung",
		},
	});
	await frame.locator('[data-preview-field="venue"]').first().click();
	await expect
		.poll(async () =>
			page.evaluate(() => {
				const w = window as unknown as {
					__focusMessages: Array<{ fieldPath: string }>;
				};
				return w.__focusMessages.map((m) => m.fieldPath);
			}),
		)
		.toContain("venue");

	frame = await mountShellInHost(page, "performer", "light");
	await sendShellUpdate(page, {
		requestId: 40,
		collection: "performers",
		slug: "hana-minase",
		theme: "light",
		data: {
			name: "Hana Minase",
			role: "Anisong Vocalist",
			category: "Anisong Vocalist",
			city: "Kota Bandung",
			activeYears: "2023 - Present",
			status: "Active",
			bio: "Vokalis solo anisong dari Bandung.",
			infobox: [{ label: "Genre", value: "Anisong & J-Rock" }],
			socials: [{ label: "YouTube", url: "https://youtube.com/@hana" }],
		},
		renderedBodyHtml: "<p>Profil perjalanan panggung Hana Minase.</p>",
	});
	await expect(frame.locator("[data-performer-infobox]")).toContainText(
		"Anisong & J-Rock",
	);
	await expect
		.poll(async () => frame.locator("[data-performer-past-list] li").count())
		.toBeGreaterThan(0);
	await expect(frame.locator("[data-performer-backlinks]")).toBeVisible();
	await expect(frame.locator("[data-backlinks-heading]")).toContainText(
		/Referenced By \([1-9]\d*\)/,
	);

	frame = await mountShellInHost(page, "wiki", "dark");
	await sendShellUpdate(page, {
		requestId: 50,
		collection: "wiki",
		slug: "hayu-utaodo",
		theme: "dark",
		data: {
			title: "Hayu UtaOdo",
			category: "Communities & Circles",
			aliases: ["UtaOdo Bandung"],
			summary: "Wadah latihan vokal dan tari lagu Jepang komunitas Bandung.",
			city: "Kota Bandung",
			founded: "2024",
			status: "Active",
			infobox: [{ label: "Fokus", value: "Utaite & Odottemita" }],
			links: [{ label: "Instagram", url: "https://instagram.com/hayu_utaodo" }],
		},
		renderedBodyHtml: "<p>Dokumentasi kegiatan rutin komunitas.</p>",
	});
	await expect(frame.locator("[data-wiki-infobox]")).toContainText(
		"Utaite & Odottemita",
	);
	await expect(frame.locator("[data-wiki-aliases]")).toContainText(
		"UtaOdo Bandung",
	);
	await expect(frame.locator("[data-wiki-backlinks]")).toBeVisible();

	frame = await mountShellInHost(page, "settings-home", "light");
	await sendShellUpdate(page, {
		requestId: 60,
		collection: "settings",
		fileName: "settings_site",
		theme: "light",
		hue: 310,
		data: {
			site: {
				title: "Axia Stage Network",
				navbarTitle: "Axia Stage Network",
				themeHue: 310,
				categoryBar: false,
				showHomeSchedule: true,
				showHomeWikiSpotlight: true,
			},
		},
	});
	expect(
		await page.evaluate(() => {
			const frameEl = document.getElementById(
				"shell-frame",
			) as HTMLIFrameElement | null;
			return (
				frameEl?.contentDocument?.documentElement.style.getPropertyValue(
					"--hue",
				) ?? ""
			);
		}),
	).toBe("310");
	await expect(frame.locator("#category-bar-wrapper")).toBeHidden();
	await expect(frame.locator("[data-home-wiki-spotlight-wrap]")).toBeVisible();

	await sendShellUpdate(page, {
		requestId: 61,
		collection: "settings",
		fileName: "settings_banner",
		theme: "light",
		data: {
			banner: {
				mode: "fullscreen",
				title: "Axia Prism Stage",
				subtitles: ["Jadwal Event Bandung & Jabodetabek"],
				position: "50% 30%",
				dimOpacity: 0.35,
				homeTextEnable: true,
			},
			announcement: {
				content: "Jadwal Desember telah diperbarui!",
				linkEnable: true,
				linkText: "Lihat Kalender",
				linkUrl: "/eventcalendar/",
			},
		},
	});
	await expect(frame.locator("#left-sidebar #announcement")).toContainText(
		"Jadwal Desember telah diperbarui!",
	);
	await expect(frame.locator("#bottom-sidebar #announcement")).toContainText(
		"Jadwal Desember telah diperbarui!",
	);

	await sendShellUpdate(page, {
		requestId: 62,
		collection: "settings",
		fileName: "settings_profile_sponsor",
		theme: "light",
		data: {
			profile: {
				name: "Raitoklaus",
				bio: "Kurator komunitas ACG Bandung.",
			},
			sponsor: {
				title: "Dukung Dokumentasi Komunitas",
				usage: "Seluruh dukungan digunakan untuk biaya domain dan liputan.",
				showSponsorsList: true,
				methods: [
					{
						name: "QRIS Komunitas",
						enabled: true,
						description: "Scan QRIS instan",
						qrCode: "/favicon/axia-192.png",
						link: "https://axia.zone.id/sponsor/",
					},
				],
				sponsors: [
					{
						name: "Komunitas Bandung",
						amount: "Rp 50.000",
						date: "2026-12-01",
					},
				],
			},
		},
	});
	await expect(frame.locator("[data-home-sponsor-preview]")).toBeVisible();
	await expect(frame.locator("[data-sponsor-methods]")).toContainText(
		"QRIS Komunitas",
	);
	await expect(frame.locator("[data-sponsor-supporters-grid]")).toContainText(
		"Komunitas Bandung",
	);

	frame = await mountShellInHost(page, "event-portal", "light");
	await sendShellUpdate(page, {
		requestId: 70,
		collection: "settings",
		fileName: "settings_event_portal",
		theme: "light",
		data: {
			brandName: "Axia Stage Portal",
			brandSubtitle: "Official Bandung Project Hub",
			tagline: "Sentra informasi panggung musik dan pasar kreator.",
			accentColor: "#0c6fc4",
			secondaryColor: "#c22774",
			featuredEditionSlug: "axia-stage-2025-prelude",
			mascotName: "Axia",
			mascotTitle: "Stage Navigator",
			mascotBio: "Maskot pemandu acara komunitas.",
			announcements: [
				{
					date: "2026-12-06",
					category: "Portal",
					title: "Arsip Prelude Resmi Dirilis",
					url: "javascript:alert(1)",
				},
			],
		},
	});
	await expect(frame.locator("#ep-preview-hero")).toContainText(
		"Axia Stage 2025: Prelude Showcase",
	);
	await expect(frame.locator("#news a")).toHaveAttribute("href", "#");
	const filterEditionsGroup = frame.getByRole("group", {
		name: "Filter editions",
	});
	await filterEditionsGroup
		.getByRole("button", { name: /Past Editions/ })
		.click();
	await expect(frame.locator("#ep-portal-editions-mount article")).toHaveCount(
		1,
	);
	await filterEditionsGroup
		.getByRole("button", { name: /All Editions/ })
		.click();
	await frame.locator("#ep-preview-portal-sort").selectOption("az");

	frame = await mountShellInHost(page, "directory", "light");
	await sendShellUpdate(page, {
		requestId: 80,
		collection: "settings",
		fileName: "settings_friends",
		theme: "light",
		data: {
			friends: [
				{
					title: "Hayu UtaOdo",
					desc: "Komunitas vokal dan tari Bandung",
					siteurl: "https://axia.zone.id/wiki/hayu-utaodo/",
					tags: ["Community"],
					enabled: true,
				},
			],
		},
	});
	await expect(frame.locator("[data-dir-friends]")).toContainText(
		"Hayu UtaOdo",
	);

	await sendShellUpdate(page, {
		requestId: 81,
		collection: "settings",
		fileName: "settings_booknav",
		theme: "light",
		data: {
			booknav: [
				{
					id: "community",
					name: "Komunitas Lokal",
					enabled: true,
					items: [
						{
							title: "Wibu_Baleendah",
							url: "https://axia.zone.id/",
							desc: "Basis komunitas",
							enabled: true,
						},
					],
				},
			],
		},
	});
	await expect(frame.locator("[data-dir-booknav]")).toContainText(
		"Wibu_Baleendah",
	);

	await sendShellUpdate(page, {
		requestId: 82,
		collection: "settings",
		fileName: "settings_gallery",
		theme: "light",
		data: {
			albums: [
				{
					id: "axia-showcase",
					name: "Axia Character Showcase",
					date: "2026-11-27",
					location: "Kota Bandung",
				},
			],
		},
	});
	await expect(frame.locator("[data-dir-gallery]")).toContainText("21 photos");

	frame = await mountShellInHost(page, "spec", "light");
	await sendShellUpdate(page, {
		requestId: 90,
		collection: "pages",
		fileName: "friends",
		theme: "light",
		data: { title: "Friends" },
		renderedBodyHtml: "<p>Daftar rekan komunitas jejepangan.</p>",
	});
	await expect(frame.locator("[data-spec-friends-panel]")).toBeVisible();
	await expect(frame.locator("[data-spec-body]")).toContainText(
		"Daftar rekan komunitas jejepangan.",
	);

	frame = await mountShellInHost(page, "dynamic", "light");
	await sendShellUpdate(page, {
		requestId: 95,
		collection: "dynamic",
		theme: "light",
		data: {
			published: "2026-12-06T15:30:00",
			location: "Kota Bandung",
			pinned: true,
		},
		renderedBodyHtml:
			'<p>Latihan studio sore ini!</p><p><img src="/favicon/axia-192.png" alt="Studio"></p>',
	});
	await expect(frame.locator("[data-dynamic-location]")).toContainText(
		"Kota Bandung",
	);
	await expect(frame.locator("[data-dynamic-pinned]")).toBeVisible();
	await expect(frame.locator("[data-dynamic-gallery-grid] img")).toHaveCount(1);

	frame = await mountShellInHost(page, "project", "light");
	await sendShellUpdate(page, {
		requestId: 98,
		collection: "projects",
		theme: "light",
		data: {
			title: "Axia Event Schedule Portal",
			status: "developing",
			published: "2026-12-01",
			tags: ["Astro", "Svelte"],
			description: "Direktori jadwal acara jejepangan terintegrasi.",
			image: "/gallery/axia-wallpapers/01-desktop-stage-shards.webp",
			link: [{ label: "Live Portal", value: "https://axia.zone.id/events/" }],
		},
		renderedBodyHtml: "<p>Arsitektur portal dan kalender komunitas.</p>",
	});
	await expect(frame.locator("[data-project-status]")).toHaveText(
		"In Development",
	);
	await expect(frame.locator("[data-project-links] a")).toHaveText(
		"Live Portal",
	);

	expect(errors).toEqual([]);
	await context.close();
});

async function installStudioInteractiveHarness(
	page: Page,
	initialOpts: {
		targetKey: string;
		hash: string;
		slug: string;
		fields: Array<{
			keyPath: string;
			kind?: "input" | "textarea" | "checkbox" | "collapsible";
			value?: string | boolean;
			heroPreviewSrc?: string;
			children?: Array<{
				keyPath: string;
				kind?: "input" | "checkbox";
				value?: string | boolean;
			}>;
		}>;
		extraData?: Record<string, unknown>;
	},
): Promise<void> {
	await page.evaluate((opts) => {
		if (!document.getElementById("axia-e2e-preview-css")) {
			const link = document.createElement("link");
			link.id = "axia-e2e-preview-css";
			link.rel = "stylesheet";
			link.href = "./wp-preview.css";
			document.head.appendChild(link);
		}
		if (!document.getElementById("axia-e2e-split-css")) {
			const style = document.createElement("style");
			style.id = "axia-e2e-split-css";
			style.textContent = [
				"body { margin: 0; overflow: hidden; }",
				"#axia-e2e-workbench { display: grid; grid-template-columns: minmax(380px, 46%) minmax(0, 54%); height: 100dvh; width: 100vw; background: var(--sui-secondary-background-color, #f4f7fb); }",
				"@media (max-width: 900px) { #axia-e2e-workbench { grid-template-columns: 1fr; overflow-y: auto; height: auto; min-height: 100dvh; } }",
				"#axia-e2e-editor-col { height: 100dvh; overflow-y: auto; padding: 12px 16px 80px; box-sizing: border-box; }",
				"#axia-e2e-preview-col { height: 100dvh; overflow-y: auto; border-inline-start: 1px solid var(--sui-secondary-border-color, #cbd5e1); box-sizing: border-box; }",
				"@media (max-width: 900px) { #axia-e2e-editor-col, #axia-e2e-preview-col { height: auto; overflow: visible; } }",
				".e2e-field-label { display: block; font-size: 12px; font-weight: 700; margin-bottom: 4px; color: var(--sui-primary-foreground-color, #0f172a); }",
				".e2e-field-input { width: 100%; box-sizing: border-box; padding: 7px 10px; border-radius: 7px; border: 1px solid var(--sui-textbox-border-color, #64748b); background: var(--sui-textbox-background-color, #fff); color: var(--sui-textbox-foreground-color, #0f172a); }",
			].join("\n");
			document.head.appendChild(style);
		}

		for (const child of Array.from(document.body.children)) {
			if (child.id !== "axia-studio-live-status") {
				child.remove();
			}
		}

		document.documentElement.dataset.theme = "light";
		document.documentElement.classList.remove("dark");

		const shellWrap = document.createElement("div");
		shellWrap.className = "sui app-shell";
		const workbench = document.createElement("div");
		workbench.id = "axia-e2e-workbench";

		const editorCol = document.createElement("div");
		editorCol.id = "axia-e2e-editor-col";
		editorCol.className = "wrapper content-editor";

		const entryEditor = document.createElement("div");
		entryEditor.className = "entry-editor";
		const fieldsContainer = document.createElement("div");
		fieldsContainer.className = "fields";

		const previewCol = document.createElement("div");
		previewCol.id = "axia-e2e-preview-col";

		entryEditor.appendChild(fieldsContainer);
		editorCol.appendChild(entryEditor);
		workbench.append(editorCol, previewCol);
		shellWrap.appendChild(workbench);
		document.body.appendChild(shellWrap);

		type VNode = {
			type: string | ((props: Record<string, unknown>) => unknown);
			props: Record<string, unknown>;
			children: unknown[];
		};

		const createMiniReactRoot = (host: HTMLElement) => {
			let hooks: unknown[] = [];
			let hookCursor = 0;
			let pendingEffects: Array<{ idx: number; fn: () => unknown }> = [];
			let renderFn: (() => unknown) | null = null;
			let scheduled = false;

			const depsMatch = (a?: unknown[], b?: unknown[]) => {
				if (!a || !b || a.length !== b.length) return false;
				for (let i = 0; i < a.length; i += 1) {
					if (!Object.is(a[i], b[i])) return false;
				}
				return true;
			};

			const scheduleFlush = () => {
				if (scheduled) return;
				scheduled = true;
				queueMicrotask(() => {
					scheduled = false;
					flushRender();
				});
			};

			const MiniReact = {
				createElement(
					type: VNode["type"],
					props: Record<string, unknown> | null,
					...children: unknown[]
				): VNode {
					const flat: unknown[] = [];
					const push = (item: unknown) => {
						if (Array.isArray(item)) item.forEach(push);
						else if (item !== null && item !== undefined && item !== false)
							flat.push(item);
					};
					children.forEach(push);
					return { type, props: props || {}, children: flat };
				},
				useState(initial: unknown) {
					const idx = hookCursor++;
					if (!(idx in hooks)) {
						hooks[idx] =
							typeof initial === "function"
								? (initial as () => unknown)()
								: initial;
					}
					const setState = (next: unknown) => {
						const prev = hooks[idx];
						const resolved =
							typeof next === "function"
								? (next as (p: unknown) => unknown)(prev)
								: next;
						if (!Object.is(prev, resolved)) {
							hooks[idx] = resolved;
							scheduleFlush();
						}
					};
					return [hooks[idx], setState];
				},
				useRef(initial: unknown) {
					const idx = hookCursor++;
					if (!(idx in hooks)) {
						hooks[idx] = { current: initial };
					}
					return hooks[idx];
				},
				useMemo(factory: () => unknown, deps?: unknown[]) {
					const idx = hookCursor++;
					const prev = hooks[idx] as
						| { val: unknown; deps?: unknown[] }
						| undefined;
					if (prev && depsMatch(prev.deps, deps)) {
						return prev.val;
					}
					const val = factory();
					hooks[idx] = { val, deps };
					return val;
				},
				useCallback(fn: unknown, deps?: unknown[]) {
					return MiniReact.useMemo(() => fn, deps);
				},
				useEffect(fn: () => unknown, deps?: unknown[]) {
					const idx = hookCursor++;
					const prev = hooks[idx] as
						| { deps?: unknown[]; cleanup?: (() => void) | undefined }
						| undefined;
					if (prev && depsMatch(prev.deps, deps)) {
						return;
					}
					hooks[idx] = { deps, cleanup: prev?.cleanup };
					pendingEffects.push({ idx, fn });
				},
			};

			const expandTree = (node: unknown): unknown => {
				if (node === null || node === undefined || typeof node === "boolean") {
					return null;
				}
				if (typeof node === "string" || typeof node === "number") {
					return String(node);
				}
				if (Array.isArray(node)) {
					return node.map(expandTree).filter((n) => n !== null);
				}
				const v = node as VNode;
				if (typeof v.type === "function") {
					return expandTree(v.type({ ...v.props, children: v.children }));
				}
				return {
					type: v.type,
					props: v.props,
					children: v.children.map(expandTree).filter((n) => n !== null),
				};
			};

			const applyProps = (
				el: HTMLElement & { __handlers?: Record<string, EventListener> },
				props: Record<string, unknown>,
			) => {
				const handlers = el.__handlers || {};
				el.__handlers = handlers;

				for (const key of Object.keys(handlers)) {
					if (!(key in props)) {
						const prevHandler = handlers[key];
						if (prevHandler) {
							el.removeEventListener(key.slice(2).toLowerCase(), prevHandler);
						}
						delete handlers[key];
					}
				}

				const keepAttrs = new Set<string>();
				let hasInnerHtml = false;

				for (const [k, v] of Object.entries(props)) {
					if (k === "key" || k === "children" || k === "ref") continue;
					if (k === "dangerouslySetInnerHTML") {
						const htmlObj = v as { __html?: string } | null;
						const nextHtml = htmlObj?.__html ?? "";
						if (el.innerHTML !== nextHtml) {
							el.innerHTML = nextHtml;
						}
						hasInnerHtml = true;
						continue;
					}
					if (k.startsWith("on") && typeof v === "function") {
						const evName = k.slice(2).toLowerCase();
						const nextListener = v as EventListener;
						if (handlers[k] !== nextListener) {
							const prevListener = handlers[k];
							if (prevListener) el.removeEventListener(evName, prevListener);
							handlers[k] = nextListener;
							el.addEventListener(evName, nextListener);
						}
						continue;
					}
					if (k === "className") {
						keepAttrs.add("class");
						el.className = String(v || "");
						continue;
					}
					if (k === "style" && v && typeof v === "object") {
						keepAttrs.add("style");
						el.removeAttribute("style");
						for (const [sk, sv] of Object.entries(
							v as Record<string, unknown>,
						)) {
							if (sv === null || sv === undefined) continue;
							if (sk.startsWith("--")) {
								el.style.setProperty(sk, String(sv));
							} else {
								(el.style as unknown as Record<string, string>)[sk] =
									String(sv);
							}
						}
						continue;
					}
					if (k === "hidden") {
						const boolVal = Boolean(v);
						if (boolVal) keepAttrs.add("hidden");
						el.hidden = boolVal;
						continue;
					}
					if (k === "tabIndex") {
						keepAttrs.add("tabindex");
						el.tabIndex = Number(v);
						continue;
					}
					if (k === "src" && el instanceof HTMLIFrameElement) {
						keepAttrs.add("src");
						const nextSrc = String(v || "");
						if (el.getAttribute("src") !== nextSrc) {
							el.setAttribute("src", nextSrc);
						}
						continue;
					}
					if (v !== null && v !== undefined && v !== false) {
						keepAttrs.add(k);
						if (el.getAttribute(k) !== String(v)) {
							el.setAttribute(k, String(v));
						}
					}
				}

				for (const attr of Array.from(el.attributes)) {
					if (!keepAttrs.has(attr.name)) {
						el.removeAttribute(attr.name);
					}
				}

				if (props.ref) {
					if (typeof props.ref === "function") {
						(props.ref as (node: HTMLElement) => void)(el);
					} else if (typeof props.ref === "object") {
						(props.ref as { current: HTMLElement | null }).current = el;
					}
				}

				return hasInnerHtml;
			};

			const patchChildren = (parent: HTMLElement, nextList: unknown[]) => {
				const flat: unknown[] = [];
				const flatten = (arr: unknown[]) => {
					for (const item of arr) {
						if (Array.isArray(item)) flatten(item);
						else if (item !== null && item !== undefined) flat.push(item);
					}
				};
				flatten(nextList);

				for (let i = 0; i < flat.length; i += 1) {
					const spec = flat[i];
					const existing = parent.childNodes[i] || null;

					if (typeof spec === "string") {
						if (existing && existing.nodeType === 3) {
							if (existing.textContent !== spec) existing.textContent = spec;
						} else {
							const tn = document.createTextNode(spec);
							if (existing) parent.replaceChild(tn, existing);
							else parent.appendChild(tn);
						}
						continue;
					}

					const v = spec as {
						type: string;
						props: Record<string, unknown>;
						children: unknown[];
					};
					const tagUpper = v.type.toUpperCase();
					let domEl: HTMLElement;
					if (
						existing &&
						existing.nodeType === 1 &&
						(existing as HTMLElement).tagName === tagUpper
					) {
						domEl = existing as HTMLElement;
					} else {
						domEl = document.createElement(v.type);
						if (existing) parent.replaceChild(domEl, existing);
						else parent.appendChild(domEl);
					}
					const hasRawHtml = applyProps(domEl, v.props);
					if (!hasRawHtml) {
						patchChildren(domEl, v.children);
					}
				}

				while (parent.childNodes.length > flat.length && parent.lastChild) {
					parent.removeChild(parent.lastChild);
				}
			};

			const flushRender = () => {
				if (!renderFn) return;
				hookCursor = 0;
				pendingEffects = [];
				const tree = expandTree(renderFn());
				patchChildren(host, tree ? [tree] : []);
				const toRun = pendingEffects.slice();
				pendingEffects = [];
				for (const eff of toRun) {
					const slot = hooks[eff.idx] as {
						cleanup?: (() => void) | undefined;
					};
					if (typeof slot?.cleanup === "function") {
						slot.cleanup();
					}
					const nextCleanup = eff.fn();
					if (slot) {
						slot.cleanup =
							typeof nextCleanup === "function"
								? (nextCleanup as () => void)
								: undefined;
					}
				}
			};

			return {
				MiniReact,
				mount(fn: () => unknown) {
					hooks = [];
					renderFn = fn;
					flushRender();
				},
				rerender(fn: () => unknown) {
					renderFn = fn;
					flushRender();
				},
			};
		};

		const templates: Record<
			string,
			(props: Record<string, unknown>) => unknown
		> = {};
		const miniRoot = createMiniReactRoot(previewCol);

		const previewGlobal = (
			window as unknown as {
				AxiaStudioPreview: {
					registerAllPreviewTemplates: (cms: Record<string, unknown>) => void;
				};
			}
		).AxiaStudioPreview;

		previewGlobal.registerAllPreviewTemplates({
			React: miniRoot.MiniReact,
			registerPreviewStyle() {},
			registerPreviewTemplate(
				name: string,
				comp: (props: Record<string, unknown>) => unknown,
			) {
				templates[name] = comp;
			},
		});

		const readDataFromDom = (extra: Record<string, unknown>) => {
			const out: Record<string, unknown> = { ...extra };
			const setDeep = (pathStr: string, val: unknown) => {
				const segs = pathStr.split(".");
				let cur: Record<string, unknown> = out;
				for (let i = 0; i < segs.length - 1; i += 1) {
					const s = segs[i];
					if (!s) continue;
					if (!cur[s] || typeof cur[s] !== "object") cur[s] = {};
					cur = cur[s] as Record<string, unknown>;
				}
				const lastSeg = segs[segs.length - 1];
				if (lastSeg) {
					cur[lastSeg] = val;
				}
			};

			fieldsContainer
				.querySelectorAll<HTMLElement>("[data-key-path]")
				.forEach((f) => {
					const kp = f.getAttribute("data-key-path") || "";
					if (!kp || kp.includes(".0.")) return;
					const directInput = f.querySelector<
						HTMLInputElement | HTMLTextAreaElement
					>(
						":scope > label + input, :scope > label + textarea, :scope > input, :scope > textarea",
					);
					if (!directInput) return;
					if (
						directInput instanceof HTMLInputElement &&
						directInput.type === "checkbox"
					) {
						setDeep(kp, directInput.checked);
					} else {
						setDeep(kp, directInput.value);
					}
				});
			return out;
		};

		const setupScenario = (cfg: typeof opts, resetHooks: boolean) => {
			window.location.hash = cfg.hash;
			fieldsContainer.replaceChildren();

			for (const f of cfg.fields) {
				const sec = document.createElement("section");
				sec.setAttribute("data-key-path", f.keyPath);

				if (f.kind === "collapsible") {
					const hdr = document.createElement("header");
					const expBtn = document.createElement("button");
					expBtn.type = "button";
					expBtn.setAttribute("aria-expanded", "false");
					expBtn.textContent = f.keyPath;
					const innerWrap = document.createElement("div");
					innerWrap.hidden = true;
					expBtn.addEventListener("click", () => {
						const nextOpen = expBtn.getAttribute("aria-expanded") !== "true";
						expBtn.setAttribute("aria-expanded", nextOpen ? "true" : "false");
						innerWrap.hidden = !nextOpen;
					});
					hdr.appendChild(expBtn);
					sec.appendChild(hdr);

					if (f.children && f.children.length > 0) {
						for (const ch of f.children) {
							const nested = document.createElement("div");
							nested.setAttribute("data-key-path", ch.keyPath);
							const lbl = document.createElement("label");
							lbl.className = "e2e-field-label";
							lbl.textContent = ch.keyPath;
							const inp = document.createElement("input");
							if (ch.kind === "checkbox") {
								inp.type = "checkbox";
								inp.checked = Boolean(ch.value);
							} else {
								inp.type = "text";
								inp.className = "e2e-field-input";
								inp.value = String(ch.value ?? "");
							}
							lbl.appendChild(inp);
							nested.appendChild(lbl);
							innerWrap.appendChild(nested);
						}
					} else {
						const inp = document.createElement("input");
						inp.type = "text";
						inp.className = "e2e-field-input";
						inp.setAttribute("aria-label", f.keyPath);
						inp.value = String(f.value ?? "");
						innerWrap.appendChild(inp);
					}
					sec.appendChild(innerWrap);
				} else {
					const id = `e2e-input-${f.keyPath.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
					const lbl = document.createElement("label");
					lbl.className = "e2e-field-label";
					lbl.htmlFor = id;
					lbl.textContent = f.keyPath;
					sec.appendChild(lbl);

					if (f.heroPreviewSrc) {
						const img = document.createElement("img");
						img.src = f.heroPreviewSrc;
						img.alt = "Hero preview";
						img.width = 240;
						img.height = 135;
						sec.appendChild(img);
					}

					if (f.kind === "textarea") {
						const ta = document.createElement("textarea");
						ta.id = id;
						ta.rows = 5;
						ta.className = "e2e-field-input";
						ta.value = String(f.value ?? "");
						sec.appendChild(ta);
					} else if (f.kind === "checkbox") {
						const cb = document.createElement("input");
						cb.id = id;
						cb.type = "checkbox";
						cb.checked = Boolean(f.value);
						sec.appendChild(cb);
					} else {
						const inp = document.createElement("input");
						inp.id = id;
						inp.type = "text";
						inp.className = "e2e-field-input";
						inp.value = String(f.value ?? "");
						sec.appendChild(inp);
					}
				}

				fieldsContainer.appendChild(sec);
			}

			const tools = (
				window as unknown as {
					AxiaStudioTools: { syncStudioDock: () => void };
				}
			).AxiaStudioTools;
			tools.syncStudioDock();

			const Comp = templates[cfg.targetKey];
			if (!Comp) {
				throw new Error(
					`Missing registered preview template: ${cfg.targetKey}`,
				);
			}

			const renderCurrent = () =>
				Comp({
					entry: {
						slug: cfg.slug,
						data: readDataFromDom(cfg.extraData || {}),
					},
					getAsset: (p: string) => p,
					document,
				});

			if (resetHooks) {
				miniRoot.mount(renderCurrent);
			} else {
				miniRoot.rerender(renderCurrent);
			}

			editorCol.oninput = () => {
				miniRoot.rerender(renderCurrent);
			};
			editorCol.onchange = () => {
				miniRoot.rerender(renderCurrent);
			};
		};

		(
			window as unknown as {
				__switchStudioScenario: (nextCfg: typeof opts) => void;
			}
		).__switchStudioScenario = (nextCfg) => setupScenario(nextCfg, true);

		setupScenario(opts, true);
	}, initialOpts);
}

test("Sveltia Studio /admin/ boots with defer scripts and passes full R-35 interactive click-through (controls 1-13) plus coarse-pointer >= 44x44px tap targets", async ({
	browser,
}) => {
	const context = await browser.newContext({
		viewport: { width: 1440, height: 900 },
	});
	await installDeterministicEmbedStubs(context);
	const page = await context.newPage();
	const errors = trackPageErrors(page);

	await page.goto("/admin/");
	await page.waitForFunction(() => {
		const w = window as unknown as Record<string, unknown>;
		return Boolean(
			w.CMS && w.AxiaStudioProse && w.AxiaStudioPreview && w.AxiaStudioTools,
		);
	});

	const adminBoot = await page.evaluate(() => {
		const scripts = Array.from(
			document.querySelectorAll<HTMLScriptElement>("script[src]"),
		);
		return {
			robots:
				document
					.querySelector('meta[name="robots"]')
					?.getAttribute("content") ?? "",
			scriptCount: scripts.length,
			allDeferred: scripts.every((s) => s.defer),
			hasManualInit:
				(window as unknown as { CMS_MANUAL_INIT?: boolean }).CMS_MANUAL_INIT ===
				true,
		};
	});
	expect(adminBoot).toEqual({
		robots: "noindex, nofollow",
		scriptCount: 9,
		allDeferred: true,
		hasManualInit: true,
	});

	const editionFields = [
		{ keyPath: "title", value: "2.5D Fan Stage" },
		{ keyPath: "editionCode", value: "2.5D FAN STAGE" },
		{ keyPath: "urlSlug", value: "2.5D-Fanstage" },
		{
			keyPath: "subtitle",
			value: "Panggung komunitas 2.5D dan kreator di Kota Bandung.",
		},
		{ keyPath: "startDate", value: "2027-01-30" },
		{ keyPath: "endDate", value: "2027-01-31" },
		{ keyPath: "status", value: "upcoming" },
		{ keyPath: "venue", value: "Bhumi Kiwari" },
		{ keyPath: "city", value: "Kota Bandung" },
		{ keyPath: "htm", value: "Presale Rp 25.000" },
		{ keyPath: "themeMode", value: "light" },
		{ keyPath: "primaryColor", value: "#0c6fc4" },
		{
			keyPath: "heroImage",
			value: "/gallery/axia-wallpapers/01-desktop-stage-shards.webp",
			heroPreviewSrc: "/gallery/axia-wallpapers/01-desktop-stage-shards.webp",
		},
		{ keyPath: "heroPosition", value: "50% 25%" },
		{
			keyPath: "sections",
			kind: "collapsible" as const,
			children: [
				{ keyPath: "sections.lineup", kind: "checkbox" as const, value: true },
				{
					keyPath: "sections.tenants",
					kind: "checkbox" as const,
					value: false,
				},
			],
		},
		{ keyPath: "wikiLineup", value: "" },
		{ keyPath: "tickets", kind: "collapsible" as const, value: "" },
		{ keyPath: "floorMap", kind: "collapsible" as const, value: "" },
		{ keyPath: "tenants", value: "" },
		{ keyPath: "organizer", value: "" },
		{ keyPath: "socials.0.url", value: "https://instagram.com/wibu_baleendah" },
		{ keyPath: "socials.0.icon", value: "" },
		{
			keyPath: "body",
			kind: "textarea" as const,
			value:
				'Informasi edisi panggung utama.\n\n<TabGroup labels={["Info", "Aturan"]} client:load>\n  Buka pukul 10:00 WIB.\n\n  Patuhi panduan keamanan venue.\n</TabGroup>',
		},
	];

	await installStudioInteractiveHarness(page, {
		targetKey: "editions",
		hash: "#/collections/editions/entries/axia-stage-2026",
		slug: "axia-stage-2026",
		fields: editionFields,
	});

	const liveIframe = page.frameLocator(".axia-live-iframe");
	await expect(liveIframe.locator("#ep-preview-hero h1")).toHaveText(
		"2.5D Fan Stage",
	);

	if (SCREENSHOT_DIR) {
		await page.screenshot({
			path: path.join(SCREENSHOT_DIR, "01-studio-live-edition-light.png"),
			fullPage: false,
		});
	}

	// 1. Mode tabs: 1:1 Live View / Focus Card / Published Site (click + ArrowRight/ArrowLeft + unsaved draft Return to 1:1 Live View)
	const liveTab = page.locator("#axia-preview-tab-live");
	const focusTab = page.locator("#axia-preview-tab-focus");
	const pubTab = page.locator("#axia-preview-tab-published");

	await expect(liveTab).toHaveAttribute("aria-selected", "true");
	await focusTab.click();
	await expect(focusTab).toHaveAttribute("aria-selected", "true");
	await expect(page.locator(".axia-focus-wrap .axia-card")).toContainText(
		"2.5D Fan Stage",
	);
	await page
		.locator(".axia-focus-wrap")
		.getByRole("tab", { name: "Aturan" })
		.click();
	await expect(
		page.locator(".axia-focus-wrap .axia-tab-panel.is-active"),
	).toContainText("Patuhi panduan keamanan venue.");

	await focusTab.focus();
	await page.keyboard.press("ArrowRight");
	await expect(pubTab).toBeFocused();
	await expect(pubTab).toHaveAttribute("aria-selected", "true");
	await expect(page.locator(".axia-stage-status")).toContainText(
		"/events/2.5D-Fanstage/",
	);

	await page.keyboard.press("ArrowLeft");
	await expect(focusTab).toBeFocused();
	await page.keyboard.press("ArrowLeft");
	await expect(liveTab).toBeFocused();
	await expect(liveTab).toHaveAttribute("aria-selected", "true");

	// 2. Viewport buttons: Fit -> 1280 -> 820 -> 390 (+ keyboard roving)
	const vpToolbar = page.getByRole("toolbar", {
		name: "Preview viewport width",
	});
	await expect(
		vpToolbar.getByRole("button", { name: "Fit", exact: true }),
	).toHaveAttribute("aria-pressed", "true");

	for (const widthId of ["1280", "820", "390"] as const) {
		await vpToolbar.getByRole("button", { name: widthId, exact: true }).click();
		await expect(
			vpToolbar.getByRole("button", { name: widthId, exact: true }),
		).toHaveAttribute("aria-pressed", "true");
		await expect(page.locator(".axia-live-iframe")).toHaveAttribute(
			"width",
			widthId,
		);
	}
	await vpToolbar.getByRole("button", { name: "390", exact: true }).focus();
	await page.keyboard.press("ArrowRight");
	await expect(
		vpToolbar.getByRole("button", { name: "Fit", exact: true }),
	).toHaveAttribute("aria-pressed", "true");

	// 3. Inspect toggle + clicking [data-preview-field="venue"] inside /admin-preview/edition/ -> scrolls & focuses [data-key-path="venue"] in parent editor
	const inspectBtn = page.locator(".axia-inspect-toggle");
	await inspectBtn.click();
	await expect(inspectBtn).toHaveAttribute("aria-pressed", "true");
	await expect(liveIframe.locator("html")).toHaveAttribute(
		"data-axia-inspect",
		"true",
	);
	await liveIframe.locator('[data-preview-field="venue"]').first().click();
	await expect(page.locator('[data-key-path="venue"] input')).toBeFocused();
	await expect(page.locator('[data-key-path="venue"]')).toHaveClass(
		/is-axia-field-located/,
	);
	await inspectBtn.click();
	await expect(inspectBtn).toHaveAttribute("aria-pressed", "false");

	// 4. Dark / Light toggle -> updates both Studio and iframe .dark (+ Screenshot #2)
	const darkToggle = page.locator(".axia-theme-toggle");
	await expect(darkToggle).toHaveAttribute("aria-pressed", "false");
	await darkToggle.click();
	await expect(darkToggle).toHaveAttribute("aria-pressed", "true");
	await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
	await expect(page.locator("html")).toHaveClass(/dark/);
	await expect(liveIframe.locator("html")).toHaveClass(/dark/);

	if (SCREENSHOT_DIR) {
		await page.screenshot({
			path: path.join(SCREENSHOT_DIR, "02-studio-live-edition-dark.png"),
			fullPage: false,
		});
	}

	await darkToggle.click();
	await expect(darkToggle).toHaveAttribute("aria-pressed", "false");
	await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
	await expect(liveIframe.locator("html")).not.toHaveClass(/dark/);

	// 5. Sticky Jumpbar (Alt+J focus, ArrowRight/ArrowLeft, pill click, Expand All / Collapse All)
	await page.keyboard.press("Alt+j");
	const jumpPills = page.locator(".axia-cms-jump-pill");
	await expect(jumpPills.first()).toBeFocused();
	await page.keyboard.press("ArrowRight");
	await expect(jumpPills.nth(1)).toBeFocused();
	await expect(jumpPills.nth(1)).toHaveClass(/is-active/);
	await page.keyboard.press("ArrowLeft");
	await expect(jumpPills.first()).toBeFocused();

	await page.locator('[data-axia-jump="lineup"]').click();
	await expect(
		page.locator('[data-key-path="wikiLineup"] input'),
	).toBeFocused();

	const toggleAllBtn = page.locator(".axia-cms-toggle-all");
	await expect(toggleAllBtn).toHaveText("Expand All");
	await toggleAllBtn.click();
	await expect(toggleAllBtn).toHaveText("Collapse All");
	await expect(
		page.locator('[data-key-path="sections"] > header button'),
	).toHaveAttribute("aria-expanded", "true");
	await toggleAllBtn.click();
	await expect(toggleAllBtn).toHaveText("Expand All");
	await expect(
		page.locator('[data-key-path="sections"] > header button'),
	).toHaveAttribute("aria-expanded", "false");

	// 6. Essentials / All Fields (+N) toggle (including auto-revealing checked editions.sections.<key>)
	const essBtn = page.locator('[data-axia-focus-btn="essentials"]');
	const allBtn = page.locator('[data-axia-focus-btn="all"]');
	await expect(essBtn).toHaveAttribute("aria-pressed", "true");
	await expect(allBtn).toContainText(/All Fields \(\+\d+\)/);
	await expect(page.locator('[data-key-path="tenants"]')).toBeHidden();
	await expect(page.locator('[data-key-path="organizer"]')).toBeHidden();

	await page.locator('[data-key-path="sections"] > header button').click();
	await page
		.locator('[data-key-path="sections.tenants"] input[type="checkbox"]')
		.check();
	await expect(page.locator('[data-key-path="tenants"]')).toBeVisible();

	await allBtn.click();
	await expect(allBtn).toHaveAttribute("aria-pressed", "true");
	await expect(page.locator('[data-key-path="organizer"]')).toBeVisible();

	await allBtn.focus();
	await page.keyboard.press("ArrowLeft");
	await expect(essBtn).toBeFocused();
	await expect(essBtn).toHaveAttribute("aria-pressed", "true");

	// 11. Hero Focal Point Picker <dialog> -> click stage / preset chip / Arrow key -> updates "X% Y%"
	await page
		.locator(".axia-studio-dock")
		.getByRole("button", { name: "Focal Point" })
		.click();
	const focalModal = page.locator("#axia-focal-modal");
	await expect(focalModal).toHaveAttribute("open", "");
	await focalModal.locator(".axia-focal-stage").click({
		position: { x: 80, y: 50 },
	});
	await focalModal.getByRole("button", { name: "Center (50% 50%)" }).click();
	await expect(focalModal).toContainText("Selected object-position: 50% 50%");
	await focalModal.locator(".axia-focal-stage").focus();
	await page.keyboard.press("ArrowRight");
	await page.keyboard.press("ArrowDown");
	await expect(focalModal).toContainText("Selected object-position: 55% 55%");
	await focalModal
		.getByRole("button", { name: "Apply Focal Position" })
		.click();
	await expect(focalModal).not.toHaveAttribute("open", "");
	await expect(
		page.locator('[data-key-path="heroPosition"] input'),
	).toHaveValue("55% 55%");

	// 10. Iconify Picker <dialog> -> URL auto-detect (instagram.com -> fa7-brands:instagram), unbundled prefix warning, select icon
	await allBtn.click();
	const iconInput = page.locator('[data-key-path="socials.0.icon"] input');
	await iconInput.focus();
	await expect(page.locator(".axia-contextual-bar")).toBeVisible();
	await page
		.locator(".axia-contextual-bar")
		.getByRole("button", { name: "Auto-Detect from URL" })
		.click();
	await expect(iconInput).toHaveValue("fa7-brands:instagram");

	await page
		.locator(".axia-studio-dock")
		.getByRole("button", { name: "Icons", exact: true })
		.click();
	const iconModal = page.locator("#axia-icon-modal");
	await expect(iconModal).toHaveAttribute("open", "");
	const iconSearch = iconModal.locator(".axia-dialog-search");
	await iconSearch.fill("lucide:sparkles");
	await expect(iconModal.locator(".axia-advisory-card")).toContainText(
		"uses an unbundled icon prefix",
	);
	await iconSearch.fill("youtube");
	await iconModal.locator(".axia-icon-tile").first().click();
	await expect(iconModal).not.toHaveAttribute("open", "");
	await expect(iconInput).toHaveValue("fa7-brands:youtube");

	// 12. Contextual Preset Chips -> click chip to populate input
	const cityInput = page.locator('[data-key-path="city"] input');
	await cityInput.focus();
	await expect(page.locator(".axia-contextual-bar")).toContainText(
		"Quick presets (city):",
	);
	await page
		.locator(".axia-contextual-bar")
		.getByRole("button", { name: "Jakarta", exact: true })
		.click();
	await expect(cityInput).toHaveValue("Jakarta");

	// 8. Ctrl+K Command Palette <dialog> -> open, Escape, backdrop light-dismiss, filter & run command
	await page.keyboard.press("Control+k");
	const cmdDialog = page.locator("#axia-cmd-palette");
	await expect(cmdDialog).toHaveAttribute("open", "");
	await page.keyboard.press("Escape");
	await expect(cmdDialog).not.toHaveAttribute("open", "");

	await page
		.locator(".axia-studio-dock")
		.getByRole("button", { name: /Command Palette/ })
		.click();
	await expect(cmdDialog).toHaveAttribute("open", "");
	await page.mouse.click(8, 8);
	await expect(cmdDialog).not.toHaveAttribute("open", "");

	await page.keyboard.press("Control+k");
	await expect(cmdDialog).toHaveAttribute("open", "");
	await cmdDialog.locator(".axia-dialog-search").fill("Focus Field: htm");
	await page.keyboard.press("Enter");
	await expect(cmdDialog).not.toHaveAttribute("open", "");
	await expect(page.locator('[data-key-path="htm"] input')).toBeFocused();

	// 9. [[Wiki Link]] Search & Insert <dialog> -> search context.json, filter collection, insert inline & card [[...]]
	const bodyTextarea = page.locator('[data-key-path="body"] textarea');
	await bodyTextarea.fill("");
	await bodyTextarea.focus();
	await page
		.locator(".axia-studio-dock")
		.getByRole("button", { name: "[[Wiki Link]]" })
		.click();
	const wikiModal = page.locator("#axia-wiki-modal");
	await expect(wikiModal).toHaveAttribute("open", "");
	await expect
		.poll(async () => wikiModal.locator(".axia-advisory-card").count())
		.toBeGreaterThan(0);

	await wikiModal
		.getByRole("button", { name: "Performers", exact: true })
		.click();
	await wikiModal.getByLabel("Search entries").fill("hana-minase");
	await wikiModal.getByLabel("Optional custom label").fill("Hana Stage");
	await wikiModal
		.getByRole("button", { name: "Insert Inline" })
		.first()
		.click();
	await expect(wikiModal).not.toHaveAttribute("open", "");
	await expect(bodyTextarea).toHaveValue(
		"[[performers/hana-minase|Hana Stage]]",
	);

	await page
		.locator(".axia-studio-dock")
		.getByRole("button", { name: "[[Wiki Link]]" })
		.click();
	await expect(wikiModal).toHaveAttribute("open", "");
	await wikiModal.getByRole("button", { name: "Wiki", exact: true }).click();
	await wikiModal.getByLabel("Search entries").fill("hayu-utaodo");
	await wikiModal
		.getByRole("button", { name: "Insert Rich Card" })
		.first()
		.click();
	await expect(bodyTextarea).toHaveValue(
		/^\[\[performers\/hana-minase\|Hana Stage\]\]\n\n\[\[wiki\/hayu-utaodo\]\]\n\n$/,
	);

	// 7. Starter Presets menu + unsaved draft "Return to 1:1 Live View"
	await page.evaluate(() => {
		const w = window as unknown as {
			__switchStudioScenario: (cfg: Record<string, unknown>) => void;
		};
		w.__switchStudioScenario({
			targetKey: "events",
			hash: "#/collections/events/new",
			slug: "",
			fields: [
				{ keyPath: "title", value: "Draft Matsuri" },
				{ keyPath: "startDate", value: "2027-02-14" },
				{ keyPath: "venue", value: "Gedung Sate" },
				{ keyPath: "city", value: "" },
				{ keyPath: "region", value: "" },
				{ keyPath: "eventType", value: "" },
				{ keyPath: "timezone", value: "" },
				{ keyPath: "time", value: "14:00 - 22:00" },
				{ keyPath: "description", value: "" },
				{ keyPath: "organizer", value: "" },
				{ keyPath: "body", kind: "textarea", value: "" },
			],
		});
	});

	await page.locator("#axia-preview-tab-published").click();
	await expect(page.locator(".axia-empty-state")).toContainText(
		"Entry not published yet",
	);
	await page.getByRole("button", { name: "Return to 1:1 Live View" }).click();
	await expect(page.locator("#axia-preview-tab-live")).toHaveAttribute(
		"aria-selected",
		"true",
	);

	await page
		.locator(".axia-studio-dock")
		.getByRole("button", { name: "+ Starter Preset" })
		.click();
	const presetsPop = page.locator("#axia-presets-popover");
	await expect(presetsPop).toBeVisible();
	await presetsPop
		.getByRole("button", { name: "Bandung Matsuri / Bunkasai" })
		.click();
	await expect(page.locator('[data-key-path="city"] input')).toHaveValue(
		"Kota Bandung",
	);
	await expect(page.locator('[data-key-path="region"] input')).toHaveValue(
		"Jawa Barat",
	);
	await expect(page.locator('[data-key-path="eventType"] input')).toHaveValue(
		"Matsuri / Bunkasai",
	);
	await expect(page.locator('[data-key-path="time"] input')).toHaveValue(
		"14:00 - 22:00",
	);
	await expect(page.locator('[data-key-path="body"] textarea')).toHaveValue(
		/## Ringkasan Acara/,
	);

	// 13. Readiness & Em-Dash + MDX Import Assistant -> detect U+2014 & missing import -> 1-click fixes
	await page.evaluate(() => {
		const w = window as unknown as {
			__switchStudioScenario: (cfg: Record<string, unknown>) => void;
		};
		w.__switchStudioScenario({
			targetKey: "posts",
			hash: "#/collections/posts/new",
			slug: "",
			fields: [
				{ keyPath: "title", value: "Liputan Panggung \u2014 Bandung" },
				{ keyPath: "published", value: "2026-12-06" },
				{ keyPath: "useRandomCover", kind: "checkbox", value: true },
				{ keyPath: "updated", value: "" },
				{
					keyPath: "body",
					kind: "textarea",
					value: '<Badge type="tip">Sorotan</Badge>',
				},
			],
		});
	});

	const readinessBtn = page.locator("[data-axia-readiness-btn]");
	await expect(readinessBtn).toHaveText("Readiness: 2 Checks");
	await expect(readinessBtn).toHaveClass(/is-advisory/);
	await readinessBtn.click();

	const readinessPop = page.locator("#axia-readiness-popover");
	await expect(readinessPop).toBeVisible();
	await expect(readinessPop).toContainText("Em dash detected in title");
	await expect(readinessPop).toContainText(
		'importing from "@components/firefly-mdx"',
	);

	await readinessPop
		.getByRole("button", { name: "Replace with comma" })
		.click();
	await expect(page.locator('[data-key-path="title"] input')).toHaveValue(
		"Liputan Panggung, Bandung",
	);

	await readinessPop
		.getByRole("button", { name: "Prepend MDX Import" })
		.click();
	await expect(page.locator('[data-key-path="body"] textarea')).toHaveValue(
		/^import \{ Badge \} from "@components\/firefly-mdx";/,
	);
	await expect(readinessBtn).toHaveText("Readiness: Ready");
	await expect(readinessBtn).toHaveClass(/is-ready/);

	expect(errors).toEqual([]);
	await context.close();

	// Coarse-pointer (pointer: coarse, 390x844) tap target bounding boxes >= 44x44px
	const mobileContext = await browser.newContext({
		viewport: { width: 390, height: 844 },
		hasTouch: true,
		isMobile: true,
	});
	await installDeterministicEmbedStubs(mobileContext);
	const mobilePage = await mobileContext.newPage();
	const mobileErrors = trackPageErrors(mobilePage);

	await mobilePage.goto("/admin/");
	await mobilePage.waitForFunction(() => {
		const w = window as unknown as Record<string, unknown>;
		return Boolean(
			w.AxiaStudioProse && w.AxiaStudioPreview && w.AxiaStudioTools,
		);
	});
	expect(
		await mobilePage.evaluate(
			() => window.matchMedia("(pointer: coarse)").matches,
		),
	).toBe(true);

	await installStudioInteractiveHarness(mobilePage, {
		targetKey: "editions",
		hash: "#/collections/editions/entries/axia-stage-2026",
		slug: "axia-stage-2026",
		fields: editionFields,
	});

	const tapSelectors = [
		".axia-cms-jump-pill",
		".axia-studio-dock .axia-studio-btn",
		".axia-cms-toggle-all",
		".axia-mode-tab",
		".axia-viewport-btn",
		".axia-inspect-toggle",
		".axia-theme-toggle",
	];

	for (const selector of tapSelectors) {
		const controls = mobilePage.locator(selector);
		const count = await controls.count();
		expect(count, `Expected visible controls for ${selector}`).toBeGreaterThan(
			0,
		);
		for (let i = 0; i < count; i += 1) {
			const item = controls.nth(i);
			if (!(await item.isVisible())) continue;
			const box = await item.boundingBox();
			if (!box) {
				throw new Error(`Missing boundingBox for ${selector}[${i}]`);
			}
			expect(
				Math.round(box.width),
				`Tap width < 44px on ${selector}[${i}] (${box.width}px)`,
			).toBeGreaterThanOrEqual(44);
			expect(
				Math.round(box.height),
				`Tap height < 44px on ${selector}[${i}] (${box.height}px)`,
			).toBeGreaterThanOrEqual(44);
		}
	}

	expect(mobileErrors).toEqual([]);
	await mobileContext.close();
});
