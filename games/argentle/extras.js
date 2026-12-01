import {P} from './jurisdictions.js';
import {neighbors} from './neighbors.js';
import {descriptions, flagName} from '../banderale/flag-data.js';

export function options(target) {
  const start = P.indexOf(target);
  const sequence = Array.from({length:P.length},(_,i)=>P[(start+i*7)%P.length]);
  const flags = [target,...sequence.slice(1,4)].sort((a,b)=>a[0].localeCompare(b[0],'es'));
  const adjacent = neighbors[target[0]];
  const answer = adjacent[start % adjacent.length] ?? 'Ninguna';
  const distractors = sequence.filter(p=>p!==target && !adjacent.includes(p[0])).slice(0,3).map(p=>p[0]);
  return {flags,answer,choices:[answer,...distractors].sort((a,b)=>a.localeCompare(b,'es'))};
}

export function renderExtras(target, saved, record) {
  const {flags,answer,choices} = options(target);
  const flagRoot = document.getElementById('flag-bonus'), neighborRoot = document.getElementById('neighbor-bonus');
  flagRoot.replaceChildren();
  neighborRoot.replaceChildren();
  function showFlag(root,province) {
    const img = new Image();
    img.src = '../banderale/flags/'+flagName(province)+'.png';
    img.alt = descriptions[flagName(province)];
    root.append(img);
  }
  if (flags.some(p=>p[0]===saved.flag)) {
    flagRoot.append((saved.flag===target[0]?'¡Correcto! ':'Elegiste '+saved.flag+'. ')+'Esta es la bandera de '+target[0]+'.');
    showFlag(flagRoot,target);
  } else for (const [i,province] of flags.entries()) {
    const btn = document.createElement('button');
    btn.append('Opción '+(i+1));
    showFlag(btn,province);
    btn.onclick = ()=>record('flag',province[0]);
    flagRoot.append(btn);
  }
  if (choices.includes(saved.neighbor)) {
    const result = saved.neighbor===answer ? '¡Correcto! ' : 'Elegiste '+saved.neighbor+'. ';
    neighborRoot.textContent = result+(answer==='Ninguna'?'No comparte un tramo limítrofe con otra jurisdicción argentina.':'La opción vecina era '+answer+'.');
  } else for (const choice of choices) {
    const btn = document.createElement('button');
    btn.textContent = choice;
    btn.onclick = ()=>record('neighbor',choice);
    neighborRoot.append(btn);
  }
}
