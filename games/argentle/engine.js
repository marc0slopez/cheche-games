import {P} from './jurisdictions.js';
export {P};
export {dayKey} from '../daily.js';

const radians = degrees => degrees * Math.PI / 180;
const arrows = ['↑','↗','→','↘','↓','↙','←','↖'];
export const directionNames = ['norte','noreste','este','sudeste','sur','sudoeste','oeste','noroeste'];
export const directionName = arrow => directionNames[arrows.indexOf(arrow)] ?? 'acierto';

export function feedback(guess, target) {
  if (guess[0] === target[0]) return [0, '✓', 100];
  const from = radians(guess[1]), to = radians(target[1]);
  const longitude = radians(target[2] - guess[2]);
  const haversine = Math.sin((to-from)/2)**2 + Math.cos(from)*Math.cos(to)*Math.sin(longitude/2)**2;
  const distance = 12742 * Math.asin(Math.sqrt(Math.min(1, haversine)));
  const bearing = Math.atan2(Math.sin(longitude)*Math.cos(to),
    Math.cos(from)*Math.sin(to) - Math.sin(from)*Math.cos(to)*Math.cos(longitude));
  const octant = (Math.round(bearing / (Math.PI/4)) + 8) % 8;
  return [Math.round(distance), arrows[octant], Math.min(99, Math.max(0, Math.round(100*(1-distance/4000))))];
}

export const normalize = name => String(name).normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .trim().toLowerCase().replace(/\s+/g, ' ');

const aliases = new Map([
  ['caba', P[23]], ['c.a.b.a.', P[23]], ['capital federal', P[23]],
  ['ciudad de buenos aires', P[23]], ['provincia de buenos aires', P[0]],
  ['tierra del fuego, antartida e islas del atlantico sur', P[21]]
]);
export function resolve(answer) {
  const name = normalize(answer);
  return aliases.get(name) ?? P.find(province => normalize(province[0]) === name);
}

export function targetFor(day) {
  const days = Math.floor(Date.parse(day+'T00:00:00Z') / 86400000);
  return P[((days*7) % P.length + P.length) % P.length];
}

export const fresh = () => ({guesses:[], finished:false, won:false, capital:null});
export function submit(state, answer, target) {
  const name = resolve(answer)?.[0];
  if (state.finished || !name || state.guesses.includes(name) || state.guesses.length >= 6) return state;
  const guesses = [...state.guesses, name];
  const won = name === target[0];
  return {...state, guesses, won, finished:won || guesses.length === 6};
}

export function restore(saved, target) {
  let state = fresh();
  if (!Array.isArray(saved?.guesses)) return state;
  for (const guess of saved.guesses.slice(0,6)) state = submit(state, guess, target);
  if (state.finished && typeof saved.capital === 'boolean') state.capital = saved.capital;
  return state;
}
