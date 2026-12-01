import {P, dayKey, directionName, feedback, fresh, resolve, restore, submit, targetFor} from './engine.js';
import {renderExtras} from './extras.js';
import {silhouettes} from './silhouettes.js';
import {onDayChange, read, shareResult, write} from '../daily.js';

const $ = selector => document.querySelector(selector);
const prefix = 'argentle:v2:';
let day = dayKey(), mode, target, state, extras;

for (const [name] of P) $('#options').append(new Option(name, name));

function save() {
  if (mode !== 'daily') return;
  write(prefix + day, state);
  if (state.finished) {
    const scores = {...read(prefix+'scores', {})};
    scores[day] = {won:state.won, attempts:state.guesses.length};
    write(prefix+'scores', scores);
  }
}

function stats() {
  const scores = read(prefix+'scores', {});
  const games = Object.values(scores).filter(score => typeof score?.won === 'boolean');
  const wins = games.filter(score => score.won).length;
  const date = new Date(day+'T00:00:00Z');
  if (!scores[day]) date.setUTCDate(date.getUTCDate()-1);
  let streak = 0;
  while (scores[date.toISOString().slice(0,10)]?.won) {
    streak++;
    date.setUTCDate(date.getUTCDate()-1);
  }
  const root = $('#stats');
  root.replaceChildren();
  for (const [label, value] of [['Jugadas',games.length], ['Victorias',(games.length ? Math.round(wins/games.length*100) : 0)+'%'], ['Racha',streak]]) {
    const block = document.createElement('div'), number = document.createElement('strong');
    number.textContent = value;
    block.append(number, label);
    root.append(block);
  }
}

function bonus() {
  const root = $('#capital');
  const national = target === P[23];
  $('#bonus h3').textContent = national ? 'Ronda extra · ¿Cuál es la capital del país?' : 'Ronda extra · ¿Cuál es su capital?';
  root.replaceChildren();
  if (state.capital !== null) {
    root.textContent = (state.capital ? '¡Correcto! ' : 'La respuesta era ') + target[3];
    return;
  }
  const offset = P.indexOf(target);
  const answers = [0,5,11,17].map(step => P[(offset+step)%P.length][3]).sort((a,b)=>a.localeCompare(b,'es'));
  for (const answer of answers) {
    const button = document.createElement('button');
    button.textContent = answer;
    button.onclick = () => {
      state.capital = answer === target[3];
      save();
      bonus();
      $('#share').focus();
    };
    root.append(button);
  }
}

function cell(row, text) {
  const element = document.createElement('span');
  element.setAttribute('role', 'cell');
  element.textContent = text;
  row.append(element);
  return element;
}

function extraRounds() {
  renderExtras(target,extras,(type,choice)=>{
    extras = {...extras,[type]:choice};
    if (mode === 'daily') write('argentle:extras:'+day,extras);
    extraRounds();
    document.getElementById(type==='flag' ? 'flag-bonus' : 'neighbor-bonus').focus();
  });
}

function render() {
  const rows = $('#rows');
  rows.replaceChildren();
  for (let index = 0; index < 6; index++) {
    const row = document.createElement('div');
    row.className = 'row';
    row.setAttribute('role','row');
    const name = state.guesses[index];
    if (name) {
      const [km, arrow, percent] = feedback(resolve(name), target);
      row.classList.toggle('correct', name === target[0]);
      cell(row, name);
      cell(row, km.toLocaleString('es-AR')+' km');
      const direction = cell(row, arrow+' ');
      const label = document.createElement('span');
      label.className = 'direction-text';
      label.textContent = directionName(arrow);
      direction.append(label);
      const proximity = cell(row, percent+'%');
      const bar = document.createElement('span'), fill = document.createElement('i');
      bar.className = 'bar';
      fill.style.width = percent+'%';
      bar.append(fill);
      proximity.append(bar);
    } else {
      for (const text of ['#'+(index+1),'—','—','—']) cell(row, text);
    }
    rows.append(row);
  }
  $('#end').hidden = !state.finished;
  const remaining = 6 - state.guesses.length;
  $('#message').textContent = state.finished
    ? (state.won ? '¡Acertaste! ' : 'Se terminaron los intentos. ') + target[0] + '.'
    : remaining === 1 ? 'Te queda un intento.' : 'Te quedan '+remaining+' intentos.';
  if (state.finished) {
    $('#answer').textContent = target[0];
    bonus();
    extraRounds();
  }
  $('#guess').disabled = $('#submit').disabled = state.finished || !silhouettes[target[0]];
  stats();
}

function start(next) {
  mode = next;
  if (mode === 'daily') {
    day = dayKey();
    target = targetFor(day);
    state = restore(read(prefix+day, null), target);
  } else {
    const candidates = P.filter(province => province !== target && province !== targetFor(day));
    target = candidates[Math.floor(Math.random()*candidates.length)];
    state = fresh();
  }
  for (const id of ['daily','practice']) {
    $('#'+id).classList.toggle('active',id === mode);
    $('#'+id).setAttribute('aria-pressed',String(id === mode));
  }
  extras = mode === 'daily' ? (read('argentle:extras:'+day,{}) ?? {}) : {};
  $('#more-bonus').open = false;
  $('#date').textContent = mode === 'daily' ? day : 'Práctica libre';
  $('#guess').value = '';
  const path = silhouettes[target[0]];
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 320 240');
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label','Silueta de la jurisdicción');
  const outline = document.createElementNS(svg.namespaceURI,'path');
  outline.setAttribute('d',path ?? '');
  outline.setAttribute('fill','#247aa8');
  outline.setAttribute('fill-rule','evenodd');
  svg.append(outline);
  $('#map').replaceChildren(path ? svg : 'Error de datos cartográficos.');
  render();
}

$('#daily').onclick = () => start('daily');
$('#practice').onclick = $('#again').onclick = () => start('practice');
$('#help').onclick = () => { $('#rules').open = !$('#rules').open; };
$('#rules').ontoggle = () => $('#help').setAttribute('aria-expanded',String($('#rules').open));
$('#form').onsubmit = event => {
  event.preventDefault();
  if (!silhouettes[target[0]] || state.finished) return;
  const input = $('#guess'), answer = resolve(input.value);
  const next = submit(state,input.value,target);
  if (next === state) {
    $('#message').textContent = answer ? 'Ya probaste esa respuesta.' : 'Elegí una jurisdicción válida.';
    input.focus();
    input.select();
    return;
  }
  state = next;
  save();
  input.value = '';
  render();
  if (!state.finished) {
    const [km,arrow,percent] = feedback(answer,target);
    $('#message').prepend(answer[0]+': '+km.toLocaleString('es-AR')+' km hacia el '+directionName(arrow)+', '+percent+'% de cercanía. ');
    input.focus();
  } else $('#share').focus();
};

$('#share').onclick = () => {
  const grid = state.guesses.map(name => {
    const pct = feedback(resolve(name),target)[2];
    const filled = pct === 100 ? 5 : Math.min(4,Math.round(pct/20));
    return '🟩'.repeat(filled)+'⬜'.repeat(5-filled);
  });
  const label = mode === 'daily' ? day : 'Práctica';
  shareResult(['Argentle 🇦🇷 '+label+' '+(state.won ? state.guesses.length : 'X')+'/6', ...grid, location.href].join('\n'), $('#message'));
};
onDayChange(today => { day = today; if (mode === 'daily') start('daily'); });
start('daily');
