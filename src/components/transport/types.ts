export type MjtTransitType = "bus" | "feeder";

export type MjtLayerFilter = "all" | "nearest" | "bus" | "feeder";

export interface TransportVenueConfig {
	name: string;
	shortAddress: string;
	lat: number;
	lng: number;
	googleMapsTransitUrl: string;
	pisUrl: string;
}

export interface TransportDataSourceInfo {
	provider: string;
	bbox: string;
	walkSpeedMetersPerMin: number;
	distanceFormula: string;
	expectedCorridors: string[];
	foundCorridors: string[];
	missingCorridors: string[];
}

export interface CorridorMeta {
	ref: string;
	code: string;
	label: string;
	type: MjtTransitType;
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

export interface NearestStopEntry {
	rank: number;
	id: string;
	name: string;
	lat: number;
	lng: number;
	corridors: string[];
	corridorCodes: string[];
	types: MjtTransitType[];
	directions: string[];
	distanceMeters: number;
	walkMinutes: number;
}

export interface NearestMainBusStopEntry {
	id: string;
	name: string;
	lat: number;
	lng: number;
	corridors: string[];
	corridorCodes: string[];
	directions: string[];
	distanceMeters: number;
	walkMinutes: number;
}

export interface OriginGuideStep {
	corridorRef: string;
	corridorCode: string;
	type: MjtTransitType;
	action: string;
	boardStop: string;
	directionLabel: string;
	alightStop: string;
}

export interface OriginPreset {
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

export interface TransportConfigData {
	generatedAt: string;
	source: TransportDataSourceInfo;
	venue: TransportVenueConfig;
	nearestCorridors: string[];
	nearestStops: NearestStopEntry[];
	nearestMainBusStop: NearestMainBusStopEntry | null;
	corridors: CorridorMeta[];
	origins: OriginPreset[];
}

export interface MjtRouteProperties {
	featureKind: "route";
	osmId: number;
	name: string;
	ref: string;
	code: string;
	corridorLabel: string;
	type: MjtTransitType;
	direction: string;
	from: string;
	to: string;
	color: string;
	osmColor: string;
	operator: string;
	openingHours: string;
}

export interface MjtStopProperties {
	featureKind: "stop";
	id: string;
	name: string;
	ref: string;
	code: string;
	corridors: string[];
	corridorCodes: string[];
	type: MjtTransitType;
	types: MjtTransitType[];
	direction: string;
	directions: string[];
	distanceMeters: number;
	walkMinutes: number;
	isNearest: boolean;
	nearestRank: number | null;
	isNearestMainBus: boolean;
}

export interface MjtGeoJsonFeature {
	type: "Feature";
	geometry:
		| { type: "Point"; coordinates: [number, number] }
		| { type: "LineString"; coordinates: Array<[number, number]> }
		| { type: "MultiLineString"; coordinates: Array<Array<[number, number]>> };
	properties: MjtRouteProperties | MjtStopProperties;
}

export interface MjtGeoJsonCollection {
	type: "FeatureCollection";
	features: MjtGeoJsonFeature[];
}
