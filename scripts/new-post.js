import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pinyin } from "pinyin-pro";

const TARGET_DIR = "./src/content/posts/";
const FILE_EXTENSION_REGEX = /\.(md|mdx)$/i;

export function getDate() {
	const today = new Date();
	const year = today.getFullYear();
	const month = String(today.getMonth() + 1).padStart(2, "0");
	const day = String(today.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

function normalizeSlugSegment(segment) {
	if (!segment || segment === "index") {
		return segment || "untitled-post";
	}
	if (/^[a-zA-Z0-9_-]+$/.test(segment)) {
		return segment.toLowerCase();
	}

	const keepLeadingUnderscore = segment.startsWith("_");
	const parts = [];
	let buf = "";

	for (const ch of [...segment]) {
		if (/[一-鿿]/.test(ch)) {
			if (buf) {
				parts.push(buf);
				buf = "";
			}
			parts.push(pinyin(ch, { toneType: "none", type: "array" })[0]);
		} else {
			buf += ch;
		}
	}
	if (buf) {
		parts.push(buf);
	}

	const cleaned = parts
		.join("-")
		.toLowerCase()
		.replace(/[^a-z0-9-]+/g, "-")
		.replace(/-+/g, "-")
		.replace(/^-|-$/g, "");

	if (!cleaned) {
		return "untitled-post";
	}
	return keepLeadingUnderscore ? `_${cleaned}` : cleaned;
}

export function buildNewPostSpec(rawArg, dateStr = getDate()) {
	const trimmed = String(rawArg ?? "").trim();
	if (!trimmed) {
		throw new Error("No filename argument provided");
	}

	const extMatch = trimmed.match(FILE_EXTENSION_REGEX);
	const ext = extMatch ? extMatch[0].toLowerCase() : ".mdx";
	const rawTitle = extMatch ? trimmed.slice(0, -extMatch[0].length) : trimmed;

	// Normalize Chinese and punctuation segments before joining with TARGET_DIR so Windows NTFS paths never receive colons or quotes.
	const normalizedStem = rawTitle
		.replace(/\\/g, "/")
		.split("/")
		.filter(Boolean)
		.map((seg) => normalizeSlugSegment(seg))
		.join("/");

	const fileName = `${normalizedStem || "untitled-post"}${ext}`;
	const fullPath = path.join(TARGET_DIR, fileName);

	const content = [
		"---",
		`title: ${JSON.stringify(rawTitle)}`,
		`published: ${dateStr}`,
		'description: ""',
		'image: ""',
		"useRandomCover: false",
		"tags: []",
		'category: ""',
		"draft: false",
		"pinned: false",
		"comment: true",
		'lang: ""',
		"---",
		"",
	].join("\n");

	return { fileName, fullPath, content };
}

function runCli(cliArgs) {
	if (cliArgs.length === 0) {
		console.error(
			"Error: No filename argument provided\nUsage: pnpm new-post <filename>",
		);
		process.exit(1);
	}

	const { fullPath, content } = buildNewPostSpec(cliArgs[0]);

	if (fs.existsSync(fullPath)) {
		console.error(`Error: File ${fullPath} already exists`);
		process.exit(1);
	}

	const dirPath = path.dirname(fullPath);
	if (!fs.existsSync(dirPath)) {
		fs.mkdirSync(dirPath, { recursive: true });
	}

	fs.writeFileSync(fullPath, content, "utf8");
	console.log(`Post ${fullPath} created`);
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (invokedPath === fileURLToPath(import.meta.url)) {
	runCli(process.argv.slice(2));
}
