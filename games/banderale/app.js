import {P, feedback, flagName, makeRound, nextPractice, resolve, restoreRound, revealCount, submit} from './engine.js';
import {directionName} from '../argentle/engine.js';
import {openChallenge} from '../challenge-session.js';
const $ = id => document.getElementById(id);
for (const [name] of P) $('options').append(new Option(name,name));

let imageURL;
function render({target,cells},state) {
  const url = 'flags/'+flagName(target)+'.png';
  if (url !== imageURL) {
    imageURL = url;
    $('picture').src = url;
    $('guess').value = '';
  }
  const count = revealCount(state);
  $('cover').replaceChildren();
  for (let i=0; i<6; i++) {
    const tile = document.createElement('span');
    tile.classList.toggle('open',cells.slice(0,count).includes(i));
    $('cover').append(tile);
  }
  document.querySelectorAll('.reveal-track i').forEach((marker, i) => marker.classList.toggle('revealed', i < count));
  $('progress').textContent = count+'/6 partes visibles · '+state.guesses.length+'/6 intentos';
  $('flag').setAttribute('aria-label',state.finished ? 'Bandera de '+target[0] : 'Bandera con '+count+' de 6 partes visibles');
  $('guess').disabled = $('submit').disabled = state.finished || !($('picture').complete && $('picture').naturalWidth);
  $('end').hidden = !state.finished;
  $('history').replaceChildren();
  for (const name of state.guesses) {
    const [km,arrow,pct] = feedback(resolve(name),target);
    const li = document.createElement('li');
    li.textContent = name+' · '+km.toLocaleString('es-AR')+' km · '+arrow+' '+directionName(arrow)+' · '+pct+'%';
    $('history').append(li);
  }
  if (state.finished) {
    $('answer').textContent = target[0];
    $('status').textContent = state.won ? '¡Acertaste!' : 'Se terminaron los intentos.';
  }
}
$('picture').onload = () => {
  $('flag').style.setProperty('--ratio',String($('picture').naturalWidth/$('picture').naturalHeight));
  if ($('end').hidden) $('submit').disabled = $('guess').disabled = false;
};
$('picture').onerror = () => {
  $('submit').disabled = $('guess').disabled = true;
  $('status').textContent = 'No se pudo cargar la bandera. Recargá para reintentar.';
};
const game = openChallenge({slug:'banderale',makeRound,nextPractice,restore:restoreRound,render,
  summary:(_round,state,label)=>'Banderale 🇦🇷 '+label+' '+(state.won?state.guesses.length:'X')+'/6\n'+state.guesses.map((_,i)=>state.won&&i===state.guesses.length-1?'🟩':'⬜').join('')
});
$('form').onsubmit = event => {
  event.preventDefault();
  if ($('submit').disabled) return;
  const input = $('guess');
  const accepted = game.update(({target},state)=>submit(state,input.value,target));
  if (!accepted) {
    $('status').textContent = resolve(input.value) ? 'Ya probaste esa respuesta.' : 'Elegí una jurisdicción válida.';
    input.focus(); input.select(); return;
  }
  input.value = '';
  if (!$('end').hidden) $('share').focus();
  else { $('status').textContent = $('history').lastElementChild.textContent; input.focus(); }
};
