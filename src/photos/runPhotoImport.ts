import { generateSamplePhotoLibrary, processPhotoLocations, type PhotoImportResult } from '@/core';

import { mediaLibrarySource } from './mediaLibrarySource';
import type { PhotoMetadataSource, ScanProgress } from './PhotoMetadataSource';

export type ImportOutcome =
  | { kind: 'denied'; canAskAgain: boolean }
  | { kind: 'cancelled' }
  | { kind: 'done'; result: PhotoImportResult; limited: boolean };

/** Permission → scan metadata → process on-device. No network involved. */
export async function runPhotoImport({
  source = mediaLibrarySource,
  onProgress,
  onProcessing,
  signal,
}: {
  source?: PhotoMetadataSource;
  onProgress?: (p: ScanProgress) => void;
  onProcessing?: () => void;
  signal?: AbortSignal;
}): Promise<ImportOutcome> {
  const permission = await source.requestPermission();
  if (!permission.granted) return { kind: 'denied', canAskAgain: permission.canAskAgain };

  const scan = await source.scan({ onProgress, signal });
  if (signal?.aborted) return { kind: 'cancelled' };

  onProcessing?.();
  // Let the UI paint the "processing" state before the synchronous work.
  await new Promise((r) => setTimeout(r, 16));
  const result = processPhotoLocations({ photos: scan.photos, scannedCount: scan.scannedCount });
  return { kind: 'done', result, limited: permission.limited };
}

/** Dev-only: the simulator has no NYC photos, so feed it a realistic fake library. */
export function runSampleImport(): ImportOutcome {
  const lib = generateSamplePhotoLibrary();
  return { kind: 'done', result: processPhotoLocations(lib), limited: false };
}
