import { dayKey, onDayChange, read, write, shareResult } from './daily.js';

export function dayNumber(day) {
  return Math.floor(Date.parse(day + 'T00:00:00Z') / 86400000);
}

export function session({ slug, targetFor, fresh, restore, render }) {
  let day = dayKey(),
    practice = false,
    seed = dayNumber(day),
    state;
  const storage = () => slug + ':v1:' + day;
  const context = () => ({ day, seed, practice, state });
  function start(nextPractice) {
    day = dayKey();
    practice = nextPractice;
    if (practice) {
      const previous = targetFor(seed),
        daily = targetFor(dayNumber(day));
      seed += 1 + Math.floor(Math.random() * 127);
      while ([previous, daily].includes(targetFor(seed))) seed++;
    } else seed = dayNumber(day);
    state = practice ? fresh() : restore(read(storage(), null), seed);
    document.querySelector('#daily').setAttribute('aria-pressed', String(!practice));
    document.querySelector('#practice').setAttribute('aria-pressed', String(practice));
    document.querySelector('#edition').textContent = practice
      ? 'Práctica libre'
      : 'Desafío diario · ' + day;
    document.querySelector('#status').textContent = '';
    render(context());
  }
  document.querySelector('#daily').onclick = () => start(false);
  document.querySelector('#practice').onclick = () => start(true);
  document.querySelector('#again').onclick = () => start(true);
  onDayChange(() => {
    if (!practice) start(false);
  });
  return {
    begin: () => start(false),
    context,
    update(next) {
      state = next;
      if (!practice) write(storage(), state);
      render(context());
    },
    share(text) {
      return shareResult(text, document.querySelector('#status'));
    },
  };
}
