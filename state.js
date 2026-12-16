/* Players, shop items and save codes. Pure functions, no DOM. */
(function (root) {
  const ITEMS = [
    { id: 'fur_brown', cat: 'fur', price: 0, color: '#B5652B', bm: 'Coklat asli', en: 'Classic brown' },
    { id: 'fur_dark', cat: 'fur', price: 0, color: '#75452B', bm: 'Coklat gelap', en: 'Dark brown' },
    { id: 'fur_grey', cat: 'fur', price: 60, color: '#8C98A3', bm: 'Kelabu kabus', en: 'Misty grey' },
    { id: 'fur_gold', cat: 'fur', price: 400, color: '#E2A21F', bm: 'Emas', en: 'Golden' },
    { id: 'hat_none', cat: 'hat', price: 0, bm: 'Tiada', en: 'None' },
    { id: 'hat_flower', cat: 'hat', price: 60, bm: 'Bunga raya', en: 'Hibiscus' },
    { id: 'hat_cap', cat: 'hat', price: 90, bm: 'Topi', en: 'Cap' },
    { id: 'hat_songkok', cat: 'hat', price: 140, bm: 'Songkok', en: 'Songkok' },
    { id: 'hat_crown', cat: 'hat', price: 500, bm: 'Mahkota', en: 'Crown' },
    { id: 'eye_none', cat: 'eye', price: 0, bm: 'Tiada', en: 'None' },
    { id: 'eye_round', cat: 'eye', price: 70, bm: 'Cermin mata bulat', en: 'Round glasses' },
    { id: 'eye_shades', cat: 'eye', price: 120, bm: 'Cermin mata hitam', en: 'Sunglasses' },
    { id: 'top_none', cat: 'top', price: 0, bm: 'Tiada', en: 'None' },
    { id: 'top_scarf', cat: 'top', price: 50, bm: 'Selendang', en: 'Scarf' },
    { id: 'top_batik', cat: 'top', price: 180, bm: 'Baju batik', en: 'Batik shirt' },
    { id: 'top_cape', cat: 'top', price: 300, bm: 'Jubah wira', en: 'Hero cape' },
    { id: 'pal_none', cat: 'pal', price: 0, bm: 'Tiada', en: 'None' },
    { id: 'pal_bird', cat: 'pal', price: 150, bm: 'Burung', en: 'Bird' },
    { id: 'pal_turtle', cat: 'pal', price: 220, bm: 'Kura-kura', en: 'Turtle' },
    { id: 'pal_croc', cat: 'pal', price: 350, bm: 'Anak buaya', en: 'Baby crocodile' }
  ];
  const CATS = [['fur', 'Bulu', 'Fur'], ['hat', 'Topi', 'Hats'], ['eye', 'Cermin mata', 'Glasses'], ['top', 'Baju', 'Clothes'], ['pal', 'Kawan', 'Friends']];
  const FREE = ITEMS.filter(i => !i.price).map(i => i.id);
  const START = { fur: 'fur_brown', hat: 'hat_none', eye: 'eye_none', top: 'top_none', pal: 'pal_none' };

  const int = (v, max) => (Number.isFinite(v) && v > 0 ? Math.min(Math.floor(v), max) : 0);

  /* ---------- Progress log for the parents' report ----------
     topics['4-2-Pecahan'] = '0110': the last 20 answers, 1 = right first time. Old mistakes drop off as the child improves.
     days['2026-12-17'] = [questions, right first time, rivers finished] */
  const lastDays = days => Object.fromEntries(Object.keys(days).sort().slice(-28).map(d => [d, days[d]]));
  const today = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
  function add(p, day, asked, right, rivers) {
    const v = p.days[day] || [0, 0, 0];
    p.days[day] = [v[0] + asked, v[1] + right, v[2] + rivers];
    p.days = lastDays(p.days);
  }
  function logAnswer(p, key, right, day = today()) {
    p.topics[key] = ((p.topics[key] || '') + (right ? 1 : 0)).slice(-20);
    add(p, day, 1, right ? 1 : 0, 0);
  }
  const logRiver = (p, day = today()) => add(p, day, 0, 0, 1);

  const ENOUGH = 3; // fewer answers than this say nothing about a topic
  function report(p, day = today()) {
    const weeks = [0, 1, 2, 3].map(() => ({ days: 0, asked: 0, right: 0, rivers: 0 }));
    for (const [d, v] of Object.entries(p.days)) {
      const w = weeks[Math.floor((Date.parse(day) - Date.parse(d)) / 6048e5)];
      if (w) { w.days++; w.asked += v[0]; w.right += v[1]; w.rivers += v[2]; }
    }
    const total = { days: 0, asked: 0, right: 0, rivers: 0 };
    for (const w of weeks) for (const k in total) total[k] += w[k];
    const topics = Object.entries(p.topics).map(([k, v]) => {
      const [, year, world, bm] = k.match(/^(.)-(.)-(.*)$/), right = v.split('1').length - 1;
      return { river: year + '-' + world, year: +year, bm, n: v.length, right, pct: Math.round(100 * right / v.length) };
    });
    return { weeks, total, few: topics.filter(x => x.n < ENOUGH), topics: topics.filter(x => x.n >= ENOUGH).sort((a, b) => a.pct - b.pct || b.n - a.n) };
  }

  // Anything read from a save code is untrusted: rebuild it field by field.
  function cleanPlayer(p) {
    p = p && typeof p === 'object' ? p : {};
    const own = ITEMS.map(i => i.id).filter(id => FREE.includes(id) || (Array.isArray(p.own) && p.own.includes(id)));
    const eq = {}, stars = {};
    for (const c in START) { const id = p.eq && p.eq[c]; eq[c] = own.includes(id) && id.startsWith(c + '_') ? id : START[c]; }
    for (let y = 1; y <= 6; y++) for (let w = 1; w <= 4; w++) { const k = y + '-' + w, s = int(p.stars && p.stars[k], 3); if (s) stars[k] = s; }
    const topics = {}, days = {};
    for (const [k, v] of Object.entries(p.topics || {}).slice(0, 200)) if (/^[1-6]-[1-4]-[\w ()-]{1,30}$/.test(k) && /^[01]{1,20}$/.test(v)) topics[k] = v;
    for (const [d, v] of Object.entries(p.days || {}).slice(0, 200)) {
      if (!/^\d{4}-\d\d-\d\d$/.test(d) || Number.isNaN(Date.parse(d)) || !Array.isArray(v)) continue;
      const asked = int(v[0], 9999);
      days[d] = [asked, int(v[1], asked), int(v[2], 999)];
    }
    return { name: String(p.name || '').replace(/\s+/g, ' ').trim().slice(0, 16), year: int(p.year, 6) || 1, coins: int(p.coins, 999999), streak: 0, stars, own, eq, topics, days: lastDays(days), runs: {} };
  }

  function load(text) {
    let s;
    try { s = JSON.parse(text); } catch { s = null; }
    const ok = s && Array.isArray(s.players) && s.players.length;
    const players = ok ? s.players.map(p => ({ ...cleanPlayer(p), streak: int(p && p.streak, 1e6), runs: (p && typeof p.runs === 'object' && p.runs) || {} })) : [cleanPlayer({})];
    return { lang: ok && s.lang === 'en' ? 'en' : 'bm', sound: !(ok && s.sound === false), cur: ok ? Math.min(int(s.cur, 99), players.length - 1) : 0, players };
  }

  // Save code: one player's progress as text, for moving to another device. Unfinished runs are left out.
  function toCode(p) {
    const { name, year, coins, stars, eq, topics, days } = p, own = p.own.filter(id => !FREE.includes(id));
    return 'KK1.' + btoa(unescape(encodeURIComponent(JSON.stringify({ name, year, coins, stars, own, eq, topics, days })))).replace(/=+$/, '');
  }
  function fromCode(code) {
    const m = String(code).replace(/\s/g, '').match(/^KK1\.([A-Za-z0-9+/]+)$/);
    if (!m) return null;
    try {
      const p = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
      return p && typeof p === 'object' && !Array.isArray(p) ? cleanPlayer(p) : null;
    } catch { return null; }
  }

  // 7-8 right first time = 3 stars, 5-6 = 2. Below that, 1 star if at least half were solved without showing the answer.
  const starsFor = (first, solved) => (first >= 7 ? 3 : first >= 5 ? 2 : solved >= 4 ? 1 : 0);

  const api = { ITEMS, CATS, cleanPlayer, load, toCode, fromCode, starsFor, today, logAnswer, logRiver, report };
  if (typeof module !== 'undefined') module.exports = api; else root.S = api;
})(typeof window !== 'undefined' ? window : globalThis);
