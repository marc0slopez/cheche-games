import { run, el, button, placePicker } from '../geoarg/session.mjs';
import { outline } from '../geoarg/outline.mjs';
import { places } from '../geoarg/atlas.mjs';
import { puzzle, fresh, play } from './engine.mjs';

let selected=0;
const count = s=>s.values.filter(Boolean).length;
function render(root,board,s,act) {
  el('p',count(s)+'/9 cruces · '+(3-s.misses.length)+' errores disponibles',root).className='score';
  const grid=el('div',undefined,root); grid.className='matrix';
  const axis=el('span','Cruces',grid);axis.className='axis-corner';
  for (const c of board.columns) el('span',c.label,grid);
  const tiles=[];
  const field=el('div',undefined,root);field.className='field';
  function pick(i) {
    selected=i;
    tiles.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
    field.replaceChildren();
    if(s.end)return;
    const name=board.rows[Math.floor(i/3)].label+' × '+board.columns[i%3].label;
    placePicker(field,places,name,'Confirmar cruce',value=>{
      if (act({cell:i,name:value}) && !s.end) root.querySelectorAll('.matrix button')[i]?.focus();
    });
    if(s.values[i])button('Liberar casilla',()=>act({cell:i,name:null}),field);
  }
  board.rows.forEach((row,r)=>{
    el('span',row.label,grid);
    board.columns.forEach((column,c)=>{
      const i=r*3+c, b=button(places.find(p=>p.name===s.values[i])?.short ?? '+',()=>pick(i),grid);
      b.setAttribute('aria-label',row.label+' × '+column.label+' · '+(s.values[i]??'vacía'));
      if(s.values[i]){b.className='filled'; b.prepend(outline(s.values[i]));}
      b.disabled=s.end; tiles.push(b);
    });
  });
  if(s.end){
    el('h2',count(s)===9?'¡Grilla completa!':'Se agotaron los intentos',root);
    const details=el('details',undefined,root);el('summary','Ver una solución posible',details);
    const list=el('ol',undefined,details);
    board.solution.forEach((v,i)=>el('li',board.rows[Math.floor(i/3)].label+' × '+board.columns[i%3].label+' — '+v,list));
  }else pick(selected);
}
run({id:'grilla',title:'Grilla Argentina',puzzle,fresh,play,render,identity:b=>[...b.rows,...b.columns].map(axis=>axis.label).join('|'),summary:(_,s)=>count(s)+'/9 cruces · '+s.misses.length+' errores\n'+[0,3,6].map(i=>s.values.slice(i,i+3).map(v=>v?'🟩':'⬜').join('')).join('\n')});
