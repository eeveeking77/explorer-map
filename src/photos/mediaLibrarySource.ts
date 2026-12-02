import * as MediaLibrary from 'expo-media-library';

import { isUsableCoordinate, type PhotoLocation } from '@/core';

import type { PhotoMetadataSource, ScanResult } from './PhotoMetadataSource';

const PAGE_SIZE = 200;
/** getAssetInfoAsync calls in flight at once. Higher is faster but heavier. */
const CONCURRENCY = 12;

function toIso(creationTime: number | undefined): string | undefined {
  if (!creationTime || !Number.isFinite(creationTime)) return undefined;
  return new Date(creationTime).toISOString();
}

async function readLocation(asset: MediaLibrary.Asset): Promise<PhotoLocation | null> {
  try {
    // Never download iCloud originals just to read metadata.
    const info = await MediaLibrary.getAssetInfoAsync(asset, { shouldDownloadFromNetwork: false });
    const lat = Number(info.location?.latitude);
    const lng = Number(info.location?.longitude);
    if (!isUsableCoordinate(lat, lng)) return null;
    return { assetId: asset.id, latitude: lat, longitude: lng, timestamp: toIso(asset.creationTime) };
  } catch {
    return null;
  }
}

export const mediaLibrarySource: PhotoMetadataSource = {
  async requestPermission() {
    // writeOnly=false, photos only — we never ask for video or audio.
    const res = await MediaLibrary.requestPermissionsAsync(false, ['photo']);
    return {
      granted: res.granted,
      limited: res.accessPrivileges === 'limited',
      canAskAgain: res.canAskAgain,
    };
  },

  async scan({ onProgress, signal }): Promise<ScanResult> {
    const photos: PhotoLocation[] = [];
    let scanned = 0;
    let after: string | undefined;
    let hasNextPage = true;

    while (hasNextPage && !signal?.aborted) {
      const page = await MediaLibrary.getAssetsAsync({
        first: PAGE_SIZE,
        after,
        mediaType: MediaLibrary.MediaType.photo,
        sortBy: [[MediaLibrary.SortBy.creationTime, false]],
      });

      for (let i = 0; i < page.assets.length && !signal?.aborted; i += CONCURRENCY) {
        const chunk = page.assets.slice(i, i + CONCURRENCY);
        const results = await Promise.all(chunk.map(readLocation));
        for (const r of results) if (r) photos.push(r);
        scanned += chunk.length;
        onProgress?.({ scanned, total: page.totalCount, withLocation: photos.length });
      }

      after = page.endCursor;
      hasNextPage = page.hasNextPage;
    }

    return { photos, scannedCount: scanned };
  },
};
