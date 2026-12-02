import type { LatLng, PlaceCluster } from '../types';

/**
 * Provider-neutral things the map can draw. The map layer turns these into
 * MapKit / Google Maps overlays; nothing else in the app knows which SDK
 * is underneath.
 */

export type MapArea = {
  id: string;
  center: LatLng;
  radiusMeters: number;
  kind: 'visited';
};

export type MapPlaceKind = 'visited' | 'recommended';

export type MapPlace = {
  id: string;
  coordinate: LatLng;
  title: string;
  subtitle?: string;
  kind: MapPlaceKind;
};

export type MapRegion = LatLng & {
  latitudeDelta: number;
  longitudeDelta: number;
};

const MIN_AREA_RADIUS_M = 250;

/** Each place becomes a soft "explored" circle on the map. */
export function toVisitedAreas(clusters: readonly PlaceCluster[]): MapArea[] {
  return clusters.map((c) => ({
    id: `area-${c.id}`,
    center: c.center,
    radiusMeters: Math.max(MIN_AREA_RADIUS_M, c.radiusMeters + 100),
    kind: 'visited',
  }));
}

function formatMonth(iso?: string): string | undefined {
  if (!iso) return undefined;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return undefined;
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'America/New_York' });
}

export function describeCluster(c: PlaceCluster): string {
  const photos = `${c.photoCount} photo${c.photoCount === 1 ? '' : 's'}`;
  const first = formatMonth(c.firstSeen);
  const last = formatMonth(c.lastSeen);
  if (!first) return photos;
  return first === last || !last ? `${photos} · ${first}` : `${photos} · ${first} – ${last}`;
}

/** The biggest places become tappable markers. */
export function toVisitedPlaces(
  clusters: readonly PlaceCluster[],
  { limit = 60, minPhotos = 1 }: { limit?: number; minPhotos?: number } = {},
): MapPlace[] {
  return [...clusters]
    .filter((c) => c.photoCount >= minPhotos)
    .sort((a, b) => b.photoCount - a.photoCount)
    .slice(0, limit)
    .map((c) => ({
      id: c.id,
      coordinate: c.center,
      title: c.neighborhood ?? 'Visited place',
      subtitle: describeCluster(c),
      kind: 'visited',
    }));
}

/** A viewport that fits every point, with some breathing room. */
export function regionForPoints(
  points: readonly LatLng[],
  { padding = 1.4, minDelta = 0.02 }: { padding?: number; minDelta?: number } = {},
): MapRegion | null {
  if (points.length === 0) return null;
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;
  for (const p of points) {
    minLat = Math.min(minLat, p.latitude);
    maxLat = Math.max(maxLat, p.latitude);
    minLng = Math.min(minLng, p.longitude);
    maxLng = Math.max(maxLng, p.longitude);
  }
  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max(minDelta, (maxLat - minLat) * padding),
    longitudeDelta: Math.max(minDelta, (maxLng - minLng) * padding),
  };
}
