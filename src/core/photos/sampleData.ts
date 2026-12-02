import { metersToLatDegrees, metersToLngDegrees } from '../geo';
import type { PhotoLocation } from '../types';

/**
 * A fake but realistic photo library, for the simulator (which has no NYC
 * photos) and for tests. Deterministic for a given seed.
 *
 * The NYC history mirrors the spec's personal-similarity example — DUMBO,
 * Brooklyn Heights, West Village, Greenpoint — plus a few other spots, a
 * trip to Boston and an afternoon in Jersey City that must be filtered out.
 */

type Spot = {
  name: string;
  latitude: number;
  longitude: number;
  sessions: number;
  photosPerSession: [min: number, max: number];
};

const SPOTS: readonly Spot[] = [
  { name: 'DUMBO', latitude: 40.7033, longitude: -73.9881, sessions: 4, photosPerSession: [6, 18] },
  { name: 'Brooklyn Heights', latitude: 40.6965, longitude: -73.9965, sessions: 3, photosPerSession: [4, 12] },
  { name: 'West Village', latitude: 40.7358, longitude: -74.0036, sessions: 4, photosPerSession: [3, 10] },
  { name: 'Greenpoint', latitude: 40.7296, longitude: -73.9577, sessions: 3, photosPerSession: [5, 15] },
  { name: 'Central Park', latitude: 40.7794, longitude: -73.9632, sessions: 2, photosPerSession: [8, 20] },
  { name: 'Williamsburg', latitude: 40.7144, longitude: -73.9614, sessions: 2, photosPerSession: [3, 9] },
  { name: 'Lower East Side', latitude: 40.7185, longitude: -73.9883, sessions: 2, photosPerSession: [2, 6] },
  { name: 'Boston', latitude: 42.3601, longitude: -71.0589, sessions: 2, photosPerSession: [10, 25] },
  { name: 'Jersey City', latitude: 40.7163, longitude: -74.0337, sessions: 1, photosPerSession: [4, 8] },
];

/** Small, fast, seedable PRNG (mulberry32). */
function createRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type SamplePhotoLibrary = {
  photos: PhotoLocation[];
  /** Includes photos without location, like a real camera roll. */
  scannedCount: number;
};

export function generateSamplePhotoLibrary(seed = 42): SamplePhotoLibrary {
  const rand = createRandom(seed);
  const between = (min: number, max: number) => min + rand() * (max - min);
  const base = Date.UTC(2025, 2, 1, 14, 0, 0); // 1 Mar 2025, 10:00 NYC
  const photos: PhotoLocation[] = [];
  let id = 0;

  for (const spot of SPOTS) {
    for (let s = 0; s < spot.sessions; s++) {
      const dayOffset = Math.floor(between(0, 540));
      const start = base + dayOffset * 86_400_000 + Math.floor(between(0, 6)) * 3_600_000;
      const durationMs = between(45, 180) * 60_000;
      const count = Math.round(between(spot.photosPerSession[0], spot.photosPerSession[1]));
      for (let i = 0; i < count; i++) {
        const jitterM = between(0, 220);
        const angle = between(0, 2 * Math.PI);
        photos.push({
          assetId: `sample-${String(++id).padStart(4, '0')}`,
          latitude: spot.latitude + metersToLatDegrees(jitterM * Math.sin(angle)),
          longitude: spot.longitude + metersToLngDegrees(jitterM * Math.cos(angle), spot.latitude),
          timestamp: new Date(start + (durationMs * i) / Math.max(1, count - 1)).toISOString(),
        });
      }
    }
  }

  return { photos, scannedCount: photos.length * 3 + 17 };
}
