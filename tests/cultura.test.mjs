import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {dailyItem,evaluate,lookup,normalize,restore} from '../games/cultura-compartida/engine.js';
import {makeBank,makeDeck,editionKey,editionSeed,restoreRound} from '../games/trivia/engine.js';

const data = async path => JSON.parse(await readFile(new URL('../games/'+path,import.meta.url)));
const [films,cities,written] = await Promise.all([data('cinearg/films.json'),data('localidarg/cities.json'),data('trivia/questions.json')]);
const bank = makeBank(written,films,cities);

test('100 localidades, 24 jurisdicciones, alias y centroides individuales',()=>{
  assert.equal(cities.length,100);
  assert.equal(new Set(cities.map(c=>c.province)).size,24);
  assert.equal(new Set(cities.map(c=>c.id)).size,100);
  assert.equal(lookup(cities,' bariloche ').name,'San Carlos de Bariloche');
  assert.equal(lookup(cities,'CABA').id,'02');
  for (const city of cities) {
    assert(city.lat<0 && city.lon<0 && city.landmark.length>25);
    assert(!(' '+normalize(city.landmark)+' ').includes(' '+normalize(city.name)+' '),city.name);
    assert.match(city.reference,/^https:\/\//);
    assert.match(city.source,/infra\.datos\.gob\.ar/);
  }
});

test('cada película cuenta con cuatro archivos gráficos, pistas y ficha propia',async()=>{
  assert.equal(films.length,20);
  for (const film of films) {
    assert.equal(film.symbols.split(' ').length,4);
    assert.match(film.source,/cinenacional\.com\/pelicula\//);
    assert(film.clue.length>20 && film.why.length>25);
    for (const symbol of film.symbols.split(' ')) {
      const id=Array.from(symbol).map(c=>c.codePointAt(0)).filter(cp=>cp!==0xfe0f).map(cp=>cp.toString(16)).join('-');
      const svg=await readFile(new URL('../games/cinearg/emoji/'+id+'.svg',import.meta.url),'utf8');
      assert.match(svg,/<svg/);
    }
  }
  assert.equal(lookup(films,'9 reinas').name,'Nueve reinas');
  assert.equal(normalize('¡Argentina, 1985!'),'argentina 1985');
});

test('rotación completa y restauración de intentos válidos hasta el cierre',()=>{
  for (const [items,limit] of [[films,3],[cities,6]]) {
    const seen=Array.from({length:items.length},(_,i)=>dailyItem(items,items.length*200+i));
    assert.equal(new Set(seen).size,items.length);
    const target=items[0],other=items[1].name;
    assert.equal(evaluate(items,target,[],'XYZ',limit),'invalid');
    assert.equal(evaluate(items,target,[other],other,limit),'repeat');
    const victory=restore(items,target,{target:target.name,attempts:[other,target.name,items[2].name]},limit);
    assert.deepEqual(victory.attempts,[other,target.name]);
    assert.equal(evaluate(items,target,victory.attempts,items[2].name,limit),'finished');
    const loss=restore(items,target,{target:target.name,attempts:items.slice(1,10).map(x=>x.name)},limit);
    assert.equal(loss.attempts.length,limit);
  }
});

test('semanas jueves–miércoles con 30 preguntas distintas y cinco por tema',()=>{
  assert.equal(editionKey('2026-12-02'),'2026-11-26');
  assert.equal(editionKey('2026-12-03'),'2026-12-03');
  assert.equal(bank.length,75);
  for (let seed=100;seed<140;seed++) {
    const deck=makeDeck(bank,seed),next=makeDeck(bank,seed+1);
    const seen=new Set(deck.map(q=>q.prompt));
    assert.equal(seen.size,30);
    assert(next.every(q=>!seen.has(q.prompt)));
    const counts={};
    for (const q of deck) {
      counts[q.category]=(counts[q.category]??0)+1;
      assert.equal(new Set(q.options).size,4);
      assert(q.options.includes(q.answer));
      assert.match(q.source,/^https:\/\//);
      assert(q.why.length>20);
    }
    assert.deepEqual(Object.values(counts),Array(6).fill(5));
  }
});

test('recarga en feedback, fin de ronda y restauración de estado inválido',()=>{
  const deck=makeDeck(bank,editionSeed('2026-12-01'));
  const answers=deck.map(q=>q.answer);
  assert.deepEqual(restoreRound(deck,{advanced:0,answers:[answers[0]]}),{advanced:0,answers:[answers[0]]});
  assert.deepEqual(restoreRound(deck,{advanced:30,answers}),{advanced:30,answers});
  assert.deepEqual(restoreRound(deck,{advanced:80,answers:['inválida']}),{advanced:0,answers:[]});
});
