import assert from 'node:assert/strict';
import { test } from 'node:test';

import { regionForPoints, toVisitedAreas, toVisitedPlaces } from '../src/core/map/viewModels';
import { processPhotoLocations } from '../src/core/photos/pipeline';
import { generateSamplePhotoLibrary } from '../src/core/photos/sampleData';

const now = new Date('2026-12-01T12:00:00Z');

test('sample library: NYC history is kept, Boston and Jersey City are dropped', () => {
  const { photos, scannedCount } = generateSamplePhotoLibrary();
  const result = processPhotoLocations({ photos, scannedCount, now });
  const { stats } = result;

  assert.equal(stats.scanned, scannedCount);
  assert.equal(stats.withLocation, photos.length);
  assert.ok(stats.inNyc < stats.withLocation, 'non-NYC photos removed');
  assert.ok(stats.inNyc > 100, `inNyc ${stats.inNyc}`);
  assert.equal(stats.places, result.clusters.length);
  assert.equal(stats.neighborhoods, result.neighborhoods.length);

  const names = result.neighborhoods.map((n) => n.name);
  for (const expected of ['DUMBO', 'Brooklyn Heights', 'West Village', 'Greenpoint']) {
    assert.ok(names.includes(expected), `missing ${expected} in ${names.join(', ')}`);
  }
  assert.ok(!names.some((n) => /jersey|boston/i.test(n)));

  // Every sample session should become (roughly) one visit.
  assert.ok(result.visits.length >= 18 && result.visits.length <= 26, `${result.visits.length} visits`);
  assert.ok(result.visits.every((v) => v.neighborhood), 'visits are labeled');
  assert.ok(result.clusters.every((c) => c.neighborhood), 'places are labeled');
  assert.equal(result.importedAt, now.toISOString());
});

test('pipeline is deterministic', () => {
  const lib = generateSamplePhotoLibrary(7);
  const a = processPhotoLocations({ ...lib, now });
  const b = processPhotoLocations({ ...lib, now });
  assert.deepEqual(a, b);
});

test('junk coordinates are ignored', () => {
  const result = processPhotoLocations({
    photos: [
      { assetId: 'zero', latitude: 0, longitude: 0 },
      { assetId: 'nan', latitude: NaN, longitude: -73.9 },
      { assetId: 'ok', latitude: 40.7033, longitude: -73.9881, timestamp: now.toISOString() },
    ],
    scannedCount: 10,
    now,
  });
  assert.equal(result.stats.withLocation, 1);
  assert.equal(result.stats.inNyc, 1);
  assert.equal(result.stats.places, 1);
});

test('map view models', () => {
  const lib = generateSamplePhotoLibrary();
  const { clusters } = processPhotoLocations({ ...lib, now });

  const areas = toVisitedAreas(clusters);
  assert.equal(areas.length, clusters.length);
  assert.ok(areas.every((a) => a.radiusMeters >= 250));

  const places = toVisitedPlaces(clusters, { limit: 5 });
  assert.equal(places.length, 5);
  assert.match(places[0].subtitle ?? '', /\d+ photos/);

  const region = regionForPoints(clusters.map((c) => c.center));
  assert.ok(region);
  for (const c of clusters) {
    assert.ok(Math.abs(c.center.latitude - region.latitude) <= region.latitudeDelta / 2);
    assert.ok(Math.abs(c.center.longitude - region.longitude) <= region.longitudeDelta / 2);
  }
  assert.equal(regionForPoints([]), null);
});
