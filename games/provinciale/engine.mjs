import { places, seeded } from '../geoarg/atlas.mjs';

const bands=['Menos de 500 mil','500 mil a menos de 1 millón','1 a menos de 2 millones','2 millones o más'];
export function puzzle(seed) {
  const target=places[seed % places.length], isCity=target.short==='CABA';
  const capacity=target.pop<500000 ? 0 : target.pop<1000000 ? 1 : target.pop<2000000 ? 2 : 3;
  const wrong=seeded(places.filter(p=>p!==target && p.short!=='CABA'),seed*981);
  const clues=[
    target.area>=100000 ? 'Su superficie supera los 100.000 km².' : 'Su superficie es menor a 100.000 km².',
    target.lat<-35 ? 'Su punto de referencia queda al sur del paralelo 35° S.' : 'Su punto de referencia queda al norte del paralelo 35° S.',
    'En su territorio se encuentra '+target.landmark+'.',
    isCity ? 'Es una ciudad autónoma y sede del gobierno nacional.' : 'Su capital provincial empieza con «'+target.capital.slice(0,3)+'».'
  ];
  const answer=isCity?'Capital federal':target.capital;
  const choices=isCity?['Capital federal','Capital de la provincia de Buenos Aires','Territorio nacional','Capital alterna de la Patagonia']:
    seeded([answer,...wrong.slice(0,3).map(p=>p.capital)],seed*83);
  return {target,clues,rounds:[
    {question:isCity?'¿Qué función cumple esta ciudad?':'¿Cuál es su capital provincial?',choices,answer},
    {question:'¿Cuántas personas contó el Censo 2022 en esta jurisdicción?',choices:bands,answer:bands[capacity]}
  ]};
}
export const fresh=()=>({guesses:[],answers:[],identified:false,phase:0,end:false});
export function play(p,s,choice) {
  if(s.end || typeof choice!=='string') return {changed:false};
  if(s.phase===0){
    if(!places.some(v=>v.name===choice))return {changed:false,message:'Elegí una jurisdicción válida.'};
    if(s.guesses.includes(choice))return {changed:false,message:'Ya probaste esa jurisdicción.'};
    const guesses=[...s.guesses,choice],identified=choice===p.target.name;
    const phase=identified||guesses.length===4?1:0;
    return {changed:true,state:{...s,guesses,identified,phase},message:identified?'¡Encontraste la jurisdicción!':phase?'Se agotaron los intentos.':'Se reveló la siguiente pista.'};
  }
  const round=p.rounds[s.phase-1];
  if(!round.choices.includes(choice))return {changed:false,message:'Elegí una opción válida.'};
  const answers=[...s.answers,choice],end=answers.length===2;
  return {changed:true,state:{...s,answers,phase:s.phase+1,end},message:choice===round.answer?'¡Correcto!':'La respuesta era '+round.answer+'.'};
}
export const score=(p,s)=>Number(s.identified)+s.answers.filter((a,i)=>a===p.rounds[i].answer).length;
