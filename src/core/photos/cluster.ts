import { DEFAULT_PHOTO_PIPELINE_CONFIG } from '../config';
import { haversineMeters, metersToLatDegrees, metersToLngDegrees } from '../geo';
import type { LatLng, PhotoLocation, PlaceCluster } from '../types';

export type ClusterOptions = {
  radiusMeters: number;
  maxSampleAssetIds: number;
};

type WorkingCluster = {
  sumLat: number;
  sumLng: number;
  center: LatLng;
  members: PhotoLocation[];
  cellKey: string;
};

/** Stable order so the same photo library always yields the same places. */
function byTimeThenId(a: PhotoLocation, b: PhotoLocation): number {
  const ta = a.timestamp ?? '';
  const tb = b.timestamp ?? '';
  if (ta !== tb) return ta < tb ? -1 : 1;
  return a.assetId < b.assetId ? -1 : a.assetId > b.assetId ? 1 : 0;
}

/**
 * Groups photos into places using leader clustering on a spatial grid.
 *
 * Each photo joins the nearest existing place whose center is within
 * `radiusMeters`, otherwise it starts a new place. A place's center is the
 * running mean of its photos. Linear time in practice, deterministic, and
 * simple to reason about — which matters more than optimality for V0.
 */
export function clusterPhotos(
  photos: readonly PhotoLocation[],
  options: ClusterOptions = {
    radiusMeters: DEFAULT_PHOTO_PIPELINE_CONFIG.placeRadiusMeters,
    maxSampleAssetIds: DEFAULT_PHOTO_PIPELINE_CONFIG.maxSampleAssetIds,
  },
): PlaceCluster[] {
  if (photos.length === 0) return [];
  const { radiusMeters, maxSampleAssetIds } = options;

  const sorted = [...photos].sort(byTimeThenId);
  const refLat = sorted.reduce((s, p) => s + p.latitude, 0) / sorted.length;
  const cellLat = metersToLatDegrees(radiusMeters);
  const cellLng = metersToLngDegrees(radiusMeters, refLat);

  const cellOf = (p: LatLng) =>
    [Math.floor(p.latitude / cellLat), Math.floor(p.longitude / cellLng)] as const;
  const keyOf = (row: number, col: number) => `${row}:${col}`;

  const grid = new Map<string, Set<WorkingCluster>>();
  const addToGrid = (c: WorkingCluster) => {
    let bucket = grid.get(c.cellKey);
    if (!bucket) grid.set(c.cellKey, (bucket = new Set()));
    bucket.add(c);
  };

  const clusters: WorkingCluster[] = [];

  for (const photo of sorted) {
    const [row, col] = cellOf(photo);
    let best: WorkingCluster | null = null;
    let bestDist = Infinity;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const bucket = grid.get(keyOf(row + dr, col + dc));
        if (!bucket) continue;
        for (const c of bucket) {
          const d = haversineMeters(c.center, photo);
          if (d <= radiusMeters && d < bestDist) {
            best = c;
            bestDist = d;
          }
        }
      }
    }

    if (best) {
      best.members.push(photo);
      best.sumLat += photo.latitude;
      best.sumLng += photo.longitude;
      best.center = {
        latitude: best.sumLat / best.members.length,
        longitude: best.sumLng / best.members.length,
      };
      const [r, c] = cellOf(best.center);
      const newKey = keyOf(r, c);
      if (newKey !== best.cellKey) {
        grid.get(best.cellKey)?.delete(best);
        best.cellKey = newKey;
        addToGrid(best);
      }
    } else {
      const created: WorkingCluster = {
        sumLat: photo.latitude,
        sumLng: photo.longitude,
        center: { latitude: photo.latitude, longitude: photo.longitude },
        members: [photo],
        cellKey: keyOf(row, col),
      };
      clusters.push(created);
      addToGrid(created);
    }
  }

  return clusters
    .map((c, index): PlaceCluster => {
      let radius = 0;
      let firstSeen: string | undefined;
      let lastSeen: string | undefined;
      for (const m of c.members) {
        radius = Math.max(radius, haversineMeters(c.center, m));
        if (m.timestamp) {
          if (!firstSeen || m.timestamp < firstSeen) firstSeen = m.timestamp;
          if (!lastSeen || m.timestamp > lastSeen) lastSeen = m.timestamp;
        }
      }
      return {
        id: `place-${index}-${c.center.latitude.toFixed(4)}_${c.center.longitude.toFixed(4)}`,
        center: c.center,
        photoCount: c.members.length,
        radiusMeters: Math.round(radius),
        firstSeen,
        lastSeen,
        sampleAssetIds: c.members.slice(0, maxSampleAssetIds).map((m) => m.assetId),
      };
    })
    .sort((a, b) => b.photoCount - a.photoCount || (a.id < b.id ? -1 : 1));
}
