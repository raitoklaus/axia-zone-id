import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import test from "node:test";
import matter from "gray-matter";

const rootRequire = createRequire(import.meta.url);
const grayMatterEntry = rootRequire.resolve("gray-matter");
const grayMatterRequire = createRequire(grayMatterEntry);
const yaml = grayMatterRequire("js-yaml") as {
	load: (source: string) => unknown;
};

function parseFrontmatter(raw: string): {
	data: Record<string, unknown>;
	content: string;
} {
	return matter(raw, {
		engines: {
			yaml: (src: string) => (yaml.load(src) ?? {}) as Record<string, unknown>,
		},
	});
}

const ROOT = process.cwd();
const CONFIG_YML_PATH = path.join(ROOT, "public/admin/config.yml");
const PAGES_YML_PATH = path.join(ROOT, ".pages.yml");

type YamlMap = Record<string, unknown>;

const MD_BASE_COMPONENTS = [
	"image",
	"code-block",
	"wiki-link-card",
	"callout",
	"spoiler",
	"image-grid",
	"github-card",
	"youtube-embed",
	"mermaid-diagram",
] as const;

const MDX_ONLY_COMPONENTS = [
	"mdx-badge",
	"mdx-steps",
	"mdx-timeline",
	"mdx-tab-group",
] as const;

const BUNDLED_ICON_SETS = [
	"fa7-brands",
	"fa7-solid",
	"fa7-regular",
	"material-symbols",
	"mingcute",
	"mdi",
	"simple-icons",
] as const;

function loadCmsConfigs(): {
	configRaw: string;
	pagesRaw: string;
	configDoc: YamlMap;
	pagesDoc: YamlMap;
} {
	const configRaw = fs.readFileSync(CONFIG_YML_PATH, "utf8");
	const pagesRaw = fs.readFileSync(PAGES_YML_PATH, "utf8");
	const configDoc = yaml.load(configRaw) as YamlMap;
	const pagesDoc = yaml.load(pagesRaw) as YamlMap;
	return { configRaw, pagesRaw, configDoc, pagesDoc };
}

function getSveltiaCollection(doc: YamlMap, name: string): YamlMap {
	const collections = doc.collections as YamlMap[];
	const found = collections.find((entry) => entry.name === name);
	assert.ok(found, `Expected Sveltia collection "${name}"`);
	return found;
}

function getSveltiaFileEntry(
	doc: YamlMap,
	groupName: string,
	fileName: string,
): YamlMap {
	const group = getSveltiaCollection(doc, groupName);
	const files = group.files as YamlMap[];
	const found = files.find((entry) => entry.name === fileName);
	assert.ok(
		found,
		`Expected Sveltia file "${fileName}" in group "${groupName}"`,
	);
	return found;
}

function getPagesEntry(doc: YamlMap, name: string): YamlMap {
	const content = doc.content as YamlMap[];
	const found = content.find((entry) => entry.name === name);
	assert.ok(found, `Expected Pages CMS entry "${name}"`);
	return found;
}

function getField(container: YamlMap, fieldName: string): YamlMap {
	const fields = container.fields as YamlMap[];
	assert.ok(Array.isArray(fields), "Expected fields array");
	const found = fields.find((field) => field.name === fieldName);
	assert.ok(
		found,
		`Expected field "${fieldName}" in "${String(container.name ?? container.label)}"`,
	);
	return found;
}

function extractSelectValues(rawOptions: unknown): string[] {
	if (Array.isArray(rawOptions)) {
		return rawOptions.map((item) =>
			typeof item === "string" ? item : String((item as YamlMap).value ?? ""),
		);
	}
	if (rawOptions && typeof rawOptions === "object") {
		const values = (rawOptions as YamlMap).values;
		if (Array.isArray(values)) {
			return values.map((item) =>
				typeof item === "string" ? item : String((item as YamlMap).value ?? ""),
			);
		}
	}
	return [];
}

test("CMS YAML configs parse cleanly and contain zero slop banners, em/en dashes, or password leaks", () => {
	const { configRaw, pagesRaw, configDoc, pagesDoc } = loadCmsConfigs();

	assert.ok(configDoc && typeof configDoc === "object");
	assert.ok(pagesDoc && typeof pagesDoc === "object");

	for (const [label, raw] of [
		["public/admin/config.yml", configRaw],
		[".pages.yml", pagesRaw],
	] as const) {
		assert.equal(
			raw.includes("\u2014"),
			false,
			`${label} must not contain U+2014 em dashes`,
		);
		assert.equal(
			raw.includes("\u2013"),
			false,
			`${label} must not contain U+2013 en dashes`,
		);
		assert.equal(
			/axiazone/i.test(raw),
			false,
			`${label} must not leak dev gate password`,
		);
	}

	const bannerLines = configRaw
		.split(/\r?\n/)
		.filter((line) => /^\s*#\s*---/.test(line));
	assert.deepEqual(
		bannerLines,
		[],
		"public/admin/config.yml must contain zero # --- decorative banner lines",
	);
});

test("pages in both CMS configs include friends pointing to src/content/spec/friends.mdx", () => {
	const { configDoc, pagesDoc } = loadCmsConfigs();

	const sveltiaFriends = getSveltiaFileEntry(configDoc, "pages", "friends");
	assert.equal(sveltiaFriends.file, "src/content/spec/friends.mdx");
	assert.equal(sveltiaFriends.extension, "mdx");

	const pagesFriends = getPagesEntry(pagesDoc, "friends");
	assert.equal(pagesFriends.type, "file");
	assert.equal(pagesFriends.path, "src/content/spec/friends.mdx");
});

test("editions schemas stay flat at top-level and include all 13 modules plus mapsEmbedUrl across both configs", () => {
	const { configDoc, pagesDoc } = loadCmsConfigs();

	const sveltiaEditions = getSveltiaCollection(configDoc, "editions");
	const pagesEditions = getPagesEntry(pagesDoc, "editions");

	const requiredPagesFields = [
		"surfaceTint",
		"heroMobileImage",
		"heroPosition",
		"tbaNotes",
		"mascot",
		"news",
		"guests",
		"rundown",
		"tickets",
		"registrations",
		"floorMap",
		"tenants",
		"merch",
		"access",
		"partners",
		"faq",
	];
	for (const name of requiredPagesFields) {
		getField(pagesEditions, name);
	}

	const pagesFloorMap = getField(pagesEditions, "floorMap");
	getField(pagesFloorMap, "maps");
	getField(pagesFloorMap, "zones");

	const pagesAccess = getField(pagesEditions, "access");
	getField(pagesAccess, "mapsEmbedUrl");

	const sveltiaAccess = getField(sveltiaEditions, "access");
	getField(sveltiaAccess, "mapsEmbedUrl");

	// Guard against YAML nesting regressions on top-level collection fields.
	const allowedEditionObjects = new Set([
		"ticketing",
		"sections",
		"tbaNotes",
		"mascot",
		"floorMap",
		"access",
	]);
	for (const field of sveltiaEditions.fields as YamlMap[]) {
		if (field.widget === "object") {
			assert.equal(
				allowedEditionObjects.has(String(field.name)),
				true,
				`Unexpected nested object "${String(field.name)}" in Sveltia editions`,
			);
		}
	}
	for (const field of pagesEditions.fields as YamlMap[]) {
		if (field.type === "object" && !field.list) {
			assert.equal(
				allowedEditionObjects.has(String(field.name)),
				true,
				`Unexpected nested object "${String(field.name)}" in Pages CMS editions`,
			);
		}
	}

	for (const colName of [
		"events",
		"posts",
		"dynamic",
		"projects",
		"performers",
		"wiki",
	]) {
		const sveltiaCol = getSveltiaCollection(configDoc, colName);
		for (const field of sveltiaCol.fields as YamlMap[]) {
			assert.notEqual(
				field.widget,
				"object",
				`Collection "${colName}" must not nest top-level fields inside widget: object`,
			);
		}
		const pagesCol = getPagesEntry(pagesDoc, colName);
		for (const field of pagesCol.fields as YamlMap[]) {
			if (!field.list) {
				assert.notEqual(
					field.type,
					"object",
					`Collection "${colName}" in .pages.yml must not nest top-level fields inside non-list type: object`,
				);
			}
		}
	}
});

test("settings_profile_sponsor defines sponsor.methods and sponsor.sponsors in both configs", () => {
	const { configDoc, pagesDoc } = loadCmsConfigs();

	const sveltiaEntry = getSveltiaFileEntry(
		configDoc,
		"settings",
		"settings_profile_sponsor",
	);
	const sveltiaSponsor = getField(sveltiaEntry, "sponsor");
	const sveltiaMethods = getField(sveltiaSponsor, "methods");
	const sveltiaSponsors = getField(sveltiaSponsor, "sponsors");
	assert.equal(getField(sveltiaMethods, "qrCode").widget, "image");
	assert.equal(getField(sveltiaSponsors, "avatar").widget, "image");

	const pagesEntry = getPagesEntry(pagesDoc, "settings_profile_sponsor");
	const pagesSponsor = getField(pagesEntry, "sponsor");
	const pagesMethods = getField(pagesSponsor, "methods");
	const pagesSponsors = getField(pagesSponsor, "sponsors");
	assert.equal(getField(pagesMethods, "qrCode").type, "image");
	assert.equal(getField(pagesSponsors, "avatar").type, "image");
});

test("editor_components scope mdx-* exclusively to .mdx targets and every body field sets required: false", () => {
	const { configDoc, pagesDoc } = loadCmsConfigs();

	const mdxTargets = [
		getField(getSveltiaCollection(configDoc, "posts"), "body"),
		getField(getSveltiaFileEntry(configDoc, "pages", "friends"), "body"),
	];
	for (const bodyField of mdxTargets) {
		assert.equal(bodyField.required, false);
		const comps = bodyField.editor_components as string[];
		assert.ok(Array.isArray(comps));
		for (const baseId of MD_BASE_COMPONENTS) {
			assert.equal(
				comps.includes(baseId),
				true,
				`Expected "${baseId}" in MDX editor_components`,
			);
		}
		for (const mdxId of MDX_ONLY_COMPONENTS) {
			assert.equal(
				comps.includes(mdxId),
				true,
				`Expected "${mdxId}" in MDX editor_components`,
			);
		}
	}

	const mdTargets = [
		getField(getSveltiaCollection(configDoc, "editions"), "body"),
		getField(getSveltiaCollection(configDoc, "events"), "body"),
		getField(getSveltiaCollection(configDoc, "dynamic"), "body"),
		getField(getSveltiaCollection(configDoc, "projects"), "body"),
		getField(getSveltiaCollection(configDoc, "performers"), "body"),
		getField(getSveltiaCollection(configDoc, "wiki"), "body"),
		getField(getSveltiaFileEntry(configDoc, "pages", "about"), "body"),
		getField(getSveltiaFileEntry(configDoc, "pages", "guestbook"), "body"),
	];
	for (const bodyField of mdTargets) {
		assert.equal(bodyField.required, false);
		const comps = bodyField.editor_components as string[];
		assert.ok(Array.isArray(comps));
		for (const baseId of MD_BASE_COMPONENTS) {
			assert.equal(
				comps.includes(baseId),
				true,
				`Expected "${baseId}" in .md editor_components`,
			);
		}
		for (const mdxId of MDX_ONLY_COMPONENTS) {
			assert.equal(
				comps.includes(mdxId),
				false,
				`.md body must NOT include "${mdxId}"`,
			);
		}
	}

	for (const pagesName of [
		"posts",
		"events",
		"editions",
		"performers",
		"wiki",
		"about_page",
		"guestbook_page",
		"friends",
		"dynamic",
		"projects",
	]) {
		const pagesBody = getField(getPagesEntry(pagesDoc, pagesName), "body");
		assert.equal(
			pagesBody.required,
			false,
			`Expected required: false on .pages.yml "${pagesName}.body"`,
		);
	}
});

test("datetime, lang defaults, optional enum clear values, featuredEditionSlug relation, widget upgrades, and hints align across both configs", () => {
	const { configDoc, pagesDoc } = loadCmsConfigs();

	// dynamic.published preserves time
	const sveltiaDynamicPub = getField(
		getSveltiaCollection(configDoc, "dynamic"),
		"published",
	);
	assert.equal(sveltiaDynamicPub.format, "YYYY-MM-DDTHH:mm:ss");
	assert.equal(sveltiaDynamicPub.time_format, "HH:mm:ss");

	const pagesDynamic = getPagesEntry(pagesDoc, "dynamic");
	assert.equal((pagesDynamic.view as YamlMap).primary, "published");
	const pagesDynamicPub = getField(pagesDynamic, "published");
	const pagesDynamicOpts = pagesDynamicPub.options as YamlMap;
	assert.equal(pagesDynamicOpts.time, true);
	assert.equal(pagesDynamicOpts.format, "yyyy-MM-dd'T'HH:mm:ss");

	// lang defaults to ""
	assert.equal(
		getField(getSveltiaCollection(configDoc, "posts"), "lang").default,
		"",
	);
	assert.equal(
		getField(getSveltiaCollection(configDoc, "projects"), "lang").default,
		"",
	);
	assert.equal(getField(getPagesEntry(pagesDoc, "posts"), "lang").default, "");
	assert.equal(
		getField(getPagesEntry(pagesDoc, "projects"), "lang").default,
		"",
	);

	// Optional enums include ""
	const optionalEnumPairs: Array<[string, string]> = [
		["editions", "region"],
		["editions", "eventType"],
		["events", "region"],
		["events", "eventType"],
		["performers", "category"],
	];
	for (const [col, fieldName] of optionalEnumPairs) {
		const sVals = extractSelectValues(
			getField(getSveltiaCollection(configDoc, col), fieldName).options,
		);
		assert.equal(
			sVals.includes(""),
			true,
			`Sveltia ${col}.${fieldName} must include "" clear option`,
		);
		const pVals = extractSelectValues(
			getField(getPagesEntry(pagesDoc, col), fieldName).options,
		);
		assert.equal(
			pVals.includes(""),
			true,
			`Pages CMS ${col}.${fieldName} must include "" clear option`,
		);
	}

	// featuredEditionSlug relation / reference
	const sveltiaPortal = getSveltiaFileEntry(
		configDoc,
		"settings",
		"settings_event_portal",
	);
	const sveltiaFeatured = getField(sveltiaPortal, "featuredEditionSlug");
	assert.equal(sveltiaFeatured.widget, "relation");
	assert.equal(sveltiaFeatured.collection, "editions");
	assert.equal(sveltiaFeatured.required, false);
	assert.equal(sveltiaFeatured.default, "");

	const pagesPortal = getPagesEntry(pagesDoc, "settings_event_portal");
	const pagesFeatured = getField(pagesPortal, "featuredEditionSlug");
	assert.equal(pagesFeatured.type, "reference");
	assert.equal(pagesFeatured.required, false);
	assert.equal((pagesFeatured.options as YamlMap).collection, "editions");

	// Portal & banner & site defaults alignment
	assert.equal(getField(sveltiaPortal, "themeMode").default, "light");
	assert.equal(getField(sveltiaPortal, "accentColor").default, "#0c6fc4");
	assert.equal(getField(sveltiaPortal, "secondaryColor").default, "#c22774");
	assert.equal(getField(pagesPortal, "themeMode").default, "light");
	assert.equal(getField(pagesPortal, "accentColor").default, "#0c6fc4");
	assert.equal(getField(pagesPortal, "secondaryColor").default, "#c22774");

	const sveltiaBanner = getField(
		getSveltiaFileEntry(configDoc, "settings", "settings_banner"),
		"banner",
	);
	assert.equal(getField(sveltiaBanner, "position").default, "50% 20%");

	const pagesSite = getField(getPagesEntry(pagesDoc, "settings_site"), "site");
	assert.equal(getField(pagesSite, "showLoadingScreen").default, true);

	// Widget upgrades (image & datetime/date)
	const pagesTicketing = getField(
		getPagesEntry(pagesDoc, "editions"),
		"ticketing",
	);
	assert.equal(getField(pagesTicketing, "qrisImage").type, "image");

	const sveltiaProfile = getField(
		getSveltiaFileEntry(configDoc, "settings", "settings_profile_sponsor"),
		"profile",
	);
	assert.equal(getField(sveltiaProfile, "avatar").widget, "image");
	const pagesProfile = getField(
		getPagesEntry(pagesDoc, "settings_profile_sponsor"),
		"profile",
	);
	assert.equal(getField(pagesProfile, "avatar").type, "image");

	const sveltiaFriendsList = getField(
		getSveltiaFileEntry(configDoc, "settings", "settings_friends"),
		"friends",
	);
	assert.equal(getField(sveltiaFriendsList, "imgurl").widget, "image");
	const pagesFriendsList = getField(
		getPagesEntry(pagesDoc, "settings_friends"),
		"friends",
	);
	assert.equal(getField(pagesFriendsList, "imgurl").type, "image");
	assert.equal(getField(pagesFriendsList, "weight").default, 10);
	assert.equal(getField(pagesFriendsList, "enabled").default, true);

	const pagesBooknav = getField(
		getPagesEntry(pagesDoc, "settings_booknav"),
		"booknav",
	);
	assert.equal(getField(pagesBooknav, "weight").default, 10);
	assert.equal(getField(pagesBooknav, "enabled").default, true);
	const pagesBooknavItems = getField(pagesBooknav, "items");
	assert.equal(getField(pagesBooknavItems, "weight").default, 10);
	assert.equal(getField(pagesBooknavItems, "enabled").default, true);

	const sveltiaAlbums = getField(
		getSveltiaFileEntry(configDoc, "settings", "settings_gallery"),
		"albums",
	);
	assert.equal(getField(sveltiaAlbums, "cover").widget, "image");
	assert.equal(getField(sveltiaAlbums, "date").widget, "datetime");
	assert.match(
		String(getField(sveltiaAlbums, "id").hint ?? ""),
		/public\/gallery\//,
	);

	const pagesAlbums = getField(
		getPagesEntry(pagesDoc, "settings_gallery"),
		"albums",
	);
	assert.equal(getField(pagesAlbums, "cover").type, "image");
	assert.equal(getField(pagesAlbums, "date").type, "date");
	assert.match(
		String(getField(pagesAlbums, "id").description ?? ""),
		/public\/gallery\//,
	);

	assert.equal(
		getField(
			getField(getSveltiaCollection(configDoc, "editions"), "news"),
			"date",
		).widget,
		"datetime",
	);
	assert.equal(
		getField(
			getField(getSveltiaCollection(configDoc, "editions"), "registrations"),
			"deadline",
		).widget,
		"datetime",
	);
	assert.equal(
		getField(getField(sveltiaPortal, "announcements"), "date").widget,
		"datetime",
	);
	assert.equal(
		getField(getField(pagesPortal, "announcements"), "date").type,
		"date",
	);
	assert.equal(
		getField(getSveltiaCollection(configDoc, "wiki"), "updated").default,
		"",
	);
	assert.equal(
		(getField(getPagesEntry(pagesDoc, "wiki"), "updated").options as YamlMap)
			?.format,
		"yyyy-MM-dd",
	);

	// Iconify hints name all 7 bundled icon sets on every icon field
	const sveltiaIconFields = [
		getField(
			getField(getSveltiaCollection(configDoc, "projects"), "link"),
			"icon",
		),
		getField(
			getField(getSveltiaCollection(configDoc, "performers"), "socials"),
			"icon",
		),
		getField(
			getField(getSveltiaCollection(configDoc, "wiki"), "links"),
			"icon",
		),
		getField(getField(sveltiaPortal, "socials"), "icon"),
		getField(getField(sveltiaProfile, "links"), "icon"),
		getField(
			getField(
				getField(
					getSveltiaFileEntry(
						configDoc,
						"settings",
						"settings_profile_sponsor",
					),
					"sponsor",
				),
				"methods",
			),
			"icon",
		),
		getField(
			getField(
				getSveltiaFileEntry(configDoc, "settings", "settings_booknav"),
				"booknav",
			),
			"icon",
		),
		getField(
			getField(
				getField(
					getSveltiaFileEntry(configDoc, "settings", "settings_booknav"),
					"booknav",
				),
				"items",
			),
			"icon",
		),
	];
	for (const iconField of sveltiaIconFields) {
		const hint = String(iconField.hint ?? "");
		for (const setName of BUNDLED_ICON_SETS) {
			assert.equal(
				hint.includes(setName),
				true,
				`Expected "${setName}" in Sveltia icon hint (${hint})`,
			);
		}
	}

	const pagesIconFields = [
		getField(getField(getPagesEntry(pagesDoc, "projects"), "link"), "icon"),
		getField(
			getField(getPagesEntry(pagesDoc, "performers"), "socials"),
			"icon",
		),
		getField(getField(getPagesEntry(pagesDoc, "wiki"), "links"), "icon"),
		getField(getField(pagesPortal, "socials"), "icon"),
		getField(getField(pagesProfile, "links"), "icon"),
		getField(
			getField(
				getField(
					getPagesEntry(pagesDoc, "settings_profile_sponsor"),
					"sponsor",
				),
				"methods",
			),
			"icon",
		),
		getField(pagesBooknav, "icon"),
		getField(pagesBooknavItems, "icon"),
	];
	for (const iconField of pagesIconFields) {
		const desc = String(iconField.description ?? "");
		for (const setName of BUNDLED_ICON_SETS) {
			assert.equal(
				desc.includes(setName),
				true,
				`Expected "${setName}" in Pages CMS icon description (${desc})`,
			);
		}
	}

	// Editions hints/descriptions on heroPosition, syncToCalendar, majorEvent, ticketing.mode
	const sveltiaEditions = getSveltiaCollection(configDoc, "editions");
	assert.match(
		String(getField(sveltiaEditions, "heroPosition").hint ?? ""),
		/%/,
	);
	assert.ok(
		String(getField(sveltiaEditions, "syncToCalendar").hint ?? "").length > 10,
	);
	assert.ok(
		String(getField(sveltiaEditions, "majorEvent").hint ?? "").length > 10,
	);
	assert.ok(
		String(getField(getField(sveltiaEditions, "ticketing"), "mode").hint ?? "")
			.length > 10,
	);

	const pagesEditions = getPagesEntry(pagesDoc, "editions");
	assert.match(
		String(getField(pagesEditions, "heroPosition").description ?? ""),
		/%/,
	);
	assert.ok(
		String(getField(pagesEditions, "syncToCalendar").description ?? "").length >
			10,
	);
	assert.ok(
		String(getField(pagesEditions, "majorEvent").description ?? "").length > 10,
	);
	assert.ok(
		String(getField(pagesTicketing, "mode").description ?? "").length > 10,
	);
});

test("profile-sponsor.json defines sponsor.methods and sponsor.sponsors and sponsorConfig.ts wires both", async () => {
	const rawJson = fs.readFileSync(
		path.join(ROOT, "src/data/settings/profile-sponsor.json"),
		"utf8",
	);
	const parsed = JSON.parse(rawJson) as {
		sponsor: { methods?: unknown; sponsors?: unknown };
	};
	assert.equal(Array.isArray(parsed.sponsor.methods), true);
	assert.equal(Array.isArray(parsed.sponsor.sponsors), true);

	const configSrc = fs.readFileSync(
		path.join(ROOT, "src/config/sponsorConfig.ts"),
		"utf8",
	);
	assert.match(configSrc, /profileSponsorSettings\.sponsor\.methods/);
	assert.match(configSrc, /profileSponsorSettings\.sponsor\.sponsors/);

	const { sponsorConfig } = await import("../src/config/sponsorConfig.ts");
	assert.equal(Array.isArray(sponsorConfig.methods), true);
	assert.equal(Array.isArray(sponsorConfig.sponsors), true);
});

test("friends.mdx, axia-zone-wiki.md, and 2026-11-26-welcome.md contain honest Bahasa Indonesia copy with zero Lorem ipsum, export const site, or em/en dashes", () => {
	const targets = [
		"src/content/spec/friends.mdx",
		"src/content/projects/axia-zone-wiki.md",
		"src/content/dynamic/2026-11-26-welcome.md",
	];
	for (const relPath of targets) {
		const raw = fs.readFileSync(path.join(ROOT, relPath), "utf8");
		assert.equal(
			/lorem ipsum/i.test(raw),
			false,
			`${relPath} must not contain Lorem ipsum`,
		);
		assert.equal(
			/export const site/.test(raw),
			false,
			`${relPath} must not contain export const site`,
		);
		assert.equal(
			raw.includes("\u2014"),
			false,
			`${relPath} must not contain U+2014 em dashes`,
		);
		assert.equal(
			raw.includes("\u2013"),
			false,
			`${relPath} must not contain U+2013 en dashes`,
		);

		const parsed = parseFrontmatter(raw);
		assert.ok(parsed.content.trim().length > 30);
	}

	const friendsRaw = fs.readFileSync(
		path.join(ROOT, "src/content/spec/friends.mdx"),
		"utf8",
	);
	assert.match(friendsRaw, /Axia Zone ID/);
	assert.match(friendsRaw, /https:\/\/axia\.zone\.id\//);
	assert.match(friendsRaw, /@wibu_baleendah/);
	assert.match(friendsRaw, /@hayu.utaodo/);

	const wikiProject = parseFrontmatter(
		fs.readFileSync(
			path.join(ROOT, "src/content/projects/axia-zone-wiki.md"),
			"utf8",
		),
	);
	assert.equal(wikiProject.data.title, "Axia Zone ID Event & Performer Wiki");
});

test("EditionMicrositePage.astro wires d.access.mapsEmbedUrl in the #access gate and renders a responsive HTTPS iframe", () => {
	const astroSrc = fs.readFileSync(
		path.join(ROOT, "src/components/event-portal/EditionMicrositePage.astro"),
		"utf8",
	);
	const accessStart = astroSrc.indexOf('id="access"');
	const accessEnd = astroSrc.indexOf('id="partners"');
	assert.ok(accessStart > 0 && accessEnd > accessStart);
	const accessSection = astroSrc.slice(accessStart, accessEnd);

	assert.match(
		accessSection,
		/d\.access\.address\s*\|\|\s*d\.access\.mapsUrl\s*\|\|\s*d\.access\.mapsEmbedUrl/,
	);
	assert.match(accessSection, /<iframe[\s\S]*src=\{d\.access\.mapsEmbedUrl\}/);
	assert.match(accessSection, /startsWith\("https:\/\/"\)/);
});

test("scripts/new-post.js scaffolds .mdx with JSON-quoted YAML title, lang '', and no slug field (Review Focus #4)", async () => {
	const newPostMod = (await import("../scripts/new-post.js")) as {
		buildNewPostSpec?: (
			rawArg: string,
			dateStr?: string,
		) => {
			fileName: string;
			fullPath: string;
			content: string;
		};
	};
	assert.equal(typeof newPostMod.buildNewPostSpec, "function");
	const buildNewPostSpec = newPostMod.buildNewPostSpec;
	if (typeof buildNewPostSpec !== "function") {
		throw new Error("Expected buildNewPostSpec export");
	}

	const spec = buildNewPostSpec("Liputan: Axia Stage 2026", "2026-12-06");
	assert.match(spec.fileName, /\.mdx$/);
	assert.equal(spec.fileName.includes(":"), false);

	const parsed = parseFrontmatter(spec.content);
	assert.equal(parsed.data.title, "Liputan: Axia Stage 2026");
	assert.equal(parsed.data.lang, "");
	assert.equal(parsed.data.useRandomCover, false);
	assert.equal(parsed.data.pinned, false);
	assert.equal(parsed.data.comment, true);
	assert.equal("slug" in parsed.data, false);

	// Verify Chinese segment normalization before fullPath computation
	const chineseSpec = buildNewPostSpec("活动回顾", "2026-12-06");
	assert.equal(chineseSpec.fileName, "huo-dong-hui-gu.mdx");
	assert.equal(parseFrontmatter(chineseSpec.content).data.title, "活动回顾");

	// Verify real CLI invocation with a colon/quote title cleaned up in finally
	const cliArg = '_test-liputan-colon: "Axia Stage 2026"';
	const cliSpec = buildNewPostSpec(cliArg);
	const createdPath = path.resolve(ROOT, cliSpec.fullPath);
	try {
		if (fs.existsSync(createdPath)) {
			fs.rmSync(createdPath, { force: true });
		}
		execFileSync(
			process.execPath,
			[path.join(ROOT, "scripts/new-post.js"), cliArg],
			{ cwd: ROOT, stdio: "pipe" },
		);
		assert.equal(fs.existsSync(createdPath), true);
		const diskParsed = parseFrontmatter(fs.readFileSync(createdPath, "utf8"));
		assert.equal(diskParsed.data.title, cliArg);
		assert.equal(diskParsed.data.lang, "");
		assert.equal("slug" in diskParsed.data, false);
	} finally {
		if (fs.existsSync(createdPath)) {
			fs.rmSync(createdPath, { force: true });
		}
	}
});

test("mediaPartnerProposal is configured with matching fields in Sveltia CMS, Pages CMS, and JSON data", () => {
	const { configDoc, pagesDoc } = loadCmsConfigs();

	const sveltiaEntry = getSveltiaFileEntry(
		configDoc,
		"settings",
		"mediaPartnerProposal",
	);
	assert.equal(
		sveltiaEntry.file,
		"src/data/settings/media-partner-proposal.json",
	);

	const pagesEntry = getPagesEntry(pagesDoc, "mediaPartnerProposal");
	assert.equal(pagesEntry.type, "file");
	assert.equal(
		pagesEntry.path,
		"src/data/settings/media-partner-proposal.json",
	);

	const requiredFields = [
		"editionSlug",
		"status",
		"deadlineLabel",
		"googleFormUrl",
		"pressKitUrl",
		"packages",
		"coverageRules",
		"picChecklist",
		"faq",
	];
	for (const fieldName of requiredFields) {
		getField(sveltiaEntry, fieldName);
		getField(pagesEntry, fieldName);
	}

	const rawJson = JSON.parse(
		fs.readFileSync(
			path.join(ROOT, "src/data/settings/media-partner-proposal.json"),
			"utf8",
		),
	) as Record<string, unknown>;
	assert.equal(rawJson.editionSlug, "2.5D-Fanstage");
	assert.equal(rawJson.status, "OPEN");
	assert.equal(Array.isArray(rawJson.packages), true);
	assert.equal((rawJson.packages as unknown[]).length >= 2, true);
});

test("boothGuide is configured with matching fields in Sveltia CMS, Pages CMS, and JSON data", () => {
	const { configDoc, pagesDoc } = loadCmsConfigs();

	const sveltiaEntry = getSveltiaFileEntry(
		configDoc,
		"settings",
		"boothGuide",
	);
	assert.equal(sveltiaEntry.file, "src/data/settings/booth-guide.json");

	const pagesEntry = getPagesEntry(pagesDoc, "boothGuide");
	assert.equal(pagesEntry.type, "file");
	assert.equal(pagesEntry.path, "src/data/settings/booth-guide.json");

	const requiredFields = [
		"editionSlug",
		"pageTitle",
		"boothMapImage",
		"fullVenueMapImage",
		"boothAreaNotes",
		"areaPhotosTitle",
		"areaPhotos",
		"slotStatusTitle",
		"boothSlots",
		"packages",
		"deskPhotoImage",
		"deskPhotoImage2",
		"curationSteps",
		"logisticsTitle",
		"logisticsItems",
		"ruleGroups",
		"faqTitle",
		"faq",
		"circleFormUrlOverride",
		"communityFormUrlOverride",
		"contactWhatsappUrl",
		"contactWhatsappLabel",
		"recommendedFandomTitle",
		"recommendedFandomsOverride",
	];
	for (const fieldName of requiredFields) {
		getField(sveltiaEntry, fieldName);
		getField(pagesEntry, fieldName);
	}

	const rawJson = JSON.parse(
		fs.readFileSync(
			path.join(ROOT, "src/data/settings/booth-guide.json"),
			"utf8",
		),
	) as Record<string, unknown>;
	assert.equal(rawJson.editionSlug, "2.5D-Fanstage");
	assert.equal(Array.isArray(rawJson.areaPhotos), true);
	assert.equal((rawJson.areaPhotos as unknown[]).length, 3);
	assert.equal(Array.isArray(rawJson.boothSlots), true);
	assert.equal((rawJson.boothSlots as unknown[]).length, 10);
	assert.equal(Array.isArray(rawJson.packages), true);
	assert.equal((rawJson.packages as unknown[]).length, 3);
	assert.equal(Array.isArray(rawJson.logisticsItems), true);
	assert.equal((rawJson.logisticsItems as unknown[]).length, 5);
	assert.equal(Array.isArray(rawJson.ruleGroups), true);
	assert.equal((rawJson.ruleGroups as unknown[]).length, 4);
	assert.equal(Array.isArray(rawJson.faq), true);
	assert.equal((rawJson.faq as unknown[]).length, 7);
});

test("rpd collection is configured with matching fields in Sveltia CMS, Pages CMS, and JSON data", () => {
	const { configDoc, pagesDoc } = loadCmsConfigs();

	const sveltiaEntry = (
		configDoc.collections as Array<Record<string, unknown>>
	).find((c) => c.name === "rpd");
	assert.ok(sveltiaEntry, "Missing rpd collection in public/admin/config.yml");
	assert.equal(sveltiaEntry.folder, "src/content/rpd");

	const pagesEntry = getPagesEntry(pagesDoc, "rpd");
	assert.equal(pagesEntry.type, "collection");
	assert.equal(pagesEntry.path, "src/content/rpd");

	const requiredFields = [
		"pageMode",
		"editionSlug",
		"slug",
		"eventName",
		"eventDate",
		"venue",
		"pageTitle",
		"sessionDateLabel",
		"hostName",
		"hostInstagram",
		"guidelinesTitle",
		"guidelines",
		"showPadletEmbed",
		"padletEmbedUrl",
		"padletDirectUrl",
		"padletHeightPx",
		"setlistTitle",
		"setlist",
		"recapSectionTitle",
		"recapVideos",
		"photoAlbums",
		"highlightPhotos",
		"contactPrompt",
	];
	for (const fieldName of requiredFields) {
		getField(sveltiaEntry, fieldName);
		getField(pagesEntry, fieldName);
	}

	const rawJson = JSON.parse(
		fs.readFileSync(
			path.join(ROOT, "src/content/rpd/2.5D-Fanstage.json"),
			"utf8",
		),
	) as Record<string, unknown>;
	assert.equal(rawJson.editionSlug, "2.5D-Fanstage");
	assert.equal(rawJson.pageMode, "request-open");
	assert.equal(rawJson.showPadletEmbed, true);
	assert.equal(
		rawJson.padletEmbedUrl,
		"https://padlet.com/embed/s026nhqdc9ip1ve7i7do",
	);
	assert.equal(Array.isArray(rawJson.guidelines), true);
	assert.equal(Array.isArray(rawJson.setlist), true);
	assert.equal(Array.isArray(rawJson.recapVideos), true);
	assert.equal(Array.isArray(rawJson.photoAlbums), true);
	assert.equal(Array.isArray(rawJson.highlightPhotos), true);
});
