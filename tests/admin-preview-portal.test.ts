import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const ROOT = process.cwd();
const EDITION_ASTRO_PATH = path.join(
	ROOT,
	"src/pages/admin-preview/edition.astro",
);
const PORTAL_ASTRO_PATH = path.join(
	ROOT,
	"src/pages/admin-preview/event-portal.astro",
);

const EXPECTED_EDITION_MODULE_ORDER: ReadonlyArray<{
	id: string;
	field: string;
}> = [
	{ id: "registration", field: "registrations" },
	{ id: "lineup", field: "guests" },
	{ id: "floormap", field: "floorMap" },
	{ id: "mascot", field: "mascot" },
	{ id: "rundown", field: "rundown" },
	{ id: "tickets", field: "tickets" },
	{ id: "tenants", field: "tenants" },
	{ id: "merch", field: "merch" },
	{ id: "news", field: "news" },
	{ id: "access", field: "access" },
	{ id: "partners", field: "partners" },
	{ id: "faq", field: "faq" },
];

test("edition.astro and event-portal.astro enforce EventPortalLayout, noindex, pagefind exclusions, and safe initial attributes", () => {
	assert.equal(
		fs.existsSync(EDITION_ASTRO_PATH),
		true,
		"edition.astro must exist",
	);
	assert.equal(
		fs.existsSync(PORTAL_ASTRO_PATH),
		true,
		"event-portal.astro must exist",
	);

	for (const [label, filePath] of [
		["edition.astro", EDITION_ASTRO_PATH],
		["event-portal.astro", PORTAL_ASTRO_PATH],
	] as const) {
		const src = fs.readFileSync(filePath, "utf8");

		assert.match(
			src,
			/import\s+EventPortalLayout\s+from\s+["']@\/layouts\/EventPortalLayout\.astro["']/,
			`${label} must import EventPortalLayout`,
		);
		assert.match(
			src,
			/<EventPortalLayout\b/,
			`${label} must render EventPortalLayout`,
		);
		assert.match(
			src,
			/<meta\s+slot=["']head["']\s+name=["']robots["']\s+content=["']noindex,\s*nofollow["']\s*\/>/,
			`${label} must include noindex, nofollow meta tag in head slot`,
		);
		assert.match(
			src,
			/data-pagefind-ignore=["']all["']/,
			`${label} must set data-pagefind-ignore="all"`,
		);
		assert.equal(
			src.includes("data-pagefind-body"),
			false,
			`${label} must not contain data-pagefind-body`,
		);
		assert.doesNotMatch(
			src,
			/\bsrc=["']\s*["']/,
			`${label} must not contain empty src="" attributes`,
		);
		assert.equal(
			src.includes("\u2014") || src.includes("\u2013"),
			false,
			`${label} must not contain em or en dashes`,
		);
	}
});

test("edition.astro mounts all 12 microsite modules in exact [slug].astro order with data-preview-field markers", () => {
	const src = fs.readFileSync(EDITION_ASTRO_PATH, "utf8");

	let lastPos = -1;
	for (const mod of EXPECTED_EDITION_MODULE_ORDER) {
		const pattern = new RegExp(
			`<section[^>]*\\bid=["']${mod.id}["'][^>]*\\bdata-preview-field=["']${mod.field}["']|<section[^>]*\\bdata-preview-field=["']${mod.field}["'][^>]*\\bid=["']${mod.id}["']`,
		);
		const match = pattern.exec(src);
		assert.ok(
			match,
			`edition.astro must define <section id="${mod.id}" data-preview-field="${mod.field}">`,
		);
		assert.ok(
			match.index > lastPos,
			`edition.astro module #${mod.id} must appear after previous module in exact order`,
		);
		lastPos = match.index;
	}

	assert.match(
		src,
		/data-preview-field=["']body["']/,
		'edition.astro must include a data-preview-field="body" prose mount',
	);
});
