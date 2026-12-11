import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

interface VenueConfig {
	name: string;
	shortAddress: string;
	lat: number;
	lng: number;
	googleMapsTransitUrl: string;
	pisUrl: string;
}

interface OverpassElement {
	type: "node" | "way" | "relation";
	id: number;
	lat?: number;
	lon?: number;
	nodes?: number[];
	members?: Array<{
		type: "node" | "way" | "relation";
		ref: number;
		role: string;
	}>;
	tags?: Record<string, string>;
}

interface OverpassResponse {
	elements: OverpassElement[];
}

interface CorridorMeta {
	ref: string;
	code: string;
	label: string;
	type: "bus" | "feeder";
	color: string;
	osmColor: string;
	operator: string;
	openingHours: string;
	directions: string[];
	relationIds: number[];
	stopCount: number;
	minRouteDistanceMeters: number;
	isNearestCorridor: boolean;
}

interface NearestStopEntry {
	rank: number;
	id: string;
	name: string;
	lat: number;
	lng: number;
	corridors: string[];
	corridorCodes: string[];
	types: Array<"bus" | "feeder">;
	directions: string[];
	distanceMeters: number;
	walkMinutes: number;
}

interface OriginGuideStep {
	corridorRef: string;
	corridorCode: string;
	type: "bus" | "feeder";
	action: string;
	boardStop: string;
	directionLabel: string;
	alightStop: string;
}

interface OriginPreset {
	id: string;
	label: string;
	shortLabel: string;
	summary: string;
	corridors: string[];
	transferStop: string | null;
	recommendedStopName: string;
	recommendedStopDistanceMeters: number;
	recommendedStopWalkMinutes: number;
	steps: OriginGuideStep[];
	alternativeNote: string;
}

const BBOX = "-7.12,107.40,-6.75,107.85";
const WALK_SPEED_METERS_PER_MIN = 80;

const VENUE: VenueConfig = {
	name: "2.5D Fan Stage",
	shortAddress:
		"Jl. Dr. Djunjunan No.126-128, Sukagalih, Kec. Sukajadi, Kota Bandung, Jawa Barat 40173",
	lat: -6.894392868616841,
	lng: 107.58804829086489,
	googleMapsTransitUrl:
		"https://www.google.com/maps/dir/?api=1&destination=-6.894392868616841,107.58804829086489&travelmode=transit",
	pisUrl: "https://mjt.trans.my.id/pis",
};

const CORRIDOR_PALETTE: Record<
	string,
	{ code: string; label: string; color: string }
> = {
	"1": { code: "K1", label: "Koridor 1", color: "#008744" },
	"2": { code: "K2", label: "Koridor 2", color: "#D91B24" },
	"3": { code: "K3", label: "Koridor 3", color: "#6B21A8" },
	"4": { code: "K4", label: "Koridor 4", color: "#1E3A8A" },
	"5": { code: "K5", label: "Koridor 5", color: "#C2185B" },
	"6": { code: "K6", label: "Koridor 6", color: "#C2410C" },
	FD1: { code: "FD1", label: "Feeder 1", color: "#0F766E" },
	FD2: { code: "FD2", label: "Feeder 2", color: "#0369A1" },
};

const OVERPASS_ENDPOINTS = [
	"https://overpass-api.de/api/interpreter",
	"https://lz4.overpass-api.de/api/interpreter",
	"https://overpass.kumi.systems/api/interpreter",
];

function cleanText(raw: string | undefined): string {
	if (!raw) return "";
	return raw
		.replace(/\s*[—–]\s*/g, " - ")
		.replace(/\s*→\s*/g, " -> ")
		.replace(/\s+/g, " ")
		.trim();
}

function roundCoord(value: number): number {
	return Math.round(value * 100000) / 100000;
}

function haversineMeters(
	lat1: number,
	lon1: number,
	lat2: number,
	lon2: number,
): number {
	const earthRadius = 6371000;
	const toRad = (deg: number): number => (deg * Math.PI) / 180;
	const dLat = toRad(lat2 - lat1);
	const dLon = toRad(lon2 - lon1);
	const a =
		Math.sin(dLat / 2) ** 2 +
		Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
	return 2 * earthRadius * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function estimateWalkMinutes(meters: number): number {
	return Math.max(1, Math.ceil(meters / WALK_SPEED_METERS_PER_MIN));
}

async function queryOverpass(): Promise<OverpassResponse> {
	const query = `[out:json][timeout:90];
(
  relation["route"="bus"]["network"~"Metro Jabar Trans|Trans Metro Pasundan|\\bMJT\\b",i](${BBOX});
  relation["route"="bus"]["name"~"Metro Jabar Trans|Trans Metro Pasundan|\\bMJT\\b",i](${BBOX});
  relation["route"="bus"]["operator"~"Metro Jabar Trans|Trans Metro Pasundan|\\bMJT\\b",i](${BBOX});
);
out body;
>;
out body qt;`;

	let lastError: unknown = null;
	for (const endpoint of OVERPASS_ENDPOINTS) {
		try {
			console.log(`[fetch-mjt] Querying Overpass API: ${endpoint}`);
			const response = await fetch(endpoint, {
				method: "POST",
				body: `data=${encodeURIComponent(query)}`,
				signal: AbortSignal.timeout(35000),
				headers: {
					"Content-Type": "application/x-www-form-urlencoded",
					"User-Agent":
						"AxiaZoneID-MJTTransportGuide/1.0 (https://axia.zone.id)",
				},
			});
			if (!response.ok) {
				throw new Error(`HTTP ${response.status} from ${endpoint}`);
			}
			const json = (await response.json()) as OverpassResponse;
			if (!Array.isArray(json.elements) || json.elements.length === 0) {
				throw new Error(`Empty elements from ${endpoint}`);
			}
			return json;
		} catch (err) {
			console.warn(`[fetch-mjt] Failed on ${endpoint}:`, err);
			lastError = err;
		}
	}
	throw lastError ?? new Error("All Overpass API endpoints failed.");
}

function stitchWaySegments(
	rawSegments: Array<Array<[number, number]>>,
): Array<Array<[number, number]>> {
	const segments = rawSegments.filter((seg) => seg.length >= 2);
	if (segments.length === 0) return [];

	const lines: Array<Array<[number, number]>> = [];
	let current = [...segments[0]];

	const samePt = (a: [number, number], b: [number, number]): boolean =>
		Math.abs(a[0] - b[0]) < 1e-5 && Math.abs(a[1] - b[1]) < 1e-5;

	for (let i = 1; i < segments.length; i++) {
		const next = segments[i];
		const curStart = current[0];
		const curEnd = current[current.length - 1];
		const nextStart = next[0];
		const nextEnd = next[next.length - 1];

		if (samePt(curEnd, nextStart)) {
			current.push(...next.slice(1));
		} else if (samePt(curEnd, nextEnd)) {
			const rev = [...next].reverse();
			current.push(...rev.slice(1));
		} else if (i === 1 && samePt(curStart, nextStart)) {
			current.reverse();
			current.push(...next.slice(1));
		} else if (i === 1 && samePt(curStart, nextEnd)) {
			current.reverse();
			const rev = [...next].reverse();
			current.push(...rev.slice(1));
		} else {
			lines.push(current);
			current = [...next];
		}
	}
	lines.push(current);

	// Deduplicate adjacent identical rounded points
	return lines
		.map((line) => {
			const out: Array<[number, number]> = [];
			for (const pt of line) {
				const rounded: [number, number] = [
					roundCoord(pt[0]),
					roundCoord(pt[1]),
				];
				const prev = out[out.length - 1];
				if (!prev || prev[0] !== rounded[0] || prev[1] !== rounded[1]) {
					out.push(rounded);
				}
			}
			return out;
		})
		.filter((line) => line.length >= 2);
}

function classifyTransitType(ref: string, name: string): "bus" | "feeder" {
	if (/^fd/i.test(ref) || /feeder/i.test(name)) {
		return "feeder";
	}
	return "bus";
}

function sortCorridorRefs(refs: string[]): string[] {
	return [...refs].sort((a, b) => {
		const aFeeder = a.toUpperCase().startsWith("FD");
		const bFeeder = b.toUpperCase().startsWith("FD");
		if (aFeeder !== bFeeder) return aFeeder ? 1 : -1;
		return a.localeCompare(b, undefined, { numeric: true });
	});
}

async function main(): Promise<void> {
	const data = await queryOverpass();

	const nodes = new Map<number, OverpassElement>();
	const ways = new Map<number, OverpassElement>();
	const relations: OverpassElement[] = [];

	for (const el of data.elements) {
		if (el.type === "node") nodes.set(el.id, el);
		else if (el.type === "way") ways.set(el.id, el);
		else if (el.type === "relation" && el.tags?.route === "bus")
			relations.push(el);
	}

	console.log(
		`[fetch-mjt] Received ${relations.length} bus route relations, ${ways.size} ways, ${nodes.size} nodes.`,
	);

	interface GeoJsonFeature {
		type: "Feature";
		geometry:
			| { type: "Point"; coordinates: [number, number] }
			| { type: "LineString"; coordinates: Array<[number, number]> }
			| {
					type: "MultiLineString";
					coordinates: Array<Array<[number, number]>>;
			  };
		properties: Record<string, unknown>;
	}

	const routeFeatures: GeoJsonFeature[] = [];

	interface StopAccumulator {
		id: string;
		name: string;
		lat: number;
		lng: number;
		refs: Set<string>;
		types: Set<"bus" | "feeder">;
		directions: Set<string>;
		distanceMeters: number;
		walkMinutes: number;
	}

	const stopMap = new Map<string, StopAccumulator>();
	const corridorSummaryMap = new Map<string, CorridorMeta>();

	for (const rel of relations) {
		const tags = rel.tags ?? {};
		const rawRef = cleanText(tags.ref) || String(rel.id);
		const rawName = cleanText(tags.name) || `Rute MJT ${rawRef}`;
		const transitType = classifyTransitType(rawRef, rawName);
		const from = cleanText(tags.from);
		const to = cleanText(tags.to);
		const direction = from && to ? `${from} -> ${to}` : rawName;
		const palette = CORRIDOR_PALETTE[rawRef] ?? {
			code: rawRef.toUpperCase(),
			label:
				transitType === "feeder" ? `Feeder ${rawRef}` : `Koridor ${rawRef}`,
			color: transitType === "feeder" ? "#0F766E" : "#0c6fc4",
		};

		const rawWayCoords: Array<Array<[number, number]>> = [];
		let minRouteDist = Number.POSITIVE_INFINITY;

		interface RawStopCandidate {
			key: string;
			name: string;
			lat: number;
			lng: number;
			isPlatform: boolean;
		}
		const relPlatforms: RawStopCandidate[] = [];
		const relStopPositions: RawStopCandidate[] = [];

		for (const member of rel.members ?? []) {
			const role = member.role || "";
			if (member.type === "node") {
				const node = nodes.get(member.ref);
				if (
					!node ||
					typeof node.lat !== "number" ||
					typeof node.lon !== "number"
				)
					continue;
				const nTags = node.tags ?? {};
				const stopName = cleanText(nTags.name || nTags["name:id"]);
				const isPlatformRole =
					role.includes("platform") ||
					nTags.highway === "bus_stop" ||
					nTags.public_transport === "platform";
				const isStopRole =
					role.includes("stop") || nTags.public_transport === "stop_position";

				if (isPlatformRole) {
					relPlatforms.push({
						key: `node-${node.id}`,
						name: stopName || `Halte ${palette.code} (${node.id})`,
						lat: node.lat,
						lng: node.lon,
						isPlatform: true,
					});
				} else if (isStopRole) {
					relStopPositions.push({
						key: `node-${node.id}`,
						name: stopName || `Halte ${palette.code} (${node.id})`,
						lat: node.lat,
						lng: node.lon,
						isPlatform: false,
					});
				}
			} else if (member.type === "way") {
				const way = ways.get(member.ref);
				if (!way || !Array.isArray(way.nodes)) continue;
				const pts = way.nodes
					.map((nid) => nodes.get(nid))
					.filter((n): n is OverpassElement & { lat: number; lon: number } =>
						Boolean(
							n && typeof n.lat === "number" && typeof n.lon === "number",
						),
					);
				if (pts.length === 0) continue;

				const isPlatformWay =
					role.includes("platform") ||
					role.includes("stop") ||
					way.tags?.public_transport === "platform";

				if (isPlatformWay) {
					const lat = pts.reduce((acc, p) => acc + p.lat, 0) / pts.length;
					const lng = pts.reduce((acc, p) => acc + p.lon, 0) / pts.length;
					const stopName = cleanText(way.tags?.name || way.tags?.["name:id"]);
					relPlatforms.push({
						key: `way-${way.id}`,
						name: stopName || `Halte ${palette.code} (${way.id})`,
						lat,
						lng,
						isPlatform: true,
					});
				} else if (pts.length >= 2) {
					rawWayCoords.push(pts.map((p) => [p.lon, p.lat]));
					for (const p of pts) {
						const d = haversineMeters(VENUE.lat, VENUE.lng, p.lat, p.lon);
						if (d < minRouteDist) minRouteDist = d;
					}
				}
			}
		}

		// Prefer physical sidewalk platforms; only include stop_position if no matching platform exists within 60m
		const chosenStops: RawStopCandidate[] = [...relPlatforms];
		for (const sp of relStopPositions) {
			const duplicate = relPlatforms.some(
				(pl) =>
					(sp.name && pl.name.toLowerCase() === sp.name.toLowerCase()) ||
					haversineMeters(sp.lat, sp.lng, pl.lat, pl.lng) < 60,
			);
			if (!duplicate) {
				chosenStops.push(sp);
			}
		}

		for (const st of chosenStops) {
			const dist = Math.round(
				haversineMeters(VENUE.lat, VENUE.lng, st.lat, st.lng),
			);
			const existing = stopMap.get(st.key);
			if (!existing) {
				stopMap.set(st.key, {
					id: st.key,
					name: st.name,
					lat: roundCoord(st.lat),
					lng: roundCoord(st.lng),
					refs: new Set([rawRef]),
					types: new Set([transitType]),
					directions: new Set([`${palette.code}: ${direction}`]),
					distanceMeters: dist,
					walkMinutes: estimateWalkMinutes(dist),
				});
			} else {
				existing.refs.add(rawRef);
				existing.types.add(transitType);
				existing.directions.add(`${palette.code}: ${direction}`);
			}
		}

		const stitched = stitchWaySegments(rawWayCoords);
		if (stitched.length > 0) {
			routeFeatures.push({
				type: "Feature",
				geometry:
					stitched.length === 1
						? { type: "LineString", coordinates: stitched[0] }
						: { type: "MultiLineString", coordinates: stitched },
				properties: {
					featureKind: "route",
					osmId: rel.id,
					name: rawName,
					ref: rawRef,
					code: palette.code,
					corridorLabel: palette.label,
					type: transitType,
					direction,
					from,
					to,
					color: palette.color,
					osmColor: cleanText(tags.colour) || palette.color,
					operator: cleanText(tags.operator),
					openingHours: cleanText(tags.opening_hours),
				},
			});
		}

		const prevMeta = corridorSummaryMap.get(rawRef);
		const roundedMinDist = Number.isFinite(minRouteDist)
			? Math.round(minRouteDist)
			: 99999;
		if (!prevMeta) {
			corridorSummaryMap.set(rawRef, {
				ref: rawRef,
				code: palette.code,
				label: palette.label,
				type: transitType,
				color: palette.color,
				osmColor: cleanText(tags.colour) || palette.color,
				operator: cleanText(tags.operator),
				openingHours: cleanText(tags.opening_hours),
				directions: [direction],
				relationIds: [rel.id],
				stopCount: chosenStops.length,
				minRouteDistanceMeters: roundedMinDist,
				isNearestCorridor: false,
			});
		} else {
			if (!prevMeta.directions.includes(direction)) {
				prevMeta.directions.push(direction);
			}
			prevMeta.relationIds.push(rel.id);
			prevMeta.stopCount += chosenStops.length;
			prevMeta.minRouteDistanceMeters = Math.min(
				prevMeta.minRouteDistanceMeters,
				roundedMinDist,
			);
			if (!prevMeta.openingHours && tags.opening_hours) {
				prevMeta.openingHours = cleanText(tags.opening_hours);
			}
		}
	}

	// Sort all unique physical stops by Haversine distance to venue
	const allStopsSorted = [...stopMap.values()].sort(
		(a, b) =>
			a.distanceMeters - b.distanceMeters || a.name.localeCompare(b.name),
	);

	// Top 5 nearest unique physical MJT stops by Haversine
	const nearestFive = allStopsSorted.slice(0, 5);
	const nearestStopIds = new Map<string, number>();
	nearestFive.forEach((st, idx) => {
		nearestStopIds.set(st.id, idx + 1);
	});

	// Also locate nearest main bus ("bus") stop so Bus Utama filter highlights its closest corridor/stop cleanly
	const nearestMainBusStopAcc =
		allStopsSorted.find((st) => st.types.has("bus")) ?? null;

	// Mark nearest corridors (any corridor passing within 2.3 km of venue or serving top-5 stops / nearest main bus stop)
	const nearestCorridorRefs = new Set<string>();
	for (const st of nearestFive) {
		for (const r of st.refs) nearestCorridorRefs.add(r);
	}
	if (nearestMainBusStopAcc) {
		for (const r of nearestMainBusStopAcc.refs) nearestCorridorRefs.add(r);
	}
	for (const meta of corridorSummaryMap.values()) {
		if (
			nearestCorridorRefs.has(meta.ref) ||
			meta.minRouteDistanceMeters <= 2300
		) {
			meta.isNearestCorridor = true;
			nearestCorridorRefs.add(meta.ref);
		}
	}

	// Build stop GeoJSON features with exact required properties: name, ref, type: "bus" | "feeder", direction
	const stopFeatures: GeoJsonFeature[] = allStopsSorted.map((st) => {
		const refs = sortCorridorRefs([...st.refs]);
		const codes = refs.map((r) => CORRIDOR_PALETTE[r]?.code ?? r);
		const primaryType: "bus" | "feeder" = st.types.has("bus")
			? "bus"
			: "feeder";
		const directions = [...st.directions];
		const rank = nearestStopIds.get(st.id) ?? null;

		return {
			type: "Feature",
			geometry: {
				type: "Point",
				coordinates: [st.lng, st.lat],
			},
			properties: {
				featureKind: "stop",
				id: st.id,
				name: st.name,
				ref: refs.join(", "),
				code: codes.join(", "),
				corridors: refs,
				corridorCodes: codes,
				type: primaryType,
				types: [...st.types],
				direction: directions.join(" | "),
				directions,
				distanceMeters: st.distanceMeters,
				walkMinutes: st.walkMinutes,
				isNearest: rank !== null,
				nearestRank: rank,
				isNearestMainBus: nearestMainBusStopAcc?.id === st.id,
			},
		};
	});

	const corridorsSorted = sortCorridorRefs([...corridorSummaryMap.keys()]).map(
		(r) => {
			const item = corridorSummaryMap.get(r);
			if (!item) throw new Error(`Missing corridor summary for ${r}`);
			return item;
		},
	);

	const nearestStopsPayload: NearestStopEntry[] = nearestFive.map((st, idx) => {
		const refs = sortCorridorRefs([...st.refs]);
		return {
			rank: idx + 1,
			id: st.id,
			name: st.name,
			lat: st.lat,
			lng: st.lng,
			corridors: refs,
			corridorCodes: refs.map((r) => CORRIDOR_PALETTE[r]?.code ?? r),
			types: [...st.types],
			directions: [...st.directions],
			distanceMeters: st.distanceMeters,
			walkMinutes: st.walkMinutes,
		};
	});

	const findStopDistance = (
		stopName: string,
	): { dist: number; walk: number } => {
		const match = allStopsSorted.find(
			(s) => s.name.toLowerCase() === stopName.toLowerCase(),
		);
		if (match) {
			return { dist: match.distanceMeters, walk: match.walkMinutes };
		}
		const fallback = nearestStopsPayload[0];
		return {
			dist: fallback?.distanceMeters ?? 1489,
			walk: fallback?.walkMinutes ?? 19,
		};
	};

	const smkn12 = findStopDistance("SMK Negeri 12 Bandung");
	const kelArjuna = findStopDistance("Kantor Kelurahan Arjuna");
	const sdnPajajaran = findStopDistance("SDN Pajajaran");

	const origins: OriginPreset[] = [
		{
			id: "stasiun-bandung-alun-alun",
			label: "Stasiun Bandung / Alun-Alun",
			shortLabel: "Stasiun / Alun-Alun",
			summary:
				"Akses langsung tanpa transit menggunakan Feeder 2 menuju Jalan Arjuna atau Koridor 3 menuju Jalan Pajajaran.",
			corridors: ["FD2", "3"],
			transferStop: null,
			recommendedStopName: "Kantor Kelurahan Arjuna",
			recommendedStopDistanceMeters: kelArjuna.dist,
			recommendedStopWalkMinutes: kelArjuna.walk,
			steps: [
				{
					corridorRef: "FD2",
					corridorCode: "FD2",
					type: "feeder",
					action: "Naik langsung tanpa transit",
					boardStop:
						"Halte Alun-alun Bandung / Stasiun Timur / Stasiun Bandung",
					directionLabel: "Cicadas -> Elang",
					alightStop: "Halte Kantor Kelurahan Arjuna",
				},
			],
			alternativeNote: `Alternatif Bus Utama: naik Koridor 3 (arah BEC) dari Halte Alun-alun Bandung atau Halte Stasiun Bandung, lalu turun di Halte SDN Pajajaran (${sdnPajajaran.dist} m, sekitar ${sdnPajajaran.walk} menit jalan kaki).`,
		},
		{
			id: "cimahi-kbp",
			label: "Cimahi / Kota Baru Parahyangan",
			shortLabel: "Cimahi / KBP",
			summary:
				"Naik Koridor 2 dari arah Padalarang/Cimahi lalu transit satu kali di Halte Plaza Telkom Rajawali ke Feeder 2.",
			corridors: ["2", "FD2"],
			transferStop: "Plaza Telkom Rajawali",
			recommendedStopName: "SMK Negeri 12 Bandung",
			recommendedStopDistanceMeters: smkn12.dist,
			recommendedStopWalkMinutes: smkn12.walk,
			steps: [
				{
					corridorRef: "2",
					corridorCode: "K2",
					type: "bus",
					action: "Naik Bus Utama",
					boardStop:
						"Halte IKEA Kota Baru Parahyangan / Stasiun KCIC Padalarang / BRI Cimahi / RSUD Cibabat A",
					directionLabel: "Kota Baru Parahyangan -> Alun-alun Bandung",
					alightStop: "Halte Plaza Telkom Rajawali",
				},
				{
					corridorRef: "FD2",
					corridorCode: "FD2",
					type: "feeder",
					action: "Transit di halte yang sama",
					boardStop: "Halte Plaza Telkom Rajawali",
					directionLabel: "Elang -> Cicadas",
					alightStop: "Halte SMK Negeri 12 Bandung",
				},
			],
			alternativeNote:
				"Halte Samsat Pajajaran (1.520 m) dan Halte Istana Plaza Pajajaran (1.606 m) berada tepat setelah Halte SMK Negeri 12 Bandung pada rute Feeder 2 yang sama.",
		},
		{
			id: "jatinangor",
			label: "Jatinangor",
			shortLabel: "Jatinangor",
			summary:
				"Naik Koridor 5 dari kawasan kampus Jatinangor/Cileunyi menuju koridor Laswi - Ahmad Yani lalu sambung Feeder 2 arah Elang.",
			corridors: ["5", "FD2"],
			transferStop:
				"Bandung Creative Hub B / Dinas Perhubungan Provinsi Jawa Barat",
			recommendedStopName: "Kantor Kelurahan Arjuna",
			recommendedStopDistanceMeters: kelArjuna.dist,
			recommendedStopWalkMinutes: kelArjuna.walk,
			steps: [
				{
					corridorRef: "5",
					corridorCode: "K5",
					type: "bus",
					action: "Naik Bus Utama",
					boardStop:
						"Halte UNPAD Jatinangor / Jatinangor Town Square / Cileunyi B",
					directionLabel: "Jatinangor -> Dipatiukur",
					alightStop: "Halte Bandung Creative Hub B",
				},
				{
					corridorRef: "FD2",
					corridorCode: "FD2",
					type: "feeder",
					action: "Transit sekitar 145 m ke titik awal Feeder 2",
					boardStop:
						"Halte Dinas Perhubungan Provinsi Jawa Barat / Simpang Laswi Gatot Subroto 1",
					directionLabel: "Cicadas -> Elang",
					alightStop: "Halte Kantor Kelurahan Arjuna",
				},
			],
			alternativeNote:
				"Alternatif tanpa transit MJT: tetap di Koridor 5 hingga Halte ITB Ganesha B (2.366 m ke venue) lalu lanjut transportasi daring singkat melintasi Flyover Pasupati ke Pasteur.",
		},
		{
			id: "baleendah-buah-batu",
			label: "Baleendah / Buah Batu",
			shortLabel: "Baleendah / Buah Batu",
			summary:
				"Rute langsung Koridor 3 dari Baleendah, Bojongsoang, dan Buah Batu menuju Jalan Pajajaran, atau transit ke Feeder 2 di Stasiun Bandung.",
			corridors: ["3", "FD2"],
			transferStop: "Stasiun Bandung (opsional agar lebih dekat)",
			recommendedStopName: "SDN Pajajaran",
			recommendedStopDistanceMeters: sdnPajajaran.dist,
			recommendedStopWalkMinutes: sdnPajajaran.walk,
			steps: [
				{
					corridorRef: "3",
					corridorCode: "K3",
					type: "bus",
					action: "Naik langsung tanpa transit",
					boardStop:
						"Halte Baleendah / Borma Bojongsoang / Pasar Kordon A / Bangunan Mart A (Buah Batu)",
					directionLabel: "Baleendah -> BEC",
					alightStop: "Halte SDN Pajajaran",
				},
			],
			alternativeNote: `Ingin turun lebih dekat sekitar 225 m? Turun dari Koridor 3 di Halte Stasiun Bandung (halte bersama 0 m), lalu sambung Feeder 2 (arah Elang) ke Halte Kantor Kelurahan Arjuna (${kelArjuna.dist} m, sekitar ${kelArjuna.walk} menit jalan kaki).`,
		},
		{
			id: "soreang-leuwipanjang",
			label: "Soreang / Leuwipanjang",
			shortLabel: "Soreang / Leuwipanjang",
			summary:
				"Dari Soreang naik Koridor 1 via Tol Soroja ke Terminal Leuwipanjang, lanjut Koridor 4 dan sambung Feeder 2 di SMK Negeri 1 Bandung.",
			corridors: ["1", "4", "FD2"],
			transferStop: "Terminal Leuwipanjang & SMK Negeri 1 Bandung",
			recommendedStopName: "Kantor Kelurahan Arjuna",
			recommendedStopDistanceMeters: kelArjuna.dist,
			recommendedStopWalkMinutes: kelArjuna.walk,
			steps: [
				{
					corridorRef: "1",
					corridorCode: "K1",
					type: "bus",
					action: "Khusus keberangkatan Soreang",
					boardStop: "Halte Pasar Ikan Modern / Samsat Soreang",
					directionLabel: "Soreang -> Leuwipanjang",
					alightStop: "Halte Terminal Leuwipanjang",
				},
				{
					corridorRef: "4",
					corridorCode: "K4",
					type: "bus",
					action: "Naik dari Terminal Leuwipanjang",
					boardStop: "Halte Terminal Leuwipanjang",
					directionLabel: "Terminal Leuwipanjang -> UNPAD Dipatiukur",
					alightStop: "Halte SMK Negeri 1 Bandung",
				},
				{
					corridorRef: "FD2",
					corridorCode: "FD2",
					type: "feeder",
					action: "Transit di halte bersama (0 m)",
					boardStop: "Halte SMK Negeri 1 Bandung",
					directionLabel: "Cicadas -> Elang",
					alightStop: "Halte Kantor Kelurahan Arjuna",
				},
			],
			alternativeNote:
				"Jika berangkat langsung dari Terminal Leuwipanjang tanpa transit kedua, Anda juga dapat tetap di Koridor 4 sampai Halte STHB (2.226 m dari venue).",
		},
		{
			id: "dago-dipatiukur",
			label: "Dago / Dipatiukur",
			shortLabel: "Dago / Dipatiukur",
			summary:
				"Naik Koridor 4 dari Dipatiukur/Dago menuju pusat kota (Bank Indonesia / Perintis Kemerdekaan), lalu sambung Feeder 2 arah Elang.",
			corridors: ["4", "FD2"],
			transferStop: "Bank Indonesia -> Perintis Kemerdekaan",
			recommendedStopName: "Kantor Kelurahan Arjuna",
			recommendedStopDistanceMeters: kelArjuna.dist,
			recommendedStopWalkMinutes: kelArjuna.walk,
			steps: [
				{
					corridorRef: "4",
					corridorCode: "K4",
					type: "bus",
					action: "Naik Bus Utama",
					boardStop: "Halte Dipatiukur / RS Santo Borromeus B / Taman Radio B",
					directionLabel: "UNPAD Dipatiukur -> Terminal Leuwipanjang",
					alightStop: "Halte Bank Indonesia",
				},
				{
					corridorRef: "FD2",
					corridorCode: "FD2",
					type: "feeder",
					action: "Jalan kaki transit sekitar 145 m",
					boardStop: "Halte Perintis Kemerdekaan",
					directionLabel: "Cicadas -> Elang",
					alightStop: "Halte Kantor Kelurahan Arjuna",
				},
			],
			alternativeNote:
				"Alternatif titik transit: turun dari Koridor 4 di Halte Pasar Baru lalu jalan sekitar 120 m ke Halte Stasiun Timur untuk naik Feeder 2 (arah Elang).",
		},
	];

	const expectedRefs = ["1", "2", "3", "4", "5", "6", "FD1", "FD2"];
	const foundRefs = corridorsSorted.map((c) => c.ref);
	const missingRefs = expectedRefs.filter((r) => !foundRefs.includes(r));

	const outDir = path.resolve("public", "transporttest");
	mkdirSync(outDir, { recursive: true });

	const geojsonPayload = {
		type: "FeatureCollection",
		features: [...routeFeatures, ...stopFeatures],
	};

	const configPayload = {
		generatedAt: new Date().toISOString(),
		source: {
			provider: "OpenStreetMap via Overpass API",
			bbox: BBOX,
			walkSpeedMetersPerMin: WALK_SPEED_METERS_PER_MIN,
			distanceFormula: "Haversine (garis lurus permukaan bumi)",
			expectedCorridors: expectedRefs,
			foundCorridors: foundRefs,
			missingCorridors: missingRefs,
		},
		venue: VENUE,
		nearestCorridors: sortCorridorRefs([...nearestCorridorRefs]),
		nearestStops: nearestStopsPayload,
		nearestMainBusStop: nearestMainBusStopAcc
			? {
					id: nearestMainBusStopAcc.id,
					name: nearestMainBusStopAcc.name,
					lat: nearestMainBusStopAcc.lat,
					lng: nearestMainBusStopAcc.lng,
					corridors: sortCorridorRefs([...nearestMainBusStopAcc.refs]),
					corridorCodes: sortCorridorRefs([...nearestMainBusStopAcc.refs]).map(
						(r) => CORRIDOR_PALETTE[r]?.code ?? r,
					),
					directions: [...nearestMainBusStopAcc.directions],
					distanceMeters: nearestMainBusStopAcc.distanceMeters,
					walkMinutes: nearestMainBusStopAcc.walkMinutes,
				}
			: null,
		corridors: corridorsSorted,
		origins,
	};

	const geojsonPath = path.join(outDir, "mjt-routes.geojson");
	const configPath = path.join(outDir, "transport-config.json");

	const geojsonStr = JSON.stringify(geojsonPayload);
	const configStr = `${JSON.stringify(configPayload, null, "\t")}\n`;

	writeFileSync(geojsonPath, geojsonStr, "utf8");
	writeFileSync(configPath, configStr, "utf8");

	console.log(
		`[fetch-mjt] Wrote ${geojsonPath} (${(Buffer.byteLength(geojsonStr) / 1024).toFixed(1)} KB; ${routeFeatures.length} route features, ${stopFeatures.length} unique stop features)`,
	);
	console.log(
		`[fetch-mjt] Wrote ${configPath} (${(Buffer.byteLength(configStr) / 1024).toFixed(1)} KB; ${corridorsSorted.length} corridors, ${nearestStopsPayload.length} nearest stops)`,
	);
	console.log(
		`[fetch-mjt] Missing corridors in OSM: ${missingRefs.length === 0 ? "NONE (all K1-K6 & FD1-FD2 found!)" : missingRefs.join(", ")}`,
	);
	for (const ns of nearestStopsPayload) {
		console.log(
			`  #${ns.rank}: ${ns.name} [${ns.corridorCodes.join(", ")}] - ${ns.distanceMeters} m (~${ns.walkMinutes} min walk)`,
		);
	}
}

main().catch((err) => {
	console.error("[fetch-mjt] Fatal error:", err);
	process.exit(1);
});
