// 359 is prime. Multiplication permutes every integer from 1 to 359 before repeating.
export const targetFor = (seed) => 1 + ((((seed * 113 + 71) % 359) + 359) % 359);
export const orientationFor = (seed) => (((seed * 47) % 360) + 360) % 360;
export const fresh = () => ({ guesses: [] });
export function ending(guesses, target) {
  if (guesses.includes(target)) return 'won';
  return guesses.length >= 4 ? 'lost' : '';
}
export function attempt(state, raw, target) {
  if (ending(state.guesses, target)) return { state, message: 'La ronda ya terminó.' };
  if (!/^\d{1,3}$/.test(String(raw).trim()) || Number(raw) > 359)
    return { state, message: 'Ingresá un entero entre 0 y 359.' };
  const value = Number(raw);
  if (state.guesses.includes(value)) return { state, message: 'Ya probaste ese ángulo.' };
  return { state: { ...state, guesses: [...state.guesses, value] }, message: '' };
}
export function restore(saved, seed) {
  let state = fresh();
  for (const guess of (Array.isArray(saved?.guesses) ? saved.guesses : []).slice(0, 4)) {
    state = attempt(state, guess, targetFor(seed)).state;
  }
  return state;
}
export function clue(guess, target) {
  return guess === target
    ? 'Exacto'
    : guess < target
      ? 'Buscá un ángulo mayor'
      : 'Buscá un ángulo menor';
}
export function point(angle, radius) {
  const radians = (angle * Math.PI) / 180;
  return [150 + Math.cos(radians) * radius, 150 - Math.sin(radians) * radius];
}
export function sector(angle, start) {
  const a = point(start, 50),
    b = point(start + angle, 50);
  return (
    'M 150 150 L ' +
    a.join(' ') +
    ' A 50 50 0 ' +
    (angle > 180 ? 1 : 0) +
    ' 0 ' +
    b.join(' ') +
    ' Z'
  );
}
