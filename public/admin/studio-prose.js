(() => {
	const BUNDLED_ICON_SETS = [
		"material-symbols",
		"fa7-brands",
		"fa7-regular",
		"fa7-solid",
		"simple-icons",
		"mdi",
		"mingcute",
	];

	const ALLOWED_IFRAME_PREFIXES = [
		"https://www.youtube-nocookie.com/embed/",
		"https://www.youtube.com/embed/",
		"https://www.google.com/maps/embed",
		"https://www.openstreetmap.org/export/embed.html",
	];

	const MDX_ICONS = {
		star: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>',
		rocket:
			'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"></path><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"></path></svg>',
		git: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="3" x2="6" y2="15"></line><circle cx="18" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><path d="M18 9a9 9 0 0 1-9 9"></path></svg>',
		flag: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>',
		book: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>',
		heart:
			'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>',
		zap: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>',
		bug: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 2 1.88 1.88"></path><path d="M14.12 3.88 16 2"></path><path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"></path><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"></path><path d="M12 20v-9"></path></svg>',
		tag: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.83z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>',
		calendar:
			'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>',
		code: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>',
		edit: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>',
	};

	const CALLOUT_ALIAS_MAP = {
		note: "note",
		info: "note",
		abstract: "note",
		summary: "note",
		tldr: "note",
		todo: "note",
		quote: "note",
		cite: "note",
		tip: "tip",
		success: "tip",
		check: "tip",
		done: "tip",
		important: "important",
		question: "important",
		help: "important",
		faq: "important",
		example: "important",
		warning: "warning",
		attention: "warning",
		caution: "caution",
		danger: "caution",
		error: "caution",
		failure: "caution",
		fail: "caution",
		missing: "caution",
		bug: "caution",
	};

	let cachedContext = null;
	let pendingContextPromise = null;
	let hookedPurifyInstance = null;
	let mermaidSeq = 0;

	function emptyContext() {
		return {
			generatedAt: "",
			bundledIconSets: BUNDLED_ICON_SETS,
			assetMap: {},
			performers: {},
			wiki: {},
			events: {},
			editions: {},
			posts: {},
			galleryAlbums: {},
		};
	}

	function loadPreviewContext() {
		if (cachedContext) return Promise.resolve(cachedContext);
		if (pendingContextPromise) return pendingContextPromise;
		const fetcher = typeof window.fetch === "function" ? window.fetch : null;
		if (!fetcher) {
			cachedContext = emptyContext();
			return Promise.resolve(cachedContext);
		}
		pendingContextPromise = fetcher("/admin-preview/context.json", {
			headers: { Accept: "application/json" },
		})
			.then((res) => (res?.ok ? res.json() : emptyContext()))
			.then((data) => {
				cachedContext =
					data && typeof data === "object"
						? { ...emptyContext(), ...data }
						: emptyContext();
				return cachedContext;
			})
			.catch(() => {
				cachedContext = emptyContext();
				return cachedContext;
			});
		return pendingContextPromise;
	}

	function getCachedPreviewContext() {
		return cachedContext || emptyContext();
	}

	function escapeHtml(value) {
		return String(value ?? "")
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;")
			.replace(/'/g, "&#39;");
	}

	function formatSlugLabel(slug) {
		const clean = String(slug || "")
			.replace(/^.*\//, "")
			.replace(/\.(md|mdx)$/i, "")
			.trim();
		if (!clean) return "Untitled";
		return clean
			.split("-")
			.map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
			.join(" ");
	}

	function parseAttr(attrs, name) {
		const m = String(attrs || "").match(
			new RegExp(`\\b${name}=["']([^"']*)["']`, "i"),
		);
		return m ? m[1] : "";
	}

	function dedentBlock(text) {
		const lines = String(text || "")
			.replace(/\r\n/g, "\n")
			.split("\n");
		while (lines.length && !lines[0].trim()) lines.shift();
		while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
		const indents = lines
			.filter((l) => l.trim().length > 0)
			.map((l) => l.match(/^[ \t]*/)[0].length);
		const minIndent = indents.length ? Math.min(...indents) : 0;
		return lines.map((l) => l.slice(minIndent)).join("\n");
	}

	function isAllowedEmbedSrc(src) {
		const clean = String(src || "").trim();
		return ALLOWED_IFRAME_PREFIXES.some((prefix) => clean.startsWith(prefix));
	}

	function ensureDomPurifyIframeHook() {
		const purify = window.DOMPurify;
		if (!purify || typeof purify.addHook !== "function") return;
		if (hookedPurifyInstance === purify) return;
		hookedPurifyInstance = purify;
		purify.addHook("uponSanitizeElement", (node, data) => {
			const tag = String(
				data?.tagName || node?.tagName || node?.nodeName || "",
			).toLowerCase();
			if (tag !== "iframe") return;
			const src =
				typeof node?.getAttribute === "function"
					? node.getAttribute("src") || ""
					: "";
			if (!isAllowedEmbedSrc(src)) {
				if (typeof node?.remove === "function") {
					node.remove();
				} else if (node?.parentNode?.removeChild) {
					node.parentNode.removeChild(node);
				}
			}
		});
	}

	function resolvePreviewAssetUrl(rawPath, getAsset, ctx) {
		const clean = String(rawPath ?? "").trim();
		if (!clean) return "";
		if (clean.startsWith("blob:") || clean.startsWith("data:image/")) {
			return clean;
		}

		let fallbackAssetStr = "";
		if (typeof getAsset === "function") {
			try {
				const resolved = getAsset(clean);
				const asStr =
					resolved && typeof resolved.toString === "function"
						? String(resolved.toString()).trim()
						: "";
				if (asStr.startsWith("blob:")) return asStr;
				if (asStr && asStr !== "undefined" && asStr !== "[object Object]") {
					fallbackAssetStr = asStr;
				}
			} catch {
				fallbackAssetStr = "";
			}
		} else if (getAsset && typeof getAsset === "object") {
			const mapped = getAsset[clean];
			if (typeof mapped === "string" && mapped.startsWith("blob:")) {
				return mapped;
			}
		}

		const assetMap =
			ctx && typeof ctx.assetMap === "object" && ctx.assetMap
				? ctx.assetMap
				: null;
		if (assetMap) {
			const strippedRel = clean
				.replace(/\\/g, "/")
				.replace(/^(?:\.\.?\/)+/, "")
				.replace(/^\/+/, "");
			const candidates = [
				clean,
				strippedRel,
				`src/${strippedRel}`,
				`/src/${strippedRel}`,
				strippedRel.replace(/^src\//, ""),
			];
			for (const key of candidates) {
				if (key && typeof assetMap[key] === "string" && assetMap[key]) {
					return assetMap[key];
				}
			}
		}

		if (clean.startsWith("/")) {
			return clean;
		}
		if (/^https?:\/\//i.test(clean)) {
			return clean;
		}
		return fallbackAssetStr || clean;
	}

	function normalizeWikiPrefix(rawTarget) {
		const trimmed = String(rawTarget || "")
			.trim()
			.replace(/\\/g, "/")
			.replace(/^\.?\//, "")
			.replace(/\/+$/, "")
			.replace(/\.(md|mdx|markdown)$/i, "");
		if (!trimmed) return null;

		const hashIdx = trimmed.indexOf("#");
		const pathPart =
			hashIdx === -1 ? trimmed : trimmed.slice(0, hashIdx).trim();
		const heading = hashIdx === -1 ? "" : trimmed.slice(hashIdx + 1).trim();

		const prefixRules = [
			{
				prefix: "wiki/performers/",
				key: "performers",
				urlPrefix: "/wiki/performers/",
			},
			{
				prefix: "performers/",
				key: "performers",
				urlPrefix: "/wiki/performers/",
			},
			{ prefix: "eventcalendar/", key: "events", urlPrefix: "/eventcalendar/" },
			{ prefix: "wiki/events/", key: "events", urlPrefix: "/eventcalendar/" },
			{ prefix: "events/", key: "events", urlPrefix: "/eventcalendar/" },
			{ prefix: "editions/", key: "editions", urlPrefix: "/events/" },
			{ prefix: "portal/", key: "editions", urlPrefix: "/events/" },
			{ prefix: "posts/", key: "posts", urlPrefix: "/posts/" },
			{ prefix: "wiki/", key: "wiki", urlPrefix: "/wiki/" },
		];

		for (const rule of prefixRules) {
			if (pathPart.startsWith(rule.prefix)) {
				const slug = pathPart.slice(rule.prefix.length);
				if (slug) {
					return {
						collectionKey: rule.key,
						urlPrefix: rule.urlPrefix,
						slug,
						heading,
						rawPath: pathPart,
					};
				}
			}
		}

		return {
			collectionKey: "",
			urlPrefix: "/wiki/",
			slug: pathPart,
			heading,
			rawPath: pathPart,
		};
	}

	function lookupWikiEntry(parsed, ctx) {
		if (!ctx || typeof ctx !== "object") return null;
		const slug = parsed.slug;
		const order = parsed.collectionKey
			? parsed.collectionKey === "events"
				? ["events", "editions"]
				: [parsed.collectionKey]
			: ["performers", "wiki", "events", "editions", "posts"];

		for (const col of order) {
			const bucket = ctx[col];
			if (!bucket || typeof bucket !== "object") continue;
			if (bucket[slug]) {
				return { col, entry: bucket[slug] };
			}
			if (col === "editions") {
				for (const item of Object.values(bucket)) {
					if (item && (item.urlSlug === slug || item.slug === slug)) {
						return { col, entry: item };
					}
				}
			}
		}
		return null;
	}

	function resolveWikiTargetInContext(rawTarget, customAlias, ctx, getAsset) {
		const parsed = normalizeWikiPrefix(rawTarget);
		if (!parsed) return null;

		const found = lookupWikiEntry(parsed, ctx);
		const aliasText = String(customAlias || "").trim();
		const headingSuffix = parsed.heading
			? `#${parsed.heading
					.toLowerCase()
					.replace(/[^a-z0-9]+/g, "-")
					.replace(/^-|-$/g, "")}`
			: "";

		if (!found) {
			const fallbackHref = `${parsed.urlPrefix}${encodeURIComponent(parsed.slug)}/${headingSuffix}`;
			return {
				href: fallbackHref,
				title: aliasText || formatSlugLabel(parsed.slug),
				description: "",
				date: "",
				category: parsed.collectionKey || "Wiki",
				tags: [],
				coverUrl: "",
				encrypted: false,
			};
		}

		const { col, entry } = found;
		const baseHref =
			entry.href ||
			(col === "performers"
				? `/wiki/performers/${entry.slug}/`
				: col === "events"
					? `/eventcalendar/${entry.slug}/`
					: col === "editions"
						? `/events/${entry.urlSlug || entry.slug}/`
						: col === "posts"
							? `/posts/${entry.slug}/`
							: `/wiki/${entry.slug}/`);

		const nativeTitle =
			entry.title || entry.name || formatSlugLabel(parsed.slug);
		const title = aliasText || nativeTitle;
		const description =
			entry.description ||
			entry.summary ||
			entry.bio ||
			entry.subtitle ||
			(entry.venue && entry.city ? `${entry.venue}, ${entry.city}` : "") ||
			entry.role ||
			"";
		const date = entry.publishedYmd || entry.startYmd || entry.updatedYmd || "";
		const category =
			entry.category ||
			entry.eventType ||
			entry.role ||
			entry.region ||
			entry.city ||
			"";
		const tags = Array.isArray(entry.tags) ? entry.tags.filter(Boolean) : [];
		const rawCover = entry.image || entry.avatar || entry.heroImage || "";
		const coverUrl = rawCover
			? resolvePreviewAssetUrl(rawCover, getAsset, ctx)
			: "";

		return {
			href: `${baseHref}${headingSuffix}`,
			title,
			description,
			date,
			category,
			tags,
			coverUrl,
			encrypted: Boolean(entry.encrypted),
		};
	}

	function parseMarkdownBlock(md) {
		if (window.marked && typeof window.marked.parse === "function") {
			return window.marked.parse(md, { gfm: true, breaks: false });
		}
		return md
			.split(/\n{2,}/)
			.map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br/>")}</p>`)
			.join("\n");
	}

	function getBadgeClasses(kind) {
		const map = {
			default: "bg-(--primary)/12 text-(--primary) axia-mdx-badge-default",
			tip: "bg-(--admonitions-color-tip)/12 text-(--admonitions-color-tip) axia-mdx-badge-tip",
			note: "bg-(--admonitions-color-note)/12 text-(--admonitions-color-note) axia-mdx-badge-note",
			important:
				"bg-(--admonitions-color-important)/12 text-(--admonitions-color-important) axia-mdx-badge-important",
			warning:
				"bg-(--admonitions-color-warning)/12 text-(--admonitions-color-warning) axia-mdx-badge-warning",
			caution:
				"bg-(--admonitions-color-caution)/12 text-(--admonitions-color-caution) axia-mdx-badge-caution",
		};
		return map[kind] || map.default;
	}

	function sanitizeProseHtml(rawHtml) {
		if (!window.DOMPurify || typeof window.DOMPurify.sanitize !== "function") {
			return rawHtml;
		}
		ensureDomPurifyIframeHook();
		return window.DOMPurify.sanitize(rawHtml, {
			ADD_TAGS: [
				"spoiler",
				"iframe",
				"math",
				"semantics",
				"mrow",
				"mi",
				"mo",
				"mn",
				"msup",
				"msub",
				"mfrac",
				"msqrt",
				"mroot",
				"mtable",
				"mtr",
				"mtd",
				"mtext",
				"annotation",
				"button",
				"svg",
				"path",
				"g",
				"rect",
				"circle",
				"line",
				"polyline",
				"polygon",
				"text",
				"tspan",
				"defs",
				"marker",
				"style",
				"foreignObject",
			],
			ADD_ATTR: [
				"target",
				"rel",
				"data-callout",
				"data-collapsible",
				"data-type",
				"data-tab-index",
				"allow",
				"allowfullscreen",
				"loading",
				"decoding",
				"referrerpolicy",
				"repo",
				"role",
				"tabindex",
				"aria-selected",
				"aria-hidden",
				"viewBox",
				"xmlns",
				"encoding",
				"fill",
				"stroke",
				"stroke-width",
				"stroke-linecap",
				"stroke-linejoin",
				"d",
				"points",
				"x",
				"y",
				"x1",
				"y1",
				"x2",
				"y2",
				"cx",
				"cy",
				"r",
				"rx",
				"ry",
				"width",
				"height",
				"transform",
			],
		});
	}

	function compileFireflyPipeline(rawBody, opts, preRenderedMermaids) {
		if (typeof rawBody !== "string" || rawBody.trim().length === 0) {
			return { html: "", mermaidBlocks: [] };
		}

		const getAsset = opts?.getAsset;
		const ctx = opts?.ctx || getCachedPreviewContext();
		const blockTokens = [];
		const inlineCodeTokens = [];
		const mermaidBlocks = [];

		const pushBlock = (html) => {
			const token = `@@AXIABLOCK${blockTokens.length}@@`;
			blockTokens.push(html);
			return `\n\n${token}\n\n`;
		};

		let text = rawBody.replace(/\r\n/g, "\n");

		// 1. Mask fenced code blocks first so inner [[Wiki Links]] or MDX tags remain literal.
		text = text.replace(
			/^[ \t]*(`{3,}|~{3,})([a-zA-Z0-9_-]*)([^\n]*)\n([\s\S]*?)^[ \t]*\1[ \t]*$/gm,
			(_m, _fence, lang, meta, code) => {
				const cleanLang = String(lang || "").toLowerCase();
				const cleanCode = dedentBlock(code);
				if (cleanLang === "mermaid") {
					const mIdx = mermaidBlocks.length;
					mermaidBlocks.push(cleanCode);
					const renderedSvg = preRenderedMermaids?.[mIdx];
					if (renderedSvg) {
						return pushBlock(
							`<div class="diagram-container axia-mermaid-box"><div class="diagram-wrapper mermaid-wrapper">${renderedSvg}</div></div>`,
						);
					}
					return pushBlock(
						`<div class="diagram-container axia-mermaid-box"><pre><code>${escapeHtml(cleanCode)}</code></pre></div>`,
					);
				}
				const title = parseAttr(meta, "title") || cleanLang.toUpperCase();
				const header = title
					? `<div class="axia-code-header"><span>${escapeHtml(title)}</span></div>`
					: "";
				return pushBlock(
					`<div class="axia-code-frame">${header}<pre><code>${escapeHtml(cleanCode)}</code></pre></div>`,
				);
			},
		);

		// 2. Mask inline backtick code spans before any inline or block regex runs.
		text = text.replace(
			/(`+)([^\n`]|[\s\S]*?[^\n`])\1|`([^\n`]+)`/g,
			(full, f1, c1, c2) => {
				if (full.includes("\n")) return full;
				const rawInner = f1 ? c1 : c2;
				const token = `@@AXIAINLINE${inlineCodeTokens.length}@@`;
				inlineCodeTokens.push(`<code>${escapeHtml(rawInner)}</code>`);
				return token;
			},
		);

		// 3. Strip top-level MDX import statements outside code blocks.
		text = text.replace(
			/^\s*import\s+[\s\S]*?\s+from\s+["'][^"']+["'];?\s*$/gm,
			"",
		);

		const runInlineTransforms = (segment) => {
			let out = segment;

			out = out.replace(
				/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g,
				(_m, alt, rawSrc, title) => {
					const resolved = resolvePreviewAssetUrl(rawSrc, getAsset, ctx);
					const titlePart = title ? ` "${title}"` : "";
					return `![${alt}](${resolved}${titlePart})`;
				},
			);

			if (window.katex && typeof window.katex.renderToString === "function") {
				out = out.replace(
					/(?<!\\)\$(?!\s)([^\n$]+?)(?<!\s|\d)\$/g,
					(full, expr) => {
						try {
							return window.katex.renderToString(expr.trim(), {
								displayMode: false,
								throwOnError: false,
							});
						} catch {
							return full;
						}
					},
				);
			}

			out = out.replace(
				/<Badge(?:\s+type=["']([^"']+)["'])?\s*>([\s\S]*?)<\/Badge>/gi,
				(_m, type, label) => {
					const kind = String(type || "default").toLowerCase();
					const cls = getBadgeClasses(kind);
					return `<span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap align-middle ${cls} axia-mdx-badge">${escapeHtml(String(label || "").trim())}</span>`;
				},
			);

			out = out.replace(
				/:spoiler\[([^\]]+)\]/g,
				(_m, txt) =>
					`<spoiler class="axia-spoiler" tabindex="0">${escapeHtml(txt)}</spoiler>`,
			);

			out = out.replace(
				/(?<!!)\[\[([^\]|\n]+?)(?:\|([^\]\n]+))?\]\]/g,
				(_m, target, alias) => {
					const resolved = resolveWikiTargetInContext(
						target,
						alias,
						ctx,
						getAsset,
					);
					if (!resolved) return escapeHtml(target);
					return `<a href="${escapeHtml(resolved.href)}" class="axia-wiki-inline">${escapeHtml(resolved.title)}</a>`;
				},
			);

			return out;
		};

		// 4. Block KaTeX $$...$$
		if (window.katex && typeof window.katex.renderToString === "function") {
			text = text.replace(/\$\$\n?([\s\S]*?)\n?\$\$/g, (_m, expr) => {
				try {
					const rendered = window.katex.renderToString(expr.trim(), {
						displayMode: true,
						throwOnError: false,
					});
					return pushBlock(`<div class="axia-katex-block">${rendered}</div>`);
				} catch {
					return pushBlock(
						`<pre><code>${escapeHtml(expr.trim())}</code></pre>`,
					);
				}
			});
		}

		// 5. MDX <TabGroup labels={[...]}>
		text = text.replace(
			/<TabGroup\s+labels=\{\[([^\]]+)\]\}\s*[^>]*>([\s\S]*?)<\/TabGroup>/gi,
			(_m, labelsRaw, inner) => {
				const labels = [];
				const lblRegex = /["']([^"']+)["']/g;
				let lm = lblRegex.exec(labelsRaw);
				while (lm) {
					labels.push(lm[1]);
					lm = lblRegex.exec(labelsRaw);
				}
				const chunks = inner
					.trim()
					.split(/(?=@@AXIABLOCK\d+@@)/)
					.map((c) => c.trim())
					.filter(Boolean);
				const panelsHtml = labels
					.map((_label, idx) => {
						const rawChunk = chunks[idx] ?? chunks[chunks.length - 1] ?? "";
						const compiledChunk = parseMarkdownBlock(
							runInlineTransforms(rawChunk),
						);
						return `<div class="axia-tab-panel${idx === 0 ? " is-active" : ""}" data-tab-index="${idx}">${compiledChunk}</div>`;
					})
					.join("");
				const btnsHtml = labels
					.map(
						(label, idx) =>
							`<button type="button" class="code-group-tab axia-tab-btn${idx === 0 ? " active" : ""}" role="tab" aria-selected="${idx === 0 ? "true" : "false"}" tabindex="${idx === 0 ? "0" : "-1"}" data-tab-index="${idx}">${escapeHtml(label)}</button>`,
					)
					.join("");
				return pushBlock(
					`<div class="code-group axia-tabs"><div class="code-group-tabs axia-tabs-header" role="tablist">${btnsHtml}</div><div class="code-group-blocks">${panelsHtml}</div></div>`,
				);
			},
		);

		// 6. MDX <Steps><StepItem>
		text = text.replace(/<Steps[^>]*>([\s\S]*?)<\/Steps>/gi, (_m, inner) => {
			const items = [];
			const itemRegex = /<StepItem([^>]*)>([\s\S]*?)<\/StepItem>/gi;
			let sm = itemRegex.exec(inner);
			while (sm) {
				const attrs = sm[1] || "";
				const title = parseAttr(attrs, "title");
				const type = (parseAttr(attrs, "type") || "default").toLowerCase();
				const iconName = parseAttr(attrs, "icon");
				const iconSvg =
					iconName && MDX_ICONS[iconName] ? MDX_ICONS[iconName] : "";
				const bodyMd = dedentBlock(sm[2]);
				const bodyHtml = parseMarkdownBlock(runInlineTransforms(bodyMd));
				items.push(
					`<li class="step-item axia-step-item" data-type="${escapeHtml(type)}"><span class="step-marker" aria-hidden="true">${iconSvg ? `<span class="step-marker-icon">${iconSvg}</span>` : ""}</span><div class="step-content">${title ? `<div class="step-item-title axia-step-title">${escapeHtml(title)}</div>` : ""}<div class="step-item-body">${bodyHtml}</div></div></li>`,
				);
				sm = itemRegex.exec(inner);
			}
			return pushBlock(`<ol class="steps axia-steps">${items.join("")}</ol>`);
		});

		// 7. MDX <Timeline><TimelineItem>
		text = text.replace(
			/<Timeline[^>]*>([\s\S]*?)<\/Timeline>/gi,
			(_m, inner) => {
				const items = [];
				const itemRegex = /<TimelineItem([^>]*)>([\s\S]*?)<\/TimelineItem>/gi;
				let tm = itemRegex.exec(inner);
				while (tm) {
					const attrs = tm[1] || "";
					const date = parseAttr(attrs, "date");
					const title = parseAttr(attrs, "title");
					const type = (parseAttr(attrs, "type") || "default").toLowerCase();
					const iconName = parseAttr(attrs, "icon");
					const iconSvg =
						iconName && MDX_ICONS[iconName] ? MDX_ICONS[iconName] : "";
					const bodyMd = dedentBlock(tm[2]);
					const bodyHtml = parseMarkdownBlock(runInlineTransforms(bodyMd));
					items.push(
						`<li class="timeline-item axia-timeline-item" data-type="${escapeHtml(type)}"><div class="timeline-marker" aria-hidden="true">${iconSvg ? `<span class="timeline-marker-icon">${iconSvg}</span>` : ""}</div><div class="timeline-content">${date ? `<div class="timeline-item-date axia-timeline-date">${escapeHtml(date)}</div>` : ""}${title ? `<div class="timeline-item-title axia-timeline-title">${escapeHtml(title)}</div>` : ""}<div class="timeline-item-body">${bodyHtml}</div></div></li>`,
					);
					tm = itemRegex.exec(inner);
				}
				return pushBlock(
					`<ol class="timeline axia-timeline">${items.join("")}</ol>`,
				);
			},
		);

		// 8. Firefly [grid]...[/grid]
		text = text.replace(
			/^[ \t]*\[grid\][ \t]*\n([\s\S]*?)\n[ \t]*\[\/grid\][ \t]*$/gm,
			(_m, inner) => {
				const imgs = [];
				const imgRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
				let im = imgRegex.exec(inner);
				while (im) {
					const resolvedSrc = resolvePreviewAssetUrl(im[2], getAsset, ctx);
					imgs.push(
						`<img src="${escapeHtml(resolvedSrc)}" alt="${escapeHtml(im[1] || "")}" width="640" height="400" loading="lazy" decoding="async" />`,
					);
					im = imgRegex.exec(inner);
				}
				const count = imgs.length || 2;
				const colClass =
					count === 1
						? "md:grid-cols-1"
						: count === 2
							? "md:grid-cols-2"
							: count === 3
								? "md:grid-cols-3"
								: "md:grid-cols-4";
				return pushBlock(
					`<div class="image-grid axia-img-grid grid grid-cols-1 ${colClass} gap-4 my-4">${imgs.join("")}</div>`,
				);
			},
		);

		// 9. Firefly ::github{repo="owner/repo"}
		text = text.replace(
			/^::github\{repo=["']([^"']+)["']\}[ \t]*$/gm,
			(_m, rawRepo) => {
				const repo = String(rawRepo || "").trim();
				const [owner = "owner", name = "repo"] = repo.split("/");
				return pushBlock(
					`<a class="card-github no-styling" href="https://github.com/${escapeHtml(repo)}" target="_blank" rel="noopener noreferrer" repo="${escapeHtml(repo)}"><div class="gc-titlebar"><div class="gc-titlebar-left"><div class="gc-owner"><div class="gc-avatar"></div><div class="gc-user">${escapeHtml(owner)}</div></div><div class="gc-divider">/</div><div class="gc-repo">${escapeHtml(name)}</div></div><div class="github-logo"></div></div><div class="gc-description">GitHub repository: ${escapeHtml(repo)}</div><div class="gc-infobar"><div class="gc-stars">-</div><div class="gc-forks">-</div><div class="gc-license">-</div></div></a>`,
				);
			},
		);

		// 10. Standalone [[Wiki Link]] summary cards
		text = text.replace(
			/^[ \t]*\[\[([^\]|\n#]+?)(?:\|([^\]\n]+))?\]\][ \t]*$/gm,
			(_m, target, alias) => {
				const resolved = resolveWikiTargetInContext(
					target,
					alias,
					ctx,
					getAsset,
				);
				if (!resolved) return _m;
				const metaParts = [];
				if (resolved.date) {
					metaParts.push(
						`<span class="wlc-date">${escapeHtml(resolved.date)}</span>`,
					);
				}
				if (resolved.category) {
					metaParts.push(
						`<span class="wlc-category">${escapeHtml(resolved.category)}</span>`,
					);
				}
				if (resolved.tags.length > 0) {
					const tagsHtml = resolved.tags
						.map((t) => `<span class="wlc-tag">#${escapeHtml(t)}</span>`)
						.join("");
					metaParts.push(`<span class="wlc-tags">${tagsHtml}</span>`);
				}
				const descHtml = resolved.description
					? `<div class="wlc-description">${escapeHtml(resolved.description)}</div>`
					: "";
				const metaHtml =
					metaParts.length > 0
						? `<div class="wlc-meta">${metaParts.join("")}</div>`
						: "";
				const coverHtml = resolved.coverUrl
					? `<div class="wlc-cover"><img src="${escapeHtml(resolved.coverUrl)}" alt="" width="320" height="180" loading="lazy" decoding="async" /></div>`
					: "";
				return pushBlock(
					`<a class="card-wiki-link no-styling" href="${escapeHtml(resolved.href)}"><div class="wlc-info"><div class="wlc-title${resolved.encrypted ? " wlc-encrypted" : ""}">${escapeHtml(resolved.title)}</div>${descHtml}${metaHtml}</div>${coverHtml}</a>`,
				);
			},
		);

		const buildCalloutHtml = (rawType, customTitle, innerMarkdown) => {
			const lower = String(rawType || "note").toLowerCase();
			const kind = CALLOUT_ALIAS_MAP[lower] || "note";
			const fallbackTitle = kind.charAt(0).toUpperCase() + kind.slice(1);
			const heading = String(customTitle || "").trim() || fallbackTitle;
			const bodyHtml = parseMarkdownBlock(runInlineTransforms(innerMarkdown));
			return `<div class="callout axia-callout axia-callout-${escapeHtml(kind)}" data-callout="${escapeHtml(kind)}" data-collapsible="false"><div class="callout-title axia-callout-title"><div class="callout-title-text">${escapeHtml(heading)}</div></div><div class="callout-content axia-callout-body">${bodyHtml}</div></div>`;
		};

		// 11. Container directive callouts :::note[Title] ... :::
		text = text.replace(
			/^:::([a-zA-Z-]+)(?:\[([^\]]*)\]|[ \t]+([^\n]*))?\n([\s\S]*?)^:::[ \t]*$/gm,
			(full, rawType, bracketTitle, spaceTitle, body) => {
				const lower = String(rawType || "").toLowerCase();
				if (!(lower in CALLOUT_ALIAS_MAP)) return full;
				return pushBlock(
					buildCalloutHtml(rawType, bracketTitle || spaceTitle || "", body),
				);
			},
		);

		// 12. GitHub blockquote callouts > [!TYPE] Optional Custom Title
		text = text.replace(
			/^>[ \t]*\[!([a-zA-Z-]+)\][+-]?[ \t]*([^\n]*)\n((?:>.*(?:\n|$))*)/gm,
			(full, rawType, customTitle, bodyLines) => {
				const lower = String(rawType || "").toLowerCase();
				if (!(lower in CALLOUT_ALIAS_MAP)) return full;
				const stripped = bodyLines
					.split("\n")
					.filter((l) => l.trimStart().startsWith(">"))
					.map((l) => l.replace(/^[ \t]*>\s?/, ""))
					.join("\n");
				return pushBlock(buildCalloutHtml(rawType, customTitle, stripped));
			},
		);

		// 13. Parse remaining Markdown + inline transforms
		let html = parseMarkdownBlock(runInlineTransforms(text));

		// 14. Restore masked blocks & inline code tokens across nested structures
		for (let pass = 0; pass < 4; pass += 1) {
			html = html.replace(
				/(?:<p>\s*)?@@AXIABLOCK(\d+)@@(?:\s*<\/p>)?/g,
				(_m, idxStr) => blockTokens[Number.parseInt(idxStr, 10)] || "",
			);
			html = html.replace(
				/@@AXIAINLINE(\d+)@@/g,
				(_m, idxStr) => inlineCodeTokens[Number.parseInt(idxStr, 10)] || "",
			);
		}

		return {
			html: sanitizeProseHtml(html),
			mermaidBlocks,
		};
	}

	function renderFireflyProseSync(rawBody, opts) {
		const res = compileFireflyPipeline(rawBody, opts, null);
		return {
			html: res.html,
			hasMermaid: res.mermaidBlocks.length > 0,
		};
	}

	async function renderFireflyProseAsync(rawBody, opts) {
		const initial = compileFireflyPipeline(rawBody, opts, null);
		if (
			initial.mermaidBlocks.length === 0 ||
			!window.mermaid ||
			typeof window.mermaid.render !== "function"
		) {
			return initial.html;
		}

		try {
			window.mermaid.initialize({
				startOnLoad: false,
				securityLevel: "strict",
				theme: opts?.theme === "dark" ? "dark" : "default",
			});
		} catch {
			// Mermaid may already be initialized for the current session.
		}

		const renderedSvgs = [];
		for (const diagramCode of initial.mermaidBlocks) {
			mermaidSeq += 1;
			const diagramId = `axia-prose-mmd-${mermaidSeq}`;
			try {
				const res = await window.mermaid.render(diagramId, diagramCode);
				if (res && typeof res.svg === "string" && res.svg) {
					const cleanSvg =
						window.DOMPurify && typeof window.DOMPurify.sanitize === "function"
							? window.DOMPurify.sanitize(res.svg, {
									USE_PROFILES: { svg: true, svgFilters: true },
								})
							: res.svg;
					renderedSvgs.push(cleanSvg);
				} else {
					renderedSvgs.push("");
				}
			} catch {
				renderedSvgs.push("");
			}
		}

		return compileFireflyPipeline(rawBody, opts, renderedSvgs).html;
	}

	function extractYoutubeId(input) {
		const raw = String(input || "").trim();
		if (!raw) return "";
		const shortMatch = raw.match(/youtu\.be\/([a-zA-Z0-9_-]{6,})/);
		if (shortMatch) return shortMatch[1];
		const watchMatch = raw.match(/[?&]v=([a-zA-Z0-9_-]{6,})/);
		if (watchMatch) return watchMatch[1];
		const embedMatch = raw.match(/\/embed\/([a-zA-Z0-9_-]{6,})/);
		if (embedMatch) return embedMatch[1];
		return raw.replace(/[^a-zA-Z0-9_-]/g, "");
	}

	function registerStudioEditorComponents(cms) {
		if (!cms || typeof cms.registerEditorComponent !== "function") return;

		cms.registerEditorComponent({
			id: "wiki-link-card",
			label: "Wiki Link Card",
			fields: [
				{
					name: "collection",
					label: "Collection Prefix",
					widget: "select",
					options: [
						{ label: "Auto (Bare Slug)", value: "" },
						{ label: "Performers", value: "performers" },
						{ label: "Wiki Articles", value: "wiki" },
						{ label: "Events Calendar", value: "events" },
						{ label: "Portal Editions", value: "editions" },
						{ label: "Blog Posts", value: "posts" },
					],
					default: "performers",
					required: false,
				},
				{
					name: "slug",
					label: "Entry Slug",
					widget: "string",
					required: true,
				},
				{
					name: "label",
					label: "Custom Label (optional)",
					widget: "string",
					required: false,
				},
			],
			pattern:
				/^\[\[(?:(wiki\/performers|wiki\/events|eventcalendar|performers|editions|portal|events|posts|wiki)\/)?([^\]|\n]+?)(?:\|([^\]\n]+))?\]\]$/m,
			fromBlock: (match) => {
				const rawCol = match[1] || "";
				const normalizedCol =
					rawCol === "wiki/performers"
						? "performers"
						: rawCol === "wiki/events" || rawCol === "eventcalendar"
							? "events"
							: rawCol === "portal"
								? "editions"
								: rawCol;
				return {
					collection: normalizedCol,
					slug: (match[2] || "").trim(),
					label: (match[3] || "").trim(),
				};
			},
			toBlock: (data) => {
				const collection = String(data.collection ?? "").trim();
				const slug = String(data.slug || "").trim();
				const label = String(data.label || "").trim();
				if (!slug) return "";
				const target = collection ? `${collection}/${slug}` : slug;
				return label ? `[[${target}|${label}]]` : `[[${target}]]`;
			},
			toPreview: (data) => {
				const collection = escapeHtml(data.collection || "auto");
				const slug = escapeHtml(data.slug || "entry-slug");
				const label = data.label ? ` (${escapeHtml(data.label)})` : "";
				return `<div class="wp-preview-block"><div class="wp-preview-badge">Wiki Link (${collection})</div><div><strong>[[${slug}]]</strong>${label}</div></div>`;
			},
		});

		cms.registerEditorComponent({
			id: "callout",
			label: "Callout Box",
			fields: [
				{
					name: "type",
					label: "Callout Type",
					widget: "select",
					options: ["NOTE", "TIP", "IMPORTANT", "WARNING", "CAUTION"],
					default: "NOTE",
				},
				{
					name: "title",
					label: "Custom Title (optional)",
					widget: "string",
					required: false,
				},
				{
					name: "body",
					label: "Message",
					widget: "text",
					required: true,
				},
			],
			pattern:
				/^>[ \t]*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][+-]?[ \t]*([^\r\n]*)\r?\n((?:>.*(?:\r?\n|$))+)/m,
			fromBlock: (match) => {
				const lines = (match[3] || "")
					.split(/\r?\n/)
					.filter((line) => line.trimStart().startsWith(">"))
					.map((line) => line.replace(/^[ \t]*>\s?/, ""));
				return {
					type: match[1] || "NOTE",
					title: (match[2] || "").trim(),
					body: lines.join("\n").trim(),
				};
			},
			toBlock: (data) => {
				const type = data.type || "NOTE";
				const title = String(data.title || "").trim();
				const lines = String(data.body || "")
					.split(/\r?\n/)
					.map((line) => `> ${line}`);
				return `> [!${type}]${title ? ` ${title}` : ""}\n${lines.join("\n")}`;
			},
			toPreview: (data) => {
				const type = String(data.type || "NOTE");
				const lower = type.toLowerCase();
				const heading = String(data.title || "").trim() || type;
				return `<div class="wp-preview-block wp-preview-callout-${escapeHtml(lower)}"><div class="wp-preview-badge">${escapeHtml(heading)}</div><div>${escapeHtml(data.body || "")}</div></div>`;
			},
		});

		cms.registerEditorComponent({
			id: "spoiler",
			label: "Spoiler Text",
			fields: [
				{
					name: "text",
					label: "Hidden Text",
					widget: "string",
					required: true,
				},
			],
			pattern: /^:spoiler\[([^\]]+)\]$/m,
			fromBlock: (match) => ({
				text: match[1] || "",
			}),
			toBlock: (data) => `:spoiler[${data.text || ""}]`,
			toPreview: (data) =>
				`<spoiler class="axia-spoiler">${escapeHtml(data.text || "")}</spoiler>`,
		});

		cms.registerEditorComponent({
			id: "image-grid",
			label: "Image Gallery Grid",
			fields: [
				{
					name: "images",
					label: "Images (1 to 4 columns auto-sized)",
					widget: "list",
					fields: [
						{ name: "src", label: "Image", widget: "image", required: true },
						{
							name: "alt",
							label: "Alt Text",
							widget: "string",
							required: false,
						},
					],
				},
			],
			pattern: /^\[grid\]\r?\n([\s\S]*?)\r?\n\[\/grid\]$/m,
			fromBlock: (match) => {
				const raw = match[1] || "";
				const images = [];
				const itemRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
				let m = itemRegex.exec(raw);
				while (m) {
					images.push({ alt: m[1] || "", src: m[2] || "" });
					m = itemRegex.exec(raw);
				}
				return { images };
			},
			toBlock: (data) => {
				const items = Array.isArray(data.images) ? data.images : [];
				const lines = items
					.filter((item) => item?.src)
					.map((item) => `![${item.alt || ""}](${item.src})`);
				return `[grid]\n${lines.join("\n")}\n[/grid]`;
			},
			toPreview: (data) => {
				const items = (Array.isArray(data.images) ? data.images : []).filter(
					(item) => item?.src,
				);
				const cols = Math.min(4, Math.max(1, items.length || 2));
				const imgs = items
					.map(
						(item) =>
							`<img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt || "")}" width="320" height="180" loading="lazy" />`,
					)
					.join("");
				return `<div class="wp-preview-block"><div class="wp-preview-badge">Image Grid (${cols} col)</div><div class="wp-preview-grid" style="grid-template-columns: repeat(${cols}, minmax(0, 1fr));">${imgs || "Add images to populate this grid."}</div></div>`;
			},
		});

		cms.registerEditorComponent({
			id: "github-card",
			label: "GitHub Repository Card",
			fields: [
				{
					name: "repo",
					label: "Repository (owner/repo)",
					widget: "string",
					required: true,
				},
			],
			pattern: /^::github\{repo=["']([^"']+)["']\}$/m,
			fromBlock: (match) => ({
				repo: match[1] || "",
			}),
			toBlock: (data) => `::github{repo="${(data.repo || "").trim()}"}`,
			toPreview: (data) =>
				`<div class="wp-preview-block"><div class="wp-preview-badge">GitHub Card</div><div><strong>${escapeHtml(data.repo || "owner/repo")}</strong></div></div>`,
		});

		cms.registerEditorComponent({
			id: "youtube-embed",
			label: "YouTube Embed",
			fields: [
				{
					name: "id",
					label: "YouTube URL or Video ID",
					widget: "string",
					required: true,
				},
				{
					name: "title",
					label: "Video Title (Accessibility)",
					widget: "string",
					default: "YouTube video player",
					required: false,
				},
			],
			pattern:
				/^(?:<div[^>]*>\s*)?<iframe\b(?=[^>]*\bsrc=["']https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\/[a-zA-Z0-9_-]+["'])([^>]*)><\/iframe>(?:\s*<\/div>)?$/m,
			fromBlock: (match) => {
				const attrs = match[1] || "";
				const src = parseAttr(attrs, "src");
				return {
					id: extractYoutubeId(src),
					title: parseAttr(attrs, "title") || "YouTube video player",
				};
			},
			toBlock: (data) => {
				const videoId = extractYoutubeId(data.id);
				const title = (data.title || "YouTube video player").replace(/"/g, "'");
				if (!videoId) return "";
				return `<div class="relative w-full aspect-video my-4"><iframe src="https://www.youtube-nocookie.com/embed/${videoId}" title="${title}" width="800" height="450" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen class="w-full h-full rounded-xl border-0"></iframe></div>`;
			},
			toPreview: (data) => {
				const videoId = escapeHtml(extractYoutubeId(data.id));
				const title = escapeHtml(data.title || "YouTube video player");
				return `<div class="wp-preview-block"><div class="wp-preview-badge">YouTube Embed</div><div>${title} (<code>${videoId || "missing-id"}</code>)</div></div>`;
			},
		});

		cms.registerEditorComponent({
			id: "mermaid-diagram",
			label: "Mermaid Diagram",
			fields: [
				{
					name: "code",
					label: "Mermaid Definition",
					widget: "text",
					required: true,
				},
			],
			pattern: /^```mermaid\r?\n([\s\S]*?)\r?\n```$/m,
			fromBlock: (match) => ({
				code: match[1] || "",
			}),
			toBlock: (data) =>
				`\`\`\`mermaid\n${data.code || "flowchart LR\n  A --> B"}\n\`\`\``,
			toPreview: (data) =>
				`<div class="wp-preview-block"><div class="wp-preview-badge">Mermaid Diagram</div><pre>${escapeHtml(data.code || "")}</pre></div>`,
		});

		const mdxIconOptions = [
			{ label: "Numbered / Dot (Default)", value: "" },
			"star",
			"rocket",
			"git",
			"flag",
			"book",
			"heart",
			"zap",
			"bug",
			"tag",
			"calendar",
			"code",
			"edit",
		];

		const mdxToneOptions = [
			"default",
			"tip",
			"note",
			"important",
			"warning",
			"caution",
		];

		cms.registerEditorComponent({
			id: "mdx-badge",
			label: "MDX Badge",
			fields: [
				{
					name: "type",
					label: "Tone",
					widget: "select",
					options: mdxToneOptions,
					default: "tip",
				},
				{
					name: "label",
					label: "Badge Text",
					widget: "string",
					required: true,
				},
			],
			pattern: /^<Badge(?:\s+type=["']([^"']+)["'])?\s*>([^<]+)<\/Badge>$/m,
			fromBlock: (match) => ({
				type: match[1] || "default",
				label: (match[2] || "").trim(),
			}),
			toBlock: (data) => {
				const type = data.type || "default";
				const label = String(data.label || "").trim();
				if (!label) return "";
				return type === "default"
					? `<Badge>${label}</Badge>`
					: `<Badge type="${type}">${label}</Badge>`;
			},
			toPreview: (data) => {
				const kind = escapeHtml(String(data.type || "default").toLowerCase());
				return `<span class="axia-mdx-badge axia-mdx-badge-${kind}">${escapeHtml(data.label || "Badge")}</span>`;
			},
		});

		cms.registerEditorComponent({
			id: "mdx-steps",
			label: "MDX Steps Guide",
			fields: [
				{
					name: "items",
					label: "Steps",
					widget: "list",
					fields: [
						{
							name: "title",
							label: "Step Title",
							widget: "string",
							required: true,
						},
						{
							name: "type",
							label: "Accent Tone",
							widget: "select",
							options: mdxToneOptions,
							default: "default",
						},
						{
							name: "icon",
							label: "Optional Icon",
							widget: "select",
							options: mdxIconOptions,
							default: "",
							required: false,
						},
						{
							name: "body",
							label: "Step Content",
							widget: "text",
							required: true,
						},
					],
				},
			],
			pattern: /^<Steps>\r?\n([\s\S]*?)\r?\n<\/Steps>$/m,
			fromBlock: (match) => {
				const items = [];
				const re = /<StepItem([^>]*)>([\s\S]*?)<\/StepItem>/gi;
				let m = re.exec(match[1] || "");
				while (m) {
					items.push({
						title: parseAttr(m[1], "title"),
						type: parseAttr(m[1], "type") || "default",
						icon: parseAttr(m[1], "icon") || "",
						body: dedentBlock(m[2]),
					});
					m = re.exec(match[1] || "");
				}
				return { items };
			},
			toBlock: (data) => {
				const items = Array.isArray(data.items) ? data.items : [];
				const blocks = items.map((item) => {
					const attrs = [
						`title="${String(item.title || "").replace(/"/g, "'")}"`,
					];
					if (item.type && item.type !== "default") {
						attrs.push(`type="${item.type}"`);
					}
					if (item.icon) {
						attrs.push(`icon="${item.icon}"`);
					}
					const indented = String(item.body || "")
						.split(/\r?\n/)
						.map((l) => `    ${l}`)
						.join("\n");
					return `  <StepItem ${attrs.join(" ")}>\n${indented}\n  </StepItem>`;
				});
				return `<Steps>\n${blocks.join("\n")}\n</Steps>`;
			},
			toPreview: (data) => {
				const count = Array.isArray(data.items) ? data.items.length : 0;
				return `<div class="wp-preview-block"><div class="wp-preview-badge">MDX Steps (${count})</div></div>`;
			},
		});

		cms.registerEditorComponent({
			id: "mdx-timeline",
			label: "MDX Timeline",
			fields: [
				{
					name: "items",
					label: "Timeline Entries",
					widget: "list",
					fields: [
						{
							name: "date",
							label: "Date / Time Label",
							widget: "string",
							required: false,
						},
						{
							name: "title",
							label: "Milestone Title",
							widget: "string",
							required: true,
						},
						{
							name: "type",
							label: "Accent Tone",
							widget: "select",
							options: mdxToneOptions,
							default: "default",
						},
						{
							name: "icon",
							label: "Optional Icon",
							widget: "select",
							options: mdxIconOptions,
							default: "",
							required: false,
						},
						{ name: "body", label: "Details", widget: "text", required: true },
					],
				},
			],
			pattern: /^<Timeline>\r?\n([\s\S]*?)\r?\n<\/Timeline>$/m,
			fromBlock: (match) => {
				const items = [];
				const re = /<TimelineItem([^>]*)>([\s\S]*?)<\/TimelineItem>/gi;
				let m = re.exec(match[1] || "");
				while (m) {
					items.push({
						date: parseAttr(m[1], "date"),
						title: parseAttr(m[1], "title"),
						type: parseAttr(m[1], "type") || "default",
						icon: parseAttr(m[1], "icon") || "",
						body: dedentBlock(m[2]),
					});
					m = re.exec(match[1] || "");
				}
				return { items };
			},
			toBlock: (data) => {
				const items = Array.isArray(data.items) ? data.items : [];
				const blocks = items.map((item) => {
					const attrs = [];
					if (item.date) {
						attrs.push(`date="${String(item.date).replace(/"/g, "'")}"`);
					}
					attrs.push(`title="${String(item.title || "").replace(/"/g, "'")}"`);
					if (item.type && item.type !== "default") {
						attrs.push(`type="${item.type}"`);
					}
					if (item.icon) {
						attrs.push(`icon="${item.icon}"`);
					}
					const indented = String(item.body || "")
						.split(/\r?\n/)
						.map((l) => `    ${l}`)
						.join("\n");
					return `  <TimelineItem ${attrs.join(" ")}>\n${indented}\n  </TimelineItem>`;
				});
				return `<Timeline>\n${blocks.join("\n")}\n</Timeline>`;
			},
			toPreview: (data) => {
				const count = Array.isArray(data.items) ? data.items.length : 0;
				return `<div class="wp-preview-block"><div class="wp-preview-badge">MDX Timeline (${count})</div></div>`;
			},
		});

		cms.registerEditorComponent({
			id: "mdx-tab-group",
			label: "MDX Tab Group",
			fields: [
				{
					name: "tabs",
					label: "Tabs",
					widget: "list",
					fields: [
						{
							name: "label",
							label: "Tab Label",
							widget: "string",
							required: true,
						},
						{
							name: "content",
							label: "Tab Markdown / Code",
							widget: "text",
							required: true,
						},
					],
				},
			],
			pattern:
				/^<TabGroup\s+labels=\{\[([^\]]+)\]\}\s*client:load>\r?\n([\s\S]*?)\r?\n<\/TabGroup>$/m,
			fromBlock: (match) => {
				const labels = [];
				const lblRe = /["']([^"']+)["']/g;
				let lm = lblRe.exec(match[1] || "");
				while (lm) {
					labels.push(lm[1]);
					lm = lblRe.exec(match[1] || "");
				}
				const rawBlocks = dedentBlock(match[2] || "").split(/\n{2,}/);
				const tabs = labels.map((label, idx) => ({
					label,
					content: rawBlocks[idx] || "",
				}));
				return { tabs };
			},
			toBlock: (data) => {
				const tabs = Array.isArray(data.tabs) ? data.tabs : [];
				if (tabs.length === 0) return "";
				const labelsJson = tabs
					.map((t) => JSON.stringify(String(t.label || "Tab")))
					.join(", ");
				const bodies = tabs
					.map((t) =>
						String(t.content || "")
							.split(/\r?\n/)
							.map((l) => `  ${l}`)
							.join("\n"),
					)
					.join("\n\n");
				return `<TabGroup labels={[${labelsJson}]} client:load>\n${bodies}\n</TabGroup>`;
			},
			toPreview: (data) => {
				const tabs = Array.isArray(data.tabs) ? data.tabs : [];
				const names = tabs.map((t) => escapeHtml(t.label || "Tab")).join(" | ");
				return `<div class="wp-preview-block"><div class="wp-preview-badge">MDX TabGroup</div><div>${names}</div></div>`;
			},
		});
	}

	window.AxiaStudioProse = {
		BUNDLED_ICON_SETS,
		loadPreviewContext,
		getCachedPreviewContext,
		resolvePreviewAssetUrl,
		resolveWikiTargetInContext,
		renderFireflyProseSync,
		renderFireflyProseAsync,
		registerStudioEditorComponents,
	};
})();
