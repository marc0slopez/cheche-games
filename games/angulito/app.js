import { session } from '../visual-session.js';
import {
  targetFor,
  orientationFor,
  point,
  sector,
  fresh,
  restore,
  ending,
  clue,
  attempt,
} from './engine.js';
const $ = (id) => document.getElementById(id);
const compass = ['este', 'noreste', 'norte', 'noroeste', 'oeste', 'sudoeste', 'sur', 'sudeste'];
function render({ state, seed }) {
  const target = targetFor(seed),
    start = orientationFor(seed);
  const first = point(start, 111),
    second = point(start + target, 111);
  $('sector').setAttribute('d', sector(target, start));
  $('rays').setAttribute('d', 'M ' + first.join(' ') + ' L 150 150 L ' + second.join(' '));
  const dots = [first, second, point(start + target, 101)].map(([x, y]) => {
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', x);
    c.setAttribute('cy', y);
    c.setAttribute('r', 4.5);
    return c;
  });
  $('dots').replaceChildren(...dots);
  const direction = (angle) => compass[Math.round(angle / 45) % 8];
  $('description').textContent =
    'El primer rayo apunta aproximadamente al ' +
    direction(start) +
    ' y el segundo al ' +
    direction(start + target) +
    '. El sector es ' +
    (target < 90
      ? 'agudo'
      : target === 90
        ? 'recto'
        : target < 180
          ? 'obtuso'
          : target === 180
            ? 'llano'
            : 'reflejo') +
    '.';
  const end = ending(state.guesses, target);
  $('form').hidden = Boolean(end);
  $('result').hidden = !end;
  $('answer').textContent =
    end === 'won' ? '¡Exacto! ' + target + '°' : end ? 'El ángulo era de ' + target + '°' : '';
  if (end) {
    const diff = Math.min(...state.guesses.map((value) => Math.abs(value - target)));
    $('score').textContent =
      'Mejor diferencia: ' +
      diff +
      '°. Puntaje: ' +
      (end === 'won' ? 5 - state.guesses.length : 0) +
      '/4.';
  }
  $('remaining').textContent = 'Intentos usados: ' + state.guesses.length + ' de 4';
  Array.from($('attempt-meter').children).forEach((mark, index) => {
    mark.classList.toggle('used', index < state.guesses.length);
  });
  $('history').replaceChildren(
    ...state.guesses.map((guess) => {
      const li = document.createElement('li');
      li.textContent = guess + '° · ' + clue(guess, target);
      return li;
    }),
  );
  $('guess').value = '';
}
const game = session({ slug: 'angulito', targetFor, fresh, restore, render });
$('form').onsubmit = (event) => {
  event.preventDefault();
  const { state, seed } = game.context(),
    target = targetFor(seed),
    result = attempt(state, $('guess').value, target);
  if (result.state === state) {
    $('status').textContent = result.message;
    return;
  }
  game.update(result.state);
  $('status').textContent = clue(result.state.guesses.at(-1), target);
  (ending(result.state.guesses, target) ? $('share') : $('guess')).focus();
};
$('share').onclick = () => {
  const { day, practice, state, seed } = game.context();
  game.share(
    'Angulito · ' +
      (practice ? 'Práctica' : day) +
      ' · ' +
      (ending(state.guesses, targetFor(seed)) === 'won' ? state.guesses.length : 'X') +
      '/4\n' +
      state.guesses.map((g) => (g === targetFor(seed) ? '🟩' : '⬜')).join(''),
  );
};
for (const [id, step] of [
  ['minus', -1],
  ['plus', 1],
])
  $(id).onclick = () => {
    const value = Number($('guess').value);
    $('guess').value = Math.min(
      359,
      Math.max(0, Number.isFinite(value) ? Math.round(value) + step : 0),
    );
  };
game.begin();
