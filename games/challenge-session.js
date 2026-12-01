import {dayKey, onDayChange, read, shareResult, write} from './daily.js';

export function openChallenge({slug, makeRound, restore, render, summary, nextPractice = current => current+1}) {
  let mode, day, seed, round, state;
  const $ = id => document.getElementById(id);
  function draw() { render(round,state,mode); }
  function start(next) {
    mode = next;
    day = dayKey();
    const dailySeed = Math.floor(Date.parse(day+'T00:00:00Z')/86400000);
    seed = mode === 'daily' ? dailySeed : nextPractice(seed ?? dailySeed,dailySeed);
    round = makeRound(seed);
    state = restore(round, mode === 'daily' ? read(slug+':1:'+day,null) : null);
    $('date').textContent = mode === 'daily' ? day : 'Práctica libre';
    for (const id of ['daily','practice']) $(id).setAttribute('aria-pressed',String(id===mode));
    $('status').textContent = '';
    draw();
  }
  $('daily').onclick = () => start('daily');
  $('practice').onclick = $('again').onclick = () => start('practice');
  $('share').onclick = () => shareResult(summary(round,state,mode === 'daily' ? day : 'Práctica')+'\n'+location.href,$('status'));
  onDayChange(() => { if (mode === 'daily') start('daily'); });
  start('daily');
  return {
    update(action) {
      const updated = action(round,state);
      if (updated === state || !updated) return false;
      state = updated;
      if (mode === 'daily') write(slug+':1:'+day,state);
      draw();
      return true;
    }
  };
}
