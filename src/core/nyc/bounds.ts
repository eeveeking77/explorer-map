import { DEFAULT_PHOTO_PIPELINE_CONFIG } from '../config';
import type { LatLng } from '../types';
import { type Neighborhood, nearestNeighborhood } from './neighborhoods';

/** Bounding box of the five boroughs. Includes slivers of NJ and Long Island. */
export const NYC_BBOX = {
  minLat: 40.4774,
  maxLat: 40.9176,
  minLng: -74.2591,
  maxLng: -73.7004,
} as const;

/** Default map viewport: most of the five boroughs. */
export const NYC_DEFAULT_REGION = {
  latitude: 40.7128,
  longitude: -73.97,
  latitudeDelta: 0.32,
  longitudeDelta: 0.28,
} as const;

/**
 * A rough line down the middle of the Hudson, south to north. Points west of
 * it (between its end latitudes) are New Jersey: Jersey City, Hoboken,
 * Edgewater, Fort Lee.
 */
const HUDSON_LINE: readonly LatLng[] = [
  { latitude: 40.69, longitude: -74.025 },
  { latitude: 40.76, longitude: -74.012 },
  { latitude: 40.8, longitude: -73.975 },
  { latitude: 40.85, longitude: -73.948 },
  { latitude: 40.88, longitude: -73.925 },
  { latitude: 40.92, longitude: -73.91 },
];

export function isInBoundingBox(p: LatLng): boolean {
  return (
    p.latitude >= NYC_BBOX.minLat &&
    p.latitude <= NYC_BBOX.maxLat &&
    p.longitude >= NYC_BBOX.minLng &&
    p.longitude <= NYC_BBOX.maxLng
  );
}

export function isWestOfHudson(p: LatLng): boolean {
  const first = HUDSON_LINE[0];
  const last = HUDSON_LINE[HUDSON_LINE.length - 1];
  if (p.latitude < first.latitude || p.latitude > last.latitude) return false;
  for (let i = 0; i < HUDSON_LINE.length - 1; i++) {
    const a = HUDSON_LINE[i];
    const b = HUDSON_LINE[i + 1];
    if (p.latitude >= a.latitude && p.latitude <= b.latitude) {
      const t = (p.latitude - a.latitude) / (b.latitude - a.latitude);
      const lineLng = a.longitude + t * (b.longitude - a.longitude);
      return p.longitude < lineLng;
    }
  }
  return false;
}

/**
 * Returns the NYC neighborhood a point belongs to, or null if the point is
 * outside NYC. Approximate by design (see neighborhoods.ts).
 */
export function locateInNyc(
  p: LatLng,
  maxNeighborhoodDistanceMeters = DEFAULT_PHOTO_PIPELINE_CONFIG.nycMaxNeighborhoodDistanceMeters,
): Neighborhood | null {
  if (!isInBoundingBox(p) || isWestOfHudson(p)) return null;
  return nearestNeighborhood(p, maxNeighborhoodDistanceMeters)?.neighborhood ?? null;
}

export function isInNyc(p: LatLng): boolean {
  return locateInNyc(p) !== null;
}
