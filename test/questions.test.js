const test = require('node:test'), assert = require('node:assert');
const { LEVELS, RUN, makeRun, parseAnswer } = require('../questions.js');

const all = [];
for (const y in LEVELS) LEVELS[y].forEach((pool, w) => pool.forEach((f, t) => { for (let i = 0; i < 400; i++) all.push({ at: `Y${y}W${w + 1}#${t} `, q: f() }); }));
const digits = s => (s.match(/\d+/g) || []).join();
const num = s => +s.replace(/ /g, '');

test('every question is complete and answerable', () => {
  for (const { at, q } of all) {
    const text = JSON.stringify(q);
    assert.ok(!/undefined|NaN|Infinity|null/.test(text), at + text);
    if (q.kind === 'mcq') {
      assert.equal(q.options.length, 4, at + text);
      for (const l of ['bm', 'en']) assert.equal(new Set(q.options.map(o => o[l])).size, 4, at + text);
      assert.ok(q.answer >= 0 && q.answer < 4, at);
    } else assert.ok(q.answer > 0 && Number.isFinite(q.answer), at + text);
  }
});

test('BM and EN carry the same numbers', () => {
  for (const { at, q } of all) assert.equal(digits(q.q.bm), digits(q.q.en), at + q.q.bm + q.q.en);
});

test('printed sums agree with their answers (recomputed separately)', () => {
  let checked = 0;
  for (const { at, q } of all) {
    const m = q.q.en.match(/^([\d .+−×÷() /]+) = \?/);
    if (!m) continue;
    // a/b written without spaces is a fraction, so bracket it before evaluating
    const want = Function('return ' + m[1].replace(/ /g, '').replace(/(\d+)\/(\d+)/g, '($1/$2)').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/'))();
    const value = s => (s.includes('/') ? s.split('/').reduce((a, b) => a / b) : num(s));
    const close = v => Math.abs(v - want) < 1e-6;
    if (q.kind === 'num') assert.ok(close(q.answer), at + q.q.en + q.answer);
    else q.options.forEach((o, i) => assert.equal(close(value(o.en)), i === q.answer, at + JSON.stringify(q)));
    checked++;
  }
  assert.ok(checked > 5000, 'only checked ' + checked);
});

test('Year 1 stays inside the KP2027 limits', () => {
  for (const { at, q } of all.filter(a => a.at.startsWith('Y1'))) {
    const text = q.q.en + JSON.stringify(q.options || '');
    assert.ok(!/\d\/\d|\d\.\d/.test(text), at + text);
    assert.ok((digits(text).split(',').map(Number)).concat(q.kind === 'num' ? q.answer : 0).every(x => x <= 100), at + text);
    if (/[+\u2212]/.test(q.q.en)) assert.ok(Math.max(...digits(q.q.en).split(','), q.answer) <= 30, at + text);
  }
});

test('correct option is spread over A-D', () => {
  const c = [0, 0, 0, 0], m = all.filter(a => a.q.kind === 'mcq');
  m.forEach(a => c[a.q.answer]++);
  c.forEach(x => assert.ok(x / m.length > 0.22 && x / m.length < 0.28, c.join()));
});

test('every level gives 8 questions', () => {
  for (const y in LEVELS) for (const w of [1, 2, 3, 4, 'mix']) for (let i = 0; i < 50; i++) assert.equal(makeRun(y, w).length, RUN, `Y${y} W${w}`);
});

test('typed answers are read the way children write them', () => {
  for (const [s, v] of [['1500', 1500], ['1 500', 1500], ['1,500', 1500], ['7.5', 7.5], ['7,5', 7.5], ['RM7.50', 7.5], ['25%', 25], ['.3', 0.3]]) assert.equal(parseAnswer(s), v, s);
  for (const s of ['', '.', 'abc', '1e3', '-4', '3/4']) assert.ok(Number.isNaN(parseAnswer(s)), s);
});
