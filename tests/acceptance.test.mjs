import assert from 'node:assert/strict';
import test from 'node:test';
import {P, feedback, fresh as freshProvince, restore as restoreProvince, resolve, submit} from '../games/argentle/engine.js';
import {silhouettes} from '../games/argentle/silhouettes.js';
import {boards, fresh, evaluate, restore} from '../games/conexiones/engine.mjs';

test('24 siluetas únicas y anillos locales dentro de la vista', () => {
  const names = P.map(([name]) => name);
  assert.deepEqual(Object.keys(silhouettes).sort(), names.sort());
  assert.equal(new Set(Object.values(silhouettes)).size, 24);
  for (const [name, outline] of Object.entries(silhouettes)) {
    for (const polygon of outline.trim().split(/(?=M)/)) {
      assert.match(polygon.trim(), /^M(?:[-.\d]+,[-.\d]+\s*L?){3,}\s*Z$/, name);
      for (const [, x, y] of polygon.matchAll(/([-.\d]+),([-.\d]+)/g)) {
        assert.ok(+x >= 0 && +x <= 320 && +y >= 0 && +y <= 240, name);
      }
    }
  }
});

test('capital y provincia de Buenos Aires, tildes y orientación desde el intento', () => {
  assert.equal(resolve('Provincia de Buenos Aires'), P[0]);
  for (const alias of ['CABA','Capital Federal','Ciudad de Buenos Aires']) {
    assert.equal(resolve(alias), P[23]);
  }
  assert.equal(resolve('  ENTRE   RIOS '), P[6]);
  for (const guess of P) for (const target of P) {
    if (guess !== target) assert.ok(feedback(guess,target)[2] < 100);
  }
  assert.equal(feedback(resolve('CABA'), resolve('Córdoba'))[1], '↖');
  assert.equal(feedback(resolve('Jujuy'), resolve('Tierra del Fuego'))[1], '↓');
});

test('restauración de Argentle reconstruye el resultado desde intentos aceptados', () => {
  const target = P[4];
  const one = submit(freshProvince(), 'caba', target);
  assert.deepEqual(restoreProvince({...one,finished:true, won:true, capital:true},target), one);
  assert.deepEqual(restoreProvince({guesses:['Inválida','Capital Federal','caba']},target), one);
  assert.deepEqual(restoreProvince({guesses:{}},target),freshProvince());
  const win = submit(one, 'cordoba', target);
  assert.deepEqual(restoreProvince({...win,guesses:[...win.guesses,'Salta'],capital:false},target), {...win,capital:false});
});

test('cada tablero de Conexiones acepta exactamente cuatro combinaciones ganadoras', () => {
  for (const board of boards) {
    const words = board.flatMap(group => group.slice(1)), state = fresh();
    let correct = 0, near = 0;
    for (let i = 0; i < 13; i++) for (let j = i+1; j < 14; j++)
      for (let k = j+1; k < 15; k++) for (let l = k+1; l < 16; l++) {
        const result = evaluate(board, state, [words[i],words[j],words[k],words[l]]);
        correct += Number(result.kind === 'correct');
        near += Number(result.kind === 'near');
      }
    assert.equal(correct, 4);
    assert.equal(near, 192);
    assert.deepEqual(state,fresh());
    assert.equal(evaluate(board,state,[...words.slice(0,3),'inventada']).kind,'invalid');
    assert.equal(evaluate(board,state,[words[0],...words.slice(0,3)]).kind,'invalid');
  }
});

test('Conexiones restaura por historial e ignora fichas ajenas, orden corrupto y errores ficticios', () => {
  for (const board of boards) {
    const valid = evaluate(board,fresh(),board[0].slice(1)).state;
    const saved = {...valid,order:['ajena'],errors:4,solved:[0,1,2,3]};
    assert.deepEqual(restore(board,saved), valid);
    assert.deepEqual(restore(board,{history:null}), fresh());
    const invalid = evaluate(board,valid,board[0].slice(1));
    assert.equal(invalid.state,valid);
    assert.equal(invalid.kind,'invalid');
  }
});
