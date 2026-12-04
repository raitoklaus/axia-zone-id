import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const DIST_UPLOADS_DIR = path.resolve("dist/uploads");
const THUMB_ROOT_DIR = path.join(DIST_UPLOADS_DIR, "_thumbs");
const THUMB_MAX_WIDTH = 800;
const THUMB_QUALITY = 80;
const RASTER_EXT = /\.(jpe?g|png|webp|avif)$/i;

async function generateUploadThumbnails(): Promise<void> {
	if (!existsSync(DIST_UPLOADS_DIR)) {
		console.log("[upload-thumbs] dist/uploads not found, skipping.");
		return;
	}

	mkdirSync(THUMB_ROOT_DIR, { recursive: true });

	let count = 0;
	let originalBytes = 0;
	let thumbBytes = 0;

	for (const entry of readdirSync(DIST_UPLOADS_DIR, { withFileTypes: true })) {
		if (!entry.isFile() || !RASTER_EXT.test(entry.name)) continue;

		const srcPath = path.join(DIST_UPLOADS_DIR, entry.name);
		const stem = entry.name.slice(0, -path.extname(entry.name).length);
		const outPath = path.join(THUMB_ROOT_DIR, `${stem}.webp`);

		originalBytes += statSync(srcPath).size;
		await sharp(srcPath)
			.rotate()
			.resize({ width: THUMB_MAX_WIDTH, withoutEnlargement: true })
			.webp({ quality: THUMB_QUALITY })
			.toFile(outPath);
		thumbBytes += statSync(outPath).size;
		count++;
	}

	const origKiB = (originalBytes / 1024).toFixed(1);
	const thumbKiB = (thumbBytes / 1024).toFixed(1);
	console.log(
		`[upload-thumbs] Generated ${count} thumbnail(s) in dist/uploads/_thumbs (${origKiB} KiB -> ${thumbKiB} KiB).`,
	);
}

await generateUploadThumbnails();
