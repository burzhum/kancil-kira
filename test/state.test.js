const test = require('node:test'), assert = require('node:assert');
const { cleanPlayer, load, toCode, fromCode, starsFor, ITEMS } = require('../state.js');

test('save code round-trips a player, including non-English names', () => {
  const p = cleanPlayer({ name: 'Nur Aïn 小明', year: 4, coins: 321, stars: { '4-1': 3 }, own: ['hat_cap'], eq: { hat: 'hat_cap' } });
  assert.deepEqual(fromCode(toCode(p)), p);
  assert.deepEqual(fromCode(' ' + toCode(p).replace(/(.{20})/g, '$1\n')), p);
});

test('bad or tampered codes cannot break the game', () => {
  for (const c of ['', 'hello', 'KK1.', 'KK1.!!!', 'KK1.' + btoa('[1]'), 'KK1.' + btoa('null'), 'KK1.' + btoa('{bad')]) assert.equal(fromCode(c), null, c);
  const p = fromCode('KK1.' + btoa(JSON.stringify({ coins: -5, year: 99, stars: { '1-1': 50, '9-9': 3, x: '<img>' }, own: ['<script>'], eq: { hat: 'hat_crown', fur: 'hat_none' }, runs: { a: 1 } })).replace(/=+$/, ''));
  assert.equal(p.coins, 0); assert.equal(p.year, 6); assert.deepEqual(p.stars, { '1-1': 3 });
  assert.equal(p.eq.hat, 'hat_none'); assert.equal(p.eq.fur, 'fur_brown'); assert.deepEqual(p.runs, {});
  assert.ok(p.own.every(id => ITEMS.some(i => i.id === id)));
});

test('missing or corrupt storage starts a fresh game', () => {
  for (const s of [null, '', '{oops', '[]', '{"players":[]}']) { const st = load(s); assert.equal(st.players.length, 1); assert.equal(st.lang, 'bm'); }
});

test('star thresholds', () => {
  assert.deepEqual([[8, 8], [7, 8], [6, 8], [5, 8], [4, 4], [0, 8], [0, 3]].map(a => starsFor(...a)), [3, 3, 2, 2, 1, 1, 0]);
});
