import { DEFAULT_PHOTO_PIPELINE_CONFIG, type PhotoPipelineConfig } from '../config';
import { isUsableCoordinate } from '../geo';
import { locateInNyc } from '../nyc/bounds';
import { nearestNeighborhood } from '../nyc/neighborhoods';
import type { NeighborhoodCount, PhotoImportResult, PhotoLocation } from '../types';
import { clusterPhotos } from './cluster';
import { detectPhotoVisits } from './visits';

export type ProcessPhotosInput = {
  /** Geotagged photos from the device. */
  photos: readonly PhotoLocation[];
  /** Every photo looked at, with or without location — for the import summary. */
  scannedCount: number;
  now?: Date;
};

/**
 * Photo metadata → NYC places, visits and neighborhoods.
 *
 * Runs entirely on-device. Nothing here touches the network.
 */
export function processPhotoLocations(
  { photos, scannedCount, now = new Date() }: ProcessPhotosInput,
  config: PhotoPipelineConfig = DEFAULT_PHOTO_PIPELINE_CONFIG,
): PhotoImportResult {
  const usable = photos.filter((p) => isUsableCoordinate(p.latitude, p.longitude));

  const nycPhotos: PhotoLocation[] = [];
  const counts = new Map<string, NeighborhoodCount>();
  for (const p of usable) {
    const hood = locateInNyc(p, config.nycMaxNeighborhoodDistanceMeters);
    if (!hood) continue;
    nycPhotos.push(p);
    const entry = counts.get(hood.name);
    if (entry) entry.photoCount += 1;
    else counts.set(hood.name, { name: hood.name, borough: hood.borough, photoCount: 1 });
  }

  const labelFor = (lat: number, lng: number) =>
    nearestNeighborhood({ latitude: lat, longitude: lng }, config.nycMaxNeighborhoodDistanceMeters)
      ?.neighborhood.name;

  const clusters = clusterPhotos(nycPhotos, {
    radiusMeters: config.placeRadiusMeters,
    maxSampleAssetIds: config.maxSampleAssetIds,
  }).map((c) => ({ ...c, neighborhood: labelFor(c.center.latitude, c.center.longitude) }));

  const visits = detectPhotoVisits(nycPhotos, config.visit).map((v) => ({
    ...v,
    neighborhood: labelFor(v.latitude, v.longitude),
  }));

  const neighborhoods = [...counts.values()].sort(
    (a, b) => b.photoCount - a.photoCount || a.name.localeCompare(b.name),
  );

  return {
    importedAt: now.toISOString(),
    stats: {
      scanned: Math.max(scannedCount, photos.length),
      withLocation: usable.length,
      inNyc: nycPhotos.length,
      places: clusters.length,
      neighborhoods: neighborhoods.length,
    },
    clusters,
    visits,
    neighborhoods,
  };
}
