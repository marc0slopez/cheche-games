import { session } from '../visual-session.js';
import {
  targetFor,
  fresh,
  restore,
  reference,
  drawable,
  compare,
  path,
  normalized,
} from './engine.js';
const $ = (id) => document.getElementById(id),
  pad = $('pad');
let drawing = [],
  pointer = null,
  cursor = [150, 150],
  keyboard = false,
  currentEdition;
function transient() {
  $('live').setAttribute(
    'd',
    drawing.length ? 'M' + drawing.map((p) => p.join(',')).join('L') : '',
  );
  $('cross').setAttribute('visibility', keyboard ? 'visible' : 'hidden');
  $('cross').setAttribute('transform', 'translate(' + cursor.join(' ') + ')');
}
function resetPen() {
  drawing = [];
  pointer = null;
  keyboard = false;
  cursor = [150, 150];
  transient();
}
function render({ state, seed, practice }) {
  const edition = seed + '-' + practice;
  if (edition !== currentEdition) {
    resetPen();
    currentEdition = edition;
  }
  const target = targetFor(seed);
  $('target').textContent = 'Dibujá ' + target;
  $('ink').setAttribute('d', path(state.strokes));
  $('stroke-count').textContent = 'Trazos cerrados: ' + state.strokes.length;
  $('undo').disabled = $('clear').disabled = state.strokes.length === 0;
  $('editor').hidden = state.finished;
  $('result').hidden = !state.finished;
  if (state.finished) {
    const actual = reference(target),
      score = compare(state.strokes, actual);
    $('score').textContent = score + ' % de coincidencia';
    $('verdict').textContent =
      score >= 60 ? '¡Superaste el desafío!' : 'El objetivo era llegar al 60 %.';
    $('mine').setAttribute('d', path(normalized(state.strokes)));
    $('official').setAttribute('d', path(normalized(actual)));
    for (const id of ['mine', 'official']) {
      $('show-' + id).setAttribute('aria-pressed', 'true');
      $(id).setAttribute('visibility', 'visible');
    }
  }
}
const game = session({ slug: 'dibujarg', targetFor, fresh, restore, render });
const message = (text) => {
  $('status').textContent = text;
};
function position(event) {
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
    pad.getScreenCTM().inverse(),
  );
  return [point.x, point.y].map((n) => Math.max(0, Math.min(300, Math.round(n))));
}
function mark(point) {
  const last = drawing.at(-1);
  if (!last || Math.hypot(point[0] - last[0], point[1] - last[1]) >= 1) {
    if (drawing.length >= 2500) drawing = drawing.filter((_, i) => i % 2 === 0);
    drawing.push(point);
  }
  transient();
}
function finishStroke() {
  const { state } = game.context();
  if (state.finished) return;
  if (drawing.length < 3 || !drawable([drawing])) {
    resetPen();
    message('Marcá un contorno con superficie y al menos tres puntos.');
    return;
  }
  if (state.strokes.length >= 24) {
    resetPen();
    message('Llegaste a 24 trazos. Podés deshacer el último.');
    return;
  }
  const strokes = [...state.strokes, drawing];
  resetPen();
  game.update({ ...state, strokes });
  message('Trazo cerrado. Trazos en el dibujo: ' + strokes.length + '.');
}
pad.onpointerdown = (e) => {
  if (pointer !== null || e.button !== 0 || game.context().state.finished) return;
  e.preventDefault();
  pad.focus({ preventScroll: true });
  keyboard = false;
  drawing = [];
  pointer = e.pointerId;
  pad.setPointerCapture(pointer);
  mark(position(e));
};
pad.onpointermove = (e) => {
  if (e.pointerId === pointer) mark(position(e));
};
pad.onpointerup = (e) => {
  if (e.pointerId === pointer) {
    mark(position(e));
    finishStroke();
  }
};
pad.onpointercancel = (e) => {
  if (e.pointerId === pointer) {
    resetPen();
    message('Se canceló el trazo abierto.');
  }
};
pad.onkeydown = (e) => {
  if (pointer !== null || game.context().state.finished) return;
  const deltas = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (!(e.key in deltas) && ![' ', 'Enter', 'Escape'].includes(e.key)) return;
  e.preventDefault();
  keyboard = true;
  if (e.key in deltas) {
    cursor = cursor.map((n, i) =>
      Math.min(300, Math.max(0, n + deltas[e.key][i] * (e.shiftKey ? 20 : 5))),
    );
    message('Cursor ' + cursor.join(', ') + '.');
  } else if (e.key === ' ') {
    mark([...cursor]);
    message(drawing.length + ' vértices. Cursor ' + cursor.join(', ') + '.');
  } else if (e.key === 'Enter') finishStroke();
  else {
    resetPen();
    message('Trazo abierto descartado.');
  }
  transient();
};
$('undo').onclick = () => {
  const { state } = game.context();
  resetPen();
  game.update({ ...state, strokes: state.strokes.slice(0, -1) });
  message('Último trazo deshecho.');
};
$('clear').onclick = () => {
  resetPen();
  game.update(fresh());
  message('Lienzo vacío.');
};
$('submit').onclick = () => {
  const { state } = game.context();
  if (drawing.length) {
    message('Cerrá el trazo abierto antes de comparar.');
    pad.focus();
    return;
  }
  if (!drawable(state.strokes)) {
    message('Dibujá un contorno con superficie antes de comparar.');
    return;
  }
  game.update({ ...state, finished: true });
  message($('score').textContent);
  $('share').focus();
};
for (const id of ['mine', 'official'])
  $('show-' + id).onclick = () => {
    const btn = $('show-' + id),
      visible = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(visible));
    $(id).setAttribute('visibility', visible ? 'visible' : 'hidden');
  };
$('share').onclick = () => {
  const { state, day, practice, seed } = game.context();
  game.share(
    'DibujARG · ' +
      (practice ? 'Práctica' : day) +
      ' · ' +
      compare(state.strokes, reference(targetFor(seed))) +
      ' % de coincidencia',
  );
};
game.begin();
