import assert from 'node:assert/strict';
import { test } from 'node:test';

import { centroid, haversineMeters, isUsableCoordinate } from '../src/core/geo';

test('haversine: one degree of latitude is ~111 km', () => {
  const d = haversineMeters({ latitude: 40, longitude: -74 }, { latitude: 41, longitude: -74 });
  assert.ok(Math.abs(d - 111_195) < 200, `got ${d}`);
});

test('haversine: Empire State Building to Times Square is ~1.1 km', () => {
  const d = haversineMeters(
    { latitude: 40.7484, longitude: -73.9857 },
    { latitude: 40.758, longitude: -73.9855 },
  );
  assert.ok(d > 1000 && d < 1150, `got ${d}`);
});

test('centroid averages points', () => {
  const c = centroid([
    { latitude: 40, longitude: -74 },
    { latitude: 42, longitude: -72 },
  ]);
  assert.deepEqual(c, { latitude: 41, longitude: -73 });
});

test('isUsableCoordinate rejects junk and null island', () => {
  assert.equal(isUsableCoordinate(40.7, -73.9), true);
  assert.equal(isUsableCoordinate(0, 0), false);
  assert.equal(isUsableCoordinate(NaN, -73.9), false);
  assert.equal(isUsableCoordinate(91, 0), false);
  assert.equal(isUsableCoordinate('40.7', -73.9), false);
  assert.equal(isUsableCoordinate(undefined, undefined), false);
});
