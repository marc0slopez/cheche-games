import { silhouettes } from '../argentle/silhouettes.js';

const names = Object.keys(silhouettes).sort((a, b) => a.localeCompare(b, 'es'));
export const targetFor = (seed) =>
  names[(((seed * 7) % names.length) + names.length) % names.length];
export const fresh = () => ({ strokes: [], finished: false });
const validPoint = (p) =>
  Array.isArray(p) && p.length === 2 && p.every((n) => Number.isFinite(n) && n >= 0 && n <= 300);
export function restore(saved) {
  if (!Array.isArray(saved?.strokes)) return fresh();
  const strokes = saved.strokes
    .slice(0, 24)
    .filter((s) => Array.isArray(s) && s.length >= 3 && s.length <= 2500 && s.every(validPoint));
  return { strokes, finished: saved.finished === true && drawable(strokes) };
}
export function reference(name) {
  return silhouettes[name]
    .split('M')
    .slice(1)
    .map((ring) =>
      Array.from(ring.matchAll(/([\d.]+),([\d.]+)/g), (m) => [Number(m[1]), Number(m[2])]),
    );
}
export function path(rings) {
  return rings
    .map((ring) => (ring.length ? 'M' + ring.map((p) => p.join(',')).join('L') + 'Z' : ''))
    .join(' ');
}
function bounds(rings) {
  let xmin = Infinity,
    ymin = Infinity,
    xmax = -Infinity,
    ymax = -Infinity;
  for (const ring of rings)
    for (const [x, y] of ring) {
      xmin = Math.min(x, xmin);
      xmax = Math.max(x, xmax);
      ymin = Math.min(y, ymin);
      ymax = Math.max(y, ymax);
    }
  return { xmin, ymin, width: xmax - xmin, height: ymax - ymin };
}
export function normalized(rings, size = 100) {
  const b = bounds(rings),
    span = Math.max(b.width, b.height);
  if (!Number.isFinite(span) || span <= 0) return [];
  const scale = size / span,
    dx = (size - b.width * scale) / 2,
    dy = (size - b.height * scale) / 2;
  return rings.map((ring) =>
    ring.map(([x, y]) => [(x - b.xmin) * scale + dx, (y - b.ymin) * scale + dy]),
  );
}
// Scan pixel centers using the even–odd rule across all rings, including holes and islands.
function mask(rings, size) {
  const pixels = new Uint8Array(size * size);
  for (let row = 0; row < size; row++) {
    const y = row + 0.5,
      crossings = [];
    for (const ring of rings)
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [ax, ay] = ring[j],
          [bx, by] = ring[i];
        if (ay > y !== by > y) crossings.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
      }
    crossings.sort((a, b) => a - b);
    for (let k = 0; k + 1 < crossings.length; k += 2) {
      const first = Math.max(0, Math.ceil(crossings[k] - 0.5)),
        last = Math.min(size, Math.ceil(crossings[k + 1] - 0.5));
      pixels.fill(1, row * size + first, row * size + last);
    }
  }
  return pixels;
}
export function drawable(rings) {
  const b = bounds(rings);
  if (b.width < 5 || b.height < 5 || !rings.some((r) => r.length >= 3)) return false;
  const size = 32;
  return mask(normalized(rings, size), size).reduce((a, b) => a + b, 0) >= 12;
}
export function compare(drawn, actual, size = 100) {
  const a = mask(normalized(drawn, size), size),
    b = mask(normalized(actual, size), size);
  let intersection = 0,
    union = 0;
  for (let i = 0; i < a.length; i++) {
    intersection += a[i] & b[i];
    union += a[i] | b[i];
  }
  return union ? Math.round((100 * intersection) / union) : 0;
}
