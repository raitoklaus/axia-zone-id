import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const ROOT = process.cwd();

function readRepoFile(relPath: string): string {
	return readFileSync(path.join(ROOT, relPath), "utf8");
}

test("Task 3: studio script, batch launcher, legacy studio deletion, and astro.config.mjs redirect/sitemap guards", () => {
	const pkg = JSON.parse(readRepoFile("package.json")) as {
		scripts?: Record<string, string>;
	};
	assert.equal(pkg.scripts?.studio, "astro dev --open /admin/");

	const bat = readRepoFile("start-studio.bat");
	assert.match(bat, /\/admin\//);
	assert.doesNotMatch(bat, /\/__studio\//);

	assert.equal(
		existsSync(path.join(ROOT, "studio", "vite-studio-plugin.ts")),
		false,
		"legacy studio/vite-studio-plugin.ts must be deleted",
	);
	assert.equal(
		existsSync(path.join(ROOT, "studio")),
		false,
		"legacy studio/ directory must be deleted",
	);

	const astroConfig = readRepoFile("astro.config.mjs");
	assert.doesNotMatch(astroConfig, /studio\/vite-studio-plugin/);
	assert.match(astroConfig, /pathname\.startsWith\("\/admin-preview\/"\)/);
	assert.match(astroConfig, /\/__studio/);
	assert.match(astroConfig, /\/admin\//);
});

test("Task 3: robots.txt.ts disallows /admin-preview/ and check-internal-links.ts skips /admin-preview targets", async () => {
	const robotsSource = readRepoFile("src/pages/robots.txt.ts");
	assert.match(robotsSource, /Disallow:\s*\/admin-preview\//);

	const linkCheckerSource = readRepoFile("scripts/check-internal-links.ts");
	assert.match(linkCheckerSource, /\/admin-preview/);

	const linkMod = (await import("../scripts/check-internal-links.ts")) as {
		resolveDistTarget?: (
			sourceHtml: string,
			rawRef: string,
		) => { resolvedPath: string; skipped: boolean };
	};
	assert.equal(typeof linkMod.resolveDistTarget, "function");
	if (linkMod.resolveDistTarget) {
		const resRoot = linkMod.resolveDistTarget(
			path.join(ROOT, "dist", "index.html"),
			"/admin-preview",
		);
		assert.equal(resRoot.skipped, true);

		const resShell = linkMod.resolveDistTarget(
			path.join(ROOT, "dist", "index.html"),
			"/admin-preview/post/?theme=dark",
		);
		assert.equal(resShell.skipped, true);

		const resReal = linkMod.resolveDistTarget(
			path.join(ROOT, "dist", "index.html"),
			"/about/",
		);
		assert.equal(resReal.skipped, false);
	}
});

test("Task 3: Layout.astro, MainGridLayout.astro, EventPortalLayout.astro, and AxiaPasswordGate.astro enforce admin-preview guards", () => {
	const layout = readRepoFile("src/layouts/Layout.astro");
	assert.match(layout, /previewAsHome\?:\s*boolean/);
	assert.match(
		layout,
		/Astro\.url\.pathname\.startsWith\("\/admin-preview\/"\)/,
	);
	assert.match(
		layout,
		/const\s+isGeneratedOg\s*=\s*!isAdminPreview\s*&&\s*siteConfig\.post\.generateOgImages/,
	);
	assert.doesNotMatch(layout, /\/__studio\/bridge\.js/);
	assert.match(layout, /new URLSearchParams\(window\.location\.search\)/);

	const mainGrid = readRepoFile("src/layouts/MainGridLayout.astro");
	assert.match(mainGrid, /previewAsHome\?:\s*boolean/);
	assert.match(mainGrid, /Boolean\(previewAsHome\)\s*\|\|\s*isHomePage/);

	const portalLayout = readRepoFile("src/layouts/EventPortalLayout.astro");
	assert.match(
		portalLayout,
		/Astro\.url\.pathname\.startsWith\("\/admin-preview\/"\)/,
	);
	assert.match(
		portalLayout,
		/!isAdminPreview\s*&&\s*siteSettings\.site\.showLoadingScreen/,
	);
	assert.match(
		portalLayout,
		/!isAdminPreview\s*&&\s*siteSettings\.site\.devGateEnabled/,
	);

	const passwordGate = readRepoFile(
		"src/components/features/AxiaPasswordGate.astro",
	);
	assert.match(passwordGate, /\/admin-preview/);
});

test("Task 3: adminPreview.ts types and context.json.ts static endpoint exist and export required contracts", () => {
	const typesPath = path.join(ROOT, "src/types/adminPreview.ts");
	assert.equal(existsSync(typesPath), true, "src/types/adminPreview.ts exists");
	const typesSource = readRepoFile("src/types/adminPreview.ts");
	assert.match(typesSource, /export interface AdminPreviewContext\b/);
	assert.match(typesSource, /export interface AxiaPreviewUpdateMessage\b/);
	assert.match(typesSource, /export interface AxiaPreviewReadyMessage\b/);
	assert.match(typesSource, /export interface AxiaPreviewFocusFieldMessage\b/);
	assert.equal(/[\u2013\u2014]/.test(typesSource), false);

	const contextPath = path.join(
		ROOT,
		"src/pages/admin-preview/context.json.ts",
	);
	assert.equal(
		existsSync(contextPath),
		true,
		"src/pages/admin-preview/context.json.ts exists",
	);
	const contextSource = readRepoFile("src/pages/admin-preview/context.json.ts");
	assert.match(
		contextSource,
		/export const prerender(?:\s*:\s*boolean)?\s*=\s*true/,
	);
	assert.match(contextSource, /export const GET\s*:\s*APIRoute/);
	assert.match(contextSource, /import\.meta\.glob/);
	assert.equal(/[\u2013\u2014]/.test(contextSource), false);
});
