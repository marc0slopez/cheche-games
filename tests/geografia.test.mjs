import { test } from 'node:test';
import assert from 'node:assert/strict';
import { places } from '../games/geoarg/atlas.mjs';
import * as grid from '../games/grilla/engine.mjs';
import * as geo from '../games/geoarg/engine.mjs';
import * as prov from '../games/provinciale/engine.mjs';
import { sources } from '../games/provinciale/sources.mjs';

test('24 jurisdicciones y totales publicados por INDEC',()=>{
  assert.equal(new Set(places.map(p=>p.name)).size,24);
  assert.equal(places.reduce((s,p)=>s+p.pop,0),45892285);
  assert.equal(places.reduce((s,p)=>s+p.homes,0),17783029);
  assert(places.every(p=>p.density>0 && p.houseShare>0 && p.houseShare<100 && p.occupancy>0 && p.occupancy<100));
  assert.equal(places.find(p=>p.short==='CABA').distance,0);
});

test('365 grillas solubles; todas las respuestas satisfacen ambos criterios y ninguna se repite',()=>{
  const variants=new Set();
  for(let seed=20000;seed<20365;seed++){
    const b=grid.puzzle(seed); assert.equal(new Set(b.solution).size,9);
    variants.add([...b.rows,...b.columns].map(a=>a.label).join('|'));
    let s=grid.fresh();
    b.solution.forEach((name,cell)=>{
      const p=places.find(x=>x.name===name);
      assert(b.rows[Math.floor(cell/3)].fits(p)&&b.columns[cell%3].fits(p));
      s=grid.play(b,s,{cell,name}).state;
    });
    assert(s.end);assert.equal(grid.play(b,s,null).changed,false);
  }
  assert(variants.size>100);
});
test('Grilla ofrece alternativas, sustitución, corrección de fila/columna y tres errores',()=>{
  const b=grid.puzzle(20000), good=b.cells.findIndex(c=>c.length>=2);
  let s=grid.play(b,grid.fresh(),{cell:good,name:b.cells[good][0]}).state;
  assert(!grid.play(b,s,{cell:(good+1)%9,name:b.cells[good][0]}).changed);
  s=grid.play(b,s,{cell:good,name:b.cells[good][1]}).state;
  s=grid.play(b,s,{cell:good,name:null}).state;assert(!s.values[good]);
  const invalid=places.filter(p=>!b.cells[good].includes(p.name)).slice(0,3);
  for(const p of invalid){
    const move={cell:good,name:p.name};
    const result=grid.play(b,s,move);assert.match(result.message,/No cumple/);
    s=result.state;assert.equal(grid.play(b,s,move).changed,false);
  }
  assert(s.end);
});
test('GeoARG presenta 9 métricas distintas, nueve turnos y ranking calculado para las 24 jurisdicciones',()=>{
  assert.equal(new Set(geo.categories.map(c=>c.key)).size,9);
  const deck=geo.puzzle(20422); assert.equal(new Set(deck).size,9);
  let s=geo.fresh();
  for(let i=0;i<9;i++){
    const c=geo.categories[i];
    assert(c.rank.every(r=>Number.isInteger(r)&&r>=1&&r<=24));assert(c.rank.includes(1));
    s=geo.play(deck,s,i).state;assert.equal(geo.play(deck,s,i).changed,false);
  }
  assert(s.end);assert(geo.total(deck,s.choices)>=geo.optimum(deck));
  // Exhaustive search on a shorter deck is independent of the assignment DP.
  const short=deck.slice(0,3);
  const totals=[];
  for(let a=0;a<9;a++)for(let b=0;b<9;b++)for(let c=0;c<9;c++)
    if(new Set([a,b,c]).size===3)totals.push(geo.total(short,[a,b,c]));
  assert.equal(geo.optimum(short),Math.min(...totals));
});
test('Provinciale acepta cuatro intentos distintos, bonificaciones, fuentes y condición federal de CABA',()=>{
  for(let seed=0;seed<24;seed++){
    const b=prov.puzzle(seed); assert.match(sources[b.target.name],/^https:/);
    assert.equal(new Set(b.clues).size,4);
    if(b.target.short==='CABA') assert.equal(b.rounds[0].answer,'Capital federal');
    let s=prov.play(b,prov.fresh(),b.target.name).state;
    for(const r of b.rounds){
      assert.equal(new Set(r.choices).size,4);assert(r.choices.includes(r.answer));
      s=prov.play(b,s,r.answer).state;
    }
    assert(s.end);assert.equal(prov.score(b,s),3);
    s=prov.fresh();
    for(const p of places.filter(p=>p!==b.target).slice(0,4)){
      s=prov.play(b,s,p.name).state;assert(!prov.play(b,s,p.name).changed);
    }
    for(const r of b.rounds)s=prov.play(b,s,r.choices.find(c=>c!==r.answer)).state;
    assert(s.end);assert.equal(prov.score(b,s),0);
  }
});
