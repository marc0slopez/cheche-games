import test from 'node:test';
import assert from 'node:assert/strict';
import * as angle from '../games/angulito/engine.js';
import * as draw from '../games/dibujarg/engine.js';
import { silhouettes } from '../games/argentle/silhouettes.js';

test('359 unique nondegenerate angles; both orientations of the sector', () => {
  const targets = new Set(Array.from({ length: 359 }, (_, i) => angle.targetFor(i)));
  assert.equal(targets.size, 359);
  assert(targets.has(1) && targets.has(359));
  assert.match(angle.sector(270, 30), /A 50 50 0 1 0/);
  assert.match(angle.sector(90, 30), /A 50 50 0 0 0/);
  assert.deepEqual(angle.point(0, 100), [250, 150]);
});
test('invalids, boundaries, repeats and four attempts', () => {
  let state = angle.fresh();
  for (const guess of ['', ' ', '2.5', 360, -1, '30e1', true, null]) {
    assert.equal(angle.attempt(state, guess, 27).state, state);
  }
  for (const guess of [0, 26, 28, 359]) state = angle.attempt(state, guess, 27).state;
  assert.equal(angle.ending(state.guesses, 27), 'lost');
  assert.equal(angle.attempt(state, 27, 27).state, state);
  for (const target of [1, 175, 359]) {
    const won = angle.attempt(angle.fresh(), target, target).state;
    assert.equal(angle.ending(won.guesses, target), 'won');
    assert.equal(angle.attempt(won, target, target).state, won);
  }
  const restored = angle.restore({ guesses: [1, 1, -5, 2] }, 1);
  assert.deepEqual(restored.guesses, [1, 2]);
});
const square = [
  [
    [0, 0],
    [100, 0],
    [100, 100],
    [0, 100],
  ],
];
const triangle = [
  [
    [0, 0],
    [100, 0],
    [0, 100],
  ],
];
test('pixel overlap preserves aspect, orientation, holes and islands', () => {
  assert.equal(draw.compare(square, square), 100);
  assert.equal(draw.compare(square, triangle), 50);
  const translated = triangle.map((r) => r.map(([x, y]) => [20 + 0.5 * x, 18 + 0.5 * y]));
  assert.equal(draw.compare(triangle, translated), 100);
  assert.equal(
    draw.compare(
      triangle,
      triangle.map((r) => r.map(([x, y]) => [100 - x, 100 - y])),
    ),
    0,
  );
  const hole = [
    ...square,
    [
      [25, 25],
      [75, 25],
      [75, 75],
      [25, 75],
    ],
  ];
  assert.equal(draw.compare(hole, square), 75);
  assert.equal(
    draw.drawable([
      [
        [0, 0],
        [50, 50],
        [100, 100],
      ],
    ]),
    false,
  );
  assert.equal(draw.drawable([]), false);
  assert.equal(draw.drawable([[[4, 4]]]), false);
});
test('all 24 targets render and score exactly; invalid saved geometry cannot finish', () => {
  assert.equal(new Set(Array.from({ length: 24 }, (_, i) => draw.targetFor(i))).size, 24);
  for (const name of Object.keys(silhouettes)) {
    const rings = draw.reference(name);
    assert(draw.drawable(rings), name);
    assert.equal(draw.compare(rings, rings), 100, name);
  }
  assert.deepEqual(
    draw.restore({
      finished: true,
      strokes: [
        [
          [null, 2],
          [4, 2],
          [3, 5],
        ],
      ],
    }),
    draw.fresh(),
  );
  assert.deepEqual(draw.restore({ finished: true, strokes: square }), {
    finished: true,
    strokes: square,
  });
});
