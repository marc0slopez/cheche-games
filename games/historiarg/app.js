import {openChallenge} from '../challenge-session.js';
import {confirm,makeRound,move,restoreRound,results} from './engine.js';
const $ = id=>document.getElementById(id);
function render(round,state) {
  const list = $('timeline'), final = results(round,state);
  list.replaceChildren();
  const sequence = state.finished ? final.map(row=>row.event) : state.order.map(id=>round.find(event=>event.id===id));
  for (const [index,event] of sequence.entries()) {
    const item = document.createElement('li'), copy = document.createElement('div');
    item.dataset.id = event.id;
    copy.className = 'card-copy';
    const category = document.createElement('small'), title = document.createElement('strong');
    category.textContent = (index+1)+' · '+event.category+(state.finished?' · '+event.year:'');
    title.textContent = event.title;
    copy.append(category,title); item.append(copy);
    if (state.finished) {
      const row = final[index], note = document.createElement('span'), link = document.createElement('a');
      item.classList.toggle('correct',row.correct);
      note.textContent = row.correct ? 'Posición correcta · ' : 'Tu posición: '+(row.picked+1)+' · ';
      link.href = event.source;
      link.textContent = 'Fuente';
      link.setAttribute('aria-label','Fuente de '+event.title);
      copy.append(note,link);
    } else {
      const controls = document.createElement('div');
      controls.className = 'moves';
      for (const step of [-1,1]) {
        const button = document.createElement('button');
        const direction = step < 0 ? 'Subir' : 'Bajar';
        button.textContent = step<0?'↑':'↓';
        button.dataset.step = step;
        button.disabled = index+step<0 || index+step>=sequence.length;
        button.setAttribute('aria-label',direction+' '+event.title);
        button.onclick = () => {
          game.update((_round,s)=>move(s,event.id,step));
          $('status').textContent = 'Posición '+(index+step+1)+' de 6: '+event.title;
          const moved = list.querySelector('[data-id="'+event.id+'"]');
          const same = moved.querySelector('[data-step="'+step+'"]');
          (same.disabled ? moved.querySelector('button:not(:disabled)') : same).focus();
        };
        controls.append(button);
      }
      item.append(controls);
    }
    list.append(item);
  }
  $('submit').disabled = state.finished;
  $('end').hidden = !state.finished;
  if (state.finished) {
    const count = final.filter(row=>row.correct).length;
    $('score').textContent = count+'/6 posiciones correctas';
    $('status').textContent = 'Orden confirmado. Arriba podés comparar tus posiciones con la cronología.';
  }
}
const game = openChallenge({slug:'historiarg',makeRound,restore:restoreRound,render,
  summary:(round,state,label)=>{
    const rows = results(round,state);
    return 'HistoriARG 🇦🇷 '+label+' '+rows.filter(r=>r.correct).length+'/6\n'+rows.map(r=>r.correct?'🟩':'⬜').join('');
  }
});
$('submit').onclick = () => { game.update((_round,state)=>confirm(state)); $('share').focus(); };
