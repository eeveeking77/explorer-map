import { DEFAULT_PHOTO_PIPELINE_CONFIG } from '../config';
import { haversineMeters } from '../geo';
import type { LatLng, PhotoLocation, Visit, VisitEvidence } from '../types';

export type VisitDetectionOptions = {
  maxRadiusMeters: number;
  maxGapMinutes: number;
};

type TimedPhoto = PhotoLocation & { t: number };

/** One photo as raw evidence. Photos with a timestamp are more useful. */
export function photoToEvidence(photo: PhotoLocation): VisitEvidence {
  return {
    source: 'photo',
    timestamp: photo.timestamp,
    latitude: photo.latitude,
    longitude: photo.longitude,
    confidence: photo.timestamp ? 0.6 : 0.4,
  };
}

/**
 * Confidence that a burst of photos represents a real visit.
 *
 * More photos and a longer stay raise it; a wide spread lowers it (the user
 * was probably moving through, not staying). A single photo lands around 0.3.
 */
export function visitConfidence(
  photoCount: number,
  durationMinutes: number,
  meanSpreadMeters: number,
): number {
  const countScore = Math.min(1, photoCount / 8);
  const durationScore = photoCount > 1 ? Math.min(1, durationMinutes / 20) : 0;
  const spreadFactor = meanSpreadMeters > 300 ? 0.8 : 1;
  const raw = (0.25 + 0.5 * countScore + 0.25 * durationScore) * spreadFactor;
  return Math.round(Math.min(1, Math.max(0, raw)) * 100) / 100;
}

function buildVisit(points: TimedPhoto[]): Visit {
  let lat = 0;
  let lng = 0;
  for (const p of points) {
    lat += p.latitude;
    lng += p.longitude;
  }
  const center: LatLng = { latitude: lat / points.length, longitude: lng / points.length };
  const spread = points.reduce((s, p) => s + haversineMeters(center, p), 0) / points.length;
  const start = points[0].t;
  const end = points[points.length - 1].t;
  return {
    id: `pv-${start.toString(36)}-${Math.round(center.latitude * 1e4)}-${Math.round(
      Math.abs(center.longitude) * 1e4,
    )}`,
    latitude: center.latitude,
    longitude: center.longitude,
    startTime: new Date(start).toISOString(),
    endTime: new Date(end).toISOString(),
    photoCount: points.length,
    source: 'photo',
    confidence: visitConfidence(points.length, (end - start) / 60_000, spread),
  };
}

/**
 * Turns timestamped photos into approximate visits.
 *
 * Photos are walked in time order. A visit continues while each new photo
 * is within `maxRadiusMeters` of the visit's running center and within
 * `maxGapMinutes` of the previous photo; otherwise a new visit starts.
 * Photos without a timestamp can't be placed in time and are skipped
 * (they still count toward places).
 */
export function detectPhotoVisits(
  photos: readonly PhotoLocation[],
  options: VisitDetectionOptions = DEFAULT_PHOTO_PIPELINE_CONFIG.visit,
): Visit[] {
  const timed: TimedPhoto[] = [];
  for (const p of photos) {
    if (!p.timestamp) continue;
    const t = Date.parse(p.timestamp);
    if (Number.isFinite(t)) timed.push({ ...p, t });
  }
  timed.sort((a, b) => a.t - b.t || (a.assetId < b.assetId ? -1 : 1));

  const maxGapMs = options.maxGapMinutes * 60_000;
  const visits: Visit[] = [];
  let current: TimedPhoto[] = [];
  let sumLat = 0;
  let sumLng = 0;

  for (const p of timed) {
    if (current.length > 0) {
      const center = { latitude: sumLat / current.length, longitude: sumLng / current.length };
      const last = current[current.length - 1];
      const sameVisit =
        p.t - last.t <= maxGapMs && haversineMeters(center, p) <= options.maxRadiusMeters;
      if (!sameVisit) {
        visits.push(buildVisit(current));
        current = [];
        sumLat = 0;
        sumLng = 0;
      }
    }
    current.push(p);
    sumLat += p.latitude;
    sumLng += p.longitude;
  }
  if (current.length > 0) visits.push(buildVisit(current));

  return visits;
}
