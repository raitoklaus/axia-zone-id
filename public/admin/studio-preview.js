(() => {
	const SHELL_TARGET_MAP = {
		editions: {
			shell: "edition",
			shellPath: "/admin-preview/edition/",
			collection: "editions",
			fileName: "",
			label: "Edition Microsite",
			buildLiveRoute: (d, slug) => {
				const routeSlug = String(d?.urlSlug || slug || "").trim();
				return routeSlug ? `/events/${encodeURIComponent(routeSlug)}/` : "";
			},
		},
		events: {
			shell: "event",
			shellPath: "/admin-preview/event/",
			collection: "events",
			fileName: "",
			label: "Calendar Event",
			buildLiveRoute: (_d, slug) =>
				slug ? `/eventcalendar/${encodeURIComponent(slug)}/` : "",
		},
		posts: {
			shell: "post",
			shellPath: "/admin-preview/post/",
			collection: "posts",
			fileName: "",
			label: "Blog Post",
			buildLiveRoute: (_d, slug) =>
				slug ? `/posts/${encodeURIComponent(slug)}/` : "",
		},
		performers: {
			shell: "performer",
			shellPath: "/admin-preview/performer/",
			collection: "performers",
			fileName: "",
			label: "Performer Wiki",
			buildLiveRoute: (_d, slug) =>
				slug ? `/wiki/performers/${encodeURIComponent(slug)}/` : "",
		},
		wiki: {
			shell: "wiki",
			shellPath: "/admin-preview/wiki/",
			collection: "wiki",
			fileName: "",
			label: "Wiki Article",
			buildLiveRoute: (_d, slug) =>
				slug ? `/wiki/${encodeURIComponent(slug)}/` : "",
		},
		dynamic: {
			shell: "dynamic",
			shellPath: "/admin-preview/dynamic/",
			collection: "dynamic",
			fileName: "",
			label: "Moments Feed",
			buildLiveRoute: (_d, slug) => (slug ? "/dynamic/" : ""),
		},
		projects: {
			shell: "project",
			shellPath: "/admin-preview/project/",
			collection: "projects",
			fileName: "",
			label: "Project Entry",
			buildLiveRoute: (_d, slug) =>
				slug ? `/projects/${encodeURIComponent(slug)}/` : "",
		},
		about: {
			shell: "spec",
			shellPath: "/admin-preview/spec/",
			collection: "pages",
			fileName: "about",
			label: "About Page",
			buildLiveRoute: () => "/about/",
		},
		guestbook: {
			shell: "spec",
			shellPath: "/admin-preview/spec/",
			collection: "pages",
			fileName: "guestbook",
			label: "Guestbook Page",
			buildLiveRoute: () => "/guestbook/",
		},
		friends: {
			shell: "spec",
			shellPath: "/admin-preview/spec/",
			collection: "pages",
			fileName: "friends",
			label: "Friends Page",
			buildLiveRoute: () => "/friends/",
		},
		settings_site: {
			shell: "settings-home",
			shellPath: "/admin-preview/settings-home/",
			collection: "settings",
			fileName: "settings_site",
			label: "Site & Theme Settings",
			buildLiveRoute: () => "/",
		},
		settings_banner: {
			shell: "settings-home",
			shellPath: "/admin-preview/settings-home/",
			collection: "settings",
			fileName: "settings_banner",
			label: "Banner & Announcement",
			buildLiveRoute: () => "/",
		},
		settings_music: {
			shell: "settings-home",
			shellPath: "/admin-preview/settings-home/",
			collection: "settings",
			fileName: "settings_music",
			label: "Music Player Settings",
			buildLiveRoute: () => "/",
		},
		settings_profile_sponsor: {
			shell: "settings-home",
			shellPath: "/admin-preview/settings-home/",
			collection: "settings",
			fileName: "settings_profile_sponsor",
			label: "Profile & Sponsor Settings",
			buildLiveRoute: () => "/",
		},
		settings_event_portal: {
			shell: "event-portal",
			shellPath: "/admin-preview/event-portal/",
			collection: "settings",
			fileName: "settings_event_portal",
			label: "Event Portal Hub",
			buildLiveRoute: () => "/events/",
		},
		settings_friends: {
			shell: "directory",
			shellPath: "/admin-preview/directory/",
			collection: "settings",
			fileName: "settings_friends",
			label: "Friends Directory",
			buildLiveRoute: () => "/friends/",
		},
		settings_booknav: {
			shell: "directory",
			shellPath: "/admin-preview/directory/",
			collection: "settings",
			fileName: "settings_booknav",
			label: "Bookmarks Directory",
			buildLiveRoute: () => "/booknav/",
		},
		settings_gallery: {
			shell: "directory",
			shellPath: "/admin-preview/directory/",
			collection: "settings",
			fileName: "settings_gallery",
			label: "Gallery Albums",
			buildLiveRoute: () => "/gallery/",
		},
	};

	const VIEWPORT_OPTIONS = [
		{ id: "fit", label: "Fit", widthPx: 0 },
		{ id: "1280", label: "Desktop 1280", widthPx: 1280 },
		{ id: "820", label: "Tablet 820", widthPx: 820 },
		{ id: "390", label: "Mobile 390", widthPx: 390 },
	];

	const MODE_TABS = [
		{ id: "live", label: "1:1 Live View" },
		{ id: "focus", label: "Focus Card" },
		{ id: "published", label: "Published Site" },
	];

	function getSiteBase() {
		const host = window.location?.hostname || "";
		if (host === "localhost" || host === "127.0.0.1") {
			return window.location.origin;
		}
		return "https://axia.zone.id";
	}

	function toPlain(val) {
		if (val && typeof val.toJS === "function") {
			return val.toJS();
		}
		return val;
	}

	function getEntryData(entry) {
		if (!entry) return {};
		const raw =
			typeof entry.get === "function" ? entry.get("data") : entry.data;
		return toPlain(raw) || {};
	}

	function getEntrySlug(entry) {
		if (!entry) return "";
		const slug =
			typeof entry.get === "function" ? entry.get("slug") : entry.slug;
		return String(slug || "")
			.replace(/\.(md|mdx)$/i, "")
			.trim();
	}

	function collectBlobAssetUrls(value, getAsset, out) {
		if (!getAsset || typeof getAsset !== "function" || !value) return;
		if (typeof value === "string") {
			const trimmed = value.trim();
			if (
				!trimmed ||
				trimmed.length > 320 ||
				trimmed.includes("\n") ||
				out[trimmed]
			) {
				return;
			}
			if (
				trimmed.startsWith("/") ||
				trimmed.startsWith("assets/") ||
				trimmed.startsWith("src/") ||
				/\.(webp|png|jpe?g|avif|gif|svg|ico)$/i.test(trimmed)
			) {
				try {
					const resolved = getAsset(trimmed);
					const str =
						resolved && typeof resolved.toString === "function"
							? String(resolved.toString()).trim()
							: "";
					if (str.startsWith("blob:")) {
						out[trimmed] = str;
					}
				} catch {
					// Ignore non-asset strings.
				}
			}
			return;
		}
		if (Array.isArray(value)) {
			for (const item of value) {
				collectBlobAssetUrls(item, getAsset, out);
			}
			return;
		}
		if (typeof value === "object") {
			for (const [k, v] of Object.entries(value)) {
				if (k === "body" && typeof v === "string") {
					const imgRe = /!\[[^\]]*\]\(([^)\s]+)\)/g;
					let m = imgRe.exec(v);
					while (m) {
						collectBlobAssetUrls(m[1], getAsset, out);
						m = imgRe.exec(v);
					}
					continue;
				}
				collectBlobAssetUrls(v, getAsset, out);
			}
		}
	}

	function detectInitialTheme() {
		try {
			const root = document?.documentElement;
			const studioTheme = root?.dataset?.theme;
			if (studioTheme === "dark" || studioTheme === "light") {
				return studioTheme;
			}
			if (root?.classList?.contains?.("dark")) {
				return "dark";
			}
		} catch {}
		return window.matchMedia?.("(prefers-color-scheme: dark)")?.matches
			? "dark"
			: "light";
	}

	function formatDateValue(val) {
		if (!val) return "";
		if (val instanceof Date && !Number.isNaN(val.getTime())) {
			return val.toISOString().slice(0, 10);
		}
		return String(val).slice(0, 19);
	}

	function registerAllPreviewTemplates(cms) {
		if (!cms?.React || typeof cms.registerPreviewTemplate !== "function") {
			return;
		}

		const React = cms.React;
		const h = React.createElement;

		if (typeof cms.registerPreviewStyle === "function") {
			cms.registerPreviewStyle("./wp-preview.css");
			cms.registerPreviewStyle(
				"https://cdn.jsdelivr.net/npm/katex@0.16.21/dist/katex.min.css",
			);
		}

		const FocusCardView = ({
			targetKey,
			targetCfg,
			data,
			slug,
			getAsset,
			ctx,
		}) => {
			const proseApi = window.AxiaStudioProse;
			const proseContainerRef = React.useRef(null);
			const bodyStr = typeof data.body === "string" ? data.body : "";
			const rendered = React.useMemo(() => {
				if (!proseApi || !bodyStr.trim()) return "";
				return proseApi.renderFireflyProseSync(bodyStr, { getAsset, ctx }).html;
			}, [proseApi, bodyStr, getAsset, ctx]);

			React.useEffect(() => {
				const root = proseContainerRef.current;
				if (!root || !rendered) return;
				const activateGroupTab = (group, nextIdx, focusBtn) => {
					const tabs = Array.from(
						group.querySelectorAll(".code-group-tab, .axia-tab-btn"),
					);
					const panels = Array.from(group.querySelectorAll(".axia-tab-panel"));
					if (tabs.length === 0) return;
					const clamped = ((nextIdx % tabs.length) + tabs.length) % tabs.length;
					tabs.forEach((btn, i) => {
						const active = i === clamped;
						btn.setAttribute("aria-selected", active ? "true" : "false");
						btn.setAttribute("tabindex", active ? "0" : "-1");
						btn.classList.toggle("active", active);
						if (active && focusBtn) btn.focus();
					});
					panels.forEach((panel, i) => {
						const active = i === clamped;
						panel.classList.toggle("is-active", active);
						panel.hidden = !active;
					});
				};
				root.querySelectorAll(".code-group, .axia-tabs").forEach((group) => {
					activateGroupTab(group, 0, false);
				});
				const toggleSpoiler = (spoilerEl) => {
					const revealed = spoilerEl.classList.toggle("is-revealed");
					spoilerEl.setAttribute("aria-pressed", revealed ? "true" : "false");
				};
				const handleClick = (ev) => {
					const tabBtn = ev.target?.closest?.(".code-group-tab, .axia-tab-btn");
					if (tabBtn && root.contains(tabBtn)) {
						const group = tabBtn.closest(".code-group, .axia-tabs");
						if (group) {
							const tabs = Array.from(
								group.querySelectorAll(".code-group-tab, .axia-tab-btn"),
							);
							const idx = tabs.indexOf(tabBtn);
							if (idx >= 0) activateGroupTab(group, idx, false);
						}
						return;
					}
					const spoilerEl = ev.target?.closest?.(".axia-spoiler");
					if (spoilerEl && root.contains(spoilerEl)) {
						toggleSpoiler(spoilerEl);
					}
				};
				const handleKeyDown = (ev) => {
					const tabBtn = ev.target?.closest?.(".code-group-tab, .axia-tab-btn");
					if (tabBtn && root.contains(tabBtn)) {
						const group = tabBtn.closest(".code-group, .axia-tabs");
						if (!group) return;
						const tabs = Array.from(
							group.querySelectorAll(".code-group-tab, .axia-tab-btn"),
						);
						const cur = tabs.indexOf(tabBtn);
						if (cur < 0) return;
						let next = -1;
						if (ev.key === "ArrowRight") next = cur + 1;
						else if (ev.key === "ArrowLeft") next = cur - 1;
						else if (ev.key === "Home") next = 0;
						else if (ev.key === "End") next = tabs.length - 1;
						if (next >= 0) {
							ev.preventDefault();
							activateGroupTab(group, next, true);
						}
						return;
					}
					const spoilerEl = ev.target?.closest?.(".axia-spoiler");
					if (
						spoilerEl &&
						root.contains(spoilerEl) &&
						(ev.key === "Enter" || ev.key === " ")
					) {
						ev.preventDefault();
						toggleSpoiler(spoilerEl);
					}
				};
				root.addEventListener("click", handleClick);
				root.addEventListener("keydown", handleKeyDown);
				return () => {
					root.removeEventListener("click", handleClick);
					root.removeEventListener("keydown", handleKeyDown);
				};
			}, [rendered]);

			const title =
				data.title ||
				data.name ||
				data.brandName ||
				data.site?.title ||
				data.banner?.title ||
				data.profile?.name ||
				targetCfg.label;
			const lead =
				data.description ||
				data.summary ||
				data.bio ||
				data.subtitle ||
				data.tagline ||
				data.site?.subtitle ||
				data.profile?.bio ||
				"";
			const rawCover =
				data.heroImage ||
				data.image ||
				data.avatar ||
				data.mascotImage ||
				(Array.isArray(data.banner?.desktopImages)
					? data.banner.desktopImages[0]
					: "") ||
				"";
			const coverUrl =
				rawCover && proseApi
					? proseApi.resolvePreviewAssetUrl(rawCover, getAsset, ctx)
					: "";

			const infoPairs = [];
			if (data.startDate || data.published) {
				infoPairs.push([
					"Date",
					formatDateValue(data.startDate || data.published),
				]);
			}
			if (data.venue || data.city) {
				infoPairs.push([
					"Location",
					[data.venue, data.city, data.region].filter(Boolean).join(", "),
				]);
			}
			if (data.htm || data.entryType) {
				infoPairs.push(["Admission", data.htm || String(data.entryType)]);
			}
			if (data.role || data.category) {
				infoPairs.push([
					"Category / Role",
					[data.category, data.role].filter(Boolean).join(" / "),
				]);
			}
			if (slug) {
				infoPairs.push(["Entry Slug", slug]);
			}

			const badges = [];
			if (data.status) {
				const st = String(data.status).toLowerCase();
				badges.push(
					h(
						"span",
						{ key: "st", className: `axia-badge axia-badge-status-${st}` },
						String(data.status),
					),
				);
			}
			if (data.draft) {
				badges.push(
					h(
						"span",
						{ key: "draft", className: "axia-badge axia-badge-draft" },
						"Draft",
					),
				);
			}
			if (data.eventType) {
				badges.push(
					h(
						"span",
						{ key: "etype", className: "axia-badge axia-badge-type" },
						String(data.eventType),
					),
				);
			}
			const tags = Array.isArray(data.tags) ? data.tags : [];
			tags.slice(0, 8).forEach((tag, idx) => {
				badges.push(
					h(
						"span",
						{ key: `tag-${idx}`, className: "axia-badge axia-badge-tag" },
						`#${tag}`,
					),
				);
			});

			const externalLinks = [];
			if (
				typeof data.ticketUrl === "string" &&
				/^https?:\/\//i.test(data.ticketUrl)
			) {
				externalLinks.push({
					label: "Ticket Link",
					url: data.ticketUrl,
					primary: true,
				});
			}
			if (
				typeof data.officialUrl === "string" &&
				/^https?:\/\//i.test(data.officialUrl)
			) {
				externalLinks.push({
					label: "Official Page",
					url: data.officialUrl,
					primary: false,
				});
			}
			if (
				typeof data.mapsUrl === "string" &&
				/^https?:\/\//i.test(data.mapsUrl)
			) {
				externalLinks.push({
					label: "Google Maps",
					url: data.mapsUrl,
					primary: false,
				});
			}

			const isEmptyDraft =
				!data.title &&
				!data.name &&
				!lead &&
				!coverUrl &&
				!bodyStr.trim() &&
				targetCfg.collection !== "settings";

			return h(
				"div",
				{ className: "axia-focus-wrap" },
				isEmptyDraft
					? h(
							"div",
							{ className: "axia-empty-state" },
							h("h2", null, `New ${targetCfg.label}`),
							h(
								"p",
								null,
								"Start filling in fields on the left to preview the card summary, 1200x630 cover frame, and rendered prose.",
							),
						)
					: null,
				h(
					"article",
					{ className: "axia-card" },
					targetKey === "editions"
						? h(
								"div",
								{ className: "axia-edition-hero" },
								coverUrl
									? h("img", {
											src: coverUrl,
											alt: String(title),
											width: 1200,
											height: 630,
											className: "axia-edition-hero-bg",
										})
									: null,
								h(
									"div",
									{ className: "axia-edition-hero-content" },
									data.editionCode
										? h(
												"span",
												{ className: "axia-edition-code" },
												String(data.editionCode),
											)
										: null,
									h("h2", { className: "axia-title" }, String(title)),
									lead
										? h("p", { className: "axia-lead" }, String(lead))
										: null,
								),
							)
						: coverUrl
							? h(
									"div",
									{ className: "axia-cover-wrap" },
									h("img", {
										src: coverUrl,
										alt: String(title),
										width: 1200,
										height: 630,
										className: "axia-cover-img",
									}),
								)
							: null,
					h(
						"header",
						{ className: "axia-header" },
						badges.length > 0
							? h("div", { className: "axia-badges" }, badges)
							: null,
						targetKey !== "editions"
							? h("h2", { className: "axia-title" }, String(title))
							: null,
						targetKey !== "editions" && lead
							? h("p", { className: "axia-lead" }, String(lead))
							: null,
						infoPairs.length > 0
							? h(
									"dl",
									{ className: "axia-info-grid" },
									infoPairs.map(([dt, dd]) =>
										h(
											"div",
											{ key: dt, className: "axia-info-item" },
											h("dt", null, dt),
											h("dd", null, dd),
										),
									),
								)
							: null,
						externalLinks.length > 0
							? h(
									"div",
									{ className: "axia-actions" },
									externalLinks.map((lnk) =>
										h(
											"a",
											{
												key: lnk.label,
												href: lnk.url,
												target: "_blank",
												rel: "noopener noreferrer",
												className: `axia-btn ${lnk.primary ? "axia-btn-primary" : "axia-btn-outline"}`,
											},
											lnk.label,
										),
									),
								)
							: null,
					),
					rendered
						? h("div", {
								ref: proseContainerRef,
								className: "axia-prose",
								dangerouslySetInnerHTML: { __html: rendered },
							})
						: null,
				),
			);
		};

		const makePreviewComponent = (targetKey, targetCfg) => {
			return function PreviewStageDock({
				entry,
				getAsset,
				document: iframeDoc,
			}) {
				const data = getEntryData(entry);
				const slug = getEntrySlug(entry);
				const activeHue = Number.isFinite(Number(data?.site?.themeHue))
					? Number(data.site.themeHue)
					: 244;

				const [mode, setMode] = React.useState("live");
				const [viewport, setViewport] = React.useState("fit");
				const [inspectMode, setInspectMode] = React.useState(false);
				const [theme, setTheme] = React.useState(detectInitialTheme);
				const [shellStatus, setShellStatus] = React.useState("loading");
				const [retryNonce, setRetryNonce] = React.useState(0);
				const [publishedReloadKey, setPublishedReloadKey] = React.useState(0);
				const [stageWidth, setStageWidth] = React.useState(0);
				const [ctx, setCtx] = React.useState(() =>
					window.AxiaStudioProse
						? window.AxiaStudioProse.getCachedPreviewContext()
						: {},
				);

				const bootThemeRef = React.useRef(theme);
				const liveFrameRef = React.useRef(null);
				const stageCanvasRef = React.useRef(null);
				const tabRefs = React.useRef({});
				const vpRefs = React.useRef({});
				const requestIdRef = React.useRef(0);
				const shellReadyRef = React.useRef(false);
				const latestPayloadBuilderRef = React.useRef(null);
				const prevBodyRef = React.useRef("");

				React.useEffect(() => {
					let active = true;
					if (window.AxiaStudioProse?.loadPreviewContext) {
						window.AxiaStudioProse.loadPreviewContext().then((loaded) => {
							if (active && loaded) setCtx(loaded);
						});
					}
					return () => {
						active = false;
					};
				}, []);

				React.useEffect(() => {
					const rootEl = document?.documentElement;
					if (!rootEl || typeof MutationObserver !== "function")
						return undefined;
					const obs = new MutationObserver(() => {
						const next = rootEl.dataset?.theme;
						if (next === "dark" || next === "light") {
							setTheme((prev) => (prev === next ? prev : next));
						}
					});
					obs.observe(rootEl, {
						attributes: true,
						attributeFilter: ["data-theme"],
					});
					return () => obs.disconnect();
				}, []);

				React.useEffect(() => {
					if (iframeDoc?.documentElement) {
						iframeDoc.documentElement.dataset.previewTheme = theme;
						iframeDoc.documentElement.style.setProperty(
							"--hue",
							String(activeHue),
						);
					}
				}, [iframeDoc, theme, activeHue]);

				React.useEffect(() => {
					const el = stageCanvasRef.current;
					if (!el || typeof ResizeObserver !== "function") return undefined;
					const ro = new ResizeObserver((entries) => {
						const w = entries[0]?.contentRect?.width || 0;
						if (w > 0) setStageWidth(w);
					});
					ro.observe(el);
					return () => ro.disconnect();
				}, []);

				const postUpdateToShell = React.useCallback((overrideHtml) => {
					const frameWin = liveFrameRef.current?.contentWindow;
					const builder = latestPayloadBuilderRef.current;
					if (!frameWin || !builder) return;
					const payload = builder(overrideHtml);
					frameWin.postMessage(payload, window.location.origin);
				}, []);

				latestPayloadBuilderRef.current = (overrideHtml) => {
					requestIdRef.current += 1;
					const proseApi = window.AxiaStudioProse;
					const bodyStr = typeof data.body === "string" ? data.body : "";
					let renderedBodyHtml = "";
					if (typeof overrideHtml === "string") {
						renderedBodyHtml = overrideHtml;
					} else if (proseApi && bodyStr.trim()) {
						renderedBodyHtml = proseApi.renderFireflyProseSync(bodyStr, {
							getAsset,
							ctx,
						}).html;
					}
					const assetUrls = {};
					collectBlobAssetUrls(data, getAsset, assetUrls);

					return {
						type: "axia:preview:update",
						requestId: requestIdRef.current,
						collection: targetCfg.collection,
						fileName: targetCfg.fileName,
						slug,
						theme,
						hue: activeHue,
						inspectMode,
						data,
						renderedBodyHtml,
						assetUrls,
					};
				};

				React.useEffect(() => {
					shellReadyRef.current = false;
					setShellStatus("loading");
					const timer = window.setTimeout?.(() => {
						if (!shellReadyRef.current) {
							setShellStatus("error");
						}
					}, 6000);
					return () => window.clearTimeout?.(timer);
				}, [targetCfg.shellPath, retryNonce]);

				React.useEffect(() => {
					const onMessage = (event) => {
						if (event.origin !== window.location.origin) return;
						const frameWin = liveFrameRef.current?.contentWindow;
						if (frameWin && event.source && event.source !== frameWin) return;
						const msg = event.data;
						if (!msg || typeof msg !== "object") return;

						if (msg.type === "axia:preview:ready") {
							shellReadyRef.current = true;
							setShellStatus("ready");
							postUpdateToShell();
							return;
						}
						if (
							msg.type === "axia:preview:focus-field" &&
							typeof msg.fieldPath === "string"
						) {
							window.AxiaStudioTools?.focusEditorField?.(msg.fieldPath);
						}
					};

					window.addEventListener("message", onMessage);
					const hostWin = iframeDoc?.defaultView;
					if (hostWin && hostWin !== window) {
						hostWin.addEventListener("message", onMessage);
					}
					return () => {
						window.removeEventListener("message", onMessage);
						if (hostWin && hostWin !== window) {
							hostWin.removeEventListener("message", onMessage);
						}
					};
				}, [iframeDoc, postUpdateToShell]);

				React.useEffect(() => {
					if (!shellReadyRef.current) return undefined;
					const bodyStr = typeof data.body === "string" ? data.body : "";
					const bodyChanged = bodyStr !== prevBodyRef.current;
					prevBodyRef.current = bodyStr;

					let rafId = 0;
					let timerId = 0;
					let cancelled = false;

					const flush = () => {
						if (cancelled) return;
						const proseApi = window.AxiaStudioProse;
						if (proseApi && bodyStr.trim()) {
							const syncRes = proseApi.renderFireflyProseSync(bodyStr, {
								getAsset,
								ctx,
							});
							postUpdateToShell(syncRes.html);
							if (syncRes.hasMermaid) {
								const expectedReq = requestIdRef.current;
								proseApi
									.renderFireflyProseAsync(bodyStr, { getAsset, ctx, theme })
									.then((asyncHtml) => {
										if (!cancelled && requestIdRef.current === expectedReq) {
											postUpdateToShell(asyncHtml);
										}
									});
							}
							return;
						}
						postUpdateToShell("");
					};

					if (bodyChanged) {
						timerId = window.setTimeout(flush, 90);
					} else if (typeof window.requestAnimationFrame === "function") {
						rafId = window.requestAnimationFrame(flush);
					} else {
						flush();
					}

					return () => {
						cancelled = true;
						if (rafId && typeof window.cancelAnimationFrame === "function") {
							window.cancelAnimationFrame(rafId);
						}
						if (timerId && typeof window.clearTimeout === "function") {
							window.clearTimeout(timerId);
						}
					};
				}, [
					data,
					slug,
					theme,
					activeHue,
					inspectMode,
					ctx,
					getAsset,
					postUpdateToShell,
				]);

				const liveRoute = targetCfg.buildLiveRoute(data, slug);
				const liveSiteUrl = liveRoute ? `${getSiteBase()}${liveRoute}` : "";
				const iframeSrc = React.useMemo(() => {
					const suffix = retryNonce > 0 ? `&retry=${retryNonce}` : "";
					return `${targetCfg.shellPath}?theme=${bootThemeRef.current}${suffix}`;
				}, [targetCfg.shellPath, retryNonce]);

				const activeVp =
					VIEWPORT_OPTIONS.find((v) => v.id === viewport) ||
					VIEWPORT_OPTIONS[0];
				const isFramedVp = activeVp.widthPx > 0;
				const frameWrapStyle = {};
				if (activeVp.id === "390") {
					frameWrapStyle.width = "390px";
					frameWrapStyle.maxWidth = "100%";
				} else if (isFramedVp) {
					const avail = stageWidth > 48 ? stageWidth - 24 : activeVp.widthPx;
					const scale = Math.min(1, avail / activeVp.widthPx);
					frameWrapStyle.width = `${activeVp.widthPx}px`;
					if (scale < 0.995) {
						frameWrapStyle.transform = `scale(${scale.toFixed(3)})`;
						frameWrapStyle.transformOrigin = "top center";
					}
				}

				const onTabKeyDown = (ev, idx) => {
					let nextIdx = -1;
					if (ev.key === "ArrowRight") {
						nextIdx = (idx + 1) % MODE_TABS.length;
					} else if (ev.key === "ArrowLeft") {
						nextIdx = (idx - 1 + MODE_TABS.length) % MODE_TABS.length;
					} else if (ev.key === "Home") {
						nextIdx = 0;
					} else if (ev.key === "End") {
						nextIdx = MODE_TABS.length - 1;
					}
					if (nextIdx >= 0) {
						ev.preventDefault();
						const targetTab = MODE_TABS[nextIdx];
						setMode(targetTab.id);
						const btn = tabRefs.current[targetTab.id];
						if (btn) {
							btn.focus();
							btn.scrollIntoView?.({ block: "nearest", inline: "nearest" });
						}
					}
				};

				const onVpKeyDown = (ev, idx) => {
					let nextIdx = -1;
					if (ev.key === "ArrowRight") {
						nextIdx = (idx + 1) % VIEWPORT_OPTIONS.length;
					} else if (ev.key === "ArrowLeft") {
						nextIdx =
							(idx - 1 + VIEWPORT_OPTIONS.length) % VIEWPORT_OPTIONS.length;
					} else if (ev.key === "Home") {
						nextIdx = 0;
					} else if (ev.key === "End") {
						nextIdx = VIEWPORT_OPTIONS.length - 1;
					}
					if (nextIdx >= 0) {
						ev.preventDefault();
						const nextVp = VIEWPORT_OPTIONS[nextIdx];
						setViewport(nextVp.id);
						vpRefs.current[nextVp.id]?.focus();
					}
				};

				return h(
					"div",
					{
						className: "axia-preview-stage axia-preview-shell",
						"data-preview-theme": theme,
						style: { "--hue": String(activeHue) },
					},
					h(
						"div",
						{ className: "axia-preview-inner" },
						h(
							"div",
							{ className: "axia-preview-topbar" },
							h(
								"div",
								{ className: "axia-topbar-brand" },
								h(
									"div",
									{
										className: "axia-mode-tabs",
										role: "tablist",
										"aria-label": "Preview mode",
									},
									MODE_TABS.map((t, idx) =>
										h(
											"button",
											{
												key: t.id,
												id: `axia-preview-tab-${t.id}`,
												ref: (el) => {
													tabRefs.current[t.id] = el;
												},
												type: "button",
												role: "tab",
												className: "axia-mode-tab",
												"aria-selected": mode === t.id ? "true" : "false",
												tabIndex: mode === t.id ? 0 : -1,
												onClick: () => setMode(t.id),
												onKeyDown: (ev) => onTabKeyDown(ev, idx),
											},
											t.label,
										),
									),
								),
								liveRoute
									? h("span", { className: "axia-route-pill" }, liveRoute)
									: null,
							),
							h(
								"div",
								{ className: "axia-topbar-controls" },
								mode === "live"
									? h(
											"div",
											{
												className: "axia-viewport-group",
												role: "toolbar",
												"aria-label": "Preview viewport width",
											},
											VIEWPORT_OPTIONS.map((vp, idx) =>
												h(
													"button",
													{
														key: vp.id,
														ref: (el) => {
															vpRefs.current[vp.id] = el;
														},
														type: "button",
														className: "axia-viewport-btn",
														"aria-pressed":
															viewport === vp.id ? "true" : "false",
														tabIndex: viewport === vp.id ? 0 : -1,
														onClick: () => setViewport(vp.id),
														onKeyDown: (ev) => onVpKeyDown(ev, idx),
													},
													vp.id === "fit" ? "Fit" : vp.id,
												),
											),
										)
									: null,
								mode === "live"
									? h(
											"button",
											{
												type: "button",
												className: "axia-stage-btn axia-inspect-toggle",
												"aria-pressed": inspectMode ? "true" : "false",
												title:
													"Click any highlighted preview section (or Alt+Click anytime) to focus its editor field",
												onClick: () => setInspectMode((prev) => !prev),
											},
											"Inspect",
										)
									: null,
								h(
									"button",
									{
										type: "button",
										className: "axia-theme-toggle",
										"aria-pressed": theme === "dark" ? "true" : "false",
										onClick: () => {
											const next = theme === "dark" ? "light" : "dark";
											const rootEl = document?.documentElement;
											if (rootEl) {
												if (rootEl.dataset) rootEl.dataset.theme = next;
												rootEl.classList?.toggle?.("dark", next === "dark");
											}
											try {
												const parentRoot =
													window.parent?.document?.documentElement;
												if (parentRoot && parentRoot !== rootEl) {
													if (parentRoot.dataset)
														parentRoot.dataset.theme = next;
													parentRoot.classList?.toggle?.(
														"dark",
														next === "dark",
													);
												}
											} catch {}
											setTheme(next);
										},
									},
									"Dark Mode",
								),
							),
						),
						h(
							"div",
							{
								role: "tabpanel",
								"aria-labelledby": "axia-preview-tab-live",
								className: "axia-tabpanel",
								hidden: mode !== "live",
							},
							shellStatus === "loading"
								? h(
										"div",
										{ className: "axia-stage-status", role: "status" },
										h("span", null, "Loading 1:1 preview shell..."),
									)
								: null,
							shellStatus === "error"
								? h(
										"div",
										{
											className: "axia-stage-status axia-stage-error",
											role: "alert",
										},
										h(
											"span",
											null,
											"Preview shell timed out or failed to load. Ensure the site preview shells are built or switch to Focus Card.",
										),
										h(
											"div",
											{ className: "axia-topbar-controls" },
											h(
												"button",
												{
													type: "button",
													className: "axia-stage-btn",
													onClick: () => {
														bootThemeRef.current = theme;
														setRetryNonce((n) => n + 1);
													},
												},
												"Retry Shell",
											),
											h(
												"button",
												{
													type: "button",
													className: "axia-stage-btn",
													onClick: () => setMode("focus"),
												},
												"Open Focus Card",
											),
										),
									)
								: null,
							h(
								"div",
								{
									ref: stageCanvasRef,
									className: `axia-stage-canvas${isFramedVp ? " is-framed" : ""}`,
								},
								h(
									"div",
									{
										className: "axia-stage-frame-wrap",
										style: frameWrapStyle,
									},
									h("iframe", {
										ref: liveFrameRef,
										src: iframeSrc,
										width: activeVp.widthPx || 1280,
										height: 900,
										title: `Live 1:1 page preview for ${targetCfg.label}`,
										className: "axia-live-iframe",
									}),
								),
							),
						),
						h(
							"div",
							{
								role: "tabpanel",
								"aria-labelledby": "axia-preview-tab-focus",
								className: "axia-tabpanel",
								hidden: mode !== "focus",
							},
							mode === "focus"
								? h(FocusCardView, {
										targetKey,
										targetCfg,
										data,
										slug,
										getAsset,
										ctx,
									})
								: null,
						),
						h(
							"div",
							{
								role: "tabpanel",
								"aria-labelledby": "axia-preview-tab-published",
								className: "axia-tabpanel",
								hidden: mode !== "published",
							},
							mode === "published"
								? liveSiteUrl
									? [
											h(
												"div",
												{ key: "bar", className: "axia-stage-status" },
												h("span", null, `Published URL: ${liveSiteUrl}`),
												h(
													"div",
													{ className: "axia-topbar-controls" },
													h(
														"button",
														{
															type: "button",
															className: "axia-stage-btn",
															onClick: () =>
																setPublishedReloadKey((k) => k + 1),
														},
														"Reload Published",
													),
													h(
														"a",
														{
															href: liveSiteUrl,
															target: "_blank",
															rel: "noopener noreferrer",
															className: "axia-stage-btn",
														},
														"Open in New Tab",
													),
												),
											),
											h(
												"div",
												{ key: "canvas", className: "axia-stage-canvas" },
												h(
													"div",
													{ className: "axia-stage-frame-wrap" },
													h("iframe", {
														key: `pub-${publishedReloadKey}`,
														src: `${liveSiteUrl}${liveSiteUrl.includes("?") ? "&" : "?"}preview_ts=${publishedReloadKey}`,
														width: 1280,
														height: 900,
														title: `Published page for ${targetCfg.label}`,
														className: "axia-live-iframe",
													}),
												),
											),
										]
									: h(
											"div",
											{ className: "axia-empty-state" },
											h("h2", null, "Entry not published yet"),
											h(
												"p",
												null,
												"This new draft does not have a live URL on axia.zone.id until you save and GitHub Actions finishes deploying.",
											),
											h(
												"button",
												{
													type: "button",
													className: "axia-btn axia-btn-primary",
													onClick: () => setMode("live"),
												},
												"Return to 1:1 Live View",
											),
										)
								: null,
						),
					),
				);
			};
		};

		for (const [targetKey, targetCfg] of Object.entries(SHELL_TARGET_MAP)) {
			cms.registerPreviewTemplate(
				targetKey,
				makePreviewComponent(targetKey, targetCfg),
			);
		}
	}

	window.AxiaStudioPreview = {
		SHELL_TARGET_MAP,
		VIEWPORT_OPTIONS,
		registerAllPreviewTemplates,
	};
})();
