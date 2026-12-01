export {boards} from './boards.mjs';

export function fresh() {
  return {solved:[], errors:0, history:[], order:[]};
}
export function finished(state) {
  return state.errors >= 4 || state.solved.length === 4;
}
export function evaluate(board, state, selection) {
  const invalid = {state, kind:'invalid'};
  if (finished(state) || selection.length !== 4 || new Set(selection).size !== 4) return invalid;
  const groups = selection.map(word => board.findIndex(group => group.slice(1).includes(word)));
  if (groups.some(group => group < 0 || state.solved.includes(group))) return invalid;
  const signature = [...selection].sort().join('|');
  if (state.history.some(move => move.signature === signature)) return {state, kind:'repeat'};

  const counts = [0,0,0,0];
  for (const group of groups) counts[group]++;
  const hit = counts.indexOf(4);
  const kind = hit >= 0 ? 'correct' : counts.includes(3) ? 'near' : 'wrong';
  return {
    kind,
    state: {...state, solved: hit >= 0 ? [...state.solved, hit] : state.solved,
      errors:state.errors + Number(hit < 0), history:[...state.history, {signature, groups}]}
  };
}

export function restore(board, saved) {
  let state = fresh();
  if (!Array.isArray(saved?.history)) return state;
  for (const move of saved.history.slice(0,7)) {
    if (typeof move?.signature !== 'string') break;
    const selection = move.signature.split('|');
    const result = evaluate(board, state, selection);
    if (result.state === state) break;
    state = result.state;
    // Original shares use the order of selected tiles, which the signature sorts.
    const groups = result.state.history.at(-1).groups;
    if (Array.isArray(move.groups) && move.groups.length === 4 &&
        [...groups].sort().join() === [...move.groups].sort().join())
      state.history.at(-1).groups = [...move.groups];
  }
  const words = board.flatMap(group => group.slice(1));
  if (Array.isArray(saved.order) && saved.order.length === 16 && new Set(saved.order).size === 16 &&
      saved.order.every(word => words.includes(word))) state.order = saved.order;
  return state;
}
