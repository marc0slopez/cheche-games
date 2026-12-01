import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { silhouettes } from '../games/argentle/silhouettes.js';

const file = process.argv[2];
if (!file) throw new Error('Uso: node tools/verify-cartography.mjs provincias.geojson');
const { features } = JSON.parse(await readFile(file, 'utf8'));
const names = new Set();
let vertices = 0;
let ringCount = 0;
for (const { properties, geometry } of features) {
  const name = properties.name === 'Ciudad de Buenos Aires'
    ? 'Ciudad Autónoma de Buenos Aires' : properties.name;
  assert(!names.has(name), name);
  names.add(name);
  assert(['Polygon', 'MultiPolygon'].includes(geometry.type), name);
  const rings = geometry.type === 'Polygon' ? geometry.coordinates : geometry.coordinates.flat();
  const points = rings.flat();
  const x = points.map(p => p[0]), y = points.map(p => p[1]);
  const left = Math.min(...x), right = Math.max(...x);
  const bottom = Math.min(...y), top = Math.max(...y);
  const aspect = Math.cos((top + bottom) * Math.PI / 360);
  const width = (right - left) * aspect, height = top - bottom;
  const scale = Math.min(300 / width, 210 / height);
  const offsetX = (320 - width * scale) / 2, offsetY = (240 - height * scale) / 2;
  const paths = silhouettes[name].match(/M[^M]+/g);
  assert.equal(paths.length, rings.length, name);
  rings.forEach((ring, index) => {
    assert(paths[index].trimEnd().endsWith('Z'), name);
    const coords = [...paths[index].matchAll(/[ML]([\d.]+),([\d.]+)/g)];
    assert.equal(coords.length, ring.length, name);
    ring.forEach(([longitude, latitude], i) => {
      assert(Math.abs(Number(coords[i][1]) - (offsetX + (longitude - left) * aspect * scale)) <= 0.050001, name);
      assert(Math.abs(Number(coords[i][2]) - (offsetY + (top - latitude) * scale)) <= 0.050001, name);
    });
    ringCount++;
    vertices += ring.length;
  });
}
assert.deepEqual([...names].sort(), Object.keys(silhouettes).sort());
console.log(`${names.size} jurisdicciones, ${ringCount} anillos y ${vertices} vértices coinciden con el GeoJSON.`);
