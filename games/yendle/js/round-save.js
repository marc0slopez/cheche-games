import { getHint, getNextPendingId, markSilhouetteHint, validateGuess } from './game.js';

export function roundKey({dateKey, packId, difficulty}) {
  return ['cheche:yendle:round:v1', dateKey, packId, difficulty].join(':');
}

// Replay accepted actions against today's graph; never trust saved counters or a saved solution.
export function restoreRound(raw, state, hints) {
  const actions = [];
  const history = [];
  let silhouette = null;
  let snapshot;
  try { snapshot = JSON.parse(raw); } catch { return {actions, history, silhouette}; }
  if (!Array.isArray(snapshot?.actions) || snapshot.route !== state.targetPath.join('|')) {
    return {actions, history, silhouette};
  }
  for (const action of snapshot.actions) {
    if (!action || state.status !== 'playing') break;
    if (action.kind === 'guess' && typeof action.value === 'string') {
      const result = validateGuess(state, action.value);
      if (!['invalid','correct','wrong'].includes(result.type)) break;
      history.push({...result, input:action.value});
    } else if (action.kind === 'hint') {
      if (!getHint(state, hints).ok) break;
    } else if (action.kind === 'silhouette') {
      const next = getNextPendingId(state);
      if (!markSilhouetteHint(state, next)) break;
      silhouette = next;
    } else if (action.kind === 'giveup') {
      state.status = 'gave_up';
    } else break;
    actions.push(action);
  }
  return {actions, history, silhouette};
}
