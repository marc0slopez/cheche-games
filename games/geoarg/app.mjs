import { outline } from './outline.mjs';
import { run, el, button } from './session.mjs';
import { places, number } from './atlas.mjs';
import { categories,puzzle,fresh,play,total,optimum } from './engine.mjs';
function render(root,deck,s,act) {
  const score=total(deck,s.choices);
  el('p',s.choices.length+'/9 asignaciones · '+score+' puntos',root).className='score';
  if(!s.end){
    const place=places[deck[s.choices.length]];
    const card=el('div',undefined,root);card.className='province-card';
    const text=el('div',undefined,card);
    el('span','Jurisdicción '+(s.choices.length+1)+' de 9',text).className='card-caption';
    el('h2',place.short,text).className='current';
    card.append(outline(place.name));
    el('h3','Elegí una categoría',root);
    const grid=el('div',undefined,root);grid.className='choices';
    categories.forEach((cat,i)=>{
      const b=button(cat.label,()=>act(i),grid); b.disabled=s.choices.includes(i);
      b.dataset.metric=cat.key;
      const mark=el('span','',b); mark.className='metric-mark';mark.setAttribute('aria-hidden','true');
    });
    grid.querySelector('button:not(:disabled)').dataset.focus='';
  }else{
    const best=optimum(deck);
    el('h2',score===best?'¡Asignación óptima!':'Terminaste las nueve asignaciones',root);
    el('p','Tu total: '+score+' puntos. Mínimo posible para esta secuencia: '+best+'. Diferencia: '+(score-best)+'.',root).className='outcome';
  }
  if(s.choices.length){
    el('h2','Tus asignaciones',root);
    const list=el('ol',undefined,root);list.className='history';
    s.choices.forEach((choice,i)=>{
      const cat=categories[choice], p=places[deck[i]];
      const value = ['lat','lon'].includes(cat.key) ? number(Math.abs(p[cat.key]))+'° '+(cat.key==='lat'?'S':'O') : number(p[cat.key])+' '+cat.unit;
      const row=el('li',undefined,list);
      const copy=el('div',undefined,row);
      el('strong',p.short,copy);el('span',cat.label+' · '+value,copy);
      el('b','Puesto '+cat.rank[deck[i]]+'/24',row);
    });
  }
}
run({id:'geoarg',title:'GeoARG',puzzle,fresh,play,render,identity:deck=>deck.join(','),summary:(deck,s)=>total(deck,s.choices)+' puntos · mínimo posible '+optimum(deck)});
