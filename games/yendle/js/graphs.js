let svg = null;
let defsLayer = null;
let pathsLayer = null;
let decorationsLayer = null;
let labelsLayer = null;
let mapReady = false;
let idToElement = new Map();
let featureById = new Map();
let activeSilhouetteId = null;
let placedLabelBoxes = [];

const SVG_NS = 'http://www.w3.org/2000/svg';

function normalizeName(value) {
  const normalized = String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, ' ')
    .trim()
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_');

  if (normalized === 'la_boca') return 'boca';
  if (normalized === 'villa_general_mitre') return 'villa_gral_mitre';
  return normalized;
}

function createSvgElement(tagName, attrs = {}) {
  const element = document.createElementNS(SVG_NS, tagName);
  for (const [key, value] of Object.entries(attrs)) {
    element.setAttribute(key, String(value));
  }
  return element;
}

function walkCoordinates(geometry, callback) {
  const coordinates = geometry?.coordinates || [];
  const type = geometry?.type;

  if (type === 'Polygon') {
    for (const ring of coordinates) {
      for (const point of ring) callback(point);
    }
  }

  if (type === 'MultiPolygon') {
    for (const polygon of coordinates) {
      for (const ring of polygon) {
        for (const point of ring) callback(point);
      }
    }
  }
}

function geometryPolygons(geometry) {
  if (geometry?.type === 'Polygon') return [geometry.coordinates || []];
  if (geometry?.type === 'MultiPolygon') return geometry.coordinates || [];
  return [];
}

function projectedPolygons(geometry, project) {
  return geometryPolygons(geometry)
    .map((polygon) => polygon.map((ring) => ring.map((point) => project(point))))
    .filter((polygon) => polygon[0]?.length);
}

function getBounds(features) {
  const bounds = {
    minLon: Infinity,
    minLat: Infinity,
    maxLon: -Infinity,
    maxLat: -Infinity
  };

  for (const feature of features) {
    walkCoordinates(feature.geometry, ([lon, lat]) => {
      bounds.minLon = Math.min(bounds.minLon, lon);
      bounds.maxLon = Math.max(bounds.maxLon, lon);
      bounds.minLat = Math.min(bounds.minLat, lat);
      bounds.maxLat = Math.max(bounds.maxLat, lat);
    });
  }

  return bounds;
}

function ringArea(ring) {
  if (!ring?.length || ring.length < 3) return 0;

  let area = 0;
  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index, index += 1) {
    area += ring[previous][0] * ring[index][1] - ring[index][0] * ring[previous][1];
  }
  return area / 2;
}

function ringBounds(ring) {
  const bounds = {
    minX: Infinity,
    minY: Infinity,
    maxX: -Infinity,
    maxY: -Infinity
  };

  for (const [x, y] of ring) {
    bounds.minX = Math.min(bounds.minX, x);
    bounds.maxX = Math.max(bounds.maxX, x);
    bounds.minY = Math.min(bounds.minY, y);
    bounds.maxY = Math.max(bounds.maxY, y);
  }

  return Number.isFinite(bounds.minX) ? bounds : null;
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

function segmentDistanceSquared(point, start, end) {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared
    ? Math.max(0, Math.min(1, ((point[0] - start[0]) * dx + (point[1] - start[1]) * dy) / lengthSquared))
    : 0;
  const x = start[0] + t * dx;
  const y = start[1] + t * dy;
  return (point[0] - x) ** 2 + (point[1] - y) ** 2;
}

function polygonEdgeDistanceSquared(point, polygon) {
  let best = Infinity;

  for (const ring of polygon) {
    for (let index = 0; index < ring.length - 1; index += 1) {
      best = Math.min(best, segmentDistanceSquared(point, ring[index], ring[index + 1]));
    }
  }

  return best;
}

function ringCentroid(ring) {
  const area = ringArea(ring);
  if (!area) {
    const total = ring.reduce((sum, point) => [sum[0] + point[0], sum[1] + point[1]], [0, 0]);
    return [total[0] / ring.length, total[1] / ring.length];
  }

  let x = 0;
  let y = 0;
  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index, index += 1) {
    const cross = ring[previous][0] * ring[index][1] - ring[index][0] * ring[previous][1];
    x += (ring[previous][0] + ring[index][0]) * cross;
    y += (ring[previous][1] + ring[index][1]) * cross;
  }

  return [x / (6 * area), y / (6 * area)];
}

function scoreLabelPoint(point, polygon) {
  return pointInPolygon(point, polygon) ? polygonEdgeDistanceSquared(point, polygon) : -1;
}

function findPolygonLabelPoint(polygon) {
  const outer = polygon[0] || [];
  const bounds = ringBounds(outer);
  if (!bounds) return null;

  const width = bounds.maxX - bounds.minX;
  const height = bounds.maxY - bounds.minY;
  const candidates = [
    ringCentroid(outer),
    [(bounds.minX + bounds.maxX) / 2, (bounds.minY + bounds.maxY) / 2]
  ];
  let bestPoint = null;
  let bestScore = -1;

  function visit(point) {
    const score = scoreLabelPoint(point, polygon);
    if (score > bestScore) {
      bestScore = score;
      bestPoint = point;
    }
  }

  for (const point of candidates) visit(point);

  const steps = Math.max(6, Math.min(18, Math.ceil(Math.sqrt(outer.length || 1))));
  for (let xIndex = 0; xIndex <= steps; xIndex += 1) {
    for (let yIndex = 0; yIndex <= steps; yIndex += 1) {
      visit([
        bounds.minX + (width * xIndex) / steps,
        bounds.minY + (height * yIndex) / steps
      ]);
    }
  }

  let radius = Math.max(width, height) / steps;
  for (let iteration = 0; iteration < 4 && bestPoint; iteration += 1) {
    for (const dx of [-radius, 0, radius]) {
      for (const dy of [-radius, 0, radius]) {
        visit([bestPoint[0] + dx, bestPoint[1] + dy]);
      }
    }
    radius /= 2;
  }

  return bestPoint || candidates.find((point) => pointInPolygon(point, polygon)) || outer[0] || null;
}

function makeProjector(bounds, width, height, padding) {
  const lonSpan = bounds.maxLon - bounds.minLon;
  const latSpan = bounds.maxLat - bounds.minLat;
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;
  const scale = Math.min(innerWidth / lonSpan, innerHeight / latSpan);
  const usedWidth = lonSpan * scale;
  const usedHeight = latSpan * scale;
  const xOffset = padding + (innerWidth - usedWidth) / 2;
  const yOffset = padding + (innerHeight - usedHeight) / 2;

  return ([lon, lat]) => {
    const x = xOffset + (lon - bounds.minLon) * scale;
    const y = yOffset + (bounds.maxLat - lat) * scale;
    return [x, y];
  };
}

function ringToPath(ring, project) {
  return ring.map((point, index) => {
    const [x, y] = project(point);
    return (index === 0 ? 'M' : 'L') + x.toFixed(2) + ' ' + y.toFixed(2);
  }).join(' ') + ' Z';
}

function geometryToPath(geometry, project) {
  if (geometry?.type === 'Polygon') {
    return geometry.coordinates.map((ring) => ringToPath(ring, project)).join(' ');
  }

  if (geometry?.type === 'MultiPolygon') {
    return geometry.coordinates
      .flatMap((polygon) => polygon.map((ring) => ringToPath(ring, project)))
      .join(' ');
  }

  return '';
}

function projectedFeatureBounds(feature, project) {
  const bounds = {
    minX: Infinity,
    minY: Infinity,
    maxX: -Infinity,
    maxY: -Infinity
  };

  walkCoordinates(feature.geometry, (point) => {
    const [x, y] = project(point);
    bounds.minX = Math.min(bounds.minX, x);
    bounds.maxX = Math.max(bounds.maxX, x);
    bounds.minY = Math.min(bounds.minY, y);
    bounds.maxY = Math.max(bounds.maxY, y);
  });

  if (!Number.isFinite(bounds.minX)) return null;

  return {
    ...bounds,
    width: bounds.maxX - bounds.minX,
    height: bounds.maxY - bounds.minY,
    centerX: (bounds.minX + bounds.maxX) / 2,
    centerY: (bounds.minY + bounds.maxY) / 2
  };
}

function assetHref(src) {
  const value = String(src || '');
  return new URL('../' + value, import.meta.url).href;
}

function addDecorativeRegion(feature, decoration, project) {
  const images = decoration?.images || [];
  if (!decorationsLayer || !defsLayer || !images.length) return;

  const bounds = projectedFeatureBounds(feature, project);
  if (!bounds) return;

  const id = normalizeName(feature.properties?.id || feature.properties?.name);
  const pathData = geometryToPath(feature.geometry, project);
  const clipId = 'region-clip-' + id;

  const clipPath = createSvgElement('clipPath', {
    id: clipId,
    clipPathUnits: 'userSpaceOnUse'
  });
  clipPath.appendChild(createSvgElement('path', { d: pathData }));
  defsLayer.appendChild(clipPath);

  const group = createSvgElement('g', {
    class: 'map-region-decoration',
    'data-region-id': id
  });

  const fill = createSvgElement('path', {
    d: pathData,
    class: 'map-region-fill'
  });

  const clipped = createSvgElement('g', {
    class: 'map-region-collage',
    'clip-path': 'url(#' + clipId + ')'
  });

  const slots = [
    { x: -0.3, y: -0.26, width: 0.74, height: 1.52, rotate: -4 },
    { x: 0.12, y: -0.22, width: 0.82, height: 0.9, rotate: 6 },
    { x: -0.2, y: 0.16, width: 0.88, height: 1.05, rotate: -5 },
    { x: 0.14, y: 0.14, width: 1.16, height: 0.9, rotate: 4 }
  ];

  images.slice(0, slots.length).forEach((src, index) => {
    const slot = slots[index];
    const width = bounds.width * slot.width;
    const height = bounds.height * slot.height;
    const x = bounds.minX + bounds.width * slot.x;
    const y = bounds.minY + bounds.height * slot.y;
    const cx = x + width / 2;
    const cy = y + height / 2;
    const item = createSvgElement('g', {
      class: 'map-region-sprite',
      style: '--sprite-index: ' + index
    });
    item.setAttribute('transform', 'rotate(' + slot.rotate + ' ' + cx.toFixed(2) + ' ' + cy.toFixed(2) + ')');

    const image = createSvgElement('image', {
      href: assetHref(src),
      x: x.toFixed(2),
      y: y.toFixed(2),
      width: width.toFixed(2),
      height: height.toFixed(2),
      preserveAspectRatio: 'xMidYMid slice'
    });

    const float = createSvgElement('animateTransform', {
      attributeName: 'transform',
      additive: 'sum',
      type: 'translate',
      values: '0 0; ' + (index % 2 === 0 ? 1.6 : -1.6) + ' ' + (index % 2 === 0 ? -1.8 : 1.8) + '; 0 0',
      dur: (5.8 + index * 0.35).toFixed(2) + 's',
      begin: (index * 0.25).toFixed(2) + 's',
      repeatCount: 'indefinite'
    });

    item.append(image, float);
    clipped.appendChild(item);
  });

  const outline = createSvgElement('path', {
    d: pathData,
    class: 'map-region-outline'
  });

  group.append(fill, clipped, outline);
  decorationsLayer.appendChild(group);
}

export function featureLabelCenter(feature, project) {
  const polygons = projectedPolygons(feature.geometry, project)
    .sort((a, b) => Math.abs(ringArea(b[0] || [])) - Math.abs(ringArea(a[0] || [])));

  for (const polygon of polygons) {
    const point = findPolygonLabelPoint(polygon);
    if (point) return point;
  }

  const points = [];
  walkCoordinates(feature.geometry, (point) => points.push(point));
  if (!points.length) return [0, 0];

  let minLon = Infinity;
  let minLat = Infinity;
  let maxLon = -Infinity;
  let maxLat = -Infinity;

  for (const [lon, lat] of points) {
    minLon = Math.min(minLon, lon);
    maxLon = Math.max(maxLon, lon);
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
  }

  return project([(minLon + maxLon) / 2, (minLat + maxLat) / 2]);
}

function getElement(idOrName) {
  return idToElement.get(normalizeName(idOrName));
}

function clearLabels() {
  placedLabelBoxes = [];
  if (labelsLayer) labelsLayer.replaceChildren();
}

function labelBox(text, x, y) {
  const width = Math.max(42, String(text || '').length * 8.2 + 12);
  const height = 18;
  return {
    minX: x - width / 2,
    maxX: x + width / 2,
    minY: y - height / 2,
    maxY: y + height / 2
  };
}

function boxesOverlap(a, b) {
  const gap = 3;
  return a.minX < b.maxX + gap &&
    a.maxX > b.minX - gap &&
    a.minY < b.maxY + gap &&
    a.maxY > b.minY - gap;
}

function placeLabel(text, [x, y]) {
  const offsets = [
    [0, 0],
    [0, -22],
    [0, 22],
    [30, 0],
    [-30, 0],
    [34, -18],
    [-34, -18],
    [34, 18],
    [-34, 18],
    [0, -40],
    [0, 40],
    [54, 0],
    [-54, 0],
    [54, -24],
    [-54, 24]
  ];

  for (const [dx, dy] of offsets) {
    const box = labelBox(text, x + dx, y + dy);
    if (!placedLabelBoxes.some((placed) => boxesOverlap(box, placed))) {
      placedLabelBoxes.push(box);
      return [x + dx, y + dy];
    }
  }

  const box = labelBox(text, x, y);
  placedLabelBoxes.push(box);
  return [x, y];
}

function labelFor(id, className = '') {
  const feature = featureById.get(normalizeName(id));
  if (!feature || !labelsLayer) return;
  const text = feature.properties?.displayName || feature.properties?.name || id;
  const [x, y] = placeLabel(text, feature._center);

  const label = createSvgElement('text', {
    x,
    y,
    class: 'map-label ' + className,
    'text-anchor': 'middle',
    'dominant-baseline': 'middle'
  });
  label.textContent = text;
  labelsLayer.appendChild(label);
}

function setState(element, stateClass) {
  element.classList.remove('is-start', 'is-end', 'is-correct', 'is-wrong');
  if (stateClass) element.classList.add(stateClass);
}

export function renderMap(containerElement, _svgTextIgnored, barriosGeoJSON, onReady, options = {}) {
  const mapDiv = document.getElementById('mapa') || containerElement;
  if (!mapDiv || !barriosGeoJSON?.features?.length) return;

  mapDiv.replaceChildren();
  idToElement = new Map();
  featureById = new Map();
  activeSilhouetteId = null;

  const width = 1000;
  const height = 820;
  const padding = 24;
  const bounds = getBounds(barriosGeoJSON.features);
  const project = makeProjector(bounds, width, height, padding);

  svg = createSvgElement('svg', {
    id: 'caba-map',
    viewBox: '0 0 ' + width + ' ' + height,
    role: 'img',
    'aria-label': barriosGeoJSON.metadata?.ariaLabel || 'Mapa de YENDLE',
    preserveAspectRatio: 'xMidYMid meet'
  });

  defsLayer = createSvgElement('defs');
  pathsLayer = createSvgElement('g', { class: 'map-paths' });
  decorationsLayer = createSvgElement('g', { class: 'map-decorations', 'aria-hidden': 'true' });
  labelsLayer = createSvgElement('g', { class: 'map-labels' });
  svg.append(defsLayer, pathsLayer, decorationsLayer, labelsLayer);

  const decorativeRegions = options.decorativeRegions || {};

  for (const feature of barriosGeoJSON.features) {
    const id = normalizeName(feature.properties?.id || feature.properties?.name || feature.properties?.BARRIO);
    const name = feature.properties?.displayName || feature.properties?.name || id;
    feature._center = featureLabelCenter(feature, project);
    feature.properties.displayName = name;

    featureById.set(id, feature);

    if (decorativeRegions[id]) {
      addDecorativeRegion(feature, decorativeRegions[id], project);
      continue;
    }

    const path = createSvgElement('path', {
      d: geometryToPath(feature.geometry, project),
      class: 'barrio-path',
      'data-id': id
    });

    idToElement.set(id, path);
    pathsLayer.appendChild(path);
  }

  mapDiv.appendChild(svg);
  mapReady = true;
  if (onReady) window.setTimeout(onReady, 0);
}

export function clearHighlights() {
  for (const element of idToElement.values()) {
    element.classList.remove('is-start', 'is-end', 'is-correct', 'is-wrong', 'is-silhouette', 'anim-pulse');
  }
  clearLabels();
  activeSilhouetteId = null;
}

export function isMapReady() {
  return mapReady;
}

export function highlightRoute(route = []) {
  if (!Array.isArray(route) || route.length < 2) return;

  const start = getElement(route[0]);
  const end = getElement(route[route.length - 1]);

  if (start) {
    setState(start, 'is-start');
    labelFor(route[0], 'start-label');
  }

  if (end) {
    setState(end, 'is-end');
    labelFor(route[route.length - 1], 'end-label');
  }
}

export function showSilhouette(id) {
  if (activeSilhouetteId) {
    getElement(activeSilhouetteId)?.classList.remove('is-silhouette');
  }

  const element = getElement(id);
  if (!element) return;

  element.classList.add('is-silhouette');
  activeSilhouetteId = normalizeName(id);
}

export function highlightNode(id, isCorrect = true) {
  const element = getElement(id);
  if (!element) return;

  setState(element, isCorrect ? 'is-correct' : 'is-wrong');

  if (isCorrect) {
    labelFor(id, 'correct-label');
    element.classList.add('anim-pulse');
    window.setTimeout(() => element.classList.remove('anim-pulse'), 800);
  } else {
    triggerErrorAnimation();
  }
}

export function toggleHighlight(id, isCorrect = true) {
  const element = getElement(id);
  if (!element) return;

  if (element.classList.contains('is-correct') || element.classList.contains('is-wrong')) {
    setState(element, '');
    return;
  }

  highlightNode(id, isCorrect);
}

export function triggerErrorAnimation() {
  const mapContainer = document.getElementById('map-container');
  if (!mapContainer) return;
  mapContainer.classList.add('anim-shake');
  window.setTimeout(() => mapContainer.classList.remove('anim-shake'), 400);
}
