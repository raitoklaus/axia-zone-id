(() => {
	const BUNDLED_SETS = [
		"material-symbols",
		"fa7-brands",
		"fa7-regular",
		"fa7-solid",
		"simple-icons",
		"mdi",
		"mingcute",
	];

	const SECTION_MAPS = {
		editions: [
			{
				id: "core",
				label: "Identity",
				sub: "Title, code, dates & status",
				firstField: "title",
			},
			{
				id: "venue",
				label: "Venue & Info",
				sub: "Location, admission & links",
				firstField: "venue",
			},
			{
				id: "visuals",
				label: "Theme & Hero",
				sub: "Colors, layout & key visual",
				firstField: "themeMode",
			},
			{
				id: "modules",
				label: "Modules",
				sub: "Section toggles & TBA notes",
				firstField: "sections",
			},
			{
				id: "lineup",
				label: "Lineup & Rundown",
				sub: "Performers, schedule & updates",
				firstField: "wikiLineup",
			},
			{
				id: "tickets",
				label: "Tickets & Merch",
				sub: "Passes, open calls & goods",
				firstField: "tickets",
			},
			{
				id: "venue-ops",
				label: "Map, Tenants & FAQ",
				sub: "Floor map, booths, access & partners",
				firstField: "floorMap",
			},
			{
				id: "body",
				label: "Editorial",
				sub: "Microsite markdown body",
				firstField: "body",
			},
		],
		events: [
			{
				id: "essentials",
				label: "Essentials",
				sub: "Title, dates & status",
				firstField: "title",
			},
			{
				id: "location",
				label: "Location & HTM",
				sub: "Venue, city, hours & admission",
				firstField: "venue",
			},
			{
				id: "media",
				label: "Banner & Lineup",
				sub: "Summary, image, lineup & notes",
				firstField: "description",
			},
			{
				id: "organizer",
				label: "Organizer & Links",
				sub: "EO, Instagram, tickets & maps",
				firstField: "organizer",
			},
		],
		posts: [
			{
				id: "writing",
				label: "Writing",
				sub: "Title, cover, tags & content",
				firstField: "title",
			},
			{
				id: "meta",
				label: "Metadata & Options",
				sub: "Series, author, license & password",
				firstField: "updated",
			},
		],
		performers: [
			{
				id: "profile",
				label: "Profile",
				sub: "Name, role, category & avatar",
				firstField: "name",
			},
			{
				id: "infobox",
				label: "Infobox & Links",
				sub: "Aliases, city, socials & tags",
				firstField: "aliases",
			},
			{
				id: "bio",
				label: "Wiki Article",
				sub: "Full performer biography",
				firstField: "body",
			},
		],
		wiki: [
			{
				id: "basics",
				label: "Basics",
				sub: "Title, category, summary & emblem",
				firstField: "title",
			},
			{
				id: "infobox",
				label: "Infobox & Links",
				sub: "Metadata rows, links & tags",
				firstField: "aliases",
			},
			{
				id: "content",
				label: "Wiki Content",
				sub: "Full article markdown",
				firstField: "body",
			},
		],
		projects: [
			{
				id: "overview",
				label: "Overview",
				sub: "Title, status, cover & links",
				firstField: "title",
			},
			{
				id: "details",
				label: "Details",
				sub: "Project documentation body",
				firstField: "body",
			},
		],
		dynamic: [
			{
				id: "moment",
				label: "Timestamp & Place",
				sub: "Date, pin & location",
				firstField: "published",
			},
			{
				id: "content",
				label: "Moment Text",
				sub: "Short community update",
				firstField: "body",
			},
		],
		about: [
			{
				id: "header",
				label: "Header",
				sub: "Title & meta description",
				firstField: "title",
			},
			{
				id: "content",
				label: "About Content",
				sub: "Markdown page body",
				firstField: "body",
			},
		],
		guestbook: [
			{
				id: "header",
				label: "Header",
				sub: "Title & meta description",
				firstField: "title",
			},
			{
				id: "content",
				label: "Guestbook Intro",
				sub: "Markdown page body",
				firstField: "body",
			},
		],
		friends: [
			{
				id: "header",
				label: "Header",
				sub: "Title & meta description",
				firstField: "title",
			},
			{
				id: "content",
				label: "Friends Note",
				sub: "MDX page body",
				firstField: "body",
			},
		],
		settings_site: [
			{
				id: "identity",
				label: "Site & Theme",
				sub: "Branding, hue, layout & gates",
				firstField: "site",
			},
			{
				id: "pages",
				label: "Page Toggles",
				sub: "Enable or hide site routes",
				firstField: "pages",
			},
			{
				id: "analytics",
				label: "Analytics",
				sub: "Umami tracking options",
				firstField: "analytics",
			},
		],
		settings_banner: [
			{
				id: "banner",
				label: "Hero Banner",
				sub: "Wallpapers, focal point & waves",
				firstField: "banner",
			},
			{
				id: "announcement",
				label: "Announcement",
				sub: "Sidebar announcement bar",
				firstField: "announcement",
			},
		],
		settings_event_portal: [
			{
				id: "brand",
				label: "Portal Brand",
				sub: "Name, mascot & theme colors",
				firstField: "brandName",
			},
			{
				id: "feeds",
				label: "Feeds & Footer",
				sub: "Announcements, socials & footer",
				firstField: "announcements",
			},
		],
		mediaPartnerProposal: [
			{
				id: "status",
				label: "Status & Hero",
				sub: "Open/Closed, deadline & key visual",
				firstField: "editionSlug",
			},
			{
				id: "links",
				label: "Forms & Press Kit",
				sub: "Google Form, Press Kit & Fact Sheet",
				firstField: "googleFormUrl",
			},
			{
				id: "packages",
				label: "Packages & Rules",
				sub: "Partnership tracks, rules & FAQ",
				firstField: "packages",
			},
		],
		boothGuide: [
			{
				id: "summary",
				label: "Summary & Hero",
				sub: "Title, dates & payment overview",
				firstField: "editionSlug",
			},
			{
				id: "maps",
				label: "Maps & Slot Status",
				sub: "Saung B, full venue, rain warning & slots",
				firstField: "boothMapImage",
			},
			{
				id: "packages",
				label: "Packages & Desk",
				sub: "Pricing table, DP 50%, photo & SVG labels",
				firstField: "packages",
			},
			{
				id: "curation",
				label: "Curation & Logistics",
				sub: "7-day curation, DP 50% & event-day logistics",
				firstField: "curationSteps",
			},
			{
				id: "rules",
				label: "Rules & FAQ",
				sub: "Booth rules & exhibitor FAQ items",
				firstField: "rulesIntro",
			},
			{
				id: "registration",
				label: "Registration & CP",
				sub: "Form overrides, WhatsApp CP & fandoms",
				firstField: "registrationIntro",
			},
		],
		rpd: [
			{
				id: "mode-event",
				label: "Mode & Event",
				sub: "Page mode, linked edition, or standalone /utaodo/ metadata",
				firstField: "pageMode",
			},
			{
				id: "summary",
				label: "Summary & Host",
				sub: "Title, schedule, host & status",
				firstField: "pageTitle",
			},
			{
				id: "guidelines",
				label: "Guidelines",
				sub: "Short rules before adding songs",
				firstField: "guidelinesTitle",
			},
			{
				id: "padlet",
				label: "Padlet Embed",
				sub: "Toggle, embed URL & iframe height",
				firstField: "showPadletEmbed",
			},
			{
				id: "setlist",
				label: "RPD Setlist",
				sub: "Curated songs & lazy YouTube links",
				firstField: "setlistTitle",
			},
			{
				id: "recap",
				label: "Post-Event Video & Photos",
				sub: "Recap videos, Google Photos albums & highlights",
				firstField: "recapSectionTitle",
			},
		],
		settings_music: [
			{
				id: "player",
				label: "Player",
				sub: "Navbar/sidebar & playback mode",
				firstField: "showInNavbar",
			},
			{
				id: "sources",
				label: "Playlist & Meting",
				sub: "Local tracks or Meting API",
				firstField: "playlist",
			},
		],
		settings_profile_sponsor: [
			{
				id: "profile",
				label: "Author Profile",
				sub: "Sidebar avatar, bio & links",
				firstField: "profile",
			},
			{
				id: "sponsor",
				label: "Sponsor Page",
				sub: "Support methods & sponsors",
				firstField: "sponsor",
			},
		],
		settings_friends: [
			{
				id: "directory",
				label: "Friends Cards",
				sub: "Partner & community site directory",
				firstField: "friends",
			},
		],
		settings_booknav: [
			{
				id: "groups",
				label: "Bookmark Groups",
				sub: "Curated ACG & utility links",
				firstField: "booknav",
			},
		],
		settings_gallery: [
			{
				id: "layout",
				label: "Grid Layout",
				sub: "Masonry column width",
				firstField: "columnWidth",
			},
			{
				id: "albums",
				label: "Photo Albums",
				sub: "Album folders, covers & metadata",
				firstField: "albums",
			},
		],
	};

	const ESSENTIAL_FIELDS = {
		editions: new Set([
			"title",
			"editionCode",
			"urlSlug",
			"subtitle",
			"startDate",
			"endDate",
			"status",
			"draft",
			"venue",
			"city",
			"region",
			"eventType",
			"entryType",
			"htm",
			"time",
			"timezone",
			"ticketUrl",
			"themeMode",
			"primaryColor",
			"secondaryColor",
			"logoImage",
			"heroLayout",
			"heroArtStyle",
			"heroImage",
			"heroPosition",
			"sections",
			"body",
		]),
		events: new Set([
			"title",
			"startDate",
			"endDate",
			"status",
			"venue",
			"city",
			"region",
			"eventType",
			"entryType",
			"htm",
			"image",
			"description",
			"body",
		]),
		posts: new Set([
			"title",
			"published",
			"draft",
			"description",
			"image",
			"useRandomCover",
			"category",
			"tags",
			"body",
		]),
		performers: new Set([
			"name",
			"role",
			"category",
			"avatar",
			"bio",
			"city",
			"status",
			"socials",
			"body",
		]),
		wiki: new Set([
			"title",
			"category",
			"summary",
			"image",
			"city",
			"status",
			"links",
			"body",
		]),
	};

	const EDITION_SECTION_TO_FIELDS = {
		news: ["news"],
		mascot: ["mascot"],
		lineup: ["wikiLineup", "guests"],
		rundown: ["rundown"],
		tickets: ["tickets", "ticketing"],
		registration: ["registrations"],
		floorMap: ["floorMap"],
		tenants: ["tenants"],
		merch: ["merch"],
		access: ["access"],
		partners: ["partners"],
		faq: ["faq"],
	};

	const STARTER_PRESETS = {
		events: [
			{
				id: "bandung-matsuri",
				label: "Bandung Matsuri / Bunkasai",
				values: {
					city: "Kota Bandung",
					region: "Jawa Barat",
					eventType: "Matsuri / Bunkasai",
					timezone: "WIB",
					time: "10:00 - 20:00",
					body: "## Ringkasan Acara\n\n## Jadwal & Tiket\n\n## Lineup & Catatan\n",
				},
			},
			{
				id: "idol-live",
				label: "Idol / Anisong Live",
				values: {
					city: "Kota Bandung",
					region: "Jawa Barat",
					eventType: "Idol / Anisong Live",
					entryType: "paid",
					timezone: "WIB",
					time: "13:00 - 21:00",
					body: "## Ringkasan Live\n\n## Informasi Tiket & Open Gate\n\n## Peraturan Penonton\n",
				},
			},
			{
				id: "anikura-night",
				label: "Anikura / DJ Night",
				values: {
					city: "Kota Bandung",
					region: "Jawa Barat",
					eventType: "Anikura / DJ Night",
					entryType: "paid",
					timezone: "WIB",
					time: "18:00 - 23:00",
					body: "## Konsep & DJ Lineup\n\n## Informasi Masuk & Venue\n",
				},
			},
			{
				id: "jabodetabek-con",
				label: "Jabodetabek Convention",
				values: {
					city: "Jakarta",
					region: "Jabodetabek",
					eventType: "Convention / Expo",
					entryType: "paid",
					timezone: "WIB",
					time: "10:00 - 21:00",
					body: "## Ringkasan Konvensi\n\n## Highlight Area & Creator Market\n\n## Akses Transportasi & Tiket\n",
				},
			},
		],
		performers: [
			{
				id: "chika-idol",
				label: "Chika Idol",
				values: {
					category: "Chika Idol",
					status: "Active",
					city: "Kota Bandung",
					body: "## Profil Grup\n\n## Diskografi & Lagu Orisinal\n\n## Riwayat Panggung\n",
				},
			},
			{
				id: "anisong-vocalist",
				label: "Anisong Vocalist",
				values: {
					category: "Anisong Vocalist",
					status: "Active",
					city: "Kota Bandung",
					body: "## Profil Vokalis\n\n## Repertoar & Kolaborasi\n",
				},
			},
			{
				id: "anikura-dj",
				label: "Anikura DJ",
				values: {
					category: "Anikura DJ",
					status: "Active",
					city: "Kota Bandung",
					body: "## Profil DJ\n\n## Genre & Setlist Khas\n",
				},
			},
			{
				id: "band-collective",
				label: "Band / Collective",
				values: {
					category: "Band",
					status: "Active",
					city: "Kota Bandung",
					body: "## Profil Band\n\n## Formasi & Rilisan\n",
				},
			},
		],
		posts: [
			{
				id: "event-recap",
				label: "Liputan Event (Recap)",
				values: {
					category: "Event Recap",
					lang: "",
					body: "## Suasana & Sorotan Utama\n\n## Penampilan Panggung\n\n## Catatan Penutup\n",
				},
			},
			{
				id: "scene-guide",
				label: "Panduan Scene ACG (Guide)",
				values: {
					category: "Scene Guide",
					lang: "",
					body: "## Gambaran Umum\n\n## Panduan untuk Pengunjung Baru\n\n## Referensi Komunitas\n",
				},
			},
			{
				id: "community-news",
				label: "Pengumuman Komunitas",
				values: {
					category: "Announcement",
					lang: "",
					body: "## Ringkasan Pengumuman\n\n## Jadwal & Cara Berpartisipasi\n",
				},
			},
		],
	};

	const CONTEXTUAL_CHIPS = {
		city: ["Kota Bandung", "Jakarta", "Tangerang", "Depok", "Bekasi", "Bogor"],
		htm: [
			"Free Entry",
			"Rp 35.000",
			"Rp 50.000",
			"Presale Rp 50.000 / OTS Rp 75.000",
		],
		time: ["10:00 - 21:00", "10:00 - 18:00", "13:00 - 21:00", "18:00 - 23:00"],
		status: ["Active", "Hiatus", "Disbanded", "Archived"],
		lang: ["id", "en", "ja"],
		"site.timezone": ["Asia/Jakarta", "Asia/Makassar", "Asia/Jayapura"],
		tier: ["Guest Star", "Performer", "MC / Host", "DJ", "Judge"],
		stage: ["Main Stage", "Mini Stage", "Creator Area"],
		"registrations.category": [
			"Competition",
			"Creator Booth",
			"Tenant F&B",
			"Community",
		],
		"tenants.category": ["Creator Booth", "Fanmerch", "Cosplay Booth", "F&B"],
		"faq.category": ["General", "Tickets", "Cosplay & Rules", "Venue"],
	};

	const ICON_PRESETS = [
		{
			id: "fa7-brands:instagram",
			label: "Instagram",
			group: "Social",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>',
		},
		{
			id: "fa7-brands:youtube",
			label: "YouTube",
			group: "Social",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="4"/><polygon points="10 9 15 12 10 15 10 9"/></svg>',
		},
		{
			id: "fa7-brands:tiktok",
			label: "TikTok",
			group: "Social",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>',
		},
		{
			id: "fa7-brands:x-twitter",
			label: "X / Twitter",
			group: "Social",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4l16 16M20 4L4 20"/></svg>',
		},
		{
			id: "fa7-brands:discord",
			label: "Discord",
			group: "Social",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="18" height="12" rx="4"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/></svg>',
		},
		{
			id: "fa7-brands:github",
			label: "GitHub",
			group: "Social",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
		},
		{
			id: "fa7-brands:spotify",
			label: "Spotify",
			group: "Music",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M8 11.5c2.5-1 5.5-1 8 .5M8.5 14.5c2-.7 4.5-.7 6.5.5"/></svg>',
		},
		{
			id: "fa7-brands:facebook",
			label: "Facebook",
			group: "Social",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>',
		},
		{
			id: "fa7-brands:threads",
			label: "Threads",
			group: "Social",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M15 12a3 3 0 1 1-3-3c2.5 0 4 1.5 4 4.5"/></svg>',
		},
		{
			id: "fa7-brands:soundcloud",
			label: "SoundCloud",
			group: "Music",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17h12a4 4 0 0 0 0-8 5 5 0 0 0-9.5-1.5"/></svg>',
		},
		{
			id: "simple-icons:pixiv",
			label: "Pixiv",
			group: "Creator",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 20V6a5 5 0 0 1 5-2h1a4 4 0 0 1 0 8H7"/></svg>',
		},
		{
			id: "simple-icons:ko-fi",
			label: "Ko-fi / Support",
			group: "Support",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 8h12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8zm12 1h2a2 2 0 0 1 0 4h-2"/></svg>',
		},
		{
			id: "material-symbols:link-rounded",
			label: "Website Link",
			group: "General",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
		},
		{
			id: "material-symbols:public",
			label: "Official Portal",
			group: "General",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>',
		},
		{
			id: "material-symbols:confirmation-number-rounded",
			label: "Tickets",
			group: "Events",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8z"/></svg>',
		},
		{
			id: "material-symbols:location-on-rounded",
			label: "Venue Pin",
			group: "Events",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>',
		},
		{
			id: "material-symbols:qr-code-2-rounded",
			label: "QRIS Payment",
			group: "Support",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3z"/></svg>',
		},
		{
			id: "mingcute:microphone-line",
			label: "Vocal / Stage",
			group: "Music",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8"/></svg>',
		},
		{
			id: "mingcute:headphone-line",
			label: "DJ / Audio",
			group: "Music",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1"/><rect x="17" y="13" width="4" height="6" rx="1"/></svg>',
		},
		{
			id: "mdi:account-music",
			label: "Performer",
			group: "Music",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="8" r="4"/><path d="M4 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M18 8v6a2 2 0 1 1-2-2"/></svg>',
		},
		{
			id: "fa7-solid:globe",
			label: "Community Hub",
			group: "General",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/></svg>',
		},
		{
			id: "fa7-regular:calendar",
			label: "Schedule",
			group: "Events",
			svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
		},
	];

	const COLLECTION_NAV_TARGETS = [
		{ label: "Go to Event Portal Editions", hash: "#/collections/editions" },
		{ label: "Go to Event Calendar", hash: "#/collections/events" },
		{ label: "Go to Blog Posts", hash: "#/collections/posts" },
		{ label: "Go to Moments", hash: "#/collections/dynamic" },
		{ label: "Go to Projects", hash: "#/collections/projects" },
		{ label: "Go to Performer Wiki", hash: "#/collections/performers" },
		{ label: "Go to Wiki Hub Articles", hash: "#/collections/wiki" },
		{
			label: "Edit About Page",
			hash: "#/collections/pages/entries/about",
		},
		{
			label: "Edit Guestbook Page",
			hash: "#/collections/pages/entries/guestbook",
		},
		{
			label: "Edit Friends Page",
			hash: "#/collections/pages/entries/friends",
		},
		{
			label: "Settings: Site, Theme & Pages",
			hash: "#/collections/settings/entries/settings_site",
		},
		{
			label: "Settings: Banner & Announcement",
			hash: "#/collections/settings/entries/settings_banner",
		},
		{
			label: "Settings: Event Portal Hub",
			hash: "#/collections/settings/entries/settings_event_portal",
		},
		{
			label: "Settings: Media Partner Proposal",
			hash: "#/collections/settings/entries/mediaPartnerProposal",
		},
		{
			label: "Settings: Booth Guide",
			hash: "#/collections/settings/entries/boothGuide",
		},
		{
			label: "RPD Pages (/utaodo/)",
			hash: "#/collections/rpd",
		},
		{
			label: "Settings: Music Player",
			hash: "#/collections/settings/entries/settings_music",
		},
		{
			label: "Settings: Profile & Sponsor",
			hash: "#/collections/settings/entries/settings_profile_sponsor",
		},
		{
			label: "Settings: Friends Directory",
			hash: "#/collections/settings/entries/settings_friends",
		},
		{
			label: "Settings: Bookmarks Directory",
			hash: "#/collections/settings/entries/settings_booknav",
		},
		{
			label: "Settings: Gallery Albums",
			hash: "#/collections/settings/entries/settings_gallery",
		},
	];

	function detectEditorKey(hashArg) {
		const hash = String(hashArg ?? window.location?.hash ?? "");
		const settingsMatch = hash.match(
			/\/collections\/settings\/entries\/([^/?#]+)/,
		);
		if (settingsMatch) return settingsMatch[1];
		const pagesMatch = hash.match(/\/collections\/pages\/entries\/([^/?#]+)/);
		if (pagesMatch) return pagesMatch[1];
		const colMatch = hash.match(/\/collections\/([^/?#]+)\/(?:entries\/|new)/);
		if (colMatch) return colMatch[1];
		return "";
	}

	function inferIconFromUrl(rawUrl) {
		const url = String(rawUrl || "")
			.trim()
			.toLowerCase();
		if (!url) return "material-symbols:link-rounded";
		if (url.includes("instagram.com")) return "fa7-brands:instagram";
		if (url.includes("youtube.com") || url.includes("youtu.be")) {
			return "fa7-brands:youtube";
		}
		if (url.includes("tiktok.com")) return "fa7-brands:tiktok";
		if (url.includes("x.com") || url.includes("twitter.com")) {
			return "fa7-brands:x-twitter";
		}
		if (url.includes("discord.gg") || url.includes("discord.com")) {
			return "fa7-brands:discord";
		}
		if (url.includes("github.com")) return "fa7-brands:github";
		if (url.includes("spotify.com")) return "fa7-brands:spotify";
		if (url.includes("facebook.com")) return "fa7-brands:facebook";
		if (url.includes("threads.net")) return "fa7-brands:threads";
		if (url.includes("soundcloud.com")) return "fa7-brands:soundcloud";
		if (url.includes("pixiv.net")) return "simple-icons:pixiv";
		if (url.includes("ko-fi.com")) return "simple-icons:ko-fi";
		return "material-symbols:link-rounded";
	}

	function isBundledIconName(iconValue) {
		const clean = String(iconValue || "").trim();
		if (!clean) return true;
		const colonIdx = clean.indexOf(":");
		if (colonIdx <= 0) return false;
		const prefix = clean.slice(0, colonIdx);
		return BUNDLED_SETS.includes(prefix);
	}

	function analyzeEntryReadiness(editorKey, values) {
		const advisories = [];
		const v = values && typeof values === "object" ? values : {};
		const textFields = [
			"title",
			"subtitle",
			"description",
			"summary",
			"bio",
			"body",
		];

		for (const field of textFields) {
			const val = typeof v[field] === "string" ? v[field] : "";
			const idx = val.indexOf("\u2014");
			if (idx !== -1) {
				const start = Math.max(0, idx - 18);
				const end = Math.min(val.length, idx + 19);
				const snippet = val.slice(start, end).replace(/\s+/g, " ");
				advisories.push({
					id: `emdash:${field}`,
					kind: "punctuation",
					field,
					message: `Em dash detected in ${field} ("...${snippet}..."). Replace with comma or colon per R-02.`,
				});
			}
		}

		const body = typeof v.body === "string" ? v.body : "";
		const mdxTagRe = /<(Badge|Steps|StepItem|Timeline|TimelineItem|TabGroup)\b/;
		const usedMdx = [];
		for (const comp of [
			"Badge",
			"Steps",
			"StepItem",
			"Timeline",
			"TimelineItem",
			"TabGroup",
		]) {
			if (new RegExp(`<${comp}\\b`).test(body)) {
				usedMdx.push(comp);
			}
		}

		const isMdxEntry = editorKey === "posts" || editorKey === "friends";
		if (usedMdx.length > 0) {
			if (isMdxEntry) {
				const hasImport =
					/import\s*\{[^}]*\}\s*from\s*["']@\/?components\/firefly-mdx["']/.test(
						body,
					);
				if (!hasImport) {
					advisories.push({
						id: "mdx-missing-import",
						kind: "mdx",
						field: "body",
						components: usedMdx,
						message: `MDX tag <${usedMdx[0]}> used without importing from "@components/firefly-mdx".`,
					});
				}
			} else if (mdxTagRe.test(body)) {
				advisories.push({
					id: "md-jsx-warning",
					kind: "mdx",
					field: "body",
					message:
						"MDX JSX tags (<Badge>, <Steps>, <Timeline>, <TabGroup>) are only compiled in Posts and Friends (.mdx).",
				});
			}
		}

		const startYmd =
			typeof v.startDate === "string" ? v.startDate.slice(0, 10) : "";
		const endYmd = typeof v.endDate === "string" ? v.endDate.slice(0, 10) : "";
		if (
			/^\d{4}-\d{2}-\d{2}$/.test(startYmd) &&
			/^\d{4}-\d{2}-\d{2}$/.test(endYmd) &&
			endYmd < startYmd
		) {
			advisories.push({
				id: "date-order",
				kind: "validation",
				field: "endDate",
				message: `End date (${endYmd}) is earlier than start date (${startYmd}).`,
			});
		}

		if (
			editorKey === "posts" &&
			!String(v.image || "").trim() &&
			v.useRandomCover === false
		) {
			advisories.push({
				id: "missing-cover",
				kind: "media",
				field: "image",
				message:
					"Cover image is empty while Use Random Cover is off. Upload an image or enable Use Random Cover.",
			});
		}

		const icons = Array.isArray(v.icons) ? v.icons : [];
		for (const ic of icons) {
			if (ic && !isBundledIconName(ic)) {
				advisories.push({
					id: `unbundled-icon:${ic}`,
					kind: "icon",
					field: "icon",
					message: `Icon "${ic}" uses an unbundled set. Use one of: ${BUNDLED_SETS.join(", ")}.`,
				});
			}
		}

		if (v.draft === true) {
			advisories.push({
				id: "draft-active",
				kind: "info",
				field: "draft",
				message: "Draft mode is enabled (hidden from production builds).",
			});
		}

		return advisories;
	}

	function setControlledElementValue(el, nextValue) {
		if (!el) return false;
		const strVal = String(nextValue ?? "");
		const tag = String(el.tagName || "").toUpperCase();
		let setter = null;

		try {
			if (
				tag === "INPUT" &&
				typeof HTMLInputElement !== "undefined" &&
				HTMLInputElement.prototype
			) {
				setter = Object.getOwnPropertyDescriptor(
					HTMLInputElement.prototype,
					"value",
				)?.set;
			} else if (
				tag === "TEXTAREA" &&
				typeof HTMLTextAreaElement !== "undefined" &&
				HTMLTextAreaElement.prototype
			) {
				setter = Object.getOwnPropertyDescriptor(
					HTMLTextAreaElement.prototype,
					"value",
				)?.set;
			} else if (
				tag === "SELECT" &&
				typeof HTMLSelectElement !== "undefined" &&
				HTMLSelectElement.prototype
			) {
				setter = Object.getOwnPropertyDescriptor(
					HTMLSelectElement.prototype,
					"value",
				)?.set;
			}
		} catch {
			setter = null;
		}

		if (typeof setter === "function") {
			try {
				setter.call(el, strVal);
			} catch {
				el.value = strVal;
			}
		} else {
			el.value = strVal;
		}

		if (typeof el.dispatchEvent === "function" && typeof Event === "function") {
			el.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
			el.dispatchEvent(
				new Event("change", { bubbles: true, cancelable: true }),
			);
		}
		return true;
	}

	function ensureLiveAnnouncer() {
		let announcer = document.getElementById("axia-studio-live-status");
		if (!announcer && document.body) {
			announcer = document.createElement("p");
			announcer.id = "axia-studio-live-status";
			announcer.className = "sr-only";
			announcer.setAttribute("role", "status");
			announcer.setAttribute("aria-live", "polite");
			announcer.setAttribute("aria-atomic", "true");
			document.body.appendChild(announcer);
		}
		return announcer;
	}

	function announceStatus(message) {
		const announcer = ensureLiveAnnouncer();
		if (!announcer) return;
		announcer.textContent = "";
		if (typeof requestAnimationFrame === "function") {
			requestAnimationFrame(() => {
				announcer.textContent = message;
			});
		} else {
			announcer.textContent = message;
		}
	}

	function attachSafariDialogLightDismiss(dialog) {
		if (
			typeof HTMLDialogElement !== "undefined" &&
			"closedBy" in HTMLDialogElement.prototype
		) {
			return;
		}
		let downOutside = false;
		dialog.addEventListener("pointerdown", (ev) => {
			if (ev.target !== dialog) {
				downOutside = false;
				return;
			}
			const r = dialog.getBoundingClientRect();
			downOutside =
				ev.clientX < r.left ||
				ev.clientX > r.right ||
				ev.clientY < r.top ||
				ev.clientY > r.bottom;
		});
		dialog.addEventListener("pointerup", (ev) => {
			if (!downOutside || ev.target !== dialog) {
				downOutside = false;
				return;
			}
			const r = dialog.getBoundingClientRect();
			const upOutside =
				ev.clientX < r.left ||
				ev.clientX > r.right ||
				ev.clientY < r.top ||
				ev.clientY > r.bottom;
			downOutside = false;
			if (upOutside) {
				dialog.close();
			}
		});
	}

	function createModalDialog(id, titleText) {
		const existing = document.getElementById(id);
		if (existing) existing.remove();

		const dialog = document.createElement("dialog");
		dialog.id = id;
		dialog.className = "axia-dialog";
		dialog.setAttribute("closedby", "any");
		const titleId = `${id}-title`;
		dialog.setAttribute("aria-labelledby", titleId);

		const header = document.createElement("div");
		header.className = "axia-dialog-header";

		const heading = document.createElement("h2");
		heading.id = titleId;
		heading.className = "axia-dialog-title";
		heading.textContent = titleText;

		const closeBtn = document.createElement("button");
		closeBtn.type = "button";
		closeBtn.className = "axia-dialog-close";
		closeBtn.setAttribute("aria-label", "Close dialog");
		closeBtn.textContent = "Close";
		closeBtn.addEventListener("click", () => dialog.close());

		header.appendChild(heading);
		header.appendChild(closeBtn);
		dialog.appendChild(header);

		const body = document.createElement("div");
		body.className = "axia-dialog-body";
		dialog.appendChild(body);

		dialog.addEventListener("close", () => {
			dialog.returnValue = "";
		});
		attachSafariDialogLightDismiss(dialog);

		document.body.appendChild(dialog);
		return { dialog, body };
	}

	function findTopLevelField(container, fieldName) {
		if (!container) return null;
		const matches = container.querySelectorAll(
			`[data-key-path="${fieldName}"]`,
		);
		for (const el of matches) {
			const parentField = el.parentElement?.closest?.("[data-key-path]");
			if (!parentField) return el;
		}
		return null;
	}

	function getTopLevelFields(fieldsParent) {
		if (!fieldsParent) return [];
		const list = [];
		const children = fieldsParent.children || [];
		for (const child of children) {
			if (child.hasAttribute?.("data-key-path")) {
				list.push(child);
			}
		}
		if (list.length > 0) return list;
		const fallback = fieldsParent.querySelectorAll("[data-key-path]");
		for (const el of fallback) {
			if (!el.parentElement?.closest?.("[data-key-path]")) {
				list.push(el);
			}
		}
		return list;
	}

	function isFieldPopulated(fieldEl) {
		if (!fieldEl) return false;
		const textInputs = fieldEl.querySelectorAll(
			'input:not([type="checkbox"]):not([type="radio"]):not([type="color"]), textarea',
		);
		for (const inp of textInputs) {
			if (String(inp.value || "").trim().length > 0) return true;
		}
		const contentEditable = fieldEl.querySelector('[contenteditable="true"]');
		if (
			contentEditable &&
			String(contentEditable.textContent || "").trim().length > 0
		) {
			return true;
		}
		const previewImg = fieldEl.querySelector("img[src]");
		if (previewImg?.getAttribute("src")) return true;
		return false;
	}

	function readEditorFormSnapshot(editorRoot) {
		const values = { icons: [] };
		if (!editorRoot) return values;
		const readSimple = (keyPath) => {
			const fieldEl = editorRoot.querySelector(`[data-key-path="${keyPath}"]`);
			if (!fieldEl) return "";
			const checkbox = fieldEl.querySelector(
				'input[type="checkbox"], [role="switch"][aria-checked], [role="checkbox"][aria-checked]',
			);
			if (checkbox) {
				if ("checked" in checkbox && typeof checkbox.checked === "boolean") {
					return checkbox.checked;
				}
				return checkbox.getAttribute("aria-checked") === "true";
			}
			const inp = fieldEl.querySelector("textarea, input, select");
			if (inp && typeof inp.value === "string") return inp.value;
			const ce = fieldEl.querySelector('[contenteditable="true"]');
			if (ce) return ce.textContent || "";
			return "";
		};

		for (const k of [
			"title",
			"subtitle",
			"description",
			"summary",
			"bio",
			"body",
			"startDate",
			"endDate",
			"image",
			"useRandomCover",
			"draft",
		]) {
			values[k] = readSimple(k);
		}

		const iconFields = editorRoot.querySelectorAll(
			'[data-key-path$=".icon"], [data-key-path="icon"]',
		);
		for (const f of iconFields) {
			const inp = f.querySelector("input");
			if (inp?.value?.trim()) {
				values.icons.push(inp.value.trim());
			}
		}
		return values;
	}

	function applyStarterPresetToContainer(editorRoot, presetValues) {
		if (!editorRoot || !presetValues) return 0;
		let filledCount = 0;
		for (const [keyPath, presetVal] of Object.entries(presetValues)) {
			const fieldEl = findTopLevelField(editorRoot, keyPath);
			if (!fieldEl) continue;
			const control = fieldEl.querySelector("textarea, input, select");
			if (control) {
				const current = String(control.value || "").trim();
				if (current.length === 0 && String(presetVal).length > 0) {
					setControlledElementValue(control, presetVal);
					filledCount += 1;
				}
				continue;
			}
			if (keyPath === "body") {
				const ce = fieldEl.querySelector('[contenteditable="true"]');
				if (ce && String(ce.textContent || "").trim().length === 0) {
					ce.focus?.();
					if (typeof document.execCommand === "function") {
						document.execCommand("insertText", false, String(presetVal));
						filledCount += 1;
					}
				}
			}
		}
		return filledCount;
	}

	let currentFocusMode = "essentials";
	let lastFocusedEditorInput = null;
	let activeFieldForContext = null;
	let sectionObserver = null;
	let dockSyncScheduled = false;

	function syncFocusTierAttributes(editorRoot, key, fieldsParent) {
		if (!editorRoot || !fieldsParent) return { hiddenCount: 0, totalCount: 0 };
		const essentialSet = ESSENTIAL_FIELDS[key];
		const topFields = getTopLevelFields(fieldsParent);

		if (!essentialSet) {
			editorRoot.setAttribute("data-axia-focus-mode", "all");
			for (const f of topFields) {
				f.removeAttribute("data-axia-tier");
				f.removeAttribute("data-axia-keep-visible");
			}
			return { hiddenCount: 0, totalCount: topFields.length };
		}

		const enabledEditionFields = new Set();
		if (key === "editions") {
			for (const [secToggle, targetNames] of Object.entries(
				EDITION_SECTION_TO_FIELDS,
			)) {
				const toggleField = editorRoot.querySelector(
					`[data-key-path="sections.${secToggle}"]`,
				);
				if (!toggleField) continue;
				const cb = toggleField.querySelector(
					'input[type="checkbox"], [aria-checked]',
				);
				const isOn = cb
					? typeof cb.checked === "boolean"
						? cb.checked
						: cb.getAttribute("aria-checked") === "true"
					: false;
				if (isOn) {
					for (const tName of targetNames) {
						enabledEditionFields.add(tName);
					}
				}
			}
		}

		let hiddenCount = 0;
		for (const fieldEl of topFields) {
			const name = fieldEl.getAttribute("data-key-path") || "";
			if (essentialSet.has(name)) {
				fieldEl.removeAttribute("data-axia-tier");
				fieldEl.removeAttribute("data-axia-keep-visible");
				continue;
			}
			fieldEl.setAttribute("data-axia-tier", "advanced");
			const keepVisible =
				enabledEditionFields.has(name) || isFieldPopulated(fieldEl);
			if (keepVisible) {
				fieldEl.setAttribute("data-axia-keep-visible", "true");
			} else {
				fieldEl.removeAttribute("data-axia-keep-visible");
				hiddenCount += 1;
			}
		}

		editorRoot.setAttribute("data-axia-focus-mode", currentFocusMode);
		return { hiddenCount, totalCount: topFields.length };
	}

	function expandCollapsibleAncestors(targetEl, stopRoot) {
		let cur = targetEl;
		while (cur && cur !== stopRoot) {
			if (cur.hasAttribute?.("data-key-path")) {
				const headerBtns = cur.querySelectorAll(
					':scope > header button[aria-expanded="false"], :scope > [role="button"][aria-expanded="false"], :scope > .header button[aria-expanded="false"]',
				);
				for (const btn of headerBtns) {
					if (!btn.closest?.(".sui.text-editor")) {
						btn.click();
					}
				}
			}
			cur = cur.parentElement;
		}
	}

	function focusEditorField(fieldPath) {
		const cleanPath = String(fieldPath || "").trim();
		if (!cleanPath) return false;
		const editorRoot = document.querySelector(".wrapper.content-editor");
		if (!editorRoot) return false;

		let targetEl =
			editorRoot.querySelector(`[data-key-path="${cleanPath}"]`) ||
			findTopLevelField(editorRoot, cleanPath.split(".")[0]);
		if (!targetEl && cleanPath === "lineup") {
			targetEl =
				findTopLevelField(editorRoot, "guests") ||
				findTopLevelField(editorRoot, "wikiLineup") ||
				findTopLevelField(editorRoot, "lineup");
		}
		if (!targetEl && cleanPath === "registration") {
			targetEl = findTopLevelField(editorRoot, "registrations");
		}
		if (!targetEl && cleanPath === "floormap") {
			targetEl = findTopLevelField(editorRoot, "floorMap");
		}
		if (!targetEl) return false;

		if (
			currentFocusMode === "essentials" &&
			targetEl.getAttribute("data-axia-tier") === "advanced" &&
			targetEl.getAttribute("data-axia-keep-visible") !== "true"
		) {
			currentFocusMode = "all";
			editorRoot.setAttribute("data-axia-focus-mode", "all");
			refreshDockBadges(editorRoot);
		}

		expandCollapsibleAncestors(targetEl, editorRoot);
		targetEl.scrollIntoView?.({ behavior: "smooth", block: "center" });
		targetEl.classList.remove("is-axia-field-located");
		void targetEl.offsetWidth;
		targetEl.classList.add("is-axia-field-located");
		window.setTimeout?.(() => {
			targetEl.classList.remove("is-axia-field-located");
		}, 1250);

		const focusTarget = targetEl.querySelector(
			'input:not([type="hidden"]), textarea, select, [contenteditable="true"], button',
		);
		focusTarget?.focus?.({ preventScroll: true });
		announceStatus(`Focused field ${cleanPath}`);
		return true;
	}

	function insertSnippetIntoBody(snippet) {
		const editorRoot = document.querySelector(".wrapper.content-editor");
		if (
			lastFocusedEditorInput &&
			lastFocusedEditorInput.tagName === "TEXTAREA" &&
			editorRoot?.contains(lastFocusedEditorInput)
		) {
			const ta = lastFocusedEditorInput;
			const start = Number.isInteger(ta.selectionStart)
				? ta.selectionStart
				: ta.value.length;
			const end = Number.isInteger(ta.selectionEnd)
				? ta.selectionEnd
				: ta.value.length;
			const next = `${ta.value.slice(0, start)}${snippet}${ta.value.slice(end)}`;
			setControlledElementValue(ta, next);
			ta.focus();
			const cursor = start + snippet.length;
			ta.setSelectionRange?.(cursor, cursor);
			announceStatus("Inserted link into Markdown editor.");
			return;
		}

		const bodyField = editorRoot ? findTopLevelField(editorRoot, "body") : null;
		const bodyTa = bodyField?.querySelector("textarea");
		if (bodyTa) {
			const next = bodyTa.value ? `${bodyTa.value}\n${snippet}` : snippet;
			setControlledElementValue(bodyTa, next);
			bodyTa.focus();
			announceStatus("Inserted link into raw Markdown body.");
			return;
		}

		const ce = bodyField?.querySelector('[contenteditable="true"]');
		if (ce) {
			ce.focus();
			if (typeof document.execCommand === "function") {
				document.execCommand("insertText", false, snippet);
				announceStatus("Inserted link into rich text editor.");
				return;
			}
		}

		navigator.clipboard?.writeText?.(snippet);
		announceStatus("Copied Wiki Link syntax to clipboard.");
	}

	function openWikiLinkModal() {
		const { dialog, body } = createModalDialog(
			"axia-wiki-modal",
			"Insert [[Wiki Link]] or Summary Card",
		);

		const filterRow = document.createElement("div");
		filterRow.className = "axia-studio-tools-bar";
		const filterCols = [
			{ id: "all", label: "All" },
			{ id: "performers", label: "Performers" },
			{ id: "events", label: "Events" },
			{ id: "editions", label: "Editions" },
			{ id: "wiki", label: "Wiki" },
			{ id: "posts", label: "Posts" },
		];
		let activeCol = "all";

		const searchInput = document.createElement("input");
		searchInput.type = "search";
		searchInput.className = "axia-dialog-search";
		searchInput.placeholder = "Search by title, slug, city, role, or tag...";
		searchInput.setAttribute("aria-label", "Search entries");
		searchInput.autofocus = true;

		const aliasInput = document.createElement("input");
		aliasInput.type = "text";
		aliasInput.className = "axia-dialog-search";
		aliasInput.placeholder = "Optional custom display label (for inline link)";
		aliasInput.setAttribute("aria-label", "Optional custom label");

		const resultsList = document.createElement("div");
		resultsList.className = "axia-palette-list";

		let allItems = [];
		const renderResults = () => {
			resultsList.textContent = "";
			const q = searchInput.value.trim().toLowerCase();
			const filtered = allItems
				.filter((it) => (activeCol === "all" ? true : it.col === activeCol))
				.filter((it) => (!q ? true : it.haystack.includes(q)))
				.slice(0, 30);

			if (filtered.length === 0) {
				const empty = document.createElement("p");
				empty.className = "axia-palette-sub";
				empty.textContent =
					allItems.length === 0
						? "Loading index from /admin-preview/context.json (build once if running cold)..."
						: "No matching entries found. Try another keyword or collection filter.";
				resultsList.appendChild(empty);
				return;
			}

			for (const item of filtered) {
				const row = document.createElement("div");
				row.className = "axia-advisory-card";

				const titleLine = document.createElement("div");
				titleLine.style.display = "flex";
				titleLine.style.justifyContent = "space-between";
				titleLine.style.gap = "8px";
				const strong = document.createElement("strong");
				strong.textContent = item.title;
				const sub = document.createElement("span");
				sub.className = "axia-palette-sub";
				sub.textContent = `${item.col}/${item.slug}${item.meta ? ` (${item.meta})` : ""}`;
				titleLine.appendChild(strong);
				titleLine.appendChild(sub);

				const btnBar = document.createElement("div");
				btnBar.className = "axia-studio-tools-bar";

				const inlineBtn = document.createElement("button");
				inlineBtn.type = "button";
				inlineBtn.className = "axia-studio-btn";
				inlineBtn.textContent = "Insert Inline";
				inlineBtn.addEventListener("click", () => {
					const custom = aliasInput.value.trim();
					const token = custom
						? `[[${item.col}/${item.slug}|${custom}]]`
						: `[[${item.col}/${item.slug}]]`;
					dialog.close();
					insertSnippetIntoBody(token);
				});

				const cardBtn = document.createElement("button");
				cardBtn.type = "button";
				cardBtn.className = "axia-studio-btn";
				cardBtn.textContent = "Insert Rich Card";
				cardBtn.addEventListener("click", () => {
					dialog.close();
					insertSnippetIntoBody(`\n\n[[${item.col}/${item.slug}]]\n\n`);
				});

				btnBar.appendChild(inlineBtn);
				btnBar.appendChild(cardBtn);
				row.appendChild(titleLine);
				row.appendChild(btnBar);
				resultsList.appendChild(row);
			}
		};

		for (const fc of filterCols) {
			const btn = document.createElement("button");
			btn.type = "button";
			btn.className = "axia-studio-btn";
			btn.setAttribute("aria-pressed", fc.id === activeCol ? "true" : "false");
			btn.textContent = fc.label;
			btn.addEventListener("click", () => {
				activeCol = fc.id;
				for (const b of filterRow.querySelectorAll("button")) {
					b.setAttribute("aria-pressed", b === btn ? "true" : "false");
				}
				renderResults();
			});
			filterRow.appendChild(btn);
		}

		searchInput.addEventListener("input", renderResults);
		body.appendChild(filterRow);
		body.appendChild(searchInput);
		body.appendChild(aliasInput);
		body.appendChild(resultsList);

		renderResults();
		dialog.showModal();

		window.AxiaStudioProse?.loadPreviewContext?.().then((ctx) => {
			const collected = [];
			for (const col of ["performers", "events", "editions", "wiki", "posts"]) {
				const bucket = ctx?.[col];
				if (!bucket || typeof bucket !== "object") continue;
				for (const entry of Object.values(bucket)) {
					if (!entry) continue;
					const title = entry.title || entry.name || entry.slug;
					const meta =
						entry.role || entry.city || entry.category || entry.eventType || "";
					const tagsStr = Array.isArray(entry.tags) ? entry.tags.join(" ") : "";
					collected.push({
						col,
						slug: entry.slug,
						title,
						meta,
						haystack: `${title} ${entry.slug} ${meta} ${tagsStr}`.toLowerCase(),
					});
				}
			}
			allItems = collected;
			renderResults();
		});
	}

	function openIconifyPickerModal(targetInput) {
		const { dialog, body } = createModalDialog(
			"axia-icon-modal",
			"Choose Iconify Icon (7 Bundled Sets)",
		);

		const searchInput = document.createElement("input");
		searchInput.type = "search";
		searchInput.className = "axia-dialog-search";
		searchInput.placeholder =
			"Filter icons (instagram, youtube, discord, ticket, music)...";
		searchInput.setAttribute("aria-label", "Filter bundled icons");
		searchInput.autofocus = true;

		const hint = document.createElement("p");
		hint.className = "axia-palette-sub";
		hint.style.margin = "0";
		hint.textContent = `Bundled sets: ${BUNDLED_SETS.join(", ")}.`;

		const grid = document.createElement("div");
		grid.className = "axia-icon-grid";

		const applyIcon = (iconId) => {
			const inputEl =
				targetInput ||
				document.querySelector(
					'.wrapper.content-editor [data-key-path$=".icon"] input, .wrapper.content-editor [data-key-path="icon"] input',
				);
			if (inputEl) {
				setControlledElementValue(inputEl, iconId);
				announceStatus(`Applied icon ${iconId}`);
			} else {
				navigator.clipboard?.writeText?.(iconId);
				announceStatus(`Copied icon ${iconId} to clipboard`);
			}
			dialog.close();
		};

		const renderTiles = () => {
			grid.textContent = "";
			const q = searchInput.value.trim().toLowerCase();
			if (q?.includes(":") && !isBundledIconName(q)) {
				const warn = document.createElement("div");
				warn.className = "axia-advisory-card";
				warn.textContent = `"${q}" uses an unbundled icon prefix. Supported sets: ${BUNDLED_SETS.join(", ")}.`;
				grid.appendChild(warn);
			}
			const matches = ICON_PRESETS.filter(
				(item) =>
					!q ||
					item.id.toLowerCase().includes(q) ||
					item.label.toLowerCase().includes(q) ||
					item.group.toLowerCase().includes(q),
			);
			for (const item of matches) {
				const tile = document.createElement("button");
				tile.type = "button";
				tile.className = "axia-icon-tile";
				const iconSpan = document.createElement("span");
				iconSpan.setAttribute("aria-hidden", "true");
				iconSpan.innerHTML = item.svg;
				const textWrap = document.createElement("div");
				const strong = document.createElement("div");
				strong.style.fontWeight = "600";
				strong.textContent = item.label;
				const codeSub = document.createElement("div");
				codeSub.className = "axia-palette-sub";
				codeSub.textContent = item.id;
				textWrap.appendChild(strong);
				textWrap.appendChild(codeSub);
				tile.appendChild(iconSpan);
				tile.appendChild(textWrap);
				tile.addEventListener("click", () => applyIcon(item.id));
				grid.appendChild(tile);
			}
		};

		searchInput.addEventListener("input", renderTiles);
		body.appendChild(hint);
		body.appendChild(searchInput);
		body.appendChild(grid);
		renderTiles();
		dialog.showModal();
	}

	function parseFocalPair(raw) {
		const m = String(raw || "").match(/(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%/);
		if (!m) return { x: 50, y: 25 };
		return {
			x: Math.min(100, Math.max(0, Math.round(Number.parseFloat(m[1])))),
			y: Math.min(100, Math.max(0, Math.round(Number.parseFloat(m[2])))),
		};
	}

	function openFocalPointModal(targetInput) {
		const editorRoot = document.querySelector(".wrapper.content-editor");
		const posInput =
			targetInput ||
			editorRoot?.querySelector(
				'[data-key-path="heroPosition"] input, [data-key-path="banner.position"] input',
			);

		const { dialog, body } = createModalDialog(
			"axia-focal-modal",
			"Hero / Banner Focal Position Picker",
		);

		let pos = parseFocalPair(posInput?.value || "50% 25%");

		const stage = document.createElement("div");
		stage.className = "axia-focal-stage";
		stage.tabIndex = 0;
		stage.setAttribute(
			"aria-label",
			"Focal point canvas. Click or press Arrow keys to adjust X and Y percentages.",
		);

		const heroImgEl = editorRoot?.querySelector(
			'[data-key-path="heroImage"] img[src], [data-key-path^="banner.desktopImages"] img[src]',
		);
		if (heroImgEl?.getAttribute("src")) {
			const img = document.createElement("img");
			img.src = heroImgEl.getAttribute("src");
			img.alt = "Focal preview";
			img.width = 640;
			img.height = 360;
			stage.appendChild(img);
		}

		const reticle = document.createElement("div");
		reticle.className = "axia-focal-reticle";
		stage.appendChild(reticle);

		const readout = document.createElement("div");
		readout.style.fontWeight = "700";
		readout.style.fontSize = "13px";

		const updateUI = () => {
			reticle.style.left = `${pos.x}%`;
			reticle.style.top = `${pos.y}%`;
			readout.textContent = `Selected object-position: ${pos.x}% ${pos.y}%`;
		};

		const updateFromPointer = (ev) => {
			const r = stage.getBoundingClientRect();
			if (!r.width || !r.height) return;
			pos = {
				x: Math.min(
					100,
					Math.max(0, Math.round(((ev.clientX - r.left) / r.width) * 100)),
				),
				y: Math.min(
					100,
					Math.max(0, Math.round(((ev.clientY - r.top) / r.height) * 100)),
				),
			};
			updateUI();
		};

		let dragging = false;
		stage.addEventListener("pointerdown", (ev) => {
			dragging = true;
			stage.setPointerCapture?.(ev.pointerId);
			updateFromPointer(ev);
		});
		stage.addEventListener("pointermove", (ev) => {
			if (dragging) updateFromPointer(ev);
		});
		stage.addEventListener("pointerup", () => {
			dragging = false;
		});

		stage.addEventListener("keydown", (ev) => {
			const step = ev.shiftKey ? 1 : 5;
			if (ev.key === "ArrowLeft") {
				ev.preventDefault();
				pos.x = Math.max(0, pos.x - step);
			} else if (ev.key === "ArrowRight") {
				ev.preventDefault();
				pos.x = Math.min(100, pos.x + step);
			} else if (ev.key === "ArrowUp") {
				ev.preventDefault();
				pos.y = Math.max(0, pos.y - step);
			} else if (ev.key === "ArrowDown") {
				ev.preventDefault();
				pos.y = Math.min(100, pos.y + step);
			}
			updateUI();
		});

		const presetsBar = document.createElement("div");
		presetsBar.className = "axia-studio-tools-bar";
		for (const chip of [
			{ label: "Top (50% 15%)", x: 50, y: 15 },
			{ label: "Upper Third (50% 25%)", x: 50, y: 25 },
			{ label: "Center (50% 50%)", x: 50, y: 50 },
			{ label: "Lower Third (50% 75%)", x: 50, y: 75 },
		]) {
			const b = document.createElement("button");
			b.type = "button";
			b.className = "axia-studio-btn";
			b.textContent = chip.label;
			b.addEventListener("click", () => {
				pos = { x: chip.x, y: chip.y };
				updateUI();
			});
			presetsBar.appendChild(b);
		}

		const applyBtn = document.createElement("button");
		applyBtn.type = "button";
		applyBtn.className = "axia-studio-btn";
		applyBtn.setAttribute("aria-pressed", "true");
		applyBtn.textContent = "Apply Focal Position";
		applyBtn.addEventListener("click", () => {
			const formatted = `${pos.x}% ${pos.y}%`;
			if (posInput) {
				setControlledElementValue(posInput, formatted);
				announceStatus(`Set focal position to ${formatted}`);
			} else {
				navigator.clipboard?.writeText?.(formatted);
				announceStatus(`Copied ${formatted} to clipboard`);
			}
			dialog.close();
		});

		updateUI();
		body.appendChild(stage);
		body.appendChild(readout);
		body.appendChild(presetsBar);
		body.appendChild(applyBtn);
		dialog.showModal();
		stage.focus();
	}

	function openCommandPaletteModal() {
		const { dialog, body } = createModalDialog(
			"axia-cmd-palette",
			"Studio Command Palette",
		);

		const searchInput = document.createElement("input");
		searchInput.type = "search";
		searchInput.className = "axia-dialog-search";
		searchInput.placeholder =
			"Type a field, section, collection, or studio action...";
		searchInput.setAttribute("aria-label", "Filter commands");
		searchInput.autofocus = true;

		const listEl = document.createElement("div");
		listEl.className = "axia-palette-list";

		const actions = [];
		const editorRoot = document.querySelector(".wrapper.content-editor");
		const key = detectEditorKey();
		const sections = SECTION_MAPS[key] || [];

		for (const sec of sections) {
			actions.push({
				label: `Jump to Section: ${sec.label}`,
				sub: sec.sub,
				run: () => focusEditorField(sec.firstField),
			});
		}

		if (editorRoot) {
			const topFields = editorRoot.querySelectorAll("[data-key-path]");
			const seen = new Set();
			for (const f of topFields) {
				if (f.parentElement?.closest?.("[data-key-path]")) continue;
				const kp = f.getAttribute("data-key-path") || "";
				if (!kp || seen.has(kp)) continue;
				seen.add(kp);
				actions.push({
					label: `Focus Field: ${kp}`,
					sub: "Active entry field",
					run: () => focusEditorField(kp),
				});
			}
		}

		actions.push(
			{
				label:
					currentFocusMode === "essentials"
						? "Switch to All Fields"
						: "Switch to Essentials Focus",
				sub: "Quick Focus visibility mode",
				run: () => {
					currentFocusMode =
						currentFocusMode === "essentials" ? "all" : "essentials";
					syncStudioDock();
				},
			},
			{
				label: "Insert [[Wiki Link]] or Summary Card",
				sub: "Search Performers, Events, Editions, Wiki & Posts",
				run: () => openWikiLinkModal(),
			},
			{
				label: "Open Iconify Visual Preset Picker",
				sub: "7 bundled icon sets + URL auto-detect",
				run: () => openIconifyPickerModal(null),
			},
			{
				label: "Open Hero / Banner Focal Point Picker",
				sub: "Interactive X% Y% object-position picker",
				run: () => openFocalPointModal(null),
			},
			{
				label: "Toggle Studio Light / Dark Theme",
				sub: "Switch workspace color scheme",
				run: () => {
					const cur = document.documentElement.dataset.theme;
					const next = cur === "dark" ? "light" : "dark";
					document.documentElement.dataset.theme = next;
					document.documentElement.classList?.toggle?.("dark", next === "dark");
				},
			},
		);

		for (const nav of COLLECTION_NAV_TARGETS) {
			actions.push({
				label: nav.label,
				sub: nav.hash,
				run: () => {
					window.location.hash = nav.hash;
				},
			});
		}

		let selectedIdx = 0;
		let visibleActions = actions;

		const renderList = () => {
			listEl.textContent = "";
			const q = searchInput.value.trim().toLowerCase();
			visibleActions = actions
				.filter(
					(a) =>
						!q ||
						a.label.toLowerCase().includes(q) ||
						a.sub.toLowerCase().includes(q),
				)
				.slice(0, 28);
			if (selectedIdx >= visibleActions.length) selectedIdx = 0;

			visibleActions.forEach((act, idx) => {
				const btn = document.createElement("button");
				btn.type = "button";
				btn.className = "axia-palette-item";
				btn.setAttribute(
					"aria-selected",
					idx === selectedIdx ? "true" : "false",
				);
				const left = document.createElement("span");
				left.textContent = act.label;
				const right = document.createElement("span");
				right.className = "axia-palette-sub";
				right.textContent = act.sub;
				btn.appendChild(left);
				btn.appendChild(right);
				btn.addEventListener("click", () => {
					dialog.close();
					act.run();
				});
				listEl.appendChild(btn);
			});
		};

		searchInput.addEventListener("input", () => {
			selectedIdx = 0;
			renderList();
		});
		searchInput.addEventListener("keydown", (ev) => {
			if (ev.isComposing) return;
			if (ev.key === "ArrowDown") {
				ev.preventDefault();
				selectedIdx =
					visibleActions.length > 0
						? (selectedIdx + 1) % visibleActions.length
						: 0;
				renderList();
			} else if (ev.key === "ArrowUp") {
				ev.preventDefault();
				selectedIdx =
					visibleActions.length > 0
						? (selectedIdx - 1 + visibleActions.length) % visibleActions.length
						: 0;
				renderList();
			} else if (ev.key === "Enter" && visibleActions[selectedIdx]) {
				ev.preventDefault();
				const chosen = visibleActions[selectedIdx];
				dialog.close();
				chosen.run();
			}
		});

		body.appendChild(searchInput);
		body.appendChild(listEl);
		renderList();
		dialog.showModal();
	}

	function ensurePopover(id) {
		let pop = document.getElementById(id);
		if (!pop) {
			pop = document.createElement("div");
			pop.id = id;
			pop.className = "axia-popover";
			pop.setAttribute("popover", "auto");
			pop.addEventListener("toggle", (ev) => {
				if (ev.newState !== "open") return;
				if (
					typeof CSS !== "undefined" &&
					typeof CSS.supports === "function" &&
					CSS.supports("position-area: block-end")
				) {
					return;
				}
				const trigger = document.querySelector(`[popovertarget="${id}"]`);
				if (!trigger) return;
				const rect = trigger.getBoundingClientRect();
				const popWidth = Math.min(400, window.innerWidth - 24);
				const left = Math.max(
					12,
					Math.min(rect.left, window.innerWidth - popWidth - 12),
				);
				const top = Math.min(rect.bottom + 6, window.innerHeight - 220);
				pop.style.position = "fixed";
				pop.style.inset = "auto";
				pop.style.margin = "0";
				pop.style.left = `${left}px`;
				pop.style.top = `${top}px`;
			});
			document.body.appendChild(pop);
		}
		return pop;
	}

	function populatePresetsPopover(pop, key, editorRoot) {
		pop.textContent = "";
		const list = document.createElement("div");
		list.className = "axia-popover-list";
		const presets = STARTER_PRESETS[key] || [];

		const note = document.createElement("div");
		note.className = "axia-palette-sub";
		note.textContent =
			"Non-destructive: fills empty fields only and never overwrites your existing text.";
		list.appendChild(note);

		for (const preset of presets) {
			const btn = document.createElement("button");
			btn.type = "button";
			btn.className = "axia-palette-item";
			btn.textContent = preset.label;
			btn.addEventListener("click", () => {
				const count = applyStarterPresetToContainer(editorRoot, preset.values);
				pop.hidePopover?.();
				refreshDockBadges(editorRoot);
				announceStatus(
					count > 0
						? `Applied ${preset.label} (${count} empty fields initialized).`
						: `${preset.label}: all target fields already have values.`,
				);
			});
			list.appendChild(btn);
		}
		pop.appendChild(list);
	}

	function populateReadinessPopover(pop, editorRoot, _key, advisories) {
		pop.textContent = "";
		const list = document.createElement("div");
		list.className = "axia-popover-list";

		if (advisories.length === 0) {
			const ok = document.createElement("div");
			ok.className = "axia-advisory-card";
			ok.textContent =
				"All readiness checks passed: zero em dashes, valid dates, and valid MDX/icon references.";
			list.appendChild(ok);
			pop.appendChild(list);
			return;
		}

		for (const adv of advisories) {
			const card = document.createElement("div");
			card.className = "axia-advisory-card";
			const msg = document.createElement("div");
			msg.textContent = adv.message;
			card.appendChild(msg);

			const actions = document.createElement("div");
			actions.className = "axia-studio-tools-bar";

			if (adv.kind === "punctuation" && adv.field) {
				for (const [btnLabel, replacement] of [
					["Replace with comma", ", "],
					["Replace with colon", ": "],
				]) {
					const fixBtn = document.createElement("button");
					fixBtn.type = "button";
					fixBtn.className = "axia-studio-btn";
					fixBtn.textContent = btnLabel;
					fixBtn.addEventListener("click", () => {
						const fEl = findTopLevelField(editorRoot, adv.field);
						const inp = fEl?.querySelector("textarea, input");
						if (inp && typeof inp.value === "string") {
							const cleaned = inp.value.replace(/\s*\u2014\s*/g, replacement);
							setControlledElementValue(inp, cleaned);
							refreshDockBadges(editorRoot);
							announceStatus(`Replaced em dashes in ${adv.field}`);
						}
					});
					actions.appendChild(fixBtn);
				}
			}

			if (adv.id === "mdx-missing-import" && Array.isArray(adv.components)) {
				const importBtn = document.createElement("button");
				importBtn.type = "button";
				importBtn.className = "axia-studio-btn";
				importBtn.textContent = "Prepend MDX Import";
				importBtn.addEventListener("click", () => {
					const importLine = `import { ${adv.components.join(", ")} } from "@components/firefly-mdx";\n\n`;
					const bodyField = findTopLevelField(editorRoot, "body");
					const ta = bodyField?.querySelector("textarea");
					if (ta) {
						setControlledElementValue(ta, `${importLine}${ta.value}`);
						refreshDockBadges(editorRoot);
						announceStatus("Prepended Firefly MDX import statement.");
					} else {
						insertSnippetIntoBody(importLine);
					}
				});
				actions.appendChild(importBtn);
			}

			if (adv.field) {
				const jumpBtn = document.createElement("button");
				jumpBtn.type = "button";
				jumpBtn.className = "axia-studio-btn";
				jumpBtn.textContent = `Focus ${adv.field}`;
				jumpBtn.addEventListener("click", () => {
					pop.hidePopover?.();
					focusEditorField(adv.field);
				});
				actions.appendChild(jumpBtn);
			}

			card.appendChild(actions);
			list.appendChild(card);
		}
		pop.appendChild(list);
	}

	function updateContextualBar(editorRoot, targetEl) {
		const bar = editorRoot?.querySelector(".axia-contextual-bar");
		if (!bar) return;
		const fieldWrapper = targetEl?.closest?.("[data-key-path]");
		if (!fieldWrapper) {
			bar.hidden = true;
			return;
		}
		const keyPath = fieldWrapper.getAttribute("data-key-path") || "";
		const inputEl = fieldWrapper.querySelector("input, textarea");
		if (!inputEl) {
			bar.hidden = true;
			return;
		}
		activeFieldForContext = inputEl;

		if (keyPath === "icon" || keyPath.endsWith(".icon")) {
			bar.hidden = false;
			bar.textContent = "";
			const lbl = document.createElement("span");
			lbl.className = "axia-contextual-label";
			lbl.textContent = `Icon helper (${keyPath}):`;
			bar.appendChild(lbl);

			const pickBtn = document.createElement("button");
			pickBtn.type = "button";
			pickBtn.className = "axia-studio-btn";
			pickBtn.textContent = "Visual Icon Picker";
			pickBtn.addEventListener("click", () =>
				openIconifyPickerModal(activeFieldForContext),
			);
			bar.appendChild(pickBtn);

			const autoBtn = document.createElement("button");
			autoBtn.type = "button";
			autoBtn.className = "axia-studio-btn";
			autoBtn.textContent = "Auto-Detect from URL";
			autoBtn.addEventListener("click", () => {
				const prefix = keyPath.includes(".")
					? keyPath.slice(0, keyPath.lastIndexOf("."))
					: "";
				const urlField = prefix
					? editorRoot.querySelector(
							`[data-key-path="${prefix}.url"] input, [data-key-path="${prefix}.value"] input, [data-key-path="${prefix}.link"] input`,
						)
					: null;
				const detected = inferIconFromUrl(urlField?.value || "");
				setControlledElementValue(activeFieldForContext, detected);
				announceStatus(`Auto-detected icon ${detected}`);
			});
			bar.appendChild(autoBtn);
			return;
		}

		if (keyPath === "heroPosition" || keyPath === "banner.position") {
			bar.hidden = false;
			bar.textContent = "";
			const lbl = document.createElement("span");
			lbl.className = "axia-contextual-label";
			lbl.textContent = "Focal point:";
			bar.appendChild(lbl);

			const modalBtn = document.createElement("button");
			modalBtn.type = "button";
			modalBtn.className = "axia-studio-btn";
			modalBtn.textContent = "Open Focal Picker";
			modalBtn.addEventListener("click", () =>
				openFocalPointModal(activeFieldForContext),
			);
			bar.appendChild(modalBtn);

			for (const preset of ["50% 15%", "50% 25%", "50% 50%", "50% 75%"]) {
				const chip = document.createElement("button");
				chip.type = "button";
				chip.className = "axia-studio-btn";
				chip.textContent = preset;
				chip.addEventListener("click", () => {
					setControlledElementValue(activeFieldForContext, preset);
					announceStatus(`Set focal position ${preset}`);
				});
				bar.appendChild(chip);
			}
			return;
		}

		const normalizedKey = keyPath.replace(/\.\d+\./g, ".");
		const lastSeg = normalizedKey.split(".").pop() || "";
		const chips =
			CONTEXTUAL_CHIPS[normalizedKey] ||
			(inputEl.tagName === "INPUT" ? CONTEXTUAL_CHIPS[lastSeg] : null);
		if (!chips) {
			bar.hidden = true;
			return;
		}

		bar.hidden = false;
		bar.textContent = "";
		const lbl = document.createElement("span");
		lbl.className = "axia-contextual-label";
		lbl.textContent = `Quick presets (${lastSeg}):`;
		bar.appendChild(lbl);

		for (const val of chips) {
			const chip = document.createElement("button");
			chip.type = "button";
			chip.className = "axia-studio-btn";
			chip.textContent = val;
			chip.addEventListener("click", () => {
				setControlledElementValue(activeFieldForContext, val);
				announceStatus(`Set ${lastSeg} to ${val}`);
			});
			bar.appendChild(chip);
		}
	}

	function computeSectionFieldStats(fieldsParent, sections) {
		const topFields = getTopLevelFields(fieldsParent);
		const startIndices = sections.map((sec) =>
			topFields.findIndex(
				(el) => el.getAttribute("data-key-path") === sec.firstField,
			),
		);
		const stats = {};
		sections.forEach((sec, idx) => {
			const from = startIndices[idx];
			if (from < 0) return;
			let to = topFields.length;
			for (let j = idx + 1; j < startIndices.length; j += 1) {
				if (startIndices[j] > from) {
					to = startIndices[j];
					break;
				}
			}
			const slice = topFields.slice(from, to);
			const filled = slice.filter(isFieldPopulated).length;
			stats[sec.id] = `${filled}/${slice.length}`;
		});
		return stats;
	}

	function refreshDockBadges(editorRoot) {
		if (!editorRoot) return;
		const key = detectEditorKey();
		const sections = SECTION_MAPS[key];
		if (!sections || sections.length === 0) return;
		const firstFieldEl = findTopLevelField(editorRoot, sections[0].firstField);
		const fieldsParent = firstFieldEl?.parentElement;
		if (!fieldsParent) return;

		const { hiddenCount } = syncFocusTierAttributes(
			editorRoot,
			key,
			fieldsParent,
		);
		const dock = editorRoot.querySelector(".axia-studio-dock");
		if (!dock) return;

		const allBtn = dock.querySelector('[data-axia-focus-btn="all"]');
		const essBtn = dock.querySelector('[data-axia-focus-btn="essentials"]');
		if (essBtn && allBtn) {
			const isEss = currentFocusMode === "essentials";
			essBtn.setAttribute("aria-pressed", isEss ? "true" : "false");
			essBtn.tabIndex = isEss ? 0 : -1;
			allBtn.setAttribute("aria-pressed", !isEss ? "true" : "false");
			allBtn.tabIndex = !isEss ? 0 : -1;
			allBtn.textContent =
				hiddenCount > 0 ? `All Fields (+${hiddenCount})` : "All Fields";
		}

		const stats = computeSectionFieldStats(fieldsParent, sections);
		dock.querySelectorAll(".axia-cms-jump-pill").forEach((pill) => {
			const secId = pill.getAttribute("data-axia-jump");
			const countEl = pill.querySelector(".axia-pill-count");
			if (secId && countEl && stats[secId]) {
				countEl.textContent = stats[secId];
			}
		});

		const snapshot = readEditorFormSnapshot(editorRoot);
		const advisories = analyzeEntryReadiness(key, snapshot);
		const actionable = advisories.filter((a) => a.kind !== "info");
		const readinessBtn = dock.querySelector("[data-axia-readiness-btn]");
		if (readinessBtn) {
			readinessBtn.classList.toggle("is-advisory", actionable.length > 0);
			readinessBtn.classList.toggle("is-ready", actionable.length === 0);
			readinessBtn.textContent =
				actionable.length > 0
					? `Readiness: ${actionable.length} Check${actionable.length === 1 ? "" : "s"}`
					: "Readiness: Ready";
			const readinessPop = ensurePopover("axia-readiness-popover");
			populateReadinessPopover(readinessPop, editorRoot, key, advisories);
		}
	}

	function syncStudioDock() {
		const editorRoot = document.querySelector(".wrapper.content-editor");
		if (!editorRoot) return;

		const key = detectEditorKey();
		const sections = SECTION_MAPS[key];
		const existingDock = editorRoot.querySelector(".axia-studio-dock");

		if (!sections || sections.length === 0) {
			if (sectionObserver) {
				sectionObserver.disconnect();
				sectionObserver = null;
			}
			existingDock?.remove();
			return;
		}

		const firstFieldEl = findTopLevelField(editorRoot, sections[0].firstField);
		const fieldsParent = firstFieldEl?.parentElement;
		if (!fieldsParent) return;

		for (const el of getTopLevelFields(fieldsParent)) {
			el.removeAttribute("data-axia-sec-start");
			el.removeAttribute("data-axia-sec-sub");
			el.removeAttribute("data-axia-sec-id");
		}

		const anchors = [];
		for (const sec of sections) {
			const targetField = findTopLevelField(fieldsParent, sec.firstField);
			if (!targetField) continue;
			targetField.setAttribute("data-axia-sec-start", sec.label);
			targetField.setAttribute("data-axia-sec-sub", sec.sub);
			targetField.setAttribute("data-axia-sec-id", sec.id);
			anchors.push({ sec, el: targetField });
		}
		if (anchors.length === 0) return;

		const signature = `${key}:${anchors.map((a) => a.sec.id).join(",")}`;
		if (
			existingDock &&
			existingDock.getAttribute("data-axia-sig") === signature
		) {
			refreshDockBadges(editorRoot);
			return;
		}

		if (sectionObserver) {
			sectionObserver.disconnect();
			sectionObserver = null;
		}
		existingDock?.remove();

		const dock = document.createElement("div");
		dock.className = "axia-studio-dock";
		dock.setAttribute("role", "region");
		dock.setAttribute("aria-label", "Studio navigation and authoring tools");
		dock.setAttribute("data-axia-sig", signature);

		const topRow = document.createElement("div");
		topRow.className = "axia-studio-row";

		const navWrap = document.createElement("nav");
		navWrap.className = "axia-cms-jumpbar-pills";
		navWrap.setAttribute("aria-label", "Form sections");

		const pills = [];
		const setActivePill = (secId, scrollPill) => {
			pills.forEach((p) => {
				const active = p.getAttribute("data-axia-jump") === secId;
				p.classList.toggle("is-active", active);
				p.tabIndex = active ? 0 : -1;
				if (active && scrollPill) {
					p.scrollIntoView?.({
						block: "nearest",
						inline: "nearest",
					});
				}
			});
		};

		anchors.forEach(({ sec }, idx) => {
			const pill = document.createElement("button");
			pill.type = "button";
			pill.className = `axia-cms-jump-pill${idx === 0 ? " is-active" : ""}`;
			pill.tabIndex = idx === 0 ? 0 : -1;
			pill.setAttribute("data-axia-jump", sec.id);

			const labelSpan = document.createElement("span");
			labelSpan.textContent = sec.label;
			const countSpan = document.createElement("span");
			countSpan.className = "axia-pill-count";
			pill.appendChild(labelSpan);
			pill.appendChild(countSpan);

			pill.addEventListener("click", () => {
				setActivePill(sec.id, false);
				focusEditorField(sec.firstField);
			});
			pill.addEventListener("keydown", (ev) => {
				let nextIdx = -1;
				if (ev.key === "ArrowRight") {
					nextIdx = (idx + 1) % pills.length;
				} else if (ev.key === "ArrowLeft") {
					nextIdx = (idx - 1 + pills.length) % pills.length;
				} else if (ev.key === "Home") {
					nextIdx = 0;
				} else if (ev.key === "End") {
					nextIdx = pills.length - 1;
				} else if (ev.key === "Escape") {
					ev.preventDefault();
					lastFocusedEditorInput?.focus?.();
					return;
				}
				if (nextIdx >= 0) {
					ev.preventDefault();
					const targetPill = pills[nextIdx];
					const targetSec = anchors[nextIdx].sec;
					setActivePill(targetSec.id, true);
					targetPill.focus();
				}
			});

			pills.push(pill);
			navWrap.appendChild(pill);
		});

		if (typeof IntersectionObserver === "function") {
			sectionObserver = new IntersectionObserver(
				(entries) => {
					const visible = entries
						.filter((e) => e.isIntersecting)
						.sort(
							(a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
						);
					if (visible.length > 0) {
						const secId = visible[0].target.getAttribute("data-axia-sec-id");
						if (secId) setActivePill(secId, true);
					}
				},
				{ rootMargin: "-15% 0px -70% 0px", threshold: 0 },
			);
			for (const { el } of anchors) {
				sectionObserver.observe(el);
			}
		}

		const rightControls = document.createElement("div");
		rightControls.className = "axia-cms-jumpbar-actions";

		if (ESSENTIAL_FIELDS[key]) {
			const focusBar = document.createElement("div");
			focusBar.className = "axia-focus-toolbar";
			focusBar.setAttribute("role", "toolbar");
			focusBar.setAttribute("aria-label", "Quick focus field mode");

			const essBtn = document.createElement("button");
			essBtn.type = "button";
			essBtn.className = "axia-studio-btn";
			essBtn.setAttribute("data-axia-focus-btn", "essentials");
			essBtn.setAttribute(
				"aria-pressed",
				currentFocusMode === "essentials" ? "true" : "false",
			);
			essBtn.tabIndex = currentFocusMode === "essentials" ? 0 : -1;
			essBtn.textContent = "Essentials";

			const allBtn = document.createElement("button");
			allBtn.type = "button";
			allBtn.className = "axia-studio-btn";
			allBtn.setAttribute("data-axia-focus-btn", "all");
			allBtn.setAttribute(
				"aria-pressed",
				currentFocusMode === "all" ? "true" : "false",
			);
			allBtn.tabIndex = currentFocusMode === "all" ? 0 : -1;
			allBtn.textContent = "All Fields";

			const applyFocusMode = (mode, shouldFocus) => {
				currentFocusMode = mode;
				refreshDockBadges(editorRoot);
				if (shouldFocus) {
					(mode === "essentials" ? essBtn : allBtn).focus();
				}
				announceStatus(
					mode === "essentials"
						? "Switched to Essentials view"
						: "Switched to All Fields view",
				);
			};

			essBtn.addEventListener("click", () =>
				applyFocusMode("essentials", false),
			);
			allBtn.addEventListener("click", () => applyFocusMode("all", false));

			const onFocusBarKeyDown = (ev) => {
				if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") {
					ev.preventDefault();
					const next = currentFocusMode === "essentials" ? "all" : "essentials";
					applyFocusMode(next, true);
				} else if (ev.key === "Home") {
					ev.preventDefault();
					applyFocusMode("essentials", true);
				} else if (ev.key === "End") {
					ev.preventDefault();
					applyFocusMode("all", true);
				}
			};
			essBtn.addEventListener("keydown", onFocusBarKeyDown);
			allBtn.addEventListener("keydown", onFocusBarKeyDown);

			focusBar.appendChild(essBtn);
			focusBar.appendChild(allBtn);
			rightControls.appendChild(focusBar);
		}

		const toggleAllBtn = document.createElement("button");
		toggleAllBtn.type = "button";
		toggleAllBtn.className = "axia-cms-toggle-all";
		toggleAllBtn.textContent = "Expand All";
		toggleAllBtn.addEventListener("click", () => {
			const candidates = Array.from(
				fieldsParent.querySelectorAll(
					'[data-key-path] > header button[aria-expanded], [data-key-path] > [role="button"][aria-expanded], [data-key-path] > .header button[aria-expanded]',
				),
			).filter((btn) => !btn.closest(".sui.text-editor"));
			const anyCollapsed = candidates.some(
				(btn) => btn.getAttribute("aria-expanded") === "false",
			);
			for (const btn of candidates) {
				const expanded = btn.getAttribute("aria-expanded") === "true";
				if (expanded !== anyCollapsed) {
					btn.click();
				}
			}
			toggleAllBtn.textContent = anyCollapsed ? "Collapse All" : "Expand All";
		});
		rightControls.appendChild(toggleAllBtn);

		topRow.appendChild(navWrap);
		topRow.appendChild(rightControls);

		const toolsRow = document.createElement("div");
		toolsRow.className = "axia-studio-row";
		const toolsBar = document.createElement("div");
		toolsBar.className = "axia-studio-tools-bar";

		if (STARTER_PRESETS[key]) {
			const presetsPop = ensurePopover("axia-presets-popover");
			populatePresetsPopover(presetsPop, key, editorRoot);
			const presetBtn = document.createElement("button");
			presetBtn.type = "button";
			presetBtn.className = "axia-studio-btn";
			presetBtn.setAttribute("popovertarget", "axia-presets-popover");
			presetBtn.textContent = "+ Starter Preset";
			toolsBar.appendChild(presetBtn);
		}

		const wikiBtn = document.createElement("button");
		wikiBtn.type = "button";
		wikiBtn.className = "axia-studio-btn";
		wikiBtn.textContent = "[[Wiki Link]]";
		wikiBtn.addEventListener("click", openWikiLinkModal);
		toolsBar.appendChild(wikiBtn);

		const iconBtn = document.createElement("button");
		iconBtn.type = "button";
		iconBtn.className = "axia-studio-btn";
		iconBtn.textContent = "Icons";
		iconBtn.addEventListener("click", () => openIconifyPickerModal(null));
		toolsBar.appendChild(iconBtn);

		if (key === "editions" || key === "settings_banner") {
			const focalBtn = document.createElement("button");
			focalBtn.type = "button";
			focalBtn.className = "axia-studio-btn";
			focalBtn.textContent = "Focal Point";
			focalBtn.addEventListener("click", () => openFocalPointModal(null));
			toolsBar.appendChild(focalBtn);
		}

		ensurePopover("axia-readiness-popover");
		const readinessBtn = document.createElement("button");
		readinessBtn.type = "button";
		readinessBtn.className = "axia-studio-btn is-ready";
		readinessBtn.setAttribute("data-axia-readiness-btn", "true");
		readinessBtn.setAttribute("popovertarget", "axia-readiness-popover");
		readinessBtn.textContent = "Readiness: Ready";
		toolsBar.appendChild(readinessBtn);

		const cmdBtn = document.createElement("button");
		cmdBtn.type = "button";
		cmdBtn.className = "axia-studio-btn";
		cmdBtn.textContent = "Command Palette";
		const kbd = document.createElement("span");
		kbd.className = "axia-cms-kbd-hint";
		kbd.textContent = "Ctrl+K";
		cmdBtn.appendChild(kbd);
		cmdBtn.addEventListener("click", openCommandPaletteModal);

		toolsRow.appendChild(toolsBar);
		toolsRow.appendChild(cmdBtn);

		const contextBar = document.createElement("div");
		contextBar.className = "axia-contextual-bar";
		contextBar.hidden = true;

		dock.appendChild(topRow);
		dock.appendChild(toolsRow);
		dock.appendChild(contextBar);

		const dockHost = fieldsParent.parentElement || editorRoot;
		if (dockHost === fieldsParent.parentElement) {
			dockHost.insertBefore(dock, fieldsParent);
		} else {
			editorRoot.insertBefore(dock, editorRoot.firstChild);
		}

		refreshDockBadges(editorRoot);
	}

	function scheduleDockSync() {
		if (dockSyncScheduled) return;
		dockSyncScheduled = true;
		const run = () => {
			dockSyncScheduled = false;
			syncStudioDock();
		};
		if (typeof requestAnimationFrame === "function") {
			requestAnimationFrame(run);
		} else {
			run();
		}
	}

	function initStudioProductivitySuite() {
		ensureLiveAnnouncer();

		let badgeTimer = 0;
		const queueBadgeRefresh = () => {
			if (badgeTimer) window.clearTimeout?.(badgeTimer);
			badgeTimer = window.setTimeout?.(() => {
				const editorRoot = document.querySelector(".wrapper.content-editor");
				if (editorRoot) refreshDockBadges(editorRoot);
			}, 180);
		};

		document.addEventListener("focusin", (ev) => {
			const editorRoot = document.querySelector(".wrapper.content-editor");
			if (!editorRoot?.contains(ev.target)) return;
			if (!ev.target.closest?.(".axia-studio-dock")) {
				lastFocusedEditorInput = ev.target;
				updateContextualBar(editorRoot, ev.target);
			}
		});

		document.addEventListener("input", (ev) => {
			const editorRoot = document.querySelector(".wrapper.content-editor");
			if (editorRoot?.contains(ev.target)) {
				queueBadgeRefresh();
			}
		});

		document.addEventListener("change", (ev) => {
			const editorRoot = document.querySelector(".wrapper.content-editor");
			if (editorRoot?.contains(ev.target)) {
				queueBadgeRefresh();
			}
		});

		let routeMountObserver = null;
		const armRouteMountObserver = () => {
			if (typeof MutationObserver !== "function" || !document.body) return;
			routeMountObserver?.disconnect();
			routeMountObserver = new MutationObserver(() => {
				const editorRoot = document.querySelector(".wrapper.content-editor");
				if (!editorRoot) return;
				if (editorRoot.querySelector(".axia-studio-dock")) {
					routeMountObserver?.disconnect();
					return;
				}
				if (editorRoot.querySelector("[data-key-path]")) {
					syncStudioDock();
					if (editorRoot.querySelector(".axia-studio-dock")) {
						routeMountObserver?.disconnect();
					}
				}
			});
			const target = document.querySelector(".sui.app-shell") || document.body;
			routeMountObserver.observe(target, { childList: true, subtree: true });
		};

		window.addEventListener("hashchange", () => {
			scheduleDockSync();
			armRouteMountObserver();
			window.setTimeout?.(scheduleDockSync, 140);
			window.setTimeout?.(scheduleDockSync, 420);
		});

		window.addEventListener("keydown", (ev) => {
			if ((ev.ctrlKey || ev.metaKey) && (ev.key === "k" || ev.key === "K")) {
				ev.preventDefault();
				openCommandPaletteModal();
				return;
			}
			if (ev.altKey && (ev.key === "j" || ev.key === "J")) {
				const activePill =
					document.querySelector(".axia-cms-jump-pill.is-active") ||
					document.querySelector(".axia-cms-jump-pill");
				if (activePill) {
					ev.preventDefault();
					activePill.focus();
				}
			}
		});

		armRouteMountObserver();
		scheduleDockSync();
	}

	window.AxiaStudioTools = {
		BUNDLED_SETS,
		SECTION_MAPS,
		STARTER_PRESETS,
		detectEditorKey,
		inferIconFromUrl,
		isBundledIconName,
		analyzeEntryReadiness,
		setControlledElementValue,
		applyStarterPresetToContainer,
		focusEditorField,
		syncStudioDock,
		initStudioProductivitySuite,
	};
})();
