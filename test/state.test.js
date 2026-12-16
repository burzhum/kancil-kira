const test = require('node:test'), assert = require('node:assert');
const { cleanPlayer, load, toCode, fromCode, starsFor, today, logAnswer, logRiver, report, ITEMS } = require('../state.js');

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

test('report: weeks, weakest first, recent answers only', () => {
  const p = cleanPlayer({}), log = (k, s, d) => [...s].forEach(c => logAnswer(p, k, c === '1', d));
  log('4-2-Pecahan', '0001', '2026-12-17'); log('4-1-Tambah', '1111', '2026-12-11'); log('4-1-Tolak', '10', '2026-12-10'); logRiver(p, '2026-12-17'); log('4-3-Wang', '110', '2026-11-19');
  const r = report(p, '2026-12-17');
  assert.deepEqual(r.weeks.map(w => [w.days, w.asked, w.right, w.rivers]), [[2, 8, 5, 1], [1, 2, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
  assert.deepEqual(r.total, { days: 3, asked: 10, right: 6, rivers: 1 }); // 19 Nov is 28 days back: outside the window
  assert.deepEqual(r.topics.map(x => [x.bm, x.pct, x.river]), [['Pecahan', 25, '4-2'], ['Wang', 67, '4-3'], ['Tambah', 100, '4-1']]);
  assert.deepEqual(r.few.map(x => x.bm), ['Tolak']);
  log('4-2-Pecahan', '1'.repeat(20), '2026-12-17');
  assert.equal(p.topics['4-2-Pecahan'], '1'.repeat(20));
  assert.deepEqual(report(cleanPlayer({})).topics, []);
});

test('the log crosses a year end, uses the local date and keeps 28 days', () => {
  const p = cleanPlayer({});
  for (let i = 0; i < 60; i++) logAnswer(p, '1-1-Tambah', true, new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10));
  assert.equal(Object.keys(p.days).length, 28); assert.equal(report(p, '2027-01-29').total.days, 28);
  assert.equal(today(new Date(2027, 0, 5, 0, 30)), '2027-01-05');
});

test('progress survives a save code, old codes still work, tampered progress is dropped', () => {
  const p = cleanPlayer({ name: 'Aina' }); logAnswer(p, '5-4-Min (purata)', false, '2026-12-17'); logRiver(p, '2026-12-17');
  assert.deepEqual(fromCode(toCode(p)), p);
  const code = o => fromCode('KK1.' + btoa(JSON.stringify(o)).replace(/=+$/, ''));
  assert.deepEqual([code({ coins: 5 }).topics, code({ coins: 5 }).days], [{}, {}]);
  const bad = code({ topics: { '4-2-<img src=x>': '1', '9-1-Tambah': '1', '4-1-Tambah': '12', '4-1-Tolak': 5 }, days: { '2026-13-45': [1, 1, 1], x: [1], '2026-12-01': [2, 99, -3], '2026-12-02': 'a' } });
  assert.deepEqual([bad.topics, bad.days], [{}, { '2026-12-01': [2, 2, 0] }]);
  for (const v of [null, 5, 'abc', [1]]) assert.deepEqual(code({ topics: v, days: v }).topics, {});
});
