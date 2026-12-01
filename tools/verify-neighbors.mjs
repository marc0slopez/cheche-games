import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {neighbors} from '../games/argentle/neighbors.js';

const source = JSON.parse(await readFile(process.argv[2],'utf8'));
const borders = new Map();
for (const {properties,geometry} of source.features) {
  const name = properties.name === 'Ciudad de Buenos Aires' ? 'Ciudad Autónoma de Buenos Aires' : properties.name;
  const rings = geometry.type === 'Polygon' ? geometry.coordinates : geometry.coordinates.flat();
  const segments = new Set();
  for (const ring of rings) {
    for (let i=1;i<ring.length;i++) {
      const ends = [ring[i-1].join(','),ring[i].join(',')].sort();
      if (ends[0] !== ends[1]) segments.add(ends.join('|'));
    }
  }
  borders.set(name,segments);
}
assert.deepEqual([...borders.keys()].sort(),Object.keys(neighbors).sort());
let directed = 0;
for (const [name,segments] of borders) {
  const matches = [...borders].filter(([other,edges])=>other!==name && [...edges].some(edge=>segments.has(edge))).map(([other])=>other);
  assert.deepEqual(matches.sort(),[...neighbors[name]].sort(),name);
  directed += matches.length;
}
console.log(borders.size+' jurisdicciones y '+directed/2+' límites compartidos verificados por segmentos.');
