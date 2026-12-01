import {boards, finished, restore} from './engine.mjs';
import {indexFor} from './schedule.mjs';

const dateKey = /^\d{4}-\d{2}-\d{2}$/;
export const prefix = 'conexiones:v3:';

function read(storage, key, fallback) {
  try { return JSON.parse(storage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

export function mergedScores(storage) {
  const combined = {...read(storage,'conexiones:v2:scores',{}), ...read(storage,prefix+'scores',{})};
  return Object.fromEntries(Object.entries(combined).filter(([date, result]) =>
    dateKey.test(date) && typeof result === 'boolean'));
}

export function recoverScores(storage) {
  const marker = prefix+'scores-recovered:1';
  if (storage.getItem(marker)) return;
  const scores = mergedScores(storage);
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key?.startsWith(prefix)) continue;
    const day = key.slice(prefix.length);
    if (!dateKey.test(day) || !Number.isFinite(Date.parse(day+'T00:00:00Z'))) continue;
    const saved = read(storage,key,null);
    if (!Array.isArray(saved?.history) || !saved.history.length) continue;
    // A client running the older site may have kept playing its 11-board schedule.
    const scheduled = boards[indexFor(day)];
    const oldIndex = Math.floor(Date.parse(day+'T00:00:00Z')/86400000) % 11;
    for (const board of [scheduled,boards[oldIndex]].filter(Boolean)) {
      const restored = restore(board,saved);
      if (finished(restored)) {
        scores[day] = restored.solved.length === 4;
        break;
      }
    }
  }
  storage.setItem(prefix+'scores',JSON.stringify(scores));
  storage.setItem(marker,'true');
}
