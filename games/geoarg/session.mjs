import { dayKey, onDayChange, read, write, shareResult } from '../daily.js';

export function el(tag, text, parent) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (parent) parent.append(node);
  return node;
}

export function button(text, action, parent) {
  const node = el('button',text,parent);
  node.type = 'button';
  node.onclick = action;
  return node;
}

export function run(game) {
  const board = document.querySelector('#board'), status = document.querySelector('#status');
  let date, puzzle, state, moves, mode, previousPractice;
  const key = () => game.id+':v1:'+date;
  function start(next) {
    mode = next;
    date = dayKey();
    const daily = Math.floor(Date.parse(date+'T00:00Z') / 86400000);
    puzzle = game.puzzle(daily);
    if (mode === 'practice') {
      const dailyId = game.identity(puzzle);
      let seed = daily + 1 + Math.floor(Math.random()*1000000);
      do { puzzle = game.puzzle(seed++); }
      while (game.identity(puzzle) === dailyId || game.identity(puzzle) === previousPractice);
      previousPractice = game.identity(puzzle);
    }
    state = game.fresh();
    const saved = mode === 'daily' ? read(key(),[]) : [];
    moves = [];
    for (const move of Array.isArray(saved) ? saved : []) {
      const result = game.play(puzzle,state,move);
      if (!result.changed) continue;
      state = result.state;
      moves.push(move);
    }
    document.querySelector('#date').textContent = mode === 'daily' ? date : 'Práctica libre';
    document.querySelector('#daily').setAttribute('aria-pressed',String(mode === 'daily'));
    document.querySelector('#practice').setAttribute('aria-pressed',String(mode !== 'daily'));
    status.textContent = '';
    draw();
  }
  function act(move) {
    const result = game.play(puzzle,state,move);
    status.textContent = result.message ?? '';
    if (!result.changed) return false;
    state = result.state;
    moves.push(move);
    if (mode === 'daily') write(key(),moves);
    draw();
    const focus = board.querySelector('[data-focus]') ?? (state.end && document.querySelector('#share'));
    if (focus) focus.focus({preventScroll:true});
    return true;
  }
  function draw() {
    board.replaceChildren();
    game.render(board,puzzle,state,act);
    document.querySelector('#share').hidden = !state.end;
    document.querySelector('#again').hidden = !state.end;
  }
  document.querySelector('#daily').onclick = () => start('daily');
  document.querySelector('#practice').onclick = () => start('practice');
  document.querySelector('#again').onclick = () => start('practice');
  document.querySelector('#share').onclick = () => shareResult(game.title+' · '+(mode==='daily'?date:'Práctica')+'\n'+game.summary(puzzle,state)+'\n'+location.href.split('?')[0],status);
  onDayChange(()=>{ if (mode==='daily') start('daily'); });
  start('daily');
}

export function placePicker(parent, places, labelText, submitText, onPick) {
  const form=el('form',undefined,parent);form.className='field';
  const label=el('label',labelText,form);label.htmlFor='answer';
  const input=el('input',undefined,form);
  input.id='answer';input.setAttribute('list','place-list');input.autocomplete='off';
  input.placeholder='Escribí una jurisdicción';
  const list=el('datalist',undefined,form);list.id='place-list';
  for (const place of places) list.append(new Option(place.name,place.short));
  const confirm=el('button',submitText,form);confirm.type='submit';
  const norm=s=>s.trim().toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  form.onsubmit=event=>{
    event.preventDefault();
    const value=norm(input.value);
    const picked=places.find(p=>norm(p.name)===value || norm(p.short)===value);
    onPick(picked?.name ?? '');
  };
  return input;
}
