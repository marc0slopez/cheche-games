import {P, feedback, fresh, resolve, restore, submit} from '../argentle/engine.js';
export {P,feedback,resolve,submit};

import {flagName} from './flag-data.js';
export {flagName};
// Row-major clue cells chosen from the local flags: emblem, stripe junction or diagonal.
const firstClue = {
  'buenos-aires':4, caba:1, catamarca:1, chaco:1, chubut:1, cordoba:4,
  corrientes:1, 'entre-rios':1, formosa:2, jujuy:1, 'la-pampa':4, 'la-rioja':4,
  mendoza:4, misiones:0, neuquen:1, 'rio-negro':0, salta:1, 'san-juan':1,
  'san-luis':1, 'santa-cruz':4, 'santa-fe':1, 'santiago-del-estero':0,
  'tierra-del-fuego':5, tucuman:0
};
export function makeRound(seed) {
  const target = P[(seed*5+1)%P.length];
  const first = firstClue[flagName(target)];
  const cells = [first,...[0,4,2,3,1,5].map(i=>(i+seed)%6).filter(i=>i!==first)];
  return {target,cells};
}
export const restoreRound = (round,saved) => saved ? restore(saved,round.target) : fresh();
export function revealCount(state) { return state.finished ? 6 : Math.min(6,state.guesses.length+1); }

export function nextPractice(seed,dailySeed) {
  const candidate = seed+1;
  return candidate%P.length === dailySeed%P.length ? candidate+1 : candidate;
}
