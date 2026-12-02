import type { PhotoLocation } from '@/core';

export type PhotoPermission = {
  granted: boolean;
  /** iOS "Selected Photos" — we can only see what the user picked. */
  limited: boolean;
  canAskAgain: boolean;
};

export type ScanProgress = {
  scanned: number;
  total: number;
  withLocation: number;
};

export type ScanResult = {
  photos: PhotoLocation[];
  scannedCount: number;
};

/**
 * Where photo metadata comes from. The app only ever sees normalized
 * `PhotoLocation`s — never pixels, never file URIs.
 *
 * The current implementation wraps expo-media-library (PhotoKit on iOS,
 * MediaStore on Android). If metadata scanning ever needs to be faster, a
 * custom native module can implement this same interface.
 */
export interface PhotoMetadataSource {
  requestPermission(): Promise<PhotoPermission>;
  scan(options: { onProgress?: (p: ScanProgress) => void; signal?: AbortSignal }): Promise<ScanResult>;
}
