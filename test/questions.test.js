const test = require('node:test'), assert = require('node:assert');
const { LEVELS, TOPICS, RIVERS, RUN, makeRun, parseAnswer } = require('../questions.js');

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

test('Years 2-6 stay inside the limits of their KPM documents', () => {
  const max = { 2: 1e3, 3: 1e4, 4: 1e5, 5: 1e6, 6: 1e7 };
  const firstYear = { 'Operasi bergabung': 3, 'Pecahan setara': 3, Anu: 4, 'Genap dan ganjil': 4, 'Nombor bercampur': 4, 'Sistem 24 jam': 4, Perimeter: 4, Luas: 4, 'Isi padu': 4, Koordinat: 4, 'Kaedah unitari': 4,
    'Nombor perdana': 5, Kurungan: 5, 'Min (purata)': 5, Mod: 5, Median: 5, Julat: 5, Nisbah: 5,
    Diskaun: 6, 'Untung dan rugi': 6, Simpanan: 6, Dividen: 6, 'Cukai perkhidmatan': 6, 'Zon masa': 6, Bulatan: 6, Skala: 6, 'Carta pai': 6, Kebolehjadian: 6, 'Nombor gubahan': 6, Juta: 6 };
  for (const { at, q } of all) {
    const y = +at[1], en = q.q.en, where = at + en;
    if (y === 1) continue;
    const nums = (en.replace(/(\d)\s(?=\d{3})/g, '$1').match(/\d+(\.\d+)?/g) || []).map(Number);
    assert.ok(nums.concat(q.kind === 'num' ? q.answer : 0).every(x => x <= max[y]), where);
    assert.ok(!(firstYear[q.topic.bm] > y), where);
    if (en.includes('%')) assert.ok(y >= 3, where);
    if (y < 5) assert.ok(!(/[+−]/.test(en) && /[×÷]/.test(en)) && !/\d\/\d+ [×÷]/.test(en), where);
    if (y < 6) assert.ok(!/÷ \d+\/\d|[×÷] 0\.\d/.test(en), where);
    if (y === 2) assert.ok(!/of \d|\d\.\d [+−]/.test(en), where);
    if (y === 3 && q.topic.bm === 'Perpuluhan') assert.ok(q.answer < 1 && nums.every(x => x < 1), where);
    if (y <= 3) for (const m of en.matchAll(/\d\/(\d+)/g)) assert.ok(+m[1] <= 10 || +m[1] === 100, where);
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

test('every topic is listed for the report, belongs to one river a year, and its name survives a save code', () => {
  const seen = {}, river = {};
  for (const { at, q } of all) {
    seen[q.topic.bm] = 1; assert.equal(TOPICS[q.topic.bm], q.topic.en, at);
    const k = at[1] + q.topic.bm; river[k] ??= at[3]; assert.equal(river[k], at[3], at + k);
    assert.match(q.topic.bm, /^[\w ()-]{1,30}$/);
  }
  assert.deepEqual(Object.keys(TOPICS).filter(x => !seen[x]), []);
});

test('each question knows its river, also in the Mystery river', () => {
  for (const y in LEVELS) { for (const w of [1, 2, 3, 4]) assert.ok(makeRun(y, w).every(q => q.w === w)); assert.ok(new Set(makeRun(y, 'mix').map(q => q.w)).size > 1); }
});

test('the topics listed on each river card are exactly the ones it asks', () => {
  const real = {};
  for (const { at, q } of all) (real[at[1] + '-' + at[3]] ??= new Set()).add(q.topic.bm);
  for (const y in RIVERS) RIVERS[y].forEach((list, i) => assert.deepEqual([...list].sort(), [...real[y + '-' + (i + 1)]].sort(), `Year ${y} river ${i + 1}`));
});
