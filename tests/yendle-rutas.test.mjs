import test from 'node:test';
import assert from 'node:assert/strict';

import { loadAllData } from '../games/yendle/js/dataloader.js';
import { createGame } from '../games/yendle/js/game.js';
import { getBuenosAiresDateKey, seededRandom } from '../games/yendle/js/pro.js';

// Recorded on Marcos's original YENDLE at ff7bf53, before the integration.
const routes = {
  'caba-barrios': [
    ['2026-12-03', ['villa_del_parque', 'villa_santa_rita', 'flores', 'nueva_pompeya', 'barracas', 'boca']],
    ['2026-12-31', ['constitucion', 'monserrat', 'san_nicolas', 'recoleta', 'palermo', 'belgrano']],
    ['2027-01-01', ['parque_patricios', 'nueva_pompeya', 'flores', 'floresta', 'monte_castro']]
  ],
  'gba-partidos': [
    ['2026-12-03', ['quilmes', 'lomas_de_zamora', 'la_matanza', 'merlo', 'moreno', 'jose_c_paz']],
    ['2026-12-31', ['quilmes', 'lomas_de_zamora', 'la_matanza', 'tres_de_febrero', 'san_martin', 'san_isidro', 'san_fernando']],
    ['2027-01-01', ['san_vicente', 'canuelas', 'marcos_paz', 'general_rodriguez', 'pilar', 'malvinas_argentinas']]
  ]
};

for (const [packId, days] of Object.entries(routes)) {
  test('YENDLE conserva las rutas diarias originales de ' + packId, async () => {
    const { pack, barrios, relaciones } = await loadAllData(packId);
    for (const [date, expected] of days) {
      const { defaultDifficulty, routeRules } = pack;
      const random = seededRandom(['yendle', packId, date, defaultDifficulty].join(':'));
      const round = createGame(relaciones, defaultDifficulty, random, { routeRules, geojson: barrios });
      assert.deepEqual(round.targetPath, expected, date);
    }
  });
}

test('las dos rutas cambian de edición a medianoche de Buenos Aires', () => {
  assert.equal(getBuenosAiresDateKey(new Date('2027-01-01T02:59:59Z')), '2026-12-31');
  assert.equal(getBuenosAiresDateKey(new Date('2027-01-01T03:00:00Z')), '2027-01-01');
});
