import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as flag from '../games/banderale/engine.js';
import * as history from '../games/historiarg/engine.js';
import {events} from '../games/historiarg/events.js';

test('24 banderas PNG distintas, seis paneles y retroalimentación en seis intentos',async () => {
  const urls = new Set();
  for (let day=1;day<=24;day++) {
    const round = flag.makeRound(day);
    const path = '../games/banderale/flags/'+flag.flagName(round.target)+'.png';
    const image = await readFile(new URL(path,import.meta.url));
    assert.equal(image.subarray(1,4).toString(),'PNG');
    assert.ok(image.readUInt32BE(16)>=250);
    urls.add(path);
    assert.deepEqual([...round.cells].sort(),[0,1,2,3,4,5]);
    let state = flag.restoreRound(round,null);
    assert.equal(flag.submit(state,'inexistente',round.target),state);
    for (const [i,guess] of flag.P.filter(g=>g!==round.target).slice(0,6).entries()) {
      assert.equal(flag.revealCount(state),i+1);
      state = flag.submit(state,guess[0],round.target);
      assert.equal(flag.submit(state,guess[0],round.target),state);
    }
    assert.ok(state.finished && !state.won);
    assert.deepEqual(flag.restoreRound(round,state),state);
    const win = flag.submit(flag.restoreRound(round,null),round.target[0],round.target);
    assert.ok(win.finished && win.won);
    assert.equal(flag.revealCount(win),6);
  }
  assert.equal(urls.size,24);
  const daily=20000,seenPractice=new Set();
  let seed=daily;
  for(let i=0;i<46;i++) {
    seed=flag.nextPractice(seed,daily);
    const target=flag.makeRound(seed).target;
    assert.notEqual(target,flag.makeRound(daily).target);
    seenPractice.add(target);
  }
  assert.equal(seenPractice.size,23);
});

test('HistoriARG selecciona seis años distintos con variedad temática y fuentes en todos los eventos',()=>{
  const seen = new Set();
  for (const event of events) {
    assert.ok(event.title && event.category && /^https:\/\//.test(event.source));
    assert.ok(Number.isInteger(event.year));
    assert.ok(!seen.has(event.id)); seen.add(event.id);
  }
  const used = new Set();
  for (let seed=20000;seed<20366;seed++) {
    const round=history.makeRound(seed);
    assert.deepEqual(round,history.makeRound(seed));
    assert.equal(round.length,6); assert.equal(new Set(round.map(e=>e.year)).size,6);
    assert.ok(new Set(round.map(e=>e.category)).size>=3);
    assert.ok(round.some((e,i)=>i && e.year<round[i-1].year));
    round.forEach(e=>used.add(e.id));
  }
  assert.equal(used.size,events.length);
});

test('HistoriARG acepta edición reversible, valida guardados y puntúa posiciones exactas solo al cierre',()=>{
  const round = history.makeRound(20125);
  const initial = history.restoreRound(round,null);
  assert.deepEqual(history.restoreRound(round,{order:Array(6).fill(initial.order[0]),finished:true}),initial);
  assert.equal(history.move(initial,initial.order[0],-1),initial);
  const changed = history.move(initial,initial.order[0],1);
  assert.deepEqual(history.restoreRound(round,changed),changed);
  assert.deepEqual(history.move(changed,initial.order[0],-1),initial);
  const sorted = [...round].sort((a,b)=>a.year-b.year).map(e=>e.id);
  const swapped = [sorted[1],sorted[0],...sorted.slice(2)];
  for (const [order,score] of [[sorted,6],[swapped,4],[[...sorted].reverse(),0]]) {
    const end=history.confirm({order,finished:false});
    assert.equal(history.confirm(end),end);
    assert.equal(history.move(end,order[2],1),end);
    assert.equal(history.results(round,end).filter(result=>result.correct).length,score);
    assert.deepEqual(history.restoreRound(round,end),end);
  }
});

test('extras de Argentle cubren 24 jurisdicciones con respuesta única y grafo simétrico',async()=>{
  const {options} = await import('../games/argentle/extras.js');
  const {neighbors} = await import('../games/argentle/neighbors.js');
  const {descriptions} = await import('../games/banderale/flag-data.js');
  for (const target of flag.P) {
    const {flags,choices,answer} = options(target);
    assert.equal(new Set(flags).size,4);
    assert.ok(flags.includes(target));
    assert.ok(descriptions[flag.flagName(target)]?.length>20);
    const valid = neighbors[target[0]];
    for (const neighbor of valid) assert.ok(neighbors[neighbor].includes(target[0]));
    assert.equal(new Set(choices).size,4);
    assert.deepEqual(choices.filter(v=>valid.includes(v) || (!valid.length&&v==='Ninguna')),[answer]);
    assert.ok(!choices.includes(target[0]));
  }
  assert.deepEqual(neighbors['Ciudad Autónoma de Buenos Aires'],['Buenos Aires']);
  assert.deepEqual(neighbors['Tierra del Fuego'],[]);
});
