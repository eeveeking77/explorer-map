/**
 * Tunable parameters for the photo pipeline. Kept in one place so they can
 * be adjusted (or loaded remotely) without touching algorithm code.
 */
export type PhotoPipelineConfig = {
  /** Photos within this distance of a place's center join that place. */
  placeRadiusMeters: number;
  /** Max photo-ids kept per place for thumbnails. */
  maxSampleAssetIds: number;
  visit: {
    /** A visit ends when a photo is farther than this from the visit's center. */
    maxRadiusMeters: number;
    /** A visit ends when there's a gap longer than this between photos. */
    maxGapMinutes: number;
  };
  /** A point counts as NYC only if a known neighborhood center is this close. */
  nycMaxNeighborhoodDistanceMeters: number;
};

export const DEFAULT_PHOTO_PIPELINE_CONFIG: PhotoPipelineConfig = {
  placeRadiusMeters: 200,
  maxSampleAssetIds: 3,
  visit: {
    maxRadiusMeters: 500,
    maxGapMinutes: 90,
  },
  nycMaxNeighborhoodDistanceMeters: 2000,
};
