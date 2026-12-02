/**
 * Domain types shared by every layer of the app.
 *
 * Everything under `src/core` is plain TypeScript with no React Native
 * imports, so it can be unit-tested in Node and reused server-side later
 * (e.g. in a Supabase Edge Function).
 */

export type LatLng = {
  latitude: number;
  longitude: number;
};

/** Normalized photo metadata. Pixels never enter this type. */
export type PhotoLocation = {
  assetId: string;
  latitude: number;
  longitude: number;
  /** ISO-8601 capture time, when the platform provides one. */
  timestamp?: string;
};

/** A single piece of evidence that the user was somewhere. */
export type VisitEvidence = {
  source: 'photo';
  timestamp?: string;
  latitude: number;
  longitude: number;
  confidence: number;
};

export type VisitSource = 'photo' | 'tracking' | 'import';

/** An approximate, time-bounded stay at a location. */
export type Visit = {
  id: string;
  /** Filled in when the visit is synced to Supabase. Local-only visits have none. */
  userId?: string;
  latitude: number;
  longitude: number;
  startTime?: string;
  endTime?: string;
  placeId?: string;
  neighborhood?: string;
  photoCount?: number;
  source: VisitSource;
  /** 0–1. We never claim perfect accuracy. */
  confidence: number;
};

/** A spatial cluster of photos, aggregated across all time — a "place" on the map. */
export type PlaceCluster = {
  id: string;
  center: LatLng;
  photoCount: number;
  /** Distance from the center to the farthest photo in the cluster. */
  radiusMeters: number;
  firstSeen?: string;
  lastSeen?: string;
  neighborhood?: string;
  /** A few local asset ids, for showing a thumbnail later. Never uploaded. */
  sampleAssetIds: string[];
};

export type NeighborhoodCount = {
  name: string;
  borough: string;
  photoCount: number;
};

export type ImportStats = {
  /** Photos we looked at on the device. */
  scanned: number;
  /** Photos that carried a usable GPS location. */
  withLocation: number;
  /** Geotagged photos that fall inside NYC. */
  inNyc: number;
  /** Distinct NYC places (clusters). */
  places: number;
  /** Distinct NYC neighborhoods. */
  neighborhoods: number;
};

export type PhotoImportResult = {
  importedAt: string;
  stats: ImportStats;
  clusters: PlaceCluster[];
  visits: Visit[];
  neighborhoods: NeighborhoodCount[];
};
