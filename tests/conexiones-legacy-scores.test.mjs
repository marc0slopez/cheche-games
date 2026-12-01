import assert from 'node:assert/strict';
import test from 'node:test';
import {boards,fresh,evaluate} from '../games/conexiones/engine.mjs';
import {recoverScores,prefix,mergedScores} from '../games/conexiones/scores.mjs';

test('reconstruye resultados borrados desde partidas terminadas y respeta partidas parciales', () => {
  const entries = new Map();
  const storage = {get length() {return entries.size;}, key:i=>[...entries.keys()][i],
    getItem:key=>entries.get(key) ?? null, setItem:(key,value)=>entries.set(key,value)};
  storage.setItem('conexiones:v2:scores', JSON.stringify({'2026-11-28':false}));
  for (const [day,outcome] of [['2026-11-29','win'],['2026-11-30','loss'],['2026-12-01','partial']]) {
    const board = boards[Math.floor(Date.parse(day)/86400000)%11];
    let state = fresh();
    const moves = outcome === 'loss' ? [1,2,3,4].map(column=>board.map(group=>group[column]))
      : board.slice(0, outcome === 'partial' ? 1 : 4).map(group=>group.slice(1));
    for (const move of moves) state = evaluate(board,state,move).state;
    storage.setItem(prefix+day, JSON.stringify(state));
  }
  storage.setItem(prefix+'2026-11-31', '{"solved":[0,1,2,3]}');
  recoverScores(storage);
  recoverScores(storage);
  assert.deepEqual(mergedScores(storage),{'2026-11-28':false,'2026-11-29':true,'2026-11-30':false});
});

test('respeta la rotación anterior, recorre el banco ampliado y conserva el tablero ya iniciado', async () => {
  const {indexFor,boardFor} = await import('../games/conexiones/schedule.mjs');
  const oldIndex = day => Math.floor(Date.parse(day)/86400000)%11;
  assert.equal(indexFor('2026-12-01'), oldIndex('2026-12-01'));
  const cycle = Array.from({length:boards.length},(_,i)=>indexFor('2026-12-'+String(i+2).padStart(2,'0')));
  assert.equal(new Set(cycle).size,boards.length);
  const day = '2026-12-02', legacy = boards[oldIndex(day)];
  assert.equal(boardFor(day,null),boards[11]);
  assert.equal(boardFor(day,{order:legacy.flatMap(group=>group.slice(1)).reverse()}),legacy);
});
