import assert from 'node:assert/strict';
import { test } from 'node:test';

import { haversineMeters, metersToLatDegrees } from '../src/core/geo';
import { clusterPhotos } from '../src/core/photos/cluster';
import type { PhotoLocation } from '../src/core/types';

function burst(prefix: string, lat: number, lng: number, n: number, spreadM = 60): PhotoLocation[] {
  return Array.from({ length: n }, (_, i) => ({
    assetId: `${prefix}-${i}`,
    latitude: lat + metersToLatDegrees(((i % 5) - 2) * (spreadM / 2)),
    longitude: lng,
    timestamp: new Date(Date.UTC(2025, 5, 1, 15, i)).toISOString(),
  }));
}

test('nearby photos form one place; distant groups form separate places', () => {
  const photos = [...burst('dumbo', 40.7033, -73.9881, 12), ...burst('gp', 40.73, -73.954, 5)];
  const clusters = clusterPhotos(photos);
  assert.equal(clusters.length, 2);
  assert.equal(clusters[0].photoCount, 12, 'sorted by size, largest first');
  assert.equal(clusters[1].photoCount, 5);
  assert.ok(clusters[0].radiusMeters <= 200);
  assert.equal(clusters[0].sampleAssetIds.length, 3);
});

test('every photo ends up within the radius of its place', () => {
  const photos = [
    ...burst('a', 40.7, -73.99, 30, 300),
    ...burst('b', 40.71, -73.99, 30, 300),
  ];
  const clusters = clusterPhotos(photos, { radiusMeters: 200, maxSampleAssetIds: 3 });
  const total = clusters.reduce((s, c) => s + c.photoCount, 0);
  assert.equal(total, photos.length);
  for (const c of clusters) assert.ok(c.radiusMeters <= 260, `radius ${c.radiusMeters}`);
});

test('result does not depend on input order', () => {
  const photos = [...burst('a', 40.7, -73.99, 20, 400), ...burst('b', 40.705, -73.985, 20, 400)];
  const forward = clusterPhotos(photos);
  const reversed = clusterPhotos([...photos].reverse());
  assert.deepEqual(forward, reversed);
});

test('first/last seen come from timestamps', () => {
  const [c] = clusterPhotos(burst('x', 40.7, -73.99, 4));
  assert.equal(c.firstSeen, '2025-06-01T15:00:00.000Z');
  assert.equal(c.lastSeen, '2025-06-01T15:03:00.000Z');
  assert.ok(haversineMeters(c.center, { latitude: 40.7, longitude: -73.99 }) < 50);
});

test('empty input', () => {
  assert.deepEqual(clusterPhotos([]), []);
});
