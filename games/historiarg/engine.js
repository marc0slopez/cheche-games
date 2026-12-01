import {events} from './events.js';

// Stable shuffle fixes the initial board for everyone on the same local day.
function shuffled(list,seed) {
  const result = [...list];
  let value = seed >>> 0;
  for (let i = result.length-1; i>0; i--) {
    value = (Math.imul(value,1664525)+1013904223) >>> 0;
    const j = Math.floor((value/4294967296)*(i+1));
    [result[i],result[j]] = [result[j],result[i]];
  }
  return result;
}
export function makeRound(seed) {
  const candidates = shuffled(events,seed);
  const round = [];
  for (const candidate of candidates) {
    if (round.some(e=>e.year === candidate.year)) continue;
    if (round.filter(e=>e.category === candidate.category).length >= 2) continue;
    round.push(candidate);
    if (round.length === 6) break;
  }
  if (round.every((e,i)=>!i || round[i-1].year<e.year)) round.reverse();
  return round;
}
export function restoreRound(round,saved) {
  const ids = round.map(e=>e.id);
  const valid = Array.isArray(saved?.order) && saved.order.length === ids.length &&
    new Set(saved.order).size === ids.length && saved.order.every(id=>ids.includes(id));
  return valid ? {order:[...saved.order],finished:saved.finished === true} : {order:ids,finished:false};
}
export function move(state,id,step) {
  const index = state.order.indexOf(id), dest = index+step;
  if (state.finished || index<0 || Math.abs(step)!==1 || dest<0 || dest>=state.order.length) return state;
  const order = [...state.order];
  [order[index],order[dest]] = [order[dest],order[index]];
  return {...state,order};
}
export const confirm = state => state.finished ? state : {...state,finished:true};
export function results(round,state) {
  return [...round].sort((a,b)=>a.year-b.year).map((event,index)=> {
    const picked = state.order.indexOf(event.id);
    return {event,picked,correct:picked === index};
  });
}
