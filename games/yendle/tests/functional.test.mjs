import assert from 'node:assert/strict';
import {
  buildDisplayNames,
  buildGraph,
  buildRouteWeights,
  canonicalId,
  createGame,
  getHint,
  getIntermediates,
  markSilhouetteHint,
  normalizeHints,
  resolveGuess,
  routesForDifficulty,
  validateGuess
} from '../js/game.js';
import { DEFAULT_DIFFICULTY, HINTS_LIMIT, PACKS } from '../js/constants.js';
import { loadAllData } from '../js/dataloader.js';
import { featureLabelCenter } from '../js/graphs.js';
import { seededRandom } from '../js/pro.js';

const PACK_IDS = Object.keys(PACKS);
const TEST_DATES = [
  '2026-01-01',
  '2026-01-07',
  '2026-02-14',
  '2026-03-24',
  '2026-05-27',
  '2026-07-09',
  '2026-10-12',
  '2026-12-31'
];
const MIN_SHARED_BOUNDARY_METERS = 100;
const BOUNDARY_TOLERANCE_METERS = 20;

function relationMap(relaciones) {
  return new Map(Object.entries(relaciones).map(([id, neighbors]) => [
    canonicalId(id),
    new Set((neighbors || []).map(canonicalId))
  ]));
}

function featureIdSet(geojson) {
  return new Set((geojson.features || []).map((feature) => (
    canonicalId(feature.properties?.id || feature.properties?.name || feature.properties?.BARRIO)
  )));
}

function featureId(feature) {
  return canonicalId(feature.properties?.id || feature.properties?.name || feature.properties?.BARRIO);
}

function geometryRings(geometry) {
  if (geometry?.type === 'Polygon') return geometry.coordinates || [];
  if (geometry?.type === 'MultiPolygon') return (geometry.coordinates || []).flat();
  return [];
}

function geometryPolygons(geometry) {
  if (geometry?.type === 'Polygon') return [geometry.coordinates || []];
  if (geometry?.type === 'MultiPolygon') return geometry.coordinates || [];
  return [];
}

function pointInRing([x, y], ring) {
  let inside = false;

  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index, index += 1) {
    const [x1, y1] = ring[index];
    const [x2, y2] = ring[previous];
    const intersects = (y1 > y) !== (y2 > y) &&
      x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1;

    if (intersects) inside = !inside;
  }

  return inside;
}

function pointInPolygon(point, polygon) {
  const [outer, ...holes] = polygon;
  return !!outer?.length &&
    pointInRing(point, outer) &&
    !holes.some((hole) => pointInRing(point, hole));
}

function pointInFeature(feature, point) {
  return geometryPolygons(feature.geometry).some((polygon) => pointInPolygon(point, polygon));
}

function boundarySegments(feature) {
  const segments = [];
  for (const ring of geometryRings(feature.geometry)) {
    for (let index = 0; index < ring.length - 1; index += 1) {
      segments.push({ a: ring[index], b: ring[index + 1] });
    }
  }
  return segments;
}

function distanceMeters(a, b) {
  const meanLat = ((a[1] + b[1]) / 2) * Math.PI / 180;
  return Math.hypot((a[0] - b[0]) * Math.cos(meanLat), a[1] - b[1]) * 111320;
}

function pointSegmentDistanceMeters(point, a, b) {
  const meanLat = ((a[1] + b[1] + point[1]) / 3) * Math.PI / 180;
  const ax = a[0] * Math.cos(meanLat);
  const ay = a[1];
  const bx = b[0] * Math.cos(meanLat);
  const by = b[1];
  const px = point[0] * Math.cos(meanLat);
  const py = point[1];
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const lengthSquared = vx * vx + vy * vy;
  const t = lengthSquared ? Math.max(0, Math.min(1, (vx * wx + vy * wy) / lengthSquared)) : 0;
  return distanceMeters(point, [(ax + t * vx) / Math.cos(meanLat), ay + t * vy]);
}

function sharedBoundaryMeters(a, b) {
  const aSegments = boundarySegments(a);
  const bSegments = boundarySegments(b);
  let total = 0;

  for (const segment of aSegments) {
    const length = distanceMeters(segment.a, segment.b);
    const steps = Math.max(1, Math.ceil(length / 20));
    for (let index = 0; index < steps; index += 1) {
      const t = (index + 0.5) / steps;
      const point = [
        segment.a[0] + (segment.b[0] - segment.a[0]) * t,
        segment.a[1] + (segment.b[1] - segment.a[1]) * t
      ];
      if (bSegments.some((other) => pointSegmentDistanceMeters(point, other.a, other.b) <= BOUNDARY_TOLERANCE_METERS)) {
        total += length / steps;
      }
    }
  }

  return total;
}

function routeOptions(data) {
  return {
    routeRules: data.pack.routeRules,
    difficultyRules: data.pack.routeRules?.difficultyRules,
    routeWeights: buildRouteWeights(data.relaciones, data.barrios),
    geojson: data.barrios,
    unitSingular: data.pack.unitSingular,
    unitPlural: data.pack.unitPlural,
    mapLabel: data.pack.label
  };
}

function assertRouteIsPlayable(route, relations, options, packId) {
  const neighbors = relationMap(relations);
  const routeSet = new Set(route);
  assert.equal(routeSet.size, route.length, packId + ' route should not repeat nodes');

  const rule = options.difficultyRules?.[DEFAULT_DIFFICULTY];
  const intermediateCount = route.length - 2;
  assert.ok(intermediateCount >= rule.minIntermedios, packId + ' route is too short: ' + route.join(' -> '));
  assert.ok(intermediateCount <= rule.maxIntermedios, packId + ' route is too long: ' + route.join(' -> '));

  for (let index = 0; index < route.length - 1; index += 1) {
    const from = route[index];
    const to = route[index + 1];
    assert.ok(neighbors.get(from)?.has(to), packId + ' route has non-neighbor step ' + from + ' -> ' + to);
  }
}

function dailyGame(data, packId, dateKey) {
  return createGame(
    data.relaciones,
    DEFAULT_DIFFICULTY,
    seededRandom('yendle:' + packId + ':' + dateKey + ':' + DEFAULT_DIFFICULTY),
    routeOptions(data)
  );
}

for (const packId of PACK_IDS) {
  const data = await loadAllData(packId);
  const features = featureIdSet(data.barrios);
  const featuresById = new Map(data.barrios.features.map((feature) => [featureId(feature), feature]));
  const relations = relationMap(data.relaciones);
  const options = routeOptions(data);
  const names = buildDisplayNames(data.barrios);

  assert.ok(features.size > 0, packId + ' should have map features');
  assert.equal(relations.size, features.size, packId + ' should have one relation entry per feature');

  for (const [id, neighbors] of relations) {
    assert.ok(features.has(id), packId + ' relation key missing feature: ' + id);
    assert.ok(neighbors.size > 0, packId + ' relation key has no neighbors: ' + id);
    assert.equal(neighbors.has(id), false, packId + ' relation cannot point to itself: ' + id);

    for (const neighbor of neighbors) {
      assert.ok(features.has(neighbor), packId + ' neighbor missing feature: ' + id + ' -> ' + neighbor);
      assert.ok(relations.get(neighbor)?.has(id), packId + ' relation must be symmetric: ' + id + ' -> ' + neighbor);
      if (id < neighbor) {
        const shared = sharedBoundaryMeters(featuresById.get(id), featuresById.get(neighbor));
        assert.ok(
          shared >= MIN_SHARED_BOUNDARY_METERS,
          packId + ' relation must share a visible border: ' + id + ' -> ' + neighbor + ' only shares ' + Math.round(shared) + 'm'
        );
      }
    }
  }

  const hints = normalizeHints(data.pistas);
  for (const id of features) {
    assert.ok(
      Array.isArray(hints[id]) && hints[id].length >= HINTS_LIMIT,
      packId + ' missing full hint coverage for ' + (names[id] || id)
    );
  }

  for (const hintId of Object.keys(hints)) {
    assert.ok(features.has(hintId), packId + ' hint points to unknown place: ' + hintId);
    assert.ok(Array.isArray(hints[hintId]) && hints[hintId].length > 0, packId + ' hint should have text: ' + hintId);
  }

  for (const feature of data.barrios.features || []) {
    const id = featureId(feature);
    const center = featureLabelCenter(feature, (point) => point);
    assert.ok(pointInFeature(feature, center), packId + ' label center must stay inside ' + (names[id] || id));
  }

  const routes = routesForDifficulty(buildGraph(data.relaciones), DEFAULT_DIFFICULTY, options);
  assert.ok(routes.length > 0, packId + ' should generate daily routes');
  for (const route of routes) {
    assertRouteIsPlayable(route, data.relaciones, options, packId);
  }

  for (const dateKey of TEST_DATES) {
    const gameA = dailyGame(data, packId, dateKey);
    const gameB = dailyGame(data, packId, dateKey);
    assert.deepEqual(gameA.targetPath, gameB.targetPath, packId + ' daily route should be stable for ' + dateKey);
    assertRouteIsPlayable(gameA.targetPath, data.relaciones, options, packId);
  }

  const firstGame = dailyGame(data, packId, TEST_DATES[0]);
  const firstPending = getIntermediates(firstGame)[0];
  assert.ok(firstPending, packId + ' daily route should have intermediates');
  assert.equal(validateGuess(firstGame, names[firstPending]).type, 'correct');
  assert.equal(validateGuess(firstGame, names[firstPending]).type, 'duplicate');

  const hintGame = dailyGame(data, packId, TEST_DATES[1]);
  for (let index = 0; index < HINTS_LIMIT; index += 1) {
    assert.equal(getHint(hintGame, hints).ok, true, packId + ' hint ' + (index + 1) + ' should be available');
  }
  assert.equal(getHint(hintGame, hints).ok, false, packId + ' should enforce hint limit');
  assert.equal(markSilhouetteHint(hintGame, getIntermediates(hintGame)[0]), false, packId + ' silhouette should share hint limit');

  const solvedGame = dailyGame(data, packId, TEST_DATES[2]);
  solvedGame.guessed = new Set(getIntermediates(solvedGame));
  assert.equal(getHint(solvedGame, hints).ok, false, packId + ' solved route should not expose more hints');
}

const cabaData = await loadAllData('caba-barrios');
const cabaRelations = relationMap(cabaData.relaciones);
assert.equal(cabaRelations.get('floresta')?.has('villa_del_parque'), false);
assert.equal(cabaRelations.get('floresta')?.has('villa_luro'), false);
assert.equal(cabaRelations.get('parque_chacabuco')?.has('parque_patricios'), false);
assert.equal(cabaRelations.get('villa_del_parque')?.has('villa_pueyrredon'), false);
const cabaNames = buildDisplayNames(cabaData.barrios);
const cabaCandidates = Array.from(buildGraph(cabaData.relaciones).keys()).map((id) => ({ id, label: cabaNames[id] }));
assert.deepEqual(resolveGuess('boe', cabaCandidates), {
  type: 'resolved',
  input: 'boe',
  id: 'boedo',
  label: 'Boedo',
  exact: false
});
assert.equal(resolveGuess('villa', cabaCandidates).type, 'ambiguous');
assert.equal(resolveGuess('x', cabaCandidates).type, 'unresolved');

const gbaData = await loadAllData('gba-partidos');
const gbaRelations = relationMap(gbaData.relaciones);
assert.equal(gbaRelations.get('malvinas_argentinas')?.has('san_martin'), false);
const gbaNames = buildDisplayNames(gbaData.barrios);
const gbaCandidates = Array.from(buildGraph(gbaData.relaciones).keys()).map((id) => ({ id, label: gbaNames[id] }));
assert.equal(resolveGuess('martin', gbaCandidates).id, 'san_martin');
assert.equal(resolveGuess('tres feb', gbaCandidates).id, 'tres_de_febrero');
assert.equal(resolveGuess('san', gbaCandidates).type, 'ambiguous');

console.log('functional.test.mjs: ok');
