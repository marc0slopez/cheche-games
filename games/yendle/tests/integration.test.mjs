import assert from 'node:assert/strict';
import test from 'node:test';
import {buildShareText, readSoundEnabled, setSoundEnabled, readStats, recordResult} from '../js/pro.js';

test('dos mapas en una fecha suman dos partidas y una sola fecha a la racha', () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: key => store.get(key) ?? null,
    setItem: (key,value) => store.set(key,value)
  };
  globalThis.location = new URL('https://example.test/cheche-games/games/yendle/yendle.html');
  const finish = (date,pack,status) => recordResult({
    completionId:date+pack,isDaily:true,dateKey:date,packId:pack,status,attempts:4,hintsUsed:0
  });
  finish('2026-12-01','caba-barrios','won');
  finish('2026-12-02','gba-partidos','gave_up');
  finish('2026-12-02','caba-barrios','won');
  finish('2026-12-03','caba-barrios','won');
  finish('2026-12-03','gba-partidos','won');
  let stats=readStats();
  assert.equal(stats.dailyStreak,3);
  assert.equal(stats.dailyPlayed,5);
  finish('2026-12-03','gba-partidos','won');
  assert.equal(readStats().dailyPlayed,5);
  finish('2026-12-04','caba-barrios','won');
  finish('2026-12-04','gba-partidos','gave_up');
  assert.equal(readStats().dailyStreak,4);
  assert.equal(finish('2026-12-06','gba-partidos','won').dailyStreak,1);
  const shared = buildShareText({packId:'gba-partidos',isDaily:true,status:'won',dateKey:'2026-12-03',attempts:3,hintsUsed:0},stats);
  assert.ok(shared.endsWith('https://example.test/cheche-games/games/yendle/yendle.html?p=gba-partidos&daily=1'));
});

test('la preferencia explícita de sonido prevalece sobre la heredada', () => {
  const store = new Map([['travle_caba_sound_enabled_v1','1']]);
  globalThis.localStorage = {
    getItem:key=>store.get(key) ?? null, setItem:(key,value)=>store.set(key,value)
  };
  assert.equal(readSoundEnabled(),true);
  setSoundEnabled(false);
  assert.equal(readSoundEnabled(),false);
  setSoundEnabled(true);
  assert.equal(readSoundEnabled(),true);
});
