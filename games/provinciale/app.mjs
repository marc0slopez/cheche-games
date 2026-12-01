import { run, el, button, placePicker } from '../geoarg/session.mjs';
import { places, number } from '../geoarg/atlas.mjs';
import { puzzle,fresh,play,score } from './engine.mjs';
import { sources } from './sources.mjs';
function render(root,p,s,act) {
  el('p','Ronda '+Math.min(3,s.phase+1)+' de 3 · '+score(p,s)+' puntos',root).className='score';
  if(s.phase===0){
    el('h2','¿Qué jurisdicción es?',root);
    const list=el('ol',undefined,root);
    p.clues.slice(0,s.guesses.length+1).forEach(clue=>el('li',clue,list).className='clue');
    const input=placePicker(root,places,'Jurisdicción','Adivinar',act);
    input.dataset.focus='';
    if(s.guesses.length)el('p','Intentos anteriores: '+s.guesses.join(' · '),root);
    return;
  }
  el('h2',p.target.name,root);
  el('p',(s.identified?'La descubriste en '+s.guesses.length+(s.guesses.length===1?' intento.':' intentos.'):'La jurisdicción era '+p.target.name+'.')+' Allí se encuentra '+p.target.landmark+'.',root);
  el('a','Conocé este lugar',root).href=sources[p.target.name];
  if(!s.end){
    const r=p.rounds[s.phase-1];
    el('h2',r.question,root);
    const box=el('div',undefined,root);box.className='choices';
    for(const name of r.choices)button(name,()=>act(name),box);
    box.firstElementChild.dataset.focus='';
  }else{
    el('h2',score(p,s)===3?'¡Recorrido perfecto!':'Recorrido completado',root);
    el('p','Obtuviste '+score(p,s)+'/3. En el Censo 2022 se contaron '+number(p.target.pop)+' habitantes.',root).className='outcome';
  }
  if(s.answers.length){
    const list=el('ul',undefined,root);list.className='history';
    s.answers.forEach((a,i)=>el('li',p.rounds[i].question+' '+p.rounds[i].answer+' · '+(a===p.rounds[i].answer?'Acertaste':'Elegiste '+a),list));
  }
}
run({id:'provinciale',title:'Provinciale',puzzle,fresh,play,render,identity:p=>p.target.name,summary:(p,s)=>score(p,s)+'/3 rondas · '+[s.identified,...s.answers.map((a,i)=>a===p.rounds[i].answer)].map(v=>v?'🟩':'⬜').join('')});
