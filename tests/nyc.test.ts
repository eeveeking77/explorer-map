import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isInNyc, locateInNyc } from '../src/core/nyc/bounds';

const inside: Array<[string, number, number]> = [
  ['Empire State Building', 40.7484, -73.9857],
  ['DUMBO', 40.7033, -73.9881],
  ['Hudson River Park pier', 40.74, -74.011],
  ['Battery Park City esplanade', 40.71, -74.018],
  ['Fort Tryon Park', 40.862, -73.932],
  ['Inwood Hill Park', 40.872, -73.926],
  ['Riverdale', 40.89, -73.912],
  ['Astoria Park', 40.7794, -73.9228],
  ['Rockaway Beach', 40.583, -73.815],
  ['Staten Island Ferry terminal', 40.6437, -74.0736],
  ['Tottenville', 40.509, -74.244],
  ['City Island', 40.847, -73.787],
];

const outside: Array<[string, number, number]> = [
  ['Jersey City, Exchange Place', 40.7163, -74.0337],
  ['Hoboken', 40.744, -74.032],
  ['Edgewater, NJ', 40.82, -73.98],
  ['Fort Lee, NJ', 40.85, -73.97],
  ['Yonkers', 40.9312, -73.8988],
  ['Garden City, Long Island', 40.7268, -73.6343],
  ['Bayonne, NJ', 40.6687, -74.1143],
  ['Boston', 42.3601, -71.0589],
];

for (const [name, lat, lng] of inside) {
  test(`in NYC: ${name}`, () => {
    assert.equal(isInNyc({ latitude: lat, longitude: lng }), true);
  });
}

for (const [name, lat, lng] of outside) {
  test(`not NYC: ${name}`, () => {
    assert.equal(isInNyc({ latitude: lat, longitude: lng }), false);
  });
}

test('locateInNyc labels the nearest neighborhood', () => {
  assert.equal(locateInNyc({ latitude: 40.7298, longitude: -73.9545 })?.name, 'Greenpoint');
  assert.equal(locateInNyc({ latitude: 40.6736, longitude: -74.009 })?.borough, 'Brooklyn');
});
