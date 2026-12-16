/* Screens and game flow. Every screen is drawn from saved state, so switching language or reloading never changes the game. */
const KEY = 'kancil-kira-v1';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

const store = {
  read() { try { return localStorage.getItem(KEY); } catch { return null; } },
  write(v) { try { localStorage.setItem(KEY, v); } catch { /* private mode: play on without saving */ } }
};
let state = S.load(store.read());
let result = null, shopCat = 'hat', confirmDelete = -1, reportWho = 0;
const save = () => store.write(JSON.stringify(state));
const me = () => state.players[state.cur];

const TEXT = {
  tag: ['Matematik Tahun 1 hingga 6', 'Maths for Years 1 to 6'],
  player: ['Pemain', 'Player'], job: ['Bantu Sang Kancil menyeberang sungai', 'Help Sang Kancil cross the river'],
  intro: ['Lapan buaya, lapan soalan. Jawab betul dan Sang Kancil melompat.', 'Eight crocodiles, eight questions. Answer right and Sang Kancil hops.'],
  year: ['Tahun', 'Year'], pickYear: ['Pilih tahun', 'Choose a year'], pickRiver: ['Pilih sungai', 'Choose a river'],
  start: ['Mula', 'Start'], again: ['Main lagi', 'Play again'], resume: ['Sambung', 'Continue'],
  mix: ['Sungai rawak', 'Mystery river'], mixDesc: ['Soalan campur daripada semua sungai. Syiling dua kali ganda.', 'Questions from every river. Double coins.'],
  shop: ['Kedai', 'Shop'], players: ['Pemain', 'Players'], back: ['Kembali', 'Back'], home: ['Laman utama', 'Home'],
  notes: ['Nota ringkas', 'Quick notes'], go: ['Jom seberang', 'Cross the river'], quit: ['Keluar', 'Leave'], saved: ['Permainan disimpan. Sambung bila-bila masa.', 'Game saved. Continue any time.'],
  hint: ['Petunjuk', 'Hint'], show: ['Tunjuk jawapan', 'Show the answer'], check: ['Semak', 'Check'], answer: ['Jawapan kamu', 'Your answer'],
  next: ['Seterusnya', 'Next'], finish: ['Sampai ke tebing', 'Reach the bank'], theAnswer: ['Jawapannya', 'The answer is'],
  notNumber: ['Taip nombor sahaja, contohnya 12 atau 7.5', 'Type a number only, like 12 or 7.5'],
  done: ['Sampai seberang!', 'You made it across!'], firstTry: ['betul kali pertama', 'right first time'], coins: ['syiling', 'coins'],
  practise: ['Latih lagi', 'Practise more'], other: ['Sungai lain', 'Another river'],
  buy: ['Beli', 'Buy'], wear: ['Pakai', 'Wear'], wearing: ['Dipakai', 'Wearing'], poor: ['Syiling belum cukup. Main satu sungai lagi.', 'Not enough coins yet. Play another river.'],
  who: ['Siapa main?', 'Who is playing?'], add: ['Tambah pemain', 'Add player'], name: ['Nama', 'Name'], saveName: ['Simpan nama', 'Save name'],
  choose: ['Pilih', 'Choose'], playing: ['Sedang main', 'Playing'], del: ['Padam', 'Delete'], delSure: ['Betul padam?', 'Really delete?'],
  move: ['Kod sandaran', 'Backup code'], moveDesc: ['Salin kod ini dan masukkan di peranti lain. Simpan juga sebagai sandaran: iPhone dan iPad boleh memadam bintang, syiling dan laporan jika permainan tidak dibuka selama seminggu.', 'Copy this code and enter it on the other device. Keep it as a backup too: iPhones and iPads can erase stars, coins and the report if the game is not opened for a week.'],
  backup: ['Ibu bapa: salin kod sandaran supaya bintang tidak hilang', 'Parents: copy the backup code so the stars are not lost'],
  report: ['Laporan ibu bapa', 'Parents\' report'], seeReport: ['Ibu bapa: lihat laporan kemajuan', 'Parents: see the progress report'], last28: ['28 hari terakhir', 'Last 28 days'],
  daysPlayed: ['hari bermain', 'days played'], riversDone: ['sungai siap', 'rivers finished'], answeredQ: ['soalan dijawab', 'questions answered'],
  byWeek: ['Ikut minggu', 'Week by week'], noPlay: ['Tidak bermain', 'Did not play'], questions: ['soalan', 'questions'], days: ['hari', 'days'],
  byTopic: ['Ikut topik', 'By topic'], byTopicDesc: ['Peratus betul kali pertama, daripada 20 jawapan terakhir bagi setiap topik. Topik paling lemah di atas.', 'Percent right first time, from the last 20 answers in each topic. Weakest topics first.'],
  outOf: ['daripada', 'out of'], weak: ['Perlu latihan', 'Needs practice'], few: ['Belum cukup jawapan untuk dinilai', 'Not enough answers to judge yet'],
  nextUp: ['Latihan seterusnya', 'What to practise next'], allGood: ['Tiada topik lemah setakat ini. Cuba sungai baharu atau Sungai rawak.', 'No weak topics so far. Try a new river or the Mystery river.'], drill: ['Latih di sungai ini', 'Practise in this river'],
  share: ['Kongsi melalui WhatsApp', 'Share on WhatsApp'], shareDesc: ['WhatsApp akan dibuka dan anda pilih penerima. Ringkasan ini mengandungi nama pemain.', 'WhatsApp opens and you choose who gets it. The summary includes the player\'s name.'], strong: ['Kuat', 'Strong'],
  empty: ['Belum ada rekod. Laporan bermula selepas soalan pertama dijawab. Jawapan lama tidak direkodkan.', 'Nothing recorded yet. The report starts after the first answered question. Older answers were not recorded.'],
  copy: ['Salin kod', 'Copy code'], copied: ['Kod disalin', 'Code copied'], copyFail: ['Tekan lama pada kod untuk salin', 'Press and hold the code to copy it'],
  load: ['Masukkan kod', 'Enter a code'], loadBtn: ['Tambah daripada kod', 'Add from code'], badCode: ['Kod itu tidak lengkap atau salah. Salin semula keseluruhan kod.', 'That code is incomplete or wrong. Copy the whole code again.'],
  full: ['Maksimum 8 pemain', 'Up to 8 players'],
  privacy: ['Nama dan markah disimpan dalam peranti ini sahaja. Latihan bebas, bukan bahan rasmi KPM.', 'Names and scores stay on this device only. Independent practice, not official KPM material.'],
  soundOn: ['Bunyi hidup', 'Sound on'], soundOff: ['Bunyi mati', 'Sound off'], stars: ['bintang', 'stars'], question: ['Soalan', 'Question'], streak: ['berturut-turut', 'in a row']
};
const L = () => (state.lang === 'bm' ? 0 : 1);
const t = k => TEXT[k][L()];
const tr = o => o[state.lang];

const WORLDS = [
  { glyph: '+ −', cls: 'w1', name: ['Nombor & Operasi', 'Numbers & Operations'] },
  { glyph: '½', cls: 'w2', name: ['Pecahan, Perpuluhan & Peratus', 'Fractions, Decimals & Percentages'] },
  { glyph: 'RM', cls: 'w3', name: ['Wang & Masa', 'Money & Time'] },
  { glyph: 'm²', cls: 'w4', name: ['Ukuran & Ruang', 'Measurement & Space'] }
];
const Y1_DATA = { glyph: '●●○', cls: 'w2', name: ['Piktograf', 'Pictographs'] }; // Year 1 (KP2027) has no fractions
const DATA4 = ['Ukuran, Ruang & Data', 'Measurement, Space & Data']; // charts, averages or chance sit in this river in Years 2, 5 and 6
const world = (y, w) => (y === 1 && w === 2 ? Y1_DATA : y === 2 && w === 2 ? { ...WORLDS[1], name: ['Pecahan & Perpuluhan', 'Fractions & Decimals'] } : w === 4 ? { ...WORLDS[3], glyph: y < 4 ? 'cm' : 'm²', name: [2, 5, 6].includes(y) ? DATA4 : WORLDS[3].name } : WORLDS[w - 1]);
// One topic only (Year 1 pictographs) is already the river's name.
const topicList = (y, w) => { const a = Q.RIVERS[y][w - 1]; return a.length > 1 ? `<p class="topics">${a.map(bm => topicName({ bm })).join(' · ')}</p>` : ''; };
const units = s => s.replace(/(\d) (?=(?:[mck]?m|k?g|m?l)\b)/g, '$1\u00A0'); // keep "4 m" on one line
const worldName = (y, w) => (w === 'mix' ? t('mix') : world(y, w).name[L()]);
const RANKS = [[0, 'Kancil kecil', 'Little kancil'], [6, 'Pelompat', 'Hopper'], [18, 'Penyeberang sungai', 'River crosser'], [36, 'Kancil bijak', 'Clever kancil'], [60, 'Raja sungai', 'King of the river']];
const PRAISE = [['Tepat!', 'Correct!'], ['Bijak!', 'Clever!'], ['Lompatan cantik!', 'Great hop!'], ['Betul tu!', 'That is right!']];
const RETRY = [['Belum tepat. Cuba lagi.', 'Not yet. Try again.'], ['Hampir. Semak semula kiraan.', 'Close. Check your working.'], ['Buaya itu bergerak! Cuba lagi.', 'That crocodile moved! Try again.']];

const WEAK = 70; // percent right first time
const WEEKS = [['7 hari terakhir', 'Last 7 days'], ['8 hingga 14 hari lepas', '8 to 14 days ago'], ['15 hingga 21 hari lepas', '15 to 21 days ago'], ['22 hingga 28 hari lepas', '22 to 28 days ago']];
const count = (n, k) => `${n} ${L() && n === 1 ? t(k).replace(/s\b/, '') : t(k)}`; // English: 1 day, 2 days
const pc = x => Math.round(100 * x.right / x.asked);
const starTotal = p => Object.values(p.stars).reduce((a, b) => a + b, 0);
const topicName = x => (Object.hasOwn(Q.TOPICS, x.bm) ? (L() ? Q.TOPICS[x.bm] : x.bm) : '?'); // an edited save code can hold any name
function shareText(p, i, r) {
  const n = r.total, list = a => a.slice(0, 3).map(x => `${topicName(x)} ${t('year')} ${x.year} (${x.pct}%)`).join(', ');
  const weak = list(r.topics.filter(x => x.pct < WEAK)), strong = list(r.topics.filter(x => x.pct >= 90).reverse());
  return [`Kancil Kira · ${t('report')}`, `${pname(p, i)}, ${new Date().toLocaleDateString(L() ? 'en-MY' : 'ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })}`,
    `${t('last28')}: ${count(n.days, 'daysPlayed')}, ${count(n.rivers, 'riversDone')}${n.asked ? `, ${pc(n)}% ${t('firstTry')}` : ''}`,
    weak && `${t('weak')}: ${weak}`, strong && `${t('strong')}: ${strong}`, 'https://burzhum.github.io/kancil-kira/'].filter(Boolean).join('\n');
}

const pname = (p, i) => p.name || t('player') + ' ' + (i + 1);
const starText = k => `<span class="stars" role="img" aria-label="${k}/3 ${t('stars')}">${[1, 2, 3].map(i => `<i class="${i <= k ? 'on' : ''}">★</i>`).join('')}</span>`;

/* ---------- Sound ---------- */
let audio;
function sound(kind) {
  if (!state.sound) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    const notes = { ok: [587, 880], no: [220, 175], win: [523, 659, 784, 1047], tap: [520] }[kind], now = audio.currentTime;
    notes.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), s = now + i * 0.1;
      o.type = 'triangle'; o.frequency.value = f; o.connect(g); g.connect(audio.destination);
      g.gain.setValueAtTime(0.12, s); g.gain.exponentialRampToValueAtTime(0.001, s + 0.22); o.start(s); o.stop(s + 0.24);
    });
  } catch { /* no audio on this device */ }
}
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 3200);
}

/* ---------- Screens ---------- */
function drawTop() {
  const p = me();
  $('#top').innerHTML = `<div class="bar">
    <a class="brand" href="#home">Kancil Kira<small>${t('tag')}</small></a>
    <nav>
      <a class="chip who" href="#players" aria-label="${t('players')}: ${esc(pname(p, state.cur))}">${Art.kancil(p.eq)}<span>${esc(pname(p, state.cur))}</span></a>
      <a class="chip coin" href="#shop" aria-label="${t('shop')}: ${p.coins} ${t('coins')}"><i></i>${Q.formatNumber(p.coins)}</a>
      <button class="chip" data-do="sound" aria-pressed="${state.sound}" aria-label="${t(state.sound ? 'soundOn' : 'soundOff')}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9Z" fill="currentColor"/>${state.sound ? '<path d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>' : '<path d="M17 9.500l5 5M22 9.500l-5 5"/>'}</svg></button>
      <button class="chip lang" data-do="lang" aria-label="${state.lang === 'bm' ? 'Switch to English' : 'Tukar ke Bahasa Melayu'}"><b class="${state.lang === 'bm' ? 'on' : ''}">BM</b><b class="${state.lang === 'en' ? 'on' : ''}">EN</b></button>
    </nav></div>`;
  $('#foot').innerHTML = `<p>${t('privacy')}</p><p>Built by <strong>Asrul H.</strong></p>`;
  document.documentElement.lang = state.lang === 'bm' ? 'ms' : 'en';
}

const screens = {
  home() {
    const p = me(), y = p.year, total = starTotal(p), rank = RANKS.filter(r => total >= r[0]).pop();
    const action = (w) => {
      const k = y + '-' + w, r = p.runs[k];
      return r ? `<a class="btn" href="#play/${k}">${t('resume')} ${r.i + 1}/${Q.RUN}</a>`
        : `<a class="btn${p.stars[k] ? ' alt' : ''}" href="#${w === 'mix' ? 'play' : 'notes'}/${k}">${p.stars[k] ? t('again') : t('start')}</a>`;
    };
    return `<section class="hero">${Art.scene(p.eq, 0)}<div class="hello"><h1>${t('job')}</h1><p>${t('intro')}</p>
        <p class="rank"><b>${rank[L() + 1]}</b> ${esc(pname(p, state.cur))} · ${total}/72 ★</p></div></section>
      <h2>${t('pickYear')}</h2>
      <div class="years" role="group" aria-label="${t('pickYear')}">${[1, 2, 3, 4, 5, 6].map(i => `<button data-do="year" data-v="${i}" aria-pressed="${i === y}"><small>${t('year')}</small>${i}</button>`).join('')}</div>
      <h2>${t('pickRiver')}</h2>
      <div class="rivers">${WORLDS.map((w, i) => `<article class="river ${w.cls}"><div class="glyph" aria-hidden="true">${world(y, i + 1).glyph}</div><div><h3>${worldName(y, i + 1)}</h3>${starText(p.stars[y + '-' + (i + 1)] || 0)}</div>${action(i + 1)}${topicList(y, i + 1)}</article>`).join('')}
        <article class="river mix"><div class="glyph" aria-hidden="true">?</div><div><h3>${t('mix')}</h3><p>${t('mixDesc')}</p></div>${action('mix')}</article></div>
      <p class="parents"><a href="#report">${t('seeReport')}</a></p>`;
  },

  notes(k, y, w) {
    if (w === 'mix') return null;
    return `<a class="back" href="#home">‹ ${t('back')}</a>
      <section class="card narrow"><p class="over">${t('year')} ${y} · ${t('notes')}</p><h1>${worldName(y, w)}</h1>${topicList(y, w)}
      <ul class="notes">${NOTES[y][w - 1].map(n => `<li>${n[L()]}</li>`).join('')}</ul>
      <a class="btn big" href="#play/${k}">${t('go')}</a></section>`;
  },

  play(k, y, w) {
    const p = me(), r = p.runs[k] = p.runs[k] || newRun(y, w), q = r.qs[r.i], open = r.status === 'open', pos = r.i + (open ? 0 : 1);
    save();
    const from = r.hopFrom ?? pos; delete r.hopFrom;
    const options = () => `<div class="options">${q.options.map((o, i) => `<button data-do="pick" data-v="${i}" class="${r.wrong.includes(i) ? 'bad' : !open && i === q.answer ? 'good' : ''}" ${!open || r.wrong.includes(i) ? 'disabled' : ''}><b>${'ABCD'[i]}</b><span>${tr(o)}</span></button>`).join('')}</div>`;
    const typed = () => `<form class="typed" data-do="type"><label for="ans">${t('answer')}</label><div><input id="ans" inputmode="decimal" autocomplete="off" maxlength="14" value="${esc(open ? r.draft : Q.formatNumber(q.answer))}" ${open ? '' : 'disabled'} class="${open ? '' : 'good'}"><button class="btn" ${open ? '' : 'disabled'}>${t('check')}</button></div></form>`;
    let msg = '';
    if (r.status === 'ok') msg = `<strong>${PRAISE[r.msg % PRAISE.length][L()]}</strong> +${r.got} ${t('coins')}${p.streak > 1 ? ` · ${p.streak} ${t('streak')}` : ''}`;
    else if (r.status === 'shown') msg = `${t('theAnswer')} <strong>${q.kind === 'mcq' ? tr(q.options[q.answer]) : Q.formatNumber(q.answer)}</strong>`;
    else if (r.tries) msg = RETRY[r.msg % RETRY.length][L()];
    return { from, pos, html: `<div class="playbar"><a class="back" href="#home" data-do="quit">‹ ${t('quit')}</a><b>${t('year')} ${y} · ${worldName(y, w)}</b><span>${t('question')} ${r.i + 1}/${Q.RUN}</span></div>
      <div class="river-box">${Art.scene(p.eq, pos, { from, snap: open && r.snap ? r.i + 1 : 0, label: `${pos}/${Q.RUN}` })}</div>
      <section class="card quiz"><p class="over">${tr(q.topic)}</p><h1 class="q">${units(tr(q.q))}</h1>
        ${q.visual ? Art.visual(q.visual, !open, state.lang) : ''}${q.kind === 'mcq' ? options() : typed()}
        <div class="feedback ${open ? (r.tries ? 'try' : '') : 'ok'}" aria-live="polite">${msg ? `<p>${msg}</p>` : ''}${open ? '' : `<button class="btn big" data-do="next">${t(r.i + 1 < Q.RUN ? 'next' : 'finish')}</button>`}</div>
        ${r.hint ? `<p class="hint">${tr(q.hint)}</p>` : ''}
        ${open ? `<div class="help">${r.hint ? '' : `<button data-do="hint">${t('hint')}</button>`}${r.tries >= 2 ? `<button data-do="show">${t('show')}</button>` : ''}</div>` : ''}
      </section>` };
  },

  win() {
    if (!result) return null;
    const { k, y, w, stars, first, coins } = result, pos = Q.RUN + 1, from = result.landed ? pos : Q.RUN; // last hop: crocodile 8 to the far bank, once
    result.landed = true;
    return { from, pos, html: `<section class="card narrow win"><div class="far">${Art.scene(me().eq, pos, { from, label: t('done') })}</div><h1>${t('done')}</h1>
      <p>${t('year')} ${y} · ${worldName(y, w)}</p><div class="bigstars">${starText(stars)}</div>
      <p class="sum"><b>${first}/${Q.RUN}</b> ${t('firstTry')}<br><b>+${coins}</b> ${t('coins')}</p>
      <div class="row"><a class="btn big" href="#play/${k}">${t('practise')}</a><a class="btn alt" href="#home">${t('other')}</a><a class="btn alt" href="#shop">${t('shop')}</a></div><p><a class="over" href="#players">${t('backup')}</a></p></section>` };
  },

  shop() {
    const p = me();
    return `<a class="back" href="#home">‹ ${t('back')}</a><div class="shop"><section class="card preview">${Art.kancil(p.eq)}<p class="coinline"><i></i>${Q.formatNumber(p.coins)} ${t('coins')}</p></section>
      <section class="card"><h1>${t('shop')}</h1><div class="tabs" role="group" aria-label="${t('shop')}">${S.CATS.map(c => `<button data-do="cat" data-v="${c[0]}" aria-pressed="${c[0] === shopCat}">${c[L() + 1]}</button>`).join('')}</div>
      <div class="items">${S.ITEMS.filter(i => i.cat === shopCat).map(i => {
        const own = p.own.includes(i.id), on = p.eq[i.cat] === i.id;
        return `<div class="item ${on ? 'on' : ''}">${Art.kancil({ ...p.eq, [i.cat]: i.id })}<p>${tr(i)}</p><button class="btn alt" data-do="item" data-v="${i.id}" aria-label="${on ? t('wearing') : own ? t('wear') : t('buy')}: ${tr(i)}${own ? '' : `, ${i.price} ${t('coins')}`}" ${on ? 'disabled' : ''}>${on ? t('wearing') : own ? t('wear') : `${t('buy')} ${i.price}`}</button></div>`;
      }).join('')}</div></section></div>`;
  },

  report() {
    const i = state.players[reportWho] ? reportWho : state.cur, p = state.players[i], r = S.report(p), n = r.total, weak = r.topics[0] && r.topics[0].pct < WEAK ? r.topics[0] : null;
    const meter = pct => `<span class="meter" aria-hidden="true"><i style="width:${pct}%"></i></span>`;
    const tabs = state.players.length > 1 ? `<div class="tabs" role="group" aria-label="${t('players')}">${state.players.map((x, j) => `<button data-do="who" data-v="${j}" aria-pressed="${j === i}">${esc(pname(x, j))}</button>`).join('')}</div>` : '';
    const head = `<a class="back" href="#home">‹ ${t('back')}</a><section class="card narrow"><h1>${t('report')}</h1>${tabs}<p class="over">${esc(pname(p, i))} · ${t('year')} ${p.year} · ${starTotal(p)}/72 ★</p>`;
    if (!n.asked && !r.topics.length && !r.few.length) return head + `<p class="none">${t('empty')}</p></section>`;
    const tiles = [[n.days, 'daysPlayed'], [n.rivers, 'riversDone'], [n.asked, 'answeredQ'], [n.asked ? pc(n) + '%' : '0', 'firstTry']];
    return head + `<h2>${t('last28')}</h2><dl class="tiles">${tiles.map(([v, k]) => `<div><dt>${count(v, k).slice(String(v).length + 1)}</dt><dd>${v}</dd></div>`).join('')}</dl></section>
      <section class="card narrow"><h2>${t('nextUp')}</h2>${weak ? `<p><b>${topicName(weak)}</b>, ${t('year')} ${weak.year}: ${weak.pct}% ${t('firstTry')}</p><button class="btn big" data-do="drill" data-v="${weak.river}">${t('drill')}</button>` : `<p>${t(r.topics.length ? 'allGood' : 'few')}</p>`}</section>
      ${r.topics.length || r.few.length ? `<section class="card narrow"><h2>${t('byTopic')}</h2><p class="over">${t('byTopicDesc')}</p>
      <ul class="bars">${r.topics.map(x => `<li><span>${topicName(x)} <small>${t('year')} ${x.year}${x.pct < WEAK ? ` · <b>${t('weak')}</b>` : ''}</small></span><strong>${x.pct}%</strong>${meter(x.pct)}<small>${x.right} ${t('outOf')} ${x.n}</small></li>`).join('')}</ul>
      ${r.few.length ? `<p class="over">${t('few')}: ${r.few.map(x => `${topicName(x)} (${t('year')} ${x.year})`).join(', ')}</p>` : ''}</section>` : ''}
      <section class="card narrow"><h2>${t('byWeek')}</h2><ul class="bars">${r.weeks.map((w, j) => `<li><span>${WEEKS[j][L()]}</span><strong>${w.asked ? pc(w) + '%' : ''}</strong>${meter(w.asked ? pc(w) : 0)}<small>${w.asked ? `${count(w.asked, 'questions')}, ${count(w.days, 'days')}` : t('noPlay')}</small></li>`).join('')}</ul></section>
      <section class="card narrow"><a class="btn big" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent(shareText(p, i, r))}">${t('share')}</a><p class="over">${t('shareDesc')}</p><p><a class="over" href="#players">${t('backup')}</a></p></section>`;
  },

  players() {
    return `<a class="back" href="#home">‹ ${t('back')}</a><section class="card narrow"><h1>${t('who')}</h1>
      <ul class="people">${state.players.map((p, i) => `<li class="${i === state.cur ? 'on' : ''}">${Art.kancil(p.eq)}<span><b>${esc(pname(p, i))}</b><small>${t('year')} ${p.year} · ${starTotal(p)} ★</small></span>
        ${i === state.cur ? `<em>${t('playing')}</em>` : `<button class="btn" data-do="choose" data-v="${i}">${t('choose')}</button>`}
        ${state.players.length > 1 ? `<button class="text" data-do="del" data-v="${i}">${confirmDelete === i ? t('delSure') : t('del')}</button>` : ''}</li>`).join('')}</ul>
      <div class="row"><button class="btn alt" data-do="add">${t('add')}</button><a class="btn alt" href="#report">${t('report')}</a></div>
      <form class="typed" data-do="rename"><label for="nm">${t('name')}</label><div><input id="nm" maxlength="16" autocomplete="off" value="${esc(me().name)}" placeholder="${esc(pname(me(), state.cur))}"><button class="btn">${t('saveName')}</button></div></form></section>
      <section class="card narrow"><h2>${t('move')}</h2><p>${t('moveDesc')}</p><textarea id="code" readonly rows="3" aria-label="${t('move')}">${S.toCode(me())}</textarea><button class="btn alt" data-do="copy">${t('copy')}</button>
      <form class="typed" data-do="import"><label for="imp">${t('load')}</label><div><input id="imp" autocomplete="off" placeholder="KK1."><button class="btn">${t('loadBtn')}</button></div></form></section>`;
  }
};

function newRun(y, w) {
  return { y, w, qs: Q.makeRun(y, w), i: 0, first: 0, solved: 0, coins: 0, ...fresh() };
}
const fresh = () => ({ status: 'open', tries: 0, wrong: [], hint: false, snap: false, draft: '', got: 0, msg: 0 });

/* ---------- Router ---------- */
function route() {
  const [name, k = ''] = location.hash.slice(1).split('/'), m = k.match(/^([1-6])-([1-4]|mix)$/);
  return { name, k, y: m && +m[1], w: m && (m[2] === 'mix' ? 'mix' : +m[2]) };
}
function draw() {
  let { name, k, y, w } = route(), out = null;
  if (y) me().year = y; // leaving a river returns to the same year
  if (Object.hasOwn(screens, name) && (!/^(notes|play)$/.test(name) || y)) out = screens[name](k, y, w);
  if (!out) { name = 'home'; out = screens.home(); }
  drawTop();
  const v = $('#view'); v.className = 'v-' + name; v.innerHTML = out.html || out;
  if (out.html && out.from !== out.pos) Art.hop(v, out.pos);
  return name;
}
function enter() {
  confirmDelete = -1; reportWho = state.cur;
  const name = draw();
  scrollTo(0, 0);
  if (name === 'play') focusAnswer(); else $('#view').focus({ preventScroll: true });
}
// On phones, focusing the box would throw the keyboard over the question.
function focusAnswer() { const a = $('#ans:enabled'); if (a && matchMedia('(pointer:fine)').matches) a.focus({ preventScroll: true }); }

/* ---------- Answering ---------- */
const run = () => me().runs[route().k];
function answered(status) {
  const p = me(), r = run(), q = r.qs[r.i], w = q.w || r.w; // runs saved before the report existed have no q.w
  if (w !== 'mix') S.logAnswer(p, `${r.y}-${w}-${q.topic.bm}`, status === 'ok' && !r.tries);
  if (status === 'ok') {
    const firstTry = !r.tries;
    p.streak = firstTry ? p.streak + 1 : 0;
    r.got = (firstTry ? 10 + Math.min(p.streak - 1, 5) : 4) * (r.w === 'mix' ? 2 : 1);
    r.first += firstTry; r.solved++; r.coins += r.got; p.coins += r.got;
  } else p.streak = 0;
  r.status = status; r.snap = false; r.msg = Math.floor(Math.random() * 12); r.hopFrom = r.i;
  save(); sound(status === 'ok' ? 'ok' : 'tap'); draw();
  const next = $('[data-do=next]'); next.focus({ preventScroll: true }); next.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function missed() {
  const r = run();
  r.tries++; r.snap = true; me().streak = 0; r.msg = Math.floor(Math.random() * 12);
  save(); sound('no'); draw(); r.snap = false; save(); focusAnswer();
}

const actions = {
  lang() { const a = $('#ans:enabled'); if (a && run()) run().draft = a.value; state.lang = state.lang === 'bm' ? 'en' : 'bm'; save(); draw(); $('[data-do=lang]').focus(); },
  sound() { state.sound = !state.sound; save(); drawTop(); sound('tap'); $('[data-do=sound]').focus(); },
  year(v) { me().year = +v; save(); draw(); $(`[data-do=year][data-v="${v}"]`).focus({ preventScroll: true }); },
  quit() { const a = $('#ans:enabled'); if (a) run().draft = a.value; save(); toast(t('saved')); },
  pick(v) {
    const r = run(); v = +v;
    if (r.status !== 'open' || r.wrong.includes(v)) return;
    if (v === r.qs[r.i].answer) return answered('ok');
    r.wrong.push(v); missed();
  },
  type() {
    const r = run(), raw = $('#ans').value, v = Q.parseAnswer(raw);
    if (r.status !== 'open') return;
    if (Number.isNaN(v)) return toast(t('notNumber'));
    if (Math.abs(v - r.qs[r.i].answer) < 0.001) return answered('ok');
    r.draft = raw; missed(); $('#ans').select();
  },
  hint() { const a = $('#ans'); if (a) run().draft = a.value; run().hint = true; save(); draw(); focusAnswer(); },
  show() { answered('shown'); },
  next() {
    const p = me(), { k } = route(), r = run();
    if (r.status === 'open') return;
    if (r.i + 1 < Q.RUN) { r.i++; Object.assign(r, fresh()); save(); draw(); focusAnswer(); return; }
    const stars = S.starsFor(r.first, r.solved);
    if (r.w !== 'mix' && stars) p.stars[k] = Math.max(p.stars[k] || 0, stars);
    result = { k, y: r.y, w: r.w, stars, first: r.first, coins: r.coins };
    S.logRiver(p); delete p.runs[k]; save(); sound('win');
    location.replace('#win'); // so the phone's back button goes home, not into a finished run
  },
  cat(v) { shopCat = v; draw(); $(`[data-do=cat][data-v="${v}"]`).focus({ preventScroll: true }); },
  item(v) {
    const p = me(), i = S.ITEMS.find(x => x.id === v);
    if (!p.own.includes(v)) {
      if (p.coins < i.price) return toast(t('poor'));
      p.coins -= i.price; p.own.push(v); sound('win');
    } else sound('tap');
    p.eq[i.cat] = v; save(); draw(); $(`[data-do=cat][data-v="${i.cat}"]`).focus({ preventScroll: true });
  },
  who(v) { reportWho = +v; draw(); $(`[data-do=who][data-v="${v}"]`).focus({ preventScroll: true }); },
  drill(v) { if (state.players[reportWho]) state.cur = reportWho; save(); location.hash = (me().runs[v] ? 'play/' : 'notes/') + v; },
  choose(v) { state.cur = +v; confirmDelete = -1; save(); draw(); $('#view').focus(); },
  add() {
    if (state.players.length >= 8) return toast(t('full'));
    state.players.push(S.cleanPlayer({})); state.cur = state.players.length - 1; confirmDelete = -1; save(); draw(); $('#nm').focus();
  },
  rename() { me().name = S.cleanPlayer({ name: $('#nm').value }).name; save(); draw(); },
  del(v) {
    v = +v;
    if (confirmDelete !== v) { confirmDelete = v; draw(); $(`[data-do=del][data-v="${v}"]`).focus(); return; }
    state.players.splice(v, 1); confirmDelete = -1;
    if (state.cur > v || state.cur >= state.players.length) state.cur--;
    save(); draw(); $('#view').focus();
  },
  copy() {
    const fail = () => { $('#code').select(); toast(t('copyFail')); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText($('#code').value).then(() => toast(t('copied')), fail);
  },
  import() {
    const p = S.fromCode($('#imp').value);
    if (!p) return toast(t('badCode'));
    if (state.players.length >= 8) return toast(t('full'));
    state.players.push(p); state.cur = state.players.length - 1; save(); draw(); $('#view').focus();
  }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && b.tagName !== 'FORM' && !b.disabled) actions[b.dataset.do](b.dataset.v); });
document.addEventListener('submit', e => { e.preventDefault(); actions[e.target.dataset.do](); });
addEventListener('hashchange', enter);
// Two tabs open: take the newer save instead of overwriting it.
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { state = S.load(e.newValue); draw(); } });
enter();
