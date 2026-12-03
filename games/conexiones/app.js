import {boards, evaluate, finished, fresh, restore} from './engine.mjs';
import {boardFor, indexFor} from './schedule.mjs';
import {prefix, mergedScores, recoverScores} from './scores.mjs';
import {dayKey, onDayChange, read, shareResult, shuffle, write} from '../daily.js';

const $ = selector => document.querySelector(selector);

const icons = ['🟨','🟩','🟦','🟪'];
const selected = new Set();
let mode, day = dayKey(), board, state, practiceIndex;
const dailyIndex = () => indexFor(day);

function scores() {
  try { return mergedScores(localStorage); }
  catch { return {}; }
}
try { recoverScores(localStorage); }
catch { /* The daily game remains available if storage is disabled. */ }
function save() {
  if (mode !== 'daily') return;
  write(prefix+day, state);
  if (finished(state)) write(prefix+'scores',{...scores(),[day]:state.solved.length === 4});
}

function controls() {
  const end = finished(state);
  $('#submit').disabled = end || selected.size !== 4;
  $('#clear').disabled = end || !selected.size;
  $('#shuffle').disabled = end;
  $('#selection').textContent = end ? '' : selected.size+' de 4 seleccionadas';
  for (const button of $('#board').children) {
    button.setAttribute('aria-pressed',String(selected.has(button.textContent)));
  }
}

function render() {
  const end = finished(state);
  const solved = $('#solved');
  solved.replaceChildren();
  const show = end ? [...new Set([...state.solved,0,1,2,3])] : state.solved;
  for (const group of show) {
    const box = document.createElement('div'), title = document.createElement('strong');
    box.className = 'group g'+group;
    title.textContent = board[group][0] + (state.solved.includes(group) ? '' : ' · solución');
    box.append(title,board[group].slice(1).join(' · '));
    solved.append(box);
  }

  const grid = $('#board');
  grid.replaceChildren();
  const removed = new Set(state.solved.flatMap(index => board[index].slice(1)));
  if (!end) for (const word of state.order.filter(word => !removed.has(word))) {
    const button = document.createElement('button');
    button.className = 'tile';
    button.classList.toggle('long-word', word.split(/\s+/).some(part => part.length >= 12));
    button.textContent = word;
    button.onclick = () => {
      if (selected.has(word)) selected.delete(word);
      else if (selected.size < 4) selected.add(word);
      else {
        $('#status').textContent = 'Ya elegiste cuatro. Deseleccioná una para cambiarla.';
        return;
      }
      controls();
    };
    grid.append(button);
  }
  $('#lives').textContent = 'Errores restantes: '+(4-state.errors)+' de 4';
  $('#end').hidden = !end;
  controls();
  if (end) $('#status').textContent = state.solved.length === 4
    ? '¡Encontraste todos los grupos!' : 'Fin del desafío. Estas eran las conexiones.';
  const history = $('#history');
  history.replaceChildren();
  for (const move of state.history) {
    const entry = document.createElement('li');
    entry.textContent = move.signature.split('|').join(' · ');
    const count = Math.max(...[0,1,2,3].map(i=>move.groups.filter(g=>g === i).length));
    entry.append(' — '+({4:'Grupo correcto',3:'Faltó una ficha'}[count] ?? 'Sin conexión'));
    history.append(entry);
  }
  $('#attempts').hidden = !state.history.length;
  const results = Object.values(scores());
  $('#stats').textContent = 'Desafíos diarios: '+results.length+' · Victorias: '+results.filter(Boolean).length;
}

function start(next) {
  mode = next;
  if (mode === 'daily') {
    day = dayKey();
    const saved = read(prefix+day,null);
    board = boardFor(day,saved);
    state = restore(board,saved);
  } else {
    practiceIndex = ((practiceIndex ?? dailyIndex())+1) % boards.length;
    if (practiceIndex === dailyIndex()) practiceIndex = (practiceIndex+1) % boards.length;
    board = boards[practiceIndex];
    state = fresh();
  }
  if (!state.order.length) state.order = shuffle(board.flatMap(group => group.slice(1)));
  selected.clear();
  $('#status').textContent = '';
  $('#date').textContent = mode === 'daily' ? day : 'Práctica libre';
  for (const id of ['daily','practice']) {
    $('#'+id).classList.toggle('active',id === mode);
    $('#'+id).setAttribute('aria-pressed',String(id === mode));
  }
  save();
  render();
}

$('#daily').onclick = () => start('daily');
$('#practice').onclick = $('#again').onclick = () => start('practice');
$('#shuffle').onclick = () => {
  state.order = shuffle(state.order);
  save();
  render();
  $('#status').textContent = 'Fichas mezcladas.';
};
$('#clear').onclick = () => {
  selected.clear();
  controls();
  $('#board button')?.focus();
};
$('#submit').onclick = () => {
  const result = evaluate(board,state,[...selected]);
  state = result.state;
  const messages = {
    correct:'¡Grupo correcto! '+(board[state.solved.at(-1)]?.[0] ?? '')+'.',
    near:'¡Te faltó una sola ficha!', wrong:'No forman un grupo.',
    repeat:'Ya probaste esa combinación.', invalid:'Seleccioná cuatro fichas.'
  };
  $('#status').textContent = messages[result.kind];
  selected.clear();
  save();
  render();
  (finished(state) ? $('#share') : $('#board button'))?.focus();
};
$('#share').onclick = () => {
  const label = mode === 'daily' ? day : 'Práctica';
  const grid = state.history.map(move=>move.groups.map(group=>icons[group]).join(''));
  shareResult(['Conexiones 🇦🇷 '+label+' '+state.solved.length+'/4',...grid,location.href].join('\n'),$('#status'));
};
onDayChange(today => { day = today; if (mode === 'daily') start('daily'); });
start('daily');
