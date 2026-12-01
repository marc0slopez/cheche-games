import {boards} from './boards.mjs';

const dayNumber = day => Math.floor(Date.parse(day+'T00:00:00Z')/86400000);
export function indexFor(day) {
  // Keep the original schedule for archived scores and games already played.
  const expansion = '2026-12-02';
  const days = dayNumber(day);
  return day < expansion ? (days % 11 + 11) % 11 : (11 + days - dayNumber(expansion)) % boards.length;
}

export function boardFor(day, saved) {
  const planned = boards[indexFor(day)];
  if (!Array.isArray(saved?.order) || saved.order.length !== 16 || new Set(saved.order).size !== 16) return planned;
  const legacy = boards[(dayNumber(day) % 11 + 11) % 11];
  const words = legacy.flatMap(group => group.slice(1));
  return saved.order.every(word=>words.includes(word)) ? legacy : planned;
}
