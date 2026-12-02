import type { LatLng } from './types';

const EARTH_RADIUS_M = 6_371_008.8;
export const METERS_PER_DEGREE_LAT = 111_320;

const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance in meters. */
export function haversineMeters(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(s)));
}

export function metersToLatDegrees(meters: number): number {
  return meters / METERS_PER_DEGREE_LAT;
}

export function metersToLngDegrees(meters: number, atLatitude: number): number {
  return meters / (METERS_PER_DEGREE_LAT * Math.max(0.01, Math.cos(toRad(atLatitude))));
}

export function centroid(points: readonly LatLng[]): LatLng {
  if (points.length === 0) throw new Error('centroid() needs at least one point');
  let lat = 0;
  let lng = 0;
  for (const p of points) {
    lat += p.latitude;
    lng += p.longitude;
  }
  return { latitude: lat / points.length, longitude: lng / points.length };
}

/**
 * True when a lat/lng pair is real: finite, in range, and not "null island"
 * (0,0), which some cameras write when they have no fix.
 */
export function isUsableCoordinate(latitude: unknown, longitude: unknown): boolean {
  if (typeof latitude !== 'number' || typeof longitude !== 'number') return false;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return false;
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return false;
  if (Math.abs(latitude) < 1e-6 && Math.abs(longitude) < 1e-6) return false;
  return true;
}
