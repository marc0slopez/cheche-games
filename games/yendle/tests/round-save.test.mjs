import assert from 'node:assert/strict';
import { loadAllData } from '../js/dataloader.js';
import { createGame, normalizeHints } from '../js/game.js';
import { seededRandom } from '../js/pro.js';
import { restoreRound, roundKey } from '../js/round-save.js';

for (const packId of ['caba-barrios','gba-partidos']) {
  const {barrios, relaciones, pistas, pack} = await loadAllData(packId);
  const day = {packId,dateKey:'2026-12-03',difficulty:'diaria'};
  const make = () => createGame(relaciones,'diaria',seededRandom('yendle:'+packId+':2026-12-03:diaria'),
    {routeRules:pack.routeRules,geojson:barrios});
  assert.notEqual(roundKey(day), roundKey({...day, dateKey:'2026-12-04'}));
  assert.notEqual(roundKey(day), roundKey({...day, packId:'another-pack'}));
  const hints = normalizeHints(pistas);
  const route = make().targetPath;
  const encode = actions => JSON.stringify({route:route.join('|'),actions});
  const middle = route.slice(1,-1);
  const guess = value => ({kind:'guess',value});
  const moves = [{kind:'silhouette'}, {kind:'hint'}, guess('nombre desconocido'), guess(middle.at(-1))];
  let state = make(), restored = restoreRound(encode(moves), state, hints);
  assert.equal(restored.history.length, 2);
  assert.equal(restored.silhouette, middle[0]);
  assert.equal(state.usedHintCount, 2);
  assert.equal(state.revealedHints.length, 1);
  assert.deepEqual([...state.guessed], [middle.at(-1)]);
  for (const broken of [null,'{','{}',JSON.stringify({route:'otra',actions:moves})]) {
    state = make();
    assert.deepEqual(restoreRound(broken,state,hints).history, []);
    assert.equal(state.status,'playing');
  }
  state = make();
  restored = restoreRound(encode([...moves,{kind:'giveup'},guess(middle[0])]), state, hints);
  assert.equal(state.status,'gave_up');
  assert.equal(restored.actions.length,moves.length+1);
  state=make();
  restored=restoreRound(encode(middle.map(guess)), state, hints);
  assert.equal(state.status,'won');
  assert.equal(restored.history.length,middle.length);
  console.log(packId+': avance, intentos, presupuesto de pistas, cierres, claves y recuperación OK');
}
