<script lang="ts">
import { onDestroy, onMount, tick } from "svelte";
import "./mjt-transport.css";
import type {
	CorridorMeta,
	MjtGeoJsonCollection,
	MjtLayerFilter,
	MjtRouteProperties,
	MjtStopProperties,
	NearestStopEntry,
	OriginPreset,
	TransportConfigData,
} from "./types";

export let configUrl = "./transport-config.json";
export let geojsonUrl = "./mjt-routes.geojson";
export let leafletCssUrl = "./vendor/leaflet/leaflet.css";
export let leafletJsUrl = "./vendor/leaflet/leaflet.js";

// Minimal typed Leaflet surface for zero-dependency client runtime
interface LeafletBounds {
	extend: (latlng: [number, number] | LeafletBounds) => LeafletBounds;
	isValid: () => boolean;
}

interface LeafletLayer {
	addTo: (target: LeafletMap | LeafletLayerGroup) => LeafletLayer;
	remove: () => void;
	bindPopup: (html: string, opts?: Record<string, unknown>) => LeafletLayer;
	openPopup: () => LeafletLayer;
	getBounds?: () => LeafletBounds;
	bringToFront?: () => void;
	setStyle?: (style: Record<string, unknown>) => void;
}

interface LeafletLayerGroup extends LeafletLayer {
	clearLayers: () => void;
}

interface LeafletMap {
	setView: (
		center: [number, number],
		zoom: number,
		opts?: Record<string, unknown>,
	) => LeafletMap;
	fitBounds: (
		bounds: LeafletBounds,
		opts?: Record<string, unknown>,
	) => LeafletMap;
	invalidateSize: () => void;
	remove: () => void;
}

interface LeafletStatic {
	map: (el: HTMLElement, opts?: Record<string, unknown>) => LeafletMap;
	tileLayer: (url: string, opts?: Record<string, unknown>) => LeafletLayer;
	layerGroup: () => LeafletLayerGroup;
	geoJSON: (data: unknown, opts?: Record<string, unknown>) => LeafletLayer;
	marker: (
		latlng: [number, number],
		opts?: Record<string, unknown>,
	) => LeafletLayer;
	circleMarker: (
		latlng: [number, number],
		opts?: Record<string, unknown>,
	) => LeafletLayer;
	polyline: (
		latlngs: Array<[number, number]>,
		opts?: Record<string, unknown>,
	) => LeafletLayer;
	divIcon: (opts: Record<string, unknown>) => unknown;
	latLngBounds: (latlngs: Array<[number, number]>) => LeafletBounds;
}

const DEFAULT_VENUE = {
	name: "2.5D Fan Stage",
	shortAddress:
		"Jl. Dr. Djunjunan No.126-128, Sukagalih, Kec. Sukajadi, Kota Bandung, Jawa Barat 40173",
	lat: -6.894392868616841,
	lng: 107.58804829086489,
	googleMapsTransitUrl:
		"https://www.google.com/maps/dir/?api=1&destination=-6.894392868616841,107.58804829086489&travelmode=transit",
	pisUrl: "https://mjt.trans.my.id/pis",
};

let loadState: "loading" | "ready" | "error" = "loading";
let errorMessage = "";

let configData: TransportConfigData | null = null;
let geojsonData: MjtGeoJsonCollection | null = null;

let selectedOriginId = "";
let activeLayerFilter: MjtLayerFilter = "all";
let focusedCorridorRef = "";
let activeStopId = "";
let basemapMode: "osm" | "carto" = "osm";
let showAllMinorStops = false;

let mapContainerEl: HTMLDivElement | undefined;
let leafletLib: LeafletStatic | null = null;
let mapInstance: LeafletMap | null = null;
let tileLayerInstance: LeafletLayer | null = null;
let routeLayerGroup: LeafletLayerGroup | null = null;
let minorStopLayerGroup: LeafletLayerGroup | null = null;
let highlightStopLayerGroup: LeafletLayerGroup | null = null;
let connectorLayerGroup: LeafletLayerGroup | null = null;
let venueMarkerLayer: LeafletLayer | null = null;
let stopMarkerById = new Map<string, LeafletLayer>();
let stopPopupByName = new Map<
	string,
	{ id: string; lat: number; lng: number }
>();
let themeObserver: MutationObserver | null = null;

$: venue = configData?.venue ?? DEFAULT_VENUE;
$: transitDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${venue.lat},${venue.lng}&travelmode=transit`;
$: pisUrl = venue.pisUrl || "https://mjt.trans.my.id/pis";

$: corridors = configData?.corridors ?? [];
$: corridorColorMap = new Map<string, CorridorMeta>(
	corridors.map((c) => [c.ref, c]),
);
$: nearestStops = configData?.nearestStops ?? [];
$: nearestMainBusStop = configData?.nearestMainBusStop ?? null;
$: origins = configData?.origins ?? [];
$: selectedOrigin = origins.find((o) => o.id === selectedOriginId) ?? null;

$: highlightedCorridorRefs = selectedOrigin
	? selectedOrigin.corridors
	: focusedCorridorRef
		? [focusedCorridorRef]
		: [];

$: visibleCorridors = corridors.filter((c) =>
	isCorridorVisible(c, activeLayerFilter),
);

function isCorridorVisible(c: CorridorMeta, filter: MjtLayerFilter): boolean {
	if (filter === "all") return true;
	if (filter === "nearest") return c.isNearestCorridor;
	if (filter === "bus") return c.type === "bus";
	if (filter === "feeder") return c.type === "feeder";
	return true;
}

function resolveAssetUrl(rawUrl: string): string {
	if (/^(https?:)?\/\//i.test(rawUrl) || rawUrl.startsWith("/")) {
		return rawUrl;
	}
	if (typeof window === "undefined") return rawUrl;
	const baseHref = window.location.pathname.endsWith("/")
		? window.location.href
		: `${window.location.origin}${window.location.pathname}/${window.location.search}`;
	return new URL(rawUrl, baseHref).toString();
}

function escapeHtml(input: string): string {
	return input
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&#39;");
}

function formatDistanceLabel(meters: number): string {
	if (meters >= 1000) {
		return `${(meters / 1000).toFixed(2).replace(".", ",")} km (${meters.toLocaleString("id-ID")} m)`;
	}
	return `${meters.toLocaleString("id-ID")} m`;
}

function prefersReducedMotion(): boolean {
	if (typeof window === "undefined" || !window.matchMedia) return false;
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isDarkThemeActive(): boolean {
	if (typeof document === "undefined") return false;
	return (
		document.documentElement.classList.contains("dark") ||
		document.documentElement.getAttribute("data-ep-theme") === "dark"
	);
}

function ensureLeafletCss(href: string): void {
	if (typeof document === "undefined") return;
	if (document.querySelector("link[data-mjt-leaflet-css]")) return;
	const link = document.createElement("link");
	link.rel = "stylesheet";
	link.href = href;
	link.setAttribute("data-mjt-leaflet-css", "true");
	document.head.appendChild(link);
}

function loadLeafletScript(src: string): Promise<LeafletStatic> {
	if (typeof window === "undefined") {
		return Promise.reject(new Error("Browser runtime unavailable."));
	}
	const win = window as unknown as { L?: LeafletStatic };
	if (win.L) return Promise.resolve(win.L);

	return new Promise((resolve, reject) => {
		const existing = document.querySelector(
			"script[data-mjt-leaflet-js]",
		) as HTMLScriptElement | null;
		if (existing) {
			existing.addEventListener("load", () => {
				if (win.L) resolve(win.L);
				else reject(new Error("Leaflet gagal diinisialisasi."));
			});
			existing.addEventListener("error", () =>
				reject(new Error("Gagal memuat skrip peta Leaflet.")),
			);
			return;
		}

		const script = document.createElement("script");
		script.src = src;
		script.defer = true;
		script.setAttribute("data-mjt-leaflet-js", "true");
		script.onload = () => {
			if (win.L) resolve(win.L);
			else reject(new Error("Objek global Leaflet tidak ditemukan."));
		};
		script.onerror = () =>
			reject(new Error("Gagal mengunduh aset lokal Leaflet."));
		document.head.appendChild(script);
	});
}

function syncTileLayer(): void {
	if (!leafletLib || !mapInstance) return;
	if (tileLayerInstance) {
		tileLayerInstance.remove();
		tileLayerInstance = null;
	}

	if (basemapMode === "osm") {
		tileLayerInstance = leafletLib
			.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
				maxZoom: 19,
				attribution:
					'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
			})
			.addTo(mapInstance);
	} else {
		const variant = isDarkThemeActive() ? "dark_all" : "light_all";
		tileLayerInstance = leafletLib
			.tileLayer(
				`https://{s}.basemaps.cartocdn.com/${variant}/{z}/{x}/{y}{r}.png`,
				{
					subdomains: "abcd",
					maxZoom: 20,
					attribution:
						'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener noreferrer">CARTO</a>',
				},
			)
			.addTo(mapInstance);
	}
}

function buildVenuePopupHtml(): string {
	return `
		<div style="display:flex;flex-direction:column;gap:6px;">
			<div style="font-size:10px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#c22774;">
				Lokasi Event Utama
			</div>
			<div style="font-size:15px;font-weight:800;">
				${escapeHtml(venue.name)}
			</div>
			<div style="font-size:12px;opacity:0.86;">
				${escapeHtml(venue.shortAddress)}
			</div>
			<div style="font-size:11px;opacity:0.72;font-family:ui-monospace,monospace;">
				${venue.lat.toFixed(6)}, ${venue.lng.toFixed(6)}
			</div>
			<a
				href="${escapeHtml(transitDirectionsUrl)}"
				target="_blank"
				rel="noopener noreferrer"
				style="margin-top:4px;display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:6px 12px;border-radius:9999px;background:#0c6fc4;color:#ffffff;font-size:11px;font-weight:800;text-decoration:none;letter-spacing:0.04em;text-transform:uppercase;"
			>
				Rute Transit Google Maps
			</a>
		</div>
	`;
}

function buildStopPopupHtml(
	props: MjtStopProperties,
	lat: number,
	lng: number,
): string {
	const badgeChips = props.corridors
		.map((ref) => {
			const meta = corridorColorMap.get(ref);
			const color = meta?.color ?? "#0c6fc4";
			const code = meta?.code ?? ref;
			const kind = meta?.type === "feeder" ? "Feeder" : "Bus Utama";
			return `<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:5px;background:${escapeHtml(color)};color:#ffffff;font-size:11px;font-weight:800;">${escapeHtml(code)} <span style="font-weight:600;opacity:0.9;">(${kind})</span></span>`;
		})
		.join(" ");

	const rankTag = props.isNearest
		? `<div style="font-size:10px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#0c6fc4;">Halte Turun Terdekat #${props.nearestRank}</div>`
		: props.isNearestMainBus
			? `<div style="font-size:10px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#6b21a8;">Halte Bus Utama Terdekat</div>`
			: `<div style="font-size:10px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;opacity:0.75;">Halte Metro Jabar Trans</div>`;

	const directionsList = props.directions
		.slice(0, 3)
		.map(
			(d) =>
				`<div style="font-size:11px;opacity:0.84;">• ${escapeHtml(d)}</div>`,
		)
		.join("");

	const walkUrl = `https://www.google.com/maps/dir/?api=1&origin=${lat},${lng}&destination=${venue.lat},${venue.lng}&travelmode=walking`;

	return `
		<div style="display:flex;flex-direction:column;gap:6px;">
			${rankTag}
			<div style="font-size:14px;font-weight:800;">
				${escapeHtml(props.name)}
			</div>
			<div style="display:flex;flex-wrap:wrap;gap:4px;">
				${badgeChips}
			</div>
			<div style="display:flex;flex-direction:column;gap:2px;">
				${directionsList}
			</div>
			<div style="margin-top:2px;padding:6px 8px;border-radius:8px;background:rgba(12,111,196,0.1);font-size:12px;font-weight:700;">
				Jarak ke venue: ${escapeHtml(formatDistanceLabel(props.distanceMeters))}<br/>
				Estimasi jalan kaki: ~${props.walkMinutes} menit
			</div>
			<a
				href="${escapeHtml(walkUrl)}"
				target="_blank"
				rel="noopener noreferrer"
				style="margin-top:2px;display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:5px 10px;border-radius:9999px;border:1.5px solid #0c6fc4;color:#0c6fc4;background:#ffffff;font-size:11px;font-weight:800;text-decoration:none;text-transform:uppercase;letter-spacing:0.03em;"
			>
				Arah Jalan Kaki ke Venue
			</a>
		</div>
	`;
}

function buildRoutePopupHtml(props: MjtRouteProperties): string {
	const typeLabel =
		props.type === "feeder" ? "Feeder MJT" : "Bus Koridor Utama";
	const opLine = props.operator ? `Operator: ${props.operator}` : "";
	const hoursLine = props.openingHours
		? `Jam operasional OSM: ${props.openingHours}`
		: "";

	return `
		<div style="display:flex;flex-direction:column;gap:5px;">
			<div style="display:flex;align-items:center;gap:6px;">
				<span style="padding:2px 8px;border-radius:5px;background:${escapeHtml(props.color)};color:#ffffff;font-size:11px;font-weight:800;">
					${escapeHtml(props.code)}
				</span>
				<span style="font-size:11px;font-weight:700;text-transform:uppercase;opacity:0.78;">
					${escapeHtml(typeLabel)}
				</span>
			</div>
			<div style="font-size:13px;font-weight:800;">
				${escapeHtml(props.corridorLabel)}: ${escapeHtml(props.direction)}
			</div>
			${opLine ? `<div style="font-size:11px;opacity:0.82;">${escapeHtml(opLine)}</div>` : ""}
			${hoursLine ? `<div style="font-size:11px;opacity:0.82;">${escapeHtml(hoursLine)}</div>` : ""}
		</div>
	`;
}

function renderMapLayers(shouldFitBounds = false): void {
	if (!leafletLib || !mapInstance || !geojsonData || !configData) return;
	const L = leafletLib;

	routeLayerGroup?.clearLayers();
	minorStopLayerGroup?.clearLayers();
	highlightStopLayerGroup?.clearLayers();
	connectorLayerGroup?.clearLayers();
	stopMarkerById.clear();
	stopPopupByName.clear();

	const visibleRefSet = new Set(visibleCorridors.map((c) => c.ref));
	const hasHighlight = highlightedCorridorRefs.length > 0;
	const highlightSet = new Set(highlightedCorridorRefs);

	const fitCoords: Array<[number, number]> = [[venue.lat, venue.lng]];

	// 1. Render route polylines (dimmed routes first, highlighted routes on top)
	const routeFeatures = geojsonData.features.filter(
		(f): f is typeof f & { properties: MjtRouteProperties } =>
			f.properties.featureKind === "route" &&
			visibleRefSet.has(f.properties.ref),
	);

	routeFeatures.sort((a, b) => {
		const aHi = highlightSet.has(a.properties.ref) ? 1 : 0;
		const bHi = highlightSet.has(b.properties.ref) ? 1 : 0;
		return aHi - bHi;
	});

	for (const feature of routeFeatures) {
		const props = feature.properties;
		const isHighlighted = !hasHighlight || highlightSet.has(props.ref);
		const isFeeder = props.type === "feeder";

		const weight = hasHighlight
			? isHighlighted
				? 6
				: 2.4
			: isFeeder
				? 3.6
				: 4.4;
		const opacity = hasHighlight ? (isHighlighted ? 0.95 : 0.2) : 0.84;

		const layer = L.geoJSON(feature, {
			style: {
				color: props.color,
				weight,
				opacity,
				dashArray: isFeeder ? "8 6" : undefined,
				lineCap: "round",
				lineJoin: "round",
			},
		});

		layer.bindPopup(buildRoutePopupHtml(props));
		if (routeLayerGroup) {
			layer.addTo(routeLayerGroup);
		}

		if (hasHighlight && highlightSet.has(props.ref)) {
			if (feature.geometry.type === "LineString") {
				for (const [lng, lat] of feature.geometry.coordinates) {
					fitCoords.push([lat, lng]);
				}
			} else if (feature.geometry.type === "MultiLineString") {
				for (const seg of feature.geometry.coordinates) {
					for (const [lng, lat] of seg) {
						fitCoords.push([lat, lng]);
					}
				}
			}
		}
	}

	// 2. Render stop markers
	const stopFeatures = geojsonData.features.filter(
		(
			f,
		): f is typeof f & {
			geometry: { type: "Point"; coordinates: [number, number] };
			properties: MjtStopProperties;
		} =>
			f.properties.featureKind === "stop" &&
			f.geometry.type === "Point" &&
			f.properties.corridors.some((r) => visibleRefSet.has(r)),
	);

	for (const feature of stopFeatures) {
		const props = feature.properties;
		const [lng, lat] = feature.geometry.coordinates;
		stopPopupByName.set(props.name.toLowerCase(), { id: props.id, lat, lng });

		const isTopNearest = props.isNearest && props.nearestRank !== null;
		const isMainBusNearest = props.isNearestMainBus;
		const servesHighlighted =
			hasHighlight && props.corridors.some((r) => highlightSet.has(r));

		if (isTopNearest || isMainBusNearest) {
			const badgeText = isTopNearest ? `#${props.nearestRank}` : "K3";
			const extraCls = isTopNearest ? "" : " mjt-nearest-stop-pin--bus";
			const icon = L.divIcon({
				className: "mjt-stop-marker-wrap",
				html: `<div class="mjt-nearest-stop-pin${extraCls}" title="${escapeHtml(props.name)}">${badgeText}</div>`,
				iconSize: [34, 34],
				iconAnchor: [17, 17],
				popupAnchor: [0, -16],
			});

			const marker = L.marker([lat, lng], {
				icon,
				title: `${props.name} (${props.distanceMeters} m ke venue)`,
				alt: `Halte ${props.name}`,
			});
			marker.bindPopup(buildStopPopupHtml(props, lat, lng));
			if (highlightStopLayerGroup) {
				marker.addTo(highlightStopLayerGroup);
			}
			stopMarkerById.set(props.id, marker);

			if (!hasHighlight) {
				fitCoords.push([lat, lng]);
			}
		} else if (showAllMinorStops || servesHighlighted) {
			const primaryRef =
				props.corridors.find((r) => highlightSet.has(r)) ?? props.corridors[0];
			const strokeColor = corridorColorMap.get(primaryRef)?.color ?? "#0c6fc4";
			const dot = L.circleMarker([lat, lng], {
				radius: servesHighlighted ? 5.5 : 4,
				color: "#ffffff",
				weight: 1.5,
				fillColor: strokeColor,
				fillOpacity: servesHighlighted ? 0.95 : 0.72,
			});
			dot.bindPopup(buildStopPopupHtml(props, lat, lng));
			if (minorStopLayerGroup) {
				dot.addTo(minorStopLayerGroup);
			}
			stopMarkerById.set(props.id, dot);
		}
	}

	// 3. Draw dashed walking reference line between Venue and active recommended stop (or #1 nearest stop)
	let targetWalkStop: { lat: number; lng: number; name: string } | null = null;
	if (selectedOrigin) {
		const byName = stopPopupByName.get(
			selectedOrigin.recommendedStopName.toLowerCase(),
		);
		if (byName) {
			targetWalkStop = {
				lat: byName.lat,
				lng: byName.lng,
				name: selectedOrigin.recommendedStopName,
			};
		}
	}
	if (!targetWalkStop && activeLayerFilter === "bus" && nearestMainBusStop) {
		targetWalkStop = {
			lat: nearestMainBusStop.lat,
			lng: nearestMainBusStop.lng,
			name: nearestMainBusStop.name,
		};
	}
	if (!targetWalkStop && nearestStops.length > 0) {
		targetWalkStop = {
			lat: nearestStops[0].lat,
			lng: nearestStops[0].lng,
			name: nearestStops[0].name,
		};
	}

	if (targetWalkStop && connectorLayerGroup) {
		const walkLine = L.polyline(
			[
				[targetWalkStop.lat, targetWalkStop.lng],
				[venue.lat, venue.lng],
			],
			{
				color: "#c22774",
				weight: 2.5,
				opacity: 0.78,
				dashArray: "5 7",
			},
		);
		walkLine.addTo(connectorLayerGroup);
	}

	if (shouldFitBounds && fitCoords.length >= 2) {
		const bounds = L.latLngBounds(fitCoords);
		if (bounds.isValid()) {
			mapInstance.fitBounds(bounds, {
				padding: [36, 36],
				maxZoom: hasHighlight ? 14 : 15,
				animate: !prefersReducedMotion(),
			});
		}
	}
}

function initMap(): void {
	if (!leafletLib || !mapContainerEl || !configData || !geojsonData) return;
	if (mapInstance) {
		mapInstance.remove();
		mapInstance = null;
	}

	const L = leafletLib;
	mapInstance = L.map(mapContainerEl, {
		center: [venue.lat, venue.lng],
		zoom: 13,
		scrollWheelZoom: true,
		zoomControl: true,
	});

	syncTileLayer();

	routeLayerGroup = L.layerGroup().addTo(mapInstance) as LeafletLayerGroup;
	connectorLayerGroup = L.layerGroup().addTo(mapInstance) as LeafletLayerGroup;
	minorStopLayerGroup = L.layerGroup().addTo(mapInstance) as LeafletLayerGroup;
	highlightStopLayerGroup = L.layerGroup().addTo(
		mapInstance,
	) as LeafletLayerGroup;

	const venueIcon = L.divIcon({
		className: "mjt-venue-marker-wrap",
		html: `<div class="mjt-venue-pin" title="${escapeHtml(venue.name)}">
			<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
				<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z"/>
			</svg>
		</div>`,
		iconSize: [42, 42],
		iconAnchor: [21, 21],
		popupAnchor: [0, -18],
	});

	venueMarkerLayer = L.marker([venue.lat, venue.lng], {
		icon: venueIcon,
		title: `Lokasi Event: ${venue.name}`,
		alt: `Lokasi Event: ${venue.name}`,
		zIndexOffset: 1000,
	}).addTo(mapInstance);
	venueMarkerLayer.bindPopup(buildVenuePopupHtml());

	renderMapLayers(true);
}

async function loadAllData(): Promise<void> {
	loadState = "loading";
	errorMessage = "";

	try {
		ensureLeafletCss(resolveAssetUrl(leafletCssUrl));

		const [cfgRes, geoRes, L] = await Promise.all([
			fetch(resolveAssetUrl(configUrl)),
			fetch(resolveAssetUrl(geojsonUrl)),
			loadLeafletScript(resolveAssetUrl(leafletJsUrl)),
		]);

		if (!cfgRes.ok) {
			throw new Error(
				`Gagal memuat transport-config.json (HTTP ${cfgRes.status}).`,
			);
		}
		if (!geoRes.ok) {
			throw new Error(
				`Gagal memuat mjt-routes.geojson (HTTP ${geoRes.status}).`,
			);
		}

		const parsedConfig = (await cfgRes.json()) as TransportConfigData;
		const parsedGeojson = (await geoRes.json()) as MjtGeoJsonCollection;

		if (
			parsedGeojson?.type !== "FeatureCollection" ||
			!Array.isArray(parsedGeojson.features)
		) {
			throw new Error("Format mjt-routes.geojson tidak valid.");
		}

		configData = parsedConfig;
		geojsonData = parsedGeojson;
		leafletLib = L;
		loadState = "ready";

		await tick();
		initMap();
		window.setTimeout(() => {
			mapInstance?.invalidateSize();
		}, 120);
	} catch (err) {
		loadState = "error";
		errorMessage =
			err instanceof Error
				? err.message
				: "Terjadi kendala jaringan saat memuat data rute MJT.";
	}
}

function selectOrigin(originId: string): void {
	selectedOriginId = originId;
	focusedCorridorRef = "";

	if (originId && configData) {
		const preset = configData.origins.find((o) => o.id === originId);
		if (preset) {
			// Ensure layer filter doesn't hide corridors required by the selected origin
			const allCovered = preset.corridors.every((ref) => {
				const meta = corridorColorMap.get(ref);
				return meta ? isCorridorVisible(meta, activeLayerFilter) : true;
			});
			if (!allCovered) {
				activeLayerFilter = "all";
			}
		}
	}

	renderMapLayers(true);
}

function handleOriginSelectChange(event: Event): void {
	const target = event.currentTarget as HTMLSelectElement;
	selectOrigin(target.value);
}

function setLayerFilter(nextFilter: MjtLayerFilter): void {
	activeLayerFilter = nextFilter;
	if (selectedOrigin) {
		const allCovered = selectedOrigin.corridors.every((ref) => {
			const meta = corridorColorMap.get(ref);
			return meta ? isCorridorVisible(meta, nextFilter) : true;
		});
		if (!allCovered) {
			selectedOriginId = "";
		}
	}
	if (focusedCorridorRef) {
		const meta = corridorColorMap.get(focusedCorridorRef);
		if (meta && !isCorridorVisible(meta, nextFilter)) {
			focusedCorridorRef = "";
		}
	}
	renderMapLayers(true);
}

function toggleFocusCorridor(ref: string): void {
	selectedOriginId = "";
	if (focusedCorridorRef === ref) {
		focusedCorridorRef = "";
	} else {
		focusedCorridorRef = ref;
		const meta = corridorColorMap.get(ref);
		if (meta && !isCorridorVisible(meta, activeLayerFilter)) {
			activeLayerFilter = "all";
		}
	}
	renderMapLayers(true);
}

function focusStopOnMap(stop: {
	id: string;
	lat: number;
	lng: number;
	corridors?: string[];
}): void {
	if (!leafletLib || !mapInstance) return;
	activeStopId = stop.id;

	if (stop.corridors && stop.corridors.length > 0) {
		const anyVisible = stop.corridors.some((r) => {
			const meta = corridorColorMap.get(r);
			return meta ? isCorridorVisible(meta, activeLayerFilter) : true;
		});
		if (!anyVisible) {
			activeLayerFilter = "all";
			renderMapLayers(false);
		}
	}

	const bounds = leafletLib.latLngBounds([
		[venue.lat, venue.lng],
		[stop.lat, stop.lng],
	]);
	mapInstance.fitBounds(bounds, {
		padding: [56, 56],
		maxZoom: 15,
		animate: !prefersReducedMotion(),
	});

	const marker = stopMarkerById.get(stop.id);
	if (marker) {
		marker.openPopup();
	}

	mapContainerEl?.scrollIntoView({
		behavior: prefersReducedMotion() ? "auto" : "smooth",
		block: "nearest",
	});
}

function focusRecommendedOriginStop(origin: OriginPreset): void {
	const match = stopPopupByName.get(origin.recommendedStopName.toLowerCase());
	if (match) {
		focusStopOnMap({
			id: match.id,
			lat: match.lat,
			lng: match.lng,
			corridors: origin.corridors,
		});
	}
}

function focusVenueArea(): void {
	if (!leafletLib || !mapInstance) return;
	selectedOriginId = "";
	focusedCorridorRef = "";
	activeStopId = "";
	renderMapLayers(false);

	const pts: Array<[number, number]> = [[venue.lat, venue.lng]];
	for (const st of nearestStops) {
		pts.push([st.lat, st.lng]);
	}
	if (nearestMainBusStop) {
		pts.push([nearestMainBusStop.lat, nearestMainBusStop.lng]);
	}
	const bounds = leafletLib.latLngBounds(pts);
	mapInstance.fitBounds(bounds, {
		padding: [44, 44],
		maxZoom: 15,
		animate: !prefersReducedMotion(),
	});
	venueMarkerLayer?.openPopup();
}

function toggleBasemapMode(): void {
	basemapMode = basemapMode === "osm" ? "carto" : "osm";
	syncTileLayer();
}

function toggleMinorStops(): void {
	showAllMinorStops = !showAllMinorStops;
	renderMapLayers(false);
}

onMount(() => {
	loadAllData();

	if (typeof document !== "undefined" && "MutationObserver" in window) {
		themeObserver = new MutationObserver(() => {
			if (basemapMode === "carto") {
				syncTileLayer();
			}
		});
		themeObserver.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["class", "data-ep-theme"],
		});
	}
});

onDestroy(() => {
	themeObserver?.disconnect();
	if (mapInstance) {
		mapInstance.remove();
		mapInstance = null;
	}
});
</script>

<div class="mjt-guide flex flex-col gap-6">
	<!-- Top Venue Destination Card + Primary Navigation Actions -->
	<section aria-labelledby="mjt-venue-heading" class="axia-sekai-card overflow-hidden">
		<div class="axia-split-bar">
			<span class="axia-split-date">Metro Jabar Trans</span>
			<span class="axia-split-type" data-cat-tone="expo">
				<span>Bus Koridor K1-K6 &amp; Feeder FD1-FD2</span>
				<span class="hidden sm:inline text-[0.65rem] opacity-90">100% Data OpenStreetMap</span>
			</span>
		</div>

		<div class="axia-panel-header p-5 md:p-7 border-b border-(--ep-border)">
			<span class="axia-panel-watermark" aria-hidden="true">TRANSIT</span>
			<div class="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
				<div class="max-w-2xl">
					<p class="ep-heading-font text-[0.72rem] font-extrabold uppercase tracking-[0.14em] text-(--ep-accent-text) m-0">
						Panduan Transportasi Umum Event
					</p>
					<h1 id="mjt-venue-heading" class="ep-heading-font text-2xl sm:text-3xl md:text-4xl font-extrabold uppercase tracking-wide mt-1 mb-2 text-(--ep-ink)">
						Menuju {venue.name}
					</h1>
					<p class="text-sm sm:text-base text-(--ep-muted) m-0">
						<strong class="text-(--ep-ink)">Alamat Venue:</strong> {venue.shortAddress}
					</p>
					<p class="text-xs text-(--ep-muted) mt-1.5 mb-0">
						Titik koordinat tujuan: <code class="px-1.5 py-0.5 rounded bg-(--ep-surface-alt) text-(--ep-ink)">{venue.lat.toFixed(6)}, {venue.lng.toFixed(6)}</code> (kawasan Pasteur / Jl. Dr. Djunjunan).
					</p>
				</div>

				<div class="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-2.5 shrink-0">
					<a
						href={transitDirectionsUrl}
						target="_blank"
						rel="noopener noreferrer"
						id="mjt-gmaps-transit-cta"
						class="ep-btn-primary text-xs sm:text-sm"
					>
						<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
							<path d="M21.71 11.29l-9-9a.996.996 0 0 0-1.41 0l-9 9a.996.996 0 0 0 0 1.41l9 9c.39.39 1.02.39 1.41 0l9-9a.996.996 0 0 0 0-1.41zM14 14.5V12h-4v3H8v-4c0-.55.45-1 1-1h5V7.5l3.5 3.5-3.5 3.5z"/>
						</svg>
						<span>Buka Rute dari Lokasi Saya (Google Maps)</span>
					</a>

					<a
						href={pisUrl}
						target="_blank"
						rel="noopener noreferrer"
						id="mjt-pis-realtime-cta"
						class="ep-btn-outline text-xs sm:text-sm"
					>
						<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
							<path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6H6V6h12v5z"/>
						</svg>
						<span>Cek Posisi Bus Real-Time (PIS MJT)</span>
					</a>
				</div>
			</div>
		</div>

		<div class="px-5 py-3.5 md:px-7 bg-(--ep-surface-alt) flex flex-wrap items-center justify-between gap-2 text-xs text-(--ep-muted)">
			<span>
				Halte MJT terdekat berada di koridor <strong class="text-(--ep-ink)">Jl. Pajajaran &amp; Jl. Arjuna</strong> (~1,49 km garis lurus ke venue; dapat dilanjutkan jalan kaki atau angkutan singkat ke Jl. Dr. Djunjunan).
			</span>
			{#if configData}
				<span class="font-semibold text-(--ep-ink)">
					{corridors.length} rute terpetakan · {geojsonData ? geojsonData.features.filter((f) => f.properties.featureKind === "stop").length : 0} titik halte OSM
				</span>
			{/if}
		</div>
	</section>

	{#if loadState === "loading"}
		<!-- Explicit Loading State (R-27) -->
		<section aria-live="polite" class="axia-sekai-card p-6 md:p-8 flex flex-col items-center justify-center text-center gap-3 min-h-[320px]">
			<progress aria-label="Memuat peta dan data rute Metro Jabar Trans" class="w-48 h-2 rounded overflow-hidden"></progress>
			<h2 class="ep-heading-font text-lg font-extrabold uppercase tracking-wide m-0 text-(--ep-ink)">
				Memuat Peta &amp; Data Rute Metro Jabar Trans
			</h2>
			<p class="text-sm text-(--ep-muted) max-w-md m-0">
				Sedang membaca geometri jalur koridor, titik halte OpenStreetMap, serta konfigurasi halte terdekat menuju {venue.name}.
			</p>
		</section>
	{:else if loadState === "error"}
		<!-- Explicit Actionable Error State (R-27) -->
		<section role="alert" class="axia-sekai-card p-6 md:p-8 border-2 border-rose-600/50 flex flex-col gap-4">
			<div>
				<p class="ep-heading-font text-xs font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-300 m-0">
					Gagal Memuat Data Peta Rute
				</p>
				<h2 class="ep-heading-font text-xl font-extrabold mt-1 mb-2 text-(--ep-ink)">
					Data GeoJSON Metro Jabar Trans Belum Dapat Ditampilkan
				</h2>
				<p class="text-sm text-(--ep-muted) m-0">
					Penyebab: {errorMessage} Periksa koneksi jaringan Anda lalu muat ulang data peta, atau gunakan tautan navigasi langsung Google Maps Transit di bawah ini.
				</p>
			</div>
			<div class="flex flex-wrap gap-3">
				<button type="button" on:click={loadAllData} class="ep-btn-primary text-xs">
					Muat Ulang Data Rute
				</button>
				<a href={transitDirectionsUrl} target="_blank" rel="noopener noreferrer" class="ep-btn-outline text-xs">
					Buka Rute Google Maps
				</a>
			</div>
		</section>
	{:else if configData}
		<!-- Main Interactive Transit Workbench -->
		<div class="mjt-workbench">
			<!-- Left Column: "Saya berangkat dari..." Selector & Step-by-Step Route Card -->
			<div id="perencana-rute" class="flex flex-col gap-5 min-w-0 scroll-mt-24">
				<section aria-labelledby="mjt-origin-heading" class="axia-sekai-card p-5 md:p-6 flex flex-col gap-4">
					<div>
						<p class="ep-heading-font text-[0.7rem] font-extrabold uppercase tracking-[0.15em] text-(--ep-accent-text) m-0">
							Perencana Rute Pengunjung
						</p>
						<h2 id="mjt-origin-heading" class="ep-heading-font text-xl font-extrabold uppercase tracking-wide mt-1 mb-1.5 text-(--ep-ink)">
							Saya berangkat dari...
						</h2>
						<p class="text-sm text-(--ep-muted) m-0">
							Pilih area keberangkatan Anda untuk menyorot koridor MJT yang relevan di peta dan melihat panduan naik serta titik transitnya.
						</p>
					</div>

					<!-- Accessible Labeled Dropdown -->
					<div class="flex flex-col gap-1.5">
						<label for="mjt-origin-select" class="text-xs font-bold uppercase tracking-wider text-(--ep-ink) ep-heading-font">
							Titik Keberangkatan Populer
						</label>
						<select
							id="mjt-origin-select"
							class="mjt-select"
							value={selectedOriginId}
							on:change={handleOriginSelectChange}
						>
							<option value="">-- Pilih titik keberangkatan (atau tampilkan semua) --</option>
							{#each origins as origin}
								<option value={origin.id}>{origin.label}</option>
							{/each}
						</select>
					</div>

					<!-- Quick Tap Buttons for the 6 Popular Departure Points -->
					<div class="mjt-origin-grid" role="group" aria-label="Tombol cepat titik keberangkatan populer">
						{#each origins as origin}
							<button
								type="button"
								class="mjt-chip-btn"
								aria-pressed={selectedOriginId === origin.id}
								on:click={() =>
									selectOrigin(selectedOriginId === origin.id ? "" : origin.id)}
							>
								<span class="truncate">{origin.label}</span>
							</button>
						{/each}
					</div>

					{#if selectedOriginId || focusedCorridorRef}
						<div class="flex items-center justify-between gap-2 pt-1">
							<span class="text-xs font-semibold text-(--ep-muted)">
								{#if selectedOrigin}
									Menyorot rute dari <strong class="text-(--ep-ink)">{selectedOrigin.label}</strong>
								{:else if focusedCorridorRef}
									Menyorot <strong class="text-(--ep-ink)">{corridorColorMap.get(focusedCorridorRef)?.label ?? focusedCorridorRef}</strong>
								{/if}
							</span>
							<button
								type="button"
								on:click={() => selectOrigin("")}
								class="min-h-[44px] px-3.5 rounded-lg border border-(--ep-border) bg-(--ep-surface-alt) text-xs font-bold text-(--ep-ink) hover:border-(--ep-accent-text)"
							>
								Reset Pilihan
							</button>
						</div>
					{/if}
				</section>

				<!-- Dynamic Step-by-Step Guide Card (or Default Overview Prompt) -->
				{#if selectedOrigin}
					<section aria-live="polite" aria-labelledby="mjt-guide-card-heading" class="axia-sekai-card overflow-hidden">
						<div class="axia-split-bar">
							<span class="axia-split-date">
								{selectedOrigin.steps.length > 1 ? `${selectedOrigin.steps.length - 1}x Transit` : "Tanpa Transit"}
							</span>
							<span class="axia-split-type" data-cat-tone="matsuri">
								<span class="truncate">Dari {selectedOrigin.shortLabel}</span>
							</span>
						</div>

						<div class="p-5 md:p-6 flex flex-col gap-4">
							<div>
								<h3 id="mjt-guide-card-heading" class="ep-heading-font text-lg font-extrabold uppercase tracking-wide m-0 text-(--ep-ink)">
									Rute dari {selectedOrigin.label}
								</h3>
								<p class="text-sm text-(--ep-muted) mt-1 mb-0">
									{selectedOrigin.summary}
								</p>
							</div>

							<ol class="mjt-step-list">
								{#each selectedOrigin.steps as step, index}
									{@const meta = corridorColorMap.get(step.corridorRef)}
									<li class="mjt-step-card flex flex-col gap-2">
										<div class="flex flex-wrap items-center justify-between gap-2">
											<div class="flex items-center gap-2">
												<span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-(--axia-slate) text-white text-xs font-extrabold ep-heading-font">
													{index + 1}
												</span>
												<span
													class="mjt-corridor-badge"
													class:mjt-corridor-badge--feeder={step.type === "feeder"}
													style={`background-color: ${meta?.color ?? "#0c6fc4"};`}
												>
													{step.corridorCode}
												</span>
												<span class="text-xs font-extrabold uppercase tracking-wider text-(--ep-ink) ep-heading-font">
													{step.action}
												</span>
											</div>
											<span class="text-[0.72rem] font-semibold px-2 py-0.5 rounded bg-(--ep-surface) text-(--ep-muted) border border-(--ep-border)">
												Arah: {step.directionLabel}
											</span>
										</div>

										<div class="text-sm text-(--ep-ink) flex flex-col gap-1 pl-1">
											<div>
												<span class="text-(--ep-muted)">Naik di:</span>
												<strong> {step.boardStop}</strong>
											</div>
											<div>
												<span class="text-(--ep-muted)">Turun di:</span>
												<strong> {step.alightStop}</strong>
											</div>
										</div>
									</li>
								{/each}
							</ol>

							<div class="p-3.5 rounded-xl bg-(--ep-surface-alt) border border-(--ep-border) flex flex-col gap-2">
								<div class="flex flex-wrap items-center justify-between gap-2">
									<span class="text-xs font-extrabold uppercase tracking-wider text-(--ep-accent-text) ep-heading-font">
										Halte Turun Rekomendasi
									</span>
									<span class="text-xs font-bold text-(--ep-ink)">
										{formatDistanceLabel(selectedOrigin.recommendedStopDistanceMeters)} · ~{selectedOrigin.recommendedStopWalkMinutes} menit jalan kaki
									</span>
								</div>
								<p class="text-sm font-bold text-(--ep-ink) m-0">
									Halte {selectedOrigin.recommendedStopName}
								</p>
								{#if selectedOrigin.alternativeNote}
									<p class="text-xs text-(--ep-muted) m-0 leading-relaxed">
										{selectedOrigin.alternativeNote}
									</p>
								{/if}
							</div>

							<div class="flex flex-wrap gap-2.5">
								<button
									type="button"
									on:click={() => focusRecommendedOriginStop(selectedOrigin)}
									class="ep-btn-outline text-xs flex-1"
								>
									Lihat Halte Turun di Peta
								</button>
								<a
									href={`https://www.google.com/maps/dir/?api=1&destination=${venue.lat},${venue.lng}&travelmode=transit`}
									target="_blank"
									rel="noopener noreferrer"
									class="ep-btn-primary text-xs flex-1"
								>
									Navigasi Transit Live
								</a>
							</div>
						</div>
					</section>
				{:else}
					<section aria-labelledby="mjt-quick-summary-heading" class="axia-sekai-card p-5 md:p-6 flex flex-col gap-3">
						<h3 id="mjt-quick-summary-heading" class="ep-heading-font text-base font-extrabold uppercase tracking-wide m-0 text-(--ep-ink)">
							Ringkasan Akses MJT ke Kawasan Pasteur
						</h3>
						<p class="text-sm text-(--ep-muted) m-0 leading-relaxed">
							Dua jalur yang paling dekat dengan <strong class="text-(--ep-ink)">{venue.name}</strong> adalah <strong class="text-(--ep-ink)">Feeder 2 (FD2: Elang - Cicadas)</strong> di sepanjang Jl. Arjuna &amp; Jl. Pajajaran (halte terdekat 1.489 m) serta <strong class="text-(--ep-ink)">Koridor 3 (K3: Baleendah - BEC)</strong> di Halte SDN Pajajaran (1.912 m).
						</p>
						<div class="flex flex-wrap gap-2 pt-1">
							<button
								type="button"
								on:click={focusVenueArea}
								class="ep-btn-outline text-xs"
							>
								Fokuskan Area Venue &amp; Halte Terdekat
							</button>
						</div>
					</section>
				{/if}
			</div>

			<!-- Right Column: Sticky Interactive Leaflet Map & Layer Filter Bar -->
			<section id="peta-mjt" aria-labelledby="mjt-map-heading" class="axia-sekai-card mjt-map-stage-sticky overflow-hidden flex flex-col scroll-mt-24">
				<div class="p-4 md:p-5 flex flex-col gap-3 border-b border-(--ep-border)">
					<div class="flex flex-wrap items-center justify-between gap-2">
						<div>
							<h2 id="mjt-map-heading" class="ep-heading-font text-lg font-extrabold uppercase tracking-wide m-0 text-(--ep-ink)">
								Peta Jaringan Rute &amp; Halte MJT
							</h2>
							<p class="text-xs text-(--ep-muted) m-0">
								Garis utuh menandakan Bus Koridor Utama (K1-K6), garis putus-putus menandakan Feeder (FD1-FD2).
							</p>
						</div>

						<div class="flex flex-wrap items-center gap-2">
							<button
								type="button"
								on:click={toggleMinorStops}
								aria-pressed={showAllMinorStops}
								class="min-h-[44px] px-3 rounded-lg border border-(--mjt-control-border) bg-(--ep-surface) text-xs font-bold text-(--ep-ink) hover:bg-(--ep-surface-alt)"
							>
								{showAllMinorStops ? "Sembunyikan Halte Lain" : "Tampilkan Semua Halte"}
							</button>
							<button
								type="button"
								on:click={toggleBasemapMode}
								class="min-h-[44px] px-3 rounded-lg border border-(--mjt-control-border) bg-(--ep-surface) text-xs font-bold text-(--ep-ink) hover:bg-(--ep-surface-alt)"
							>
								Peta Dasar: {basemapMode === "osm" ? "OpenStreetMap" : "CartoDB"}
							</button>
						</div>
					</div>

					<!-- Layer Filter Toggle Buttons -->
					<div class="mjt-filter-bar" role="group" aria-label="Filter layer rute Metro Jabar Trans">
						<button
							type="button"
							class="mjt-filter-pill"
							aria-pressed={activeLayerFilter === "all"}
							on:click={() => setLayerFilter("all")}
						>
							Semua Koridor (8)
						</button>
						<button
							type="button"
							class="mjt-filter-pill"
							aria-pressed={activeLayerFilter === "nearest"}
							on:click={() => setLayerFilter("nearest")}
						>
							Terdekat ke Venue ({corridors.filter((c) => c.isNearestCorridor).length})
						</button>
						<button
							type="button"
							class="mjt-filter-pill"
							aria-pressed={activeLayerFilter === "bus"}
							on:click={() => setLayerFilter("bus")}
						>
							Bus Utama ({corridors.filter((c) => c.type === "bus").length})
						</button>
						<button
							type="button"
							class="mjt-filter-pill"
							aria-pressed={activeLayerFilter === "feeder"}
							on:click={() => setLayerFilter("feeder")}
						>
							Feeder ({corridors.filter((c) => c.type === "feeder").length})
						</button>
					</div>
				</div>

				<!-- Leaflet Map Canvas -->
				<div class="mjt-map-wrapper">
					<div
						bind:this={mapContainerEl}
						class="mjt-map-canvas"
						role="application"
						aria-label={`Peta interaktif rute Metro Jabar Trans menuju ${venue.name}`}
					></div>
				</div>

				<!-- Interactive Corridor Legend Footer -->
				<div class="p-4 md:p-5 bg-(--ep-surface-alt) flex flex-col gap-3">
					<div class="flex flex-wrap items-center justify-between gap-2">
						<span class="text-xs font-extrabold uppercase tracking-wider text-(--ep-ink) ep-heading-font">
							Legenda &amp; Fokus Koridor (Klik untuk Sorot)
						</span>
						<button
							type="button"
							on:click={focusVenueArea}
							class="min-h-[44px] px-3.5 rounded-lg border border-(--mjt-control-border) bg-(--ep-surface) text-xs font-bold text-(--ep-ink) hover:border-(--ep-accent-text)"
						>
							Pusatkan ke Venue
						</button>
					</div>

					{#if visibleCorridors.length === 0}
						<!-- Explicit Empty State if a filter yields 0 corridors (R-27) -->
						<div class="p-4 rounded-xl bg-(--ep-surface) border border-(--ep-border) flex flex-wrap items-center justify-between gap-3">
							<p class="text-sm text-(--ep-muted) m-0">
								Tidak ada koridor yang cocok dengan filter layer aktif saat ini.
							</p>
							<button
								type="button"
								on:click={() => setLayerFilter("all")}
								class="ep-btn-outline text-xs"
							>
								Tampilkan Semua Koridor
							</button>
						</div>
					{:else}
						<div class="flex flex-wrap gap-2" role="group" aria-label="Sorot koridor tertentu di peta">
							{#each visibleCorridors as corridor}
								{@const isFocused = focusedCorridorRef === corridor.ref || (selectedOrigin ? selectedOrigin.corridors.includes(corridor.ref) : false)}
								<button
									type="button"
									on:click={() => toggleFocusCorridor(corridor.ref)}
									aria-pressed={isFocused}
									class="inline-flex items-center gap-2 min-h-[44px] px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors"
									style={isFocused
										? `background-color: ${corridor.color}; border-color: ${corridor.color}; color: #ffffff;`
										: "background-color: var(--mjt-surface); border-color: var(--mjt-control-border); color: var(--mjt-ink);"}
								>
									<span
										aria-hidden="true"
										class="inline-block w-3 h-3 rounded-full shrink-0"
										style={`background-color: ${isFocused ? "#ffffff" : corridor.color};`}
									></span>
									<span>{corridor.code}</span>
									<span class="text-[0.7rem] opacity-85 hidden sm:inline">
										({corridor.type === "feeder" ? "Feeder" : "Bus"})
									</span>
								</button>
							{/each}
						</div>
					{/if}
				</div>
			</section>
		</div>

		<!-- Nearest MJT Drop-Off Stops Section (Top 5 Haversine + Closest Main Bus Stop) -->
		<section id="halte-terdekat" aria-labelledby="mjt-nearest-heading" class="axia-sekai-card overflow-hidden scroll-mt-24">
			<div class="axia-panel-header p-5 md:p-6 border-b border-(--ep-border)">
				<span class="axia-panel-watermark" aria-hidden="true">HALTE</span>
				<div class="relative z-10">
					<p class="ep-heading-font text-[0.7rem] font-extrabold uppercase tracking-[0.15em] text-(--ep-accent-text) m-0">
						Perhitungan Jarak Haversine Otomatis
					</p>
					<h2 id="mjt-nearest-heading" class="ep-heading-font text-xl md:text-2xl font-extrabold uppercase tracking-wide mt-1 mb-1 text-(--ep-ink)">
						5 Halte Turun MJT Terdekat ke Venue
					</h2>
					<p class="text-sm text-(--ep-muted) m-0">
						Klik salah satu kartu halte untuk memfokuskan posisinya pada peta dan membuka detail arah rute serta tautan jalan kaki.
					</p>
				</div>
			</div>

			<div class="p-5 md:p-6 flex flex-col gap-4">
				<div class="grid gap-3.5 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
					{#each nearestStops as stop (stop.id)}
						<button
							type="button"
							class="mjt-stop-card-btn"
							aria-pressed={activeStopId === stop.id}
							on:click={() => focusStopOnMap(stop)}
						>
							<div class="w-full flex items-center justify-between gap-2">
								<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-(--ep-accent) text-white text-[0.7rem] font-extrabold uppercase tracking-wider ep-heading-font">
									Terdekat #{stop.rank}
								</span>
								<div class="flex flex-wrap gap-1">
									{#each stop.corridors as ref}
										{@const meta = corridorColorMap.get(ref)}
										<span
											class="mjt-corridor-badge"
											class:mjt-corridor-badge--feeder={meta?.type === "feeder"}
											style={`background-color: ${meta?.color ?? "#0c6fc4"};`}
										>
											{meta?.code ?? ref}
										</span>
									{/each}
								</div>
							</div>

							<div class="text-base font-extrabold text-(--ep-ink)">
								Halte {stop.name}
							</div>

							<div class="text-xs text-(--ep-muted) flex flex-col gap-0.5">
								{#each stop.directions as dir}
									<span>{dir}</span>
								{/each}
							</div>

							<div class="mt-auto pt-2 w-full border-t border-(--ep-border) flex items-center justify-between gap-2 text-xs font-bold">
								<span class="text-(--ep-accent-text)">
									{formatDistanceLabel(stop.distanceMeters)}
								</span>
								<span class="text-(--ep-ink)">
									~{stop.walkMinutes} menit jalan kaki
								</span>
							</div>
						</button>
					{/each}

					{#if nearestMainBusStop}
						{@const busMeta = corridorColorMap.get(nearestMainBusStop.corridors[0] ?? "3")}
						<button
							type="button"
							class="mjt-stop-card-btn"
							aria-pressed={activeStopId === nearestMainBusStop.id}
							on:click={() => focusStopOnMap(nearestMainBusStop)}
						>
							<div class="w-full flex items-center justify-between gap-2">
								<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-800 text-white text-[0.7rem] font-extrabold uppercase tracking-wider ep-heading-font">
									Bus Utama Terdekat
								</span>
								<span
									class="mjt-corridor-badge"
									style={`background-color: ${busMeta?.color ?? "#6B21A8"};`}
								>
									{nearestMainBusStop.corridorCodes.join(", ")}
								</span>
							</div>

							<div class="text-base font-extrabold text-(--ep-ink)">
								Halte {nearestMainBusStop.name}
							</div>

							<div class="text-xs text-(--ep-muted) flex flex-col gap-0.5">
								{#each nearestMainBusStop.directions as dir}
									<span>{dir}</span>
								{/each}
							</div>

							<div class="mt-auto pt-2 w-full border-t border-(--ep-border) flex items-center justify-between gap-2 text-xs font-bold">
								<span class="text-(--ep-accent-text)">
									{formatDistanceLabel(nearestMainBusStop.distanceMeters)}
								</span>
								<span class="text-(--ep-ink)">
									~{nearestMainBusStop.walkMinutes} menit jalan kaki
								</span>
							</div>
						</button>
					{/if}
				</div>
			</div>
		</section>

		<!-- Complete OSM MJT Corridor Directory Table / Cards -->
		<section id="daftar-koridor" aria-labelledby="mjt-ledger-heading" class="axia-sekai-card overflow-hidden scroll-mt-24">
			<div class="axia-panel-header p-5 md:p-6 border-b border-(--ep-border)">
				<span class="axia-panel-watermark" aria-hidden="true">KORIDOR</span>
				<div class="relative z-10">
					<p class="ep-heading-font text-[0.7rem] font-extrabold uppercase tracking-[0.15em] text-(--ep-accent-text) m-0">
						Status Data OpenStreetMap Cekungan Bandung
					</p>
					<h2 id="mjt-ledger-heading" class="ep-heading-font text-xl md:text-2xl font-extrabold uppercase tracking-wide mt-1 mb-1 text-(--ep-ink)">
						Daftar Lengkap Koridor &amp; Feeder MJT Terdeteksi
					</h2>
					<p class="text-sm text-(--ep-muted) m-0">
						{#if configData.source.missingCorridors.length === 0}
							Seluruh 6 Koridor Bus Utama (K1-K6) dan 2 Rute Feeder (FD1-FD2) Metro Jabar Trans ditemukan di OpenStreetMap tanpa data buatan.
						{:else}
							Koridor belum ditemukan di OSM: {configData.source.missingCorridors.join(", ")}.
						{/if}
					</p>
				</div>
			</div>

			<div class="p-5 md:p-6 grid gap-3.5 grid-cols-1 md:grid-cols-2">
				{#each corridors as corridor (corridor.ref)}
					<article class="p-4 rounded-xl bg-(--ep-surface-alt) border border-(--ep-border) flex flex-col gap-2.5">
						<div class="flex flex-wrap items-center justify-between gap-2">
							<div class="flex items-center gap-2.5">
								<span
									class="mjt-corridor-badge"
									class:mjt-corridor-badge--feeder={corridor.type === "feeder"}
									style={`background-color: ${corridor.color};`}
								>
									{corridor.code}
								</span>
								<div>
									<h3 class="ep-heading-font text-sm font-extrabold uppercase tracking-wide m-0 text-(--ep-ink)">
										{corridor.label}
									</h3>
									<p class="text-xs text-(--ep-muted) m-0">
										{corridor.type === "feeder" ? "Feeder MJT" : "Bus Koridor Utama"}
										{corridor.operator ? ` · ${corridor.operator}` : ""}
									</p>
								</div>
							</div>

							<button
								type="button"
								on:click={() => toggleFocusCorridor(corridor.ref)}
								aria-pressed={focusedCorridorRef === corridor.ref}
								class="min-h-[44px] px-3 rounded-lg border border-(--mjt-control-border) bg-(--ep-surface) text-xs font-bold text-(--ep-ink) hover:border-(--ep-accent-text)"
							>
								{focusedCorridorRef === corridor.ref ? "Reset Sorotan" : "Sorot di Peta"}
							</button>
						</div>

						<div class="text-xs text-(--ep-ink) flex flex-col gap-1">
							{#each corridor.directions as dir}
								<div>• {dir}</div>
							{/each}
						</div>

						<div class="mt-auto pt-2 border-t border-(--ep-border) flex flex-wrap items-center justify-between gap-2 text-[0.72rem] text-(--ep-muted)">
							<span>
								Jarak rute terdekat ke venue: <strong class="text-(--ep-ink)">{formatDistanceLabel(corridor.minRouteDistanceMeters)}</strong>
							</span>
							<span>
								{corridor.openingHours ? `Jam OSM: ${corridor.openingHours}` : "Cek jadwal live di PIS MJT"}
							</span>
						</div>
					</article>
				{/each}
			</div>
		</section>
	{/if}
</div>
