import {dayKey,onDayChange,read,write,shareResult} from '../daily.js';
import {byId,node} from '../cultura-compartida/guess-ui.js';
import {makeBank,makeDeck,editionSeed,editionKey,restoreRound} from './engine.js';
const resources=['./questions.json','../cinearg/films.json','../localidarg/cities.json'];
const bank=makeBank(...await Promise.all(resources.map(async url=>(await fetch(url)).json())));
let practice,edition,seed,deck,state,key;
const prefix='cheche:trivia:r1:';
function save() { write(key,{seed,...state}); }
function start(asPractice,renew=false) {
  practice=asPractice;
  const today=dayKey(),scheduled=editionSeed(today);
  edition=editionKey(today);
  key=prefix+(practice?'practica':edition);
  const saved=read(key,null);
  if (practice) {
    seed=!renew && Number.isSafeInteger(saved?.seed) ? saved.seed
      : ((Number.isSafeInteger(saved?.seed)?saved.seed:scheduled)+1);
    if (seed===scheduled) seed++;
  } else seed=scheduled;
  deck=makeDeck(bank,seed);
  state=restoreRound(deck,saved?.seed===seed?saved:null);
  const url=new URL(location.href);
  if (practice) url.searchParams.set('modo','practica'); else url.searchParams.delete('modo');
  history.replaceState(null,'',url);
  byId('daily').setAttribute('aria-pressed',String(!practice));
  byId('practice').setAttribute('aria-pressed',String(practice));
  byId('status').textContent='';
  save();render();
}
function render() {
  const index=state.advanced;
  const done=index===deck.length;
  byId('round-progress').value=state.answers.length;
  const label=practice?'Práctica':'Semana del '+edition;
  byId('edition').textContent=label+(done?'':' · Pregunta '+(index+1)+' de 30 · '+deck[index].category);
  const board=byId('choices'),detail=byId('explanation');
  board.replaceChildren();detail.replaceChildren();
  byId('end').hidden=!done;
  byId('next').hidden=true;
  if (done) {
    byId('question').textContent='Edición completada';
    const score=state.answers.filter((value,i)=>value===deck[i].answer).length;
    const summary=byId('result');
    summary.replaceChildren(node('strong',score+'/30 correctas'));
    const groups=new Map();
    for (const [i,q] of deck.entries()) groups.set(q.category,(groups.get(q.category)??0)+Number(state.answers[i]===q.answer));
    const list=node('ul');
    for (const [group,count] of groups) list.append(node('li',group+' · '+count+'/5'));
    summary.append(list);return;
  }
  const question=deck[index],selected=state.answers[index];
  byId('question').textContent=question.prompt;
  for (const option of question.options) {
    const button=node('button',option);
    if (selected!==undefined) {
      button.disabled=true;
      if (option===question.answer) {button.className='correct';button.append(' · Correcta');}
      else if (option===selected) {button.className='wrong';button.append(' · Tu respuesta');}
    } else button.onclick=()=>{
      if (!practice && edition!==editionKey(dayKey())) {start(false);return;}
      if (state.answers.length!==index) return;
      state.answers.push(option);save();render();byId('next').focus();
    };
    board.append(button);
  }
  if (selected!==undefined) {
    const status=selected===question.answer?'¡Correcto!':'La respuesta era '+question.answer+'.';
    byId('status').textContent=status;
    const link=node('a','Fuente de la respuesta');link.href=question.source;
    detail.append(node('p',question.why),link);
    byId('next').hidden=false;byId('next').textContent=index===29?'Ver resultado':'Siguiente pregunta';
  }
}
byId('daily').onclick=()=>start(false);
byId('practice').onclick=()=>start(true);
byId('another').onclick=()=>{start(true,true);byId('choices').firstElementChild.focus();};
byId('next').onclick=()=>{
  if (state.advanced>=state.answers.length) return;
  state.advanced++;byId('status').textContent='';save();render();
  (byId('choices').firstElementChild??byId('share')).focus();
};
byId('share').onclick=()=>{
  const count=state.answers.filter((answer,i)=>answer===deck[i].answer).length;
  shareResult(['Trivia Argentina · '+(practice?'Práctica':edition),count+'/30',location.origin+location.pathname].join('\n'),byId('status'));
};
onDayChange(today=>{if(!practice && editionKey(today)!==edition) start(false);});
start(new URLSearchParams(location.search).get('modo')==='practica');
