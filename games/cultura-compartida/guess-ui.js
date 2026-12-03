import {dayKey,onDayChange,read,write,shareResult} from '../daily.js';
import {dailyItem,dayNumber,evaluate,lookup,restore} from './engine.js';

export const byId = id => document.getElementById(id);
export function node(tag,text,className) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (className) el.className = className;
  return el;
}
export function mountGuess({id,title,items,limit,manualHints,showCue,hints,reveal}) {
  const prefix = 'cheche:'+id+':r1:';
  let day,practice,target,state,key;
  const options = byId('options');
  for (const item of [...items].sort((a,b)=>a.name.localeCompare(b.name,'es'))) options.append(new Option(item.name));
  function finished() { return state.attempts.includes(target.name) || state.attempts.length === limit; }
  function enter(asPractice,renew=false) {
    practice = asPractice;
    day = dayKey();
    const url = new URL(location.href);
    if (practice) url.searchParams.set('modo','practica'); else url.searchParams.delete('modo');
    history.replaceState(null,'',url);
    key = prefix+(practice ? 'practica' : day);
    const saved = renew ? null : read(key,null);
    target = dailyItem(items,dayNumber(day));
    if (practice) {
      const previous = lookup(items,read(key,null)?.target);
      const resumed = lookup(items,saved?.target);
      const daily = target;
      const pool = items.filter(item=>item !== daily && item !== previous);
      target = resumed && resumed !== daily ? resumed : pool[Math.floor(Math.random()*pool.length)];
    }
    state = restore(items,target,saved,limit);
    write(key,state);
    byId('daily').setAttribute('aria-pressed',String(!practice));
    byId('practice').setAttribute('aria-pressed',String(practice));
    byId('status').textContent='';
    byId('answer').value='';
    showCue(target,byId('cue'));
    render();
  }
  function render() {
    const done = finished(),used = state.attempts.length;
    byId('edition').textContent=(practice?'Práctica':'Desafío del '+day)+' · '+used+' de '+limit+' intentos';
    const count = manualHints ? state.hints : Math.min(2,used);
    const clues = hints(target);
    byId('hints').replaceChildren(...clues.slice(0,count).map(t=>node('li',t)));
    const hint = byId('hint');
    hint.hidden = !manualHints || done;
    hint.disabled = count===2;
    hint.textContent=count===2?'Ya viste las dos pistas':'Ver pista '+(count+1)+' de 2';
    const log=state.attempts.map(name=>node('li',name+' · '+(name===target.name?'Correcta':'Incorrecta')));
    byId('log').replaceChildren(...log);
    byId('answer').disabled = done;
    byId('form').querySelector('button').disabled = done;
    byId('end').hidden = !done;
    if (done) {
      const result = byId('result');
      result.replaceChildren(node('h2',state.attempts.includes(target.name)?'¡Acertaste!':'Fin de la partida'),node('strong',target.name),node('p',reveal(target)));
      const link=node('a',id==='cinearg'?'Ficha de la película':'Fuente geográfica');
      link.href=target.source;
      result.append(link);
      if (target.reference) {
        const heritage=node('a','Patrimonio y turismo');
        heritage.href=target.reference;
        result.append(' · ',heritage);
      }
    }
  }
  byId('daily').onclick=()=>enter(false);
  byId('practice').onclick=()=>enter(true);
  byId('another').onclick=()=>{enter(true,true);byId('answer').focus();};
  byId('hint').onclick=()=>{
    if (finished() || state.hints>=2) return;
    state.hints++;write(key,state);render();
    byId('status').textContent=hints(target)[state.hints-1];
  };
  byId('form').onsubmit=event=>{
    event.preventDefault();
    if (!practice && day!==dayKey()) { enter(false);byId('status').textContent='Empezó un nuevo desafío diario.';return; }
    const input=byId('answer'),verdict=evaluate(items,target,state.attempts,input.value,limit);
    if (verdict==='finished') return;
    if (verdict==='invalid'||verdict==='repeat') {
      byId('status').textContent=verdict==='repeat'?'Ya probaste esa respuesta.':'Elegí una opción del catálogo.';
      input.focus();input.select();return;
    }
    state.attempts.push(lookup(items,input.value).name);
    write(key,state);input.value='';render();
    byId('status').textContent=finished()?(verdict==='correct'?'¡Respuesta correcta!':'Se terminaron los intentos.'):('Intento incorrecto. '+(!manualHints&&state.attempts.length<=2?'Se abrió otra pista.':!manualHints?'Ya están visibles todas las pistas.':'Podés pedir una pista.'));
    (finished()?byId('share'):input).focus();
  };
  byId('share').onclick=()=>{
    const won=state.attempts.includes(target.name),label=practice?'Práctica':day;
    const grid=state.attempts.map(a=>a===target.name?'🟩':'⬜').join('');
    shareResult([title+' · '+label+' · '+(won?state.attempts.length:'X')+'/'+limit,grid,location.origin+location.pathname].join('\n'),byId('status'));
  };
  onDayChange(nextDay=>{
    if (!practice) enter(false);
    else if (target === dailyItem(items,dayNumber(nextDay))) enter(true,true);
  });
  enter(new URLSearchParams(location.search).get('modo')==='practica');
}
