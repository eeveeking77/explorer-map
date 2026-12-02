import assert from 'node:assert/strict';
import { test } from 'node:test';

import { metersToLatDegrees } from '../src/core/geo';
import { detectPhotoVisits, photoToEvidence, visitConfidence } from '../src/core/photos/visits';
import type { PhotoLocation } from '../src/core/types';

const at = (h: number, m: number) => new Date(Date.UTC(2025, 6, 12, h, m)).toISOString();

test('spec example: 15 photos within 500 m over ~3 h → one visit', () => {
  // 11:30 AM – 2:42 PM New York time (UTC-4 in July).
  const photos: PhotoLocation[] = Array.from({ length: 15 }, (_, i) => ({
    assetId: `gp-${i}`,
    latitude: 40.73 + metersToLatDegrees((i % 7) * 50 - 150),
    longitude: -73.954,
    timestamp: new Date(Date.UTC(2025, 6, 12, 15, 30) + i * (192 / 14) * 60_000).toISOString(),
  }));
  const visits = detectPhotoVisits(photos);
  assert.equal(visits.length, 1);
  const [v] = visits;
  assert.equal(v.photoCount, 15);
  assert.equal(v.source, 'photo');
  assert.equal(v.startTime, '2025-07-12T15:30:00.000Z');
  assert.equal(v.endTime, '2025-07-12T18:42:00.000Z');
  assert.ok(v.confidence >= 0.9, `confidence ${v.confidence}`);
});

test('a long gap splits visits', () => {
  const photos: PhotoLocation[] = [
    { assetId: 'a', latitude: 40.7, longitude: -73.99, timestamp: at(14, 0) },
    { assetId: 'b', latitude: 40.7, longitude: -73.99, timestamp: at(14, 30) },
    { assetId: 'c', latitude: 40.7, longitude: -73.99, timestamp: at(17, 0) },
  ];
  assert.equal(detectPhotoVisits(photos).length, 2);
});

test('moving far away splits visits', () => {
  const photos: PhotoLocation[] = [
    { assetId: 'a', latitude: 40.7, longitude: -73.99, timestamp: at(14, 0) },
    { assetId: 'b', latitude: 40.7, longitude: -73.99, timestamp: at(14, 10) },
    { assetId: 'c', latitude: 40.72, longitude: -73.99, timestamp: at(14, 20) },
  ];
  const visits = detectPhotoVisits(photos);
  assert.equal(visits.length, 2);
  assert.deepEqual(visits.map((v) => v.photoCount), [2, 1]);
});

test('photos without timestamps are skipped and input order does not matter', () => {
  const photos: PhotoLocation[] = [
    { assetId: 'c', latitude: 40.7, longitude: -73.99, timestamp: at(14, 20) },
    { assetId: 'x', latitude: 40.7, longitude: -73.99 },
    { assetId: 'a', latitude: 40.7, longitude: -73.99, timestamp: at(14, 0) },
    { assetId: 'bad', latitude: 40.7, longitude: -73.99, timestamp: 'not a date' },
  ];
  const visits = detectPhotoVisits(photos);
  assert.equal(visits.length, 1);
  assert.equal(visits[0].photoCount, 2);
  assert.equal(visits[0].startTime, '2025-07-12T14:00:00.000Z');
});

test('confidence: one photo is low, a long well-documented stay is high', () => {
  assert.ok(visitConfidence(1, 0, 0) < 0.35);
  assert.ok(visitConfidence(10, 60, 80) >= 0.95);
  assert.ok(visitConfidence(10, 60, 400) < visitConfidence(10, 60, 80), 'spread lowers confidence');
});

test('photoToEvidence', () => {
  const e = photoToEvidence({ assetId: 'a', latitude: 1, longitude: 2, timestamp: at(1, 0) });
  assert.equal(e.source, 'photo');
  assert.equal(e.confidence, 0.6);
  assert.equal(photoToEvidence({ assetId: 'b', latitude: 1, longitude: 2 }).confidence, 0.4);
});
