/* Question engine. Pure functions, no DOM: runs in the browser and in `node --test`. */
(function (root) {
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[rnd(0, a.length - 1)];
  const shuffle = a => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const r2 = x => Math.round(x * 100) / 100;
  // Malaysian textbooks group thousands with a space: 45 820
  const n = x => { const [i, d] = String(x).split('.'); return i.replace(/\B(?=(\d{3})+$)/g, ' ') + (d ? '.' + d : ''); };
  const rm = x => { const [i, d] = x.toFixed(2).split('.'); return 'RM' + n(i) + '.' + d; };
  const pad = x => String(x).padStart(2, '0');
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const isPrime = x => { if (x < 2) return false; for (let i = 2; i * i <= x; i++) if (x % i === 0) return false; return true; };

  const two = v => (Array.isArray(v) ? { bm: v[0], en: v[1] } : { bm: v, en: v });

  // Typed answer
  const N = (topic, q, hint, answer, extra) =>
    ({ kind: 'num', topic: two(topic), q: two(q), hint: two(hint), answer: r2(answer), ...extra });

  // Multiple choice: four different options, always shuffled
  const M = (topic, q, hint, correct, wrong, extra) => {
    const key = v => two(v).en, seen = new Set([key(correct)]), opts = [correct];
    for (const w of shuffle(wrong)) if (opts.length < 4 && !seen.has(key(w))) { seen.add(key(w)); opts.push(w); }
    const mixed = shuffle(opts);
    return { kind: 'mcq', topic: two(topic), q: two(q), hint: two(hint), options: mixed.map(two), answer: mixed.indexOf(correct), ...extra };
  };

  /* ---------- Clock text ---------- */
  const t12 = m => {
    m = ((m % 1440) + 1440) % 1440;
    const h = Math.floor(m / 60), c = (h % 12 || 12) + ':' + pad(m % 60);
    const bm = h === 0 ? 'tengah malam' : h < 12 ? 'pagi' : h < 14 ? 'tengah hari' : h < 19 ? 'petang' : 'malam';
    return [c + ' ' + bm, c + (h < 12 ? ' a.m.' : ' p.m.')];
  };

  /* ---------- World 1: numbers and operations ---------- */
  const PLACES = [['sa', 'ones'], ['puluh', 'tens'], ['ratus', 'hundreds'], ['ribu', 'thousands'], ['puluh ribu', 'ten thousands'], ['ratus ribu', 'hundred thousands'], ['juta', 'millions']];
  const NUM = ['Nombor', 'Numbers'];
  const add = max => () => {
    const a = rnd(Math.ceil(max / 10), Math.floor(max * 0.6)), b = rnd(Math.ceil(max / 20), max - a);
    return N(['Tambah', 'Addition'], `${n(a)} + ${n(b)} = ?`,
      ['Susun ikut nilai tempat. Tambah dari kanan, jangan lupa kumpul semula.', 'Line up the place values. Add from the right and remember to regroup.'], a + b);
  };
  const sub = max => () => {
    const a = rnd(Math.floor(max / 2), max), b = rnd(Math.ceil(max / 20), a - 1);
    return N(['Tolak', 'Subtraction'], `${n(a)} − ${n(b)} = ?`,
      ['Tolak dari kanan. Kalau digit atas lebih kecil, kumpul semula dari sebelah kiri.', 'Subtract from the right. If the top digit is smaller, regroup from the left.'], a - b);
  };
  const mul = (a1, a2, b1, b2) => () => {
    const a = rnd(a1, a2), b = rnd(b1, b2);
    const story = a <= 60 && Math.random() < 0.5;
    return N(['Darab', 'Multiplication'], story
      ? [`Ada ${b} bakul. Setiap bakul ada ${a} biji rambutan. Berapa biji semuanya?`, `There are ${b} baskets. Each basket has ${a} rambutans. How many rambutans altogether?`]
      : `${n(a)} × ${b} = ?`,
    a > 12 ? [`Pecahkan ${n(a)} ikut nilai tempat, darab setiap bahagian dengan ${b}, kemudian tambah.`, `Split ${n(a)} by place value, multiply each part by ${b}, then add.`]
      : [`Kira gandaan ${a}, sebanyak ${b} kali.`, `Count up in ${a}s, ${b} times.`], a * b);
  };
  const div = (d1, d2, q1, q2) => () => {
    const d = rnd(d1, d2), q = rnd(q1, q2), story = d * q <= 300 && Math.random() < 0.5;
    return N(['Bahagi', 'Division'], story
      ? [`${d * q} biji guli dikongsi sama banyak oleh ${d} orang kawan. Berapa biji setiap orang dapat?`, `${d * q} marbles are shared equally by ${d} friends. How many does each friend get?`]
      : `${n(d * q)} ÷ ${d} = ?`,
    [`Fikir terbalik: ${d} darab berapa jadi ${n(d * q)}?`, `Think backwards: ${d} times what makes ${n(d * q)}?`], q);
  };
  const digitValue = digits => () => {
    const ds = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, digits), i = rnd(1, digits - 1);
    const num = +ds.join(''), d = ds[digits - 1 - i];
    return M(['Nilai digit', 'Digit value'], [`Apakah nilai digit ${d} dalam nombor ${n(num)}?`, `What is the value of the digit ${d} in ${n(num)}?`],
      [`Kira tempat dari kanan. Digit ${d} berada di tempat ${PLACES[i][0]}.`, `Count places from the right. The ${d} is in the ${PLACES[i][1]} place.`],
      n(d * 10 ** i), [i - 2, i - 1, i + 1, i + 2, i + 3].filter(k => k >= 0).map(k => n(d * 10 ** k)));
  };
  const biggest = (lo, hi) => () => {
    const base = rnd(lo, hi - 30), set = [base, base + rnd(1, 9), base + rnd(10, 19), base + rnd(20, 30)], big = Math.max(...set);
    return M(NUM, ['Nombor manakah yang paling besar?', 'Which number is the biggest?'],
      ['Banding digit paling kiri dulu. Kalau sama, banding digit seterusnya.', 'Compare the left-most digits first. If they match, compare the next ones.'], n(big), set.filter(x => x !== big).map(n));
  };
  const pattern = (steps, max) => () => {
    const s = pick(steps), a = rnd(1, Math.max(1, Math.floor((max - 4 * s) / s))) * s, seq = [0, 1, 2, 3, 4].map(i => a + i * s), k = rnd(2, 4);
    const t = seq.map((v, i) => (i === k ? '__' : n(v))).join(', ');
    return N(['Pola nombor', 'Number patterns'], [`Isi tempat kosong: ${t}`, `Fill in the blank: ${t}`],
      ['Cari beza antara dua nombor yang bersebelahan. Beza itu sentiasa sama.', 'Find the gap between two neighbours. The gap never changes.'], seq[k]);
  };
  const tensOnes = () => {
    const t = rnd(2, 9), o = rnd(1, 9);
    return N(NUM, [`${t} puluh dan ${o} sa. Apakah nombor ini?`, `${t} tens and ${o} ones. What number is this?`],
      ['Tulis digit puluh dulu, kemudian digit sa di sebelah kanannya.', 'Write the tens digit first, then the ones digit to its right.'], t * 10 + o);
  };
  const round = (max, places) => () => {
    const i = pick(places), p = 10 ** i, x = rnd(Math.floor(max / 10), max - 1), ans = Math.round(x / p) * p;
    return M(['Bundarkan', 'Rounding'], [`Bundarkan ${n(x)} kepada ${PLACES[i][0]} yang terdekat.`, `Round ${n(x)} to the nearest ${PLACES[i][1].replace(/s$/, '')}.`],
      [`Lihat digit di sebelah kanan tempat ${PLACES[i][0]}. 5 ke atas, naik. 4 ke bawah, kekal.`, `Look at the digit just right of the ${PLACES[i][1]} place. 5 or more goes up, 4 or less stays.`],
      n(ans), [ans + p, ans - p, ans + p / 10, ans + 2 * p, ans - 2 * p].filter(v => v > 0).map(n));
  };
  const mixed = () => {
    const a = rnd(5, 60), b = rnd(3, 12), c = rnd(3, 12), plus = Math.random() < 0.5, A = plus ? a : b * c + a;
    return N(['Operasi bergabung', 'Mixed operations'], `${A} ${plus ? '+' : '−'} ${b} × ${c} = ?`,
      [`Darab dulu: ${b} × ${c}. Lepas itu baru ${plus ? 'tambah' : 'tolak'}.`, `Multiply first: ${b} × ${c}. Only then ${plus ? 'add' : 'subtract'}.`], plus ? A + b * c : A - b * c);
  };
  const brackets = () => {
    const d = rnd(2, 9), q = rnd(3, 15), s = d * q, a = rnd(1, s - 1), e = rnd(2, 20);
    return N(['Kurungan', 'Brackets'], `(${a} + ${s - a}) ÷ ${d} + ${e} = ?`,
      ['Selesaikan kurungan dulu, kemudian bahagi, akhir sekali tambah.', 'Solve the brackets first, then divide, and add last.'], q + e);
  };
  const prime = () => {
    const ps = [], cs = [];
    for (let i = 5; i < 60; i += 2) (isPrime(i) ? ps : cs).push(i);
    return M(['Nombor perdana', 'Prime numbers'], ['Nombor manakah nombor perdana?', 'Which of these is a prime number?'],
      ['Nombor perdana hanya boleh dibahagi tepat dengan 1 dan dirinya sendiri. Cuba bahagi dengan 3, 5 dan 7.', 'A prime divides exactly only by 1 and itself. Try dividing by 3, 5 and 7.'], String(pick(ps)), cs.map(String));
  };
  const millions = () => {
    const t = rnd(1, 9) * 10 + rnd(1, 9), x = t / 10;
    return M(['Juta', 'Millions'], [`${x} juta sama dengan...`, `${x} million is the same as...`],
      [`1 juta = ${n(1e6)}. Jadi 0.1 juta = ${n(1e5)}.`, `1 million = ${n(1e6)}. So 0.1 million = ${n(1e5)}.`],
      n(t * 1e5), [n(t * 1e4), n(t * 1e3), n(t * 1e6)]);
  };
  const unitary = () => {
    const a = rnd(2, 6), u = rnd(2, 9), b = rnd(a + 1, 12);
    return N(['Kaedah unitari', 'Unitary method'], [`${a} kotak berisi ${a * u} batang pensel. Berapa batang pensel dalam ${b} kotak?`, `${a} boxes hold ${a * u} pencils. How many pencils are in ${b} boxes?`],
      [`Cari dulu isi 1 kotak: ${a * u} ÷ ${a}. Kemudian darab dengan ${b}.`, `First find 1 box: ${a * u} ÷ ${a}. Then multiply by ${b}.`], u * b);
  };

  /* ---------- World 2: fractions, decimals, percentages ---------- */
  const FR = ['Pecahan', 'Fractions'], DE = ['Perpuluhan', 'Decimals'], PE = ['Peratus', 'Percentages'];
  const barFraction = pairs => () => {
    const [a, b] = pick(pairs), val = s => { const [x, y] = s.split('/'); return x / y; };
    const all = ['1/2', '1/4', '3/4', '1/3', '2/3', `${a}/${b + 1}`, `${b - a}/${b}`];
    return M(FR, ['Berapakah pecahan yang berwarna?', 'What fraction is coloured?'],
      ['Nombor bawah = semua bahagian. Nombor atas = bahagian berwarna.', 'Bottom number = all the parts. Top number = the coloured parts.'],
      `${a}/${b}`, all.filter(s => Math.abs(val(s) - a / b) > 1e-9), { visual: { t: 'bar', n: a, d: b } });
  };
  const fracOf = (dens, max, unitOnly) => () => {
    const d = pick(dens), k = rnd(1, Math.max(1, Math.floor(max / d))), a = unitOnly ? 1 : rnd(1, d - 1);
    if (gcd(a, d) > 1) return fracOf(dens, max, unitOnly)();
    return N(FR, [`Berapakah ${a}/${d} daripada ${n(d * k)} biji gula-gula?`, `What is ${a}/${d} of ${n(d * k)} sweets?`],
      a === 1 ? [`Bahagikan ${n(d * k)} kepada ${d} kumpulan sama banyak.`, `Share ${n(d * k)} into ${d} equal groups.`]
        : [`Bahagi ${n(d * k)} dengan ${d} dulu, kemudian darab dengan ${a}.`, `Divide ${n(d * k)} by ${d} first, then multiply by ${a}.`], a * k);
  };
  const tenths = () => {
    const a = rnd(1, 9);
    return N(DE, [`Tulis ${a}/10 sebagai nombor perpuluhan.`, `Write ${a}/10 as a decimal.`],
      ['Persepuluh duduk di tempat pertama selepas titik perpuluhan.', 'Tenths sit in the first place after the decimal point.'], a / 10);
  };
  const biggestDec = () => {
    const w = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).map(x => x / 10), b = Math.max(...w);
    return M(DE, ['Perpuluhan manakah yang paling besar?', 'Which decimal is the biggest?'],
      ['Banding digit selepas titik perpuluhan.', 'Compare the digit after the decimal point.'], String(b), w.filter(x => x !== b).map(String));
  };
  const decAdd = (dp, max, minus) => () => {
    const f = 10 ** dp, top = Math.round(max * f); let a = rnd(1, top), b = rnd(1, top);
    if (minus && a === b) a = a > 1 ? a - 1 : 2;
    if (minus && a < b) [a, b] = [b, a];
    return N(DE, `${(a / f).toFixed(dp)} ${minus ? '−' : '+'} ${(b / f).toFixed(dp)} = ?`,
      ['Pastikan titik perpuluhan sebaris, kemudian kira macam biasa.', 'Line up the decimal points, then work as usual.'], (minus ? a - b : a + b) / f);
  };
  const decMul = () => {
    const a = rnd(11, 99), b = rnd(2, 9);
    return N(DE, `${(a / 10).toFixed(1)} × ${b} = ?`, [`Kira ${a} × ${b} dulu. Lepas itu letak semula satu tempat perpuluhan.`, `Work out ${a} × ${b} first. Then put back one decimal place.`], a * b / 10);
  };
  const dec10 = () => {
    const a = rnd(10, 99) * 10 + rnd(1, 9), p = pick([10, 100]), z = p === 10 ? 1 : 2, ok = n(r2(a * p / 100));
    return M(DE, `${(a / 100).toFixed(2)} × ${p} = ?`,
      [`Setiap digit naik ${z} nilai tempat. Tambah sifar di belakang tidak jadi untuk perpuluhan!`, `Each digit moves up ${z} place${z > 1 ? 's' : ''}. Sticking a zero on the end does not work for decimals!`],
      ok, [a / 1000, a / 100, a / 10, a, a * 10].map(n).filter(s => s !== ok));
  };
  const equiv = () => {
    const list = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5]], [a, b] = pick(list), k = rnd(2, Math.floor(10 / b));
    return M(['Pecahan setara', 'Equivalent fractions'], [`Pecahan manakah sama nilai dengan ${a * k}/${b * k}?`, `Which fraction equals ${a * k}/${b * k}?`],
      [`Bahagi nombor atas dan bawah dengan nombor yang sama. Cuba ${k}.`, `Divide the top and bottom by the same number. Try ${k}.`], `${a}/${b}`, list.map(f => f.join('/')));
  };
  const fracAdd = () => {
    const d = pick([5, 7, 9]), a = rnd(1, d - 2), b = rnd(1, d - 1 - a), ok = `${a + b}/${d}`;
    return M(FR, `${a}/${d} + ${b}/${d} = ?`, ['Penyebut (bawah) sudah sama, jadi ia kekal. Tambah pengangka (atas) sahaja.', 'The bottoms already match, so they stay. Add only the tops.'],
      ok, [`${a + b}/${2 * d}`, `${a + b + 1}/${d}`, `${a + b}/${d + 1}`, `${a + b - 1}/${d}`]);
  };
  const toPercent = list => () => {
    const [a, b] = pick(list);
    return N(PE, [`Tukar ${a}/${b} kepada peratus. Jawapan: __%`, `Change ${a}/${b} to a percentage. Answer: __%`],
      [`Peratus bermaksud "daripada 100". ${b} darab berapa jadi 100?`, `Percent means "out of 100". ${b} times what makes 100?`], 100 * a / b);
  };
  const barPercent = () => {
    const a = rnd(1, 3);
    return N(PE, ['Berapa peratus bar ini berwarna? Jawapan: __%', 'What percentage of this bar is coloured? Answer: __%'],
      ['Bar penuh ialah 100%. Bahagi 100 dengan bilangan petak untuk dapat nilai 1 petak.', 'The full bar is 100%. Divide 100 by the number of blocks to get 1 block.'], a * 25, { visual: { t: 'bar', n: a, d: 4 } });
  };
  const mixedNum = () => {
    const d = rnd(3, 8), w = rnd(1, 4), r = rnd(1, d - 1), x = w * d + r;
    return M(['Nombor bercampur', 'Mixed numbers'], [`Tukar ${x}/${d} kepada nombor bercampur.`, `Change ${x}/${d} to a mixed number.`],
      [`${x} ÷ ${d}: berapa kali penuh? Bakinya jadi pengangka.`, `${x} ÷ ${d}: how many whole times? The remainder goes on top.`],
      `${w} ${r}/${d}`, [`${w + 1} ${r}/${d}`, `${w} ${d - r}/${d}`, `${w + 2} ${r}/${d}`, `${w} ${r}/${d + 1}`]);
  };
  const percentOf = ps => () => {
    const p = pick(ps), unit = 100 / gcd(p, 100), base = unit * rnd(1, Math.floor(400 / unit));
    return N(PE, [`Berapakah ${p}% daripada ${n(base)}?`, `What is ${p}% of ${n(base)}?`],
      [`Cari 10% atau 1% dulu dengan membahagi ${n(base)}, kemudian bina jadi ${p}%.`, `Find 10% or 1% first by dividing ${n(base)}, then build up to ${p}%.`], base * p / 100);
  };
  const fracMul = () => {
    const a = rnd(1, 4), b = rnd(a + 1, 7), c = rnd(1, 4), d = rnd(c + 1, 7), s = (x, y) => { const g = gcd(x, y); return `${x / g}/${y / g}`; };
    return M(FR, [`${a}/${b} × ${c}/${d} = ? (bentuk termudah)`, `${a}/${b} × ${c}/${d} = ? (simplest form)`],
      ['Darab atas dengan atas, bawah dengan bawah. Kemudian permudahkan.', 'Multiply top by top and bottom by bottom. Then simplify.'],
      s(a * c, b * d), [s(a + c, b + d), s(a * d, b * c), s(a * c, b + d), s(a * c + 1, b * d), s(a + c, b * d), s(a * c, b * d + 1), s(a * c, b * d + 2), s(a * c, b * d + 3)].filter(x => !/\/1$/.test(x)));
  };
  const fracDiv = () => {
    const d = rnd(2, 8), k = rnd(2, 9);
    return N(FR, `${k} ÷ 1/${d} = ?`, [`Berapa banyak 1/${d} muat dalam 1 benda penuh? Darabkan dengan ${k}.`, `How many 1/${d} pieces fit in 1 whole? Multiply that by ${k}.`], k * d);
  };

  /* ---------- World 3: money and time ---------- */
  const MO = ['Wang', 'Money'], TI = ['Masa dan waktu', 'Time'];
  const THINGS = [['sebuah buku', 'a book'], ['sebungkus nasi lemak', 'a pack of nasi lemak'], ['sebiji bola', 'a ball'], ['sekotak pensel warna', 'a box of colour pencils'], ['sebuah topi', 'a cap']];
  const EACH = [['Sebatang pen', 'One pen'], ['Sebungkus keropok', 'One pack of crackers'], ['Sebiji kelapa', 'One coconut'], ['Sekeping tiket', 'One ticket']];
  const moneyAdd = (max, sen) => () => {
    const v = () => rnd(1, Math.floor(max / 2) - 1) + (sen ? pick([0.1, 0.2, 0.5, 0.25, 0.4, 0.75]) : 0), a = v(), b = v(), [x, y] = shuffle(THINGS);
    return N(MO, [`Kamu beli ${x[0]} berharga ${rm(a)} dan ${y[0]} berharga ${rm(b)}. Berapa RM jumlahnya?`, `You buy ${x[1]} for ${rm(a)} and ${y[1]} for ${rm(b)}. What is the total in RM?`],
      ['Tambah ringgit dengan ringgit, sen dengan sen. 100 sen = RM1.', 'Add ringgit to ringgit and sen to sen. 100 sen = RM1.'], a + b);
  };
  const change = (notes, sen) => () => {
    const a = pick(notes), b = sen ? rnd(10, a * 10 - 5) / 10 : rnd(1, a - 1), x = pick(THINGS);
    return N(MO, [`Kamu ada ${rm(a)}. Kamu beli ${x[0]} berharga ${rm(b)}. Berapa RM bakinya?`, `You have ${rm(a)}. You buy ${x[1]} for ${rm(b)}. How much change do you get, in RM?`],
      [`Kira ke depan dari ${rm(b)} sampai ${rm(a)}.`, `Count up from ${rm(b)} to ${rm(a)}.`], a - b);
  };
  const moneyMul = (sen, max = 12) => () => {
    const p = rnd(2, max) + (sen ? pick([0.2, 0.5, 0.3, 0.8]) : 0), k = rnd(3, 9), x = pick(EACH);
    return N(MO, [`${x[0]} berharga ${rm(p)}. Berapa RM harga ${k} ${x[0].split(' ')[0].slice(2)}?`, `${x[1]} costs ${rm(p)}. How much do ${k} cost, in RM?`],
      sen ? ['Darab ringgit dulu, kemudian darab sen, dan tambah kedua-duanya.', 'Multiply the ringgit, then the sen, and add them together.'] : [`Darab ${p} dengan ${k}.`, `Multiply ${p} by ${k}.`], p * k);
  };
  const clock = step => () => {
    const h = rnd(1, 12), m = rnd(0, 60 / step - 1) * step, next = h % 12 + 1, face = (x, y) => x + ':' + pad(y);
    return M(TI, ['Pukul berapakah ini?', 'What time does this clock show?'],
      ['Jarum pendek tunjuk jam. Jarum panjang tunjuk minit: setiap nombor ialah 5 minit.', 'The short hand shows the hour. The long hand shows minutes: each number is 5 minutes.'],
      face(h, m), [face(next, m), face(h, (m + 30) % 60), face(next, (m + 30) % 60)], { visual: { t: 'clock', h, m } });
  };
  const DAYS = [['Isnin', 'Monday'], ['Selasa', 'Tuesday'], ['Rabu', 'Wednesday'], ['Khamis', 'Thursday'], ['Jumaat', 'Friday'], ['Sabtu', 'Saturday'], ['Ahad', 'Sunday']];
  const days = () => {
    const i = rnd(0, 6), k = rnd(1, 3);
    return M(TI, [`Hari ini hari ${DAYS[i][0]}. ${k} hari lagi hari apa?`, `Today is ${DAYS[i][1]}. What day is it ${k} day${k > 1 ? 's' : ''} from now?`],
      ['Sebut nama hari satu demi satu, mula dari esok.', 'Say the days one by one, starting from tomorrow.'], DAYS[(i + k) % 7], DAYS);
  };
  const hm = (hi, odd) => () => {
    const h = rnd(1, hi), m = odd ? rnd(1, 11) * 5 : 0;
    return N(TI, m ? [`${h} jam ${m} minit = __ minit`, `${h} h ${m} min = __ minutes`] : [`${h} jam = __ minit`, `${h} hour${h > 1 ? 's' : ''} = __ minutes`],
      ['1 jam ada 60 minit, bukan 100.', '1 hour has 60 minutes, not 100.'], h * 60 + m);
  };
  const endTime = () => {
    const s = rnd(7 * 12, 20 * 12) * 5, d = rnd(5, 22) * 5, e = s + d;
    return M(TI, [`Latihan sukan bermula pukul ${t12(s)[0]} dan berlangsung selama ${d} minit. Pukul berapa tamat?`, `Sports practice starts at ${t12(s)[1]} and lasts ${d} minutes. When does it end?`],
      ['Lompat ke jam penuh seterusnya dulu, kemudian tambah baki minit.', 'Jump to the next full hour first, then add the minutes left.'],
      t12(e), [t12(e + 10), t12(e - 10), t12(e + 60), t12(e - 60), t12(e + 30)]);
  };
  const to24 = () => {
    const c = rnd(0, 287) * 5, f = x => { x = (x + 1440) % 1440; return pad(Math.floor(x / 60)) + pad(x % 60); };
    return M(['Sistem 24 jam', '24-hour time'], [`Tulis ${t12(c)[0]} dalam sistem 24 jam.`, `Write ${t12(c)[1]} in 24-hour time.`],
      ['Tambah 12 untuk pukul 1 petang hingga 11 malam. Awas: 12 tengah hari kekal 12, dan 12 tengah malam jadi 00.', 'Add 12 for 1 p.m. to 11 p.m. Careful: 12 noon stays 12, and 12 midnight becomes 00.'],
      f(c), [f(c + 720), f(c + 60), f(c - 120), f(c + 120)]);
  };
  const discount = () => {
    const p = pick([10, 20, 25, 50]), a = rnd(2, 15) * 20;
    return N(['Diskaun', 'Discounts'], [`Sebuah basikal mainan berharga RM${a}. Diskaun ${p}%. Berapa RM harga selepas diskaun?`, `A toy bicycle costs RM${a}. It has ${p}% off. What is the new price in RM?`],
      [`Cari ${p}% daripada RM${a} dulu, kemudian tolak daripada harga asal.`, `Find ${p}% of RM${a} first, then subtract it from the old price.`], a * (100 - p) / 100);
  };
  const profit = () => {
    const c = rnd(5, 40) * 5, g = rnd(2, 20), loss = Math.random() < 0.5, s = loss ? c - g : c + g;
    return N(['Untung dan rugi', 'Profit and loss'], [`Pak Ali beli sebuah kipas pada harga RM${c} dan jual pada harga RM${s}. Berapa RM ${loss ? 'kerugiannya' : 'keuntungannya'}?`, `Pak Ali buys a fan for RM${c} and sells it for RM${s}. How much is the ${loss ? 'loss' : 'profit'} in RM?`],
      ['Cari beza antara harga beli dan harga jual.', 'Find the difference between the buying price and the selling price.'], g);
  };
  const interest = () => {
    const a = rnd(2, 20), r = rnd(2, 5);
    return N(['Simpanan', 'Savings'], [`Simpanan RM${n(a * 100)} dapat faedah mudah ${r}% setahun. Berapa RM faedah selepas 1 tahun?`, `Savings of RM${n(a * 100)} earn ${r}% simple interest a year. How much interest after 1 year, in RM?`],
      [`1% daripada RM${n(a * 100)} ialah RM${a}. Darabkan dengan ${r}.`, `1% of RM${n(a * 100)} is RM${a}. Multiply by ${r}.`], a * r);
  };
  const ZONES = [['Tokyo', 1], ['Bangkok', -1], ['Jakarta', -1], ['Dubai', -4]];
  const zone = () => {
    const [c, o] = pick(ZONES), s = rnd(9, 20) * 60, k = Math.abs(o), e = s + o * 60;
    return M(['Zon masa', 'Time zones'], [`Waktu di ${c} ${k} jam ${o > 0 ? 'di hadapan' : 'di belakang'} berbanding Kuala Lumpur. Jika di Kuala Lumpur pukul ${t12(s)[0]}, pukul berapa di ${c}?`, `${c} is ${k} hour${k > 1 ? 's' : ''} ${o > 0 ? 'ahead of' : 'behind'} Kuala Lumpur. If it is ${t12(s)[1]} in Kuala Lumpur, what time is it in ${c}?`],
      o > 0 ? ['Di hadapan bermaksud tambah jam.', 'Ahead means add the hours.'] : ['Di belakang bermaksud tolak jam.', 'Behind means subtract the hours.'],
      t12(e), [t12(s - o * 60), t12(s), t12(e + 120), t12(e - 120), t12(e + 180)]);
  };

  /* ---------- World 4: measurement and space ---------- */
  const SH = ['Bentuk', 'Shapes'], ME = ['Ukuran', 'Measurement'], CO = ['Koordinat', 'Coordinates'];
  const SHAPES = { circle: ['Bulatan', 'Circle'], triangle: ['Segi tiga', 'Triangle'], square: ['Segi empat sama', 'Square'], rect: ['Segi empat tepat', 'Rectangle'] };
  const shapeName = () => {
    const k = pick(Object.keys(SHAPES));
    return M(SH, ['Apakah nama bentuk ini?', 'What is this shape called?'], ['Kira bilangan sisinya. Adakah semua sisi sama panjang?', 'Count its sides. Are they all the same length?'],
      SHAPES[k], Object.values(SHAPES), { visual: { t: 'shape', k } });
  };
  const solids = prism => () => {
    const list = [[['kubus', 'cube'], 6, 12, 8], [['kuboid', 'cuboid'], 6, 12, 8], [['piramid tapak segi empat sama', 'square pyramid'], 5, 8, 5]];
    const [s, f, e, v] = pick(prism ? [...list, [['prisma segi tiga', 'triangular prism'], 5, 9, 6]] : list);
    const [w, x] = pick([[['permukaan rata', 'flat faces'], f], [['tepi', 'edges'], e], [['bucu', 'corners (vertices)'], v]]);
    return N(['Bentuk 3D', '3D shapes'], [`Berapakah bilangan ${w[0]} sebuah ${s[0]}?`, `How many ${w[1]} does a ${s[1]} have?`],
      ['Cari kotak atau bongkah yang sama bentuk di rumah, kemudian kira sambil sentuh.', 'Find a box or block with that shape at home and count while touching it.'], x);
  };
  const longer = () => {
    const a = [rnd(5, 20), rnd(21, 40), rnd(41, 60), rnd(61, 90)].map(x => `${x} cm`);
    return M(ME, ['Tali manakah yang paling panjang?', 'Which rope is the longest?'], ['Nombor cm paling besar ialah yang paling panjang.', 'The biggest number of cm is the longest.'], a[3], a);
  };
  const measureAdd = (u, max) => () => {
    const a = rnd(2, max), b = rnd(2, max);
    const [x, y] = { cm: ['Sebatang kayu panjangnya', 'One stick is'], g: ['Jisim sebiji buah ialah', 'One fruit has a mass of'], ml: ['Sebuah cawan mengandungi air', 'One cup holds'] }[u];
    return N(ME, [`${x} ${a} ${u} dan satu lagi ${b} ${u}. Berapa ${u} jumlahnya?`, `${y} ${a} ${u} and another ${b} ${u}. What is the total in ${u}?`], ['Unit sudah sama, jadi terus tambah.', 'The units already match, so just add.'], a + b);
  };
  const convert = (list, dec) => () => {
    const [big, small, f] = pick(list), x = dec ? rnd(1, 9) + rnd(1, 9) / 10 : rnd(2, 9);
    return Math.random() < 0.5
      ? N(ME, `${x} ${big} = __ ${small}`, [`1 ${big} = ${n(f)} ${small}. Unit besar ke unit kecil: darab.`, `1 ${big} = ${n(f)} ${small}. Big unit to small unit: multiply.`], x * f)
      : N(ME, `${n(r2(x * f))} ${small} = __ ${big}`, [`1 ${big} = ${n(f)} ${small}. Unit kecil ke unit besar: bahagi.`, `1 ${big} = ${n(f)} ${small}. Small unit to big unit: divide.`], x);
  };
  const M_CM = ['m', 'cm', 100], KG_G = ['kg', 'g', 1000], L_ML = ['l', 'ml', 1000], CM_MM = ['cm', 'mm', 10], KM_M = ['km', 'm', 1000];
  const perimeter = () => {
    const h = rnd(2, 12), w = h + rnd(1, 6);
    return N(['Perimeter', 'Perimeter'], [`Kebun berbentuk segi empat tepat, panjang ${w} m dan lebar ${h} m. Berapa meter pagar untuk mengelilinginya?`, `A rectangular garden is ${w} m long and ${h} m wide. How many metres of fence go all the way around?`],
      ['Perimeter = jumlah semua sisi luar. Ada 4 sisi, bukan 2.', 'Perimeter = all the outer sides added up. There are 4 sides, not 2.'], 2 * (w + h), { visual: { t: 'rect', w, h } });
  };
  const area = () => {
    const h = rnd(2, 12), w = h + rnd(1, 6);
    return N(['Luas', 'Area'], [`Bilik ini panjangnya ${w} m dan lebarnya ${h} m. Berapakah luas lantainya dalam m²?`, `This room is ${w} m long and ${h} m wide. What is the floor area in m²?`],
      ['Luas = panjang × lebar.', 'Area = length × width.'], w * h, { visual: { t: 'rect', w, h } });
  };
  const volume = () => {
    const a = rnd(2, 10), b = rnd(2, 8), c = rnd(2, 6);
    return N(['Isi padu', 'Volume'], [`Sebuah kotak berukuran ${a} cm × ${b} cm × ${c} cm. Berapakah isi padunya dalam cm³?`, `A box measures ${a} cm × ${b} cm × ${c} cm. What is its volume in cm³?`],
      ['Isi padu = panjang × lebar × tinggi.', 'Volume = length × width × height.'], a * b * c);
  };
  const coord = () => {
    const x = rnd(1, 5), y = (x + rnd(0, 3)) % 5 + 1;
    return M(CO, ['Di manakah mutiara itu? Pilih koordinat (x, y).', 'Where is the pearl? Choose the coordinates (x, y).'],
      ['Mula di 0. Jalan ke kanan dulu (x), kemudian naik (y).', 'Start at 0. Walk right first (x), then climb up (y).'],
      `(${x}, ${y})`, [`(${y}, ${x})`, `(${x}, ${x})`, `(${y}, ${y})`], { visual: { t: 'grid', x, y } });
  };
  const coordDist = () => {
    const x = rnd(0, 5), d = rnd(2, 8), y = rnd(1, 9), up = Math.random() < 0.5, p = a => (up ? `(${y}, ${a})` : `(${a}, ${y})`);
    return N(CO, [`Berapa unit jarak dari ${p(x)} ke ${p(x + d)}?`, `How many units is it from ${p(x)} to ${p(x + d)}?`],
      ['Satu nombor sama pada kedua-dua titik. Cari beza nombor yang satu lagi.', 'One number is the same in both points. Find the difference of the other.'], d);
  };
  const average = () => {
    const k = pick([3, 4]), m = rnd(15, 40), a = Array.from({ length: k - 1 }, () => m + rnd(-4, 4)), last = m * k - a.reduce((x, y) => x + y, 0);
    const l = [...a, last].join(', ');
    return N(['Min (purata)', 'Mean (average)'], [`Berapakah min (purata) bagi ${l}?`, `What is the mean (average) of ${l}?`], [`Tambah semua, kemudian bahagi dengan ${k}.`, `Add them all, then divide by ${k}.`], m);
  };
  const ratio = () => {
    const a = rnd(1, 5), b = rnd(a + 1, 7), k = rnd(2, 8);
    if (gcd(a, b) > 1) return ratio();
    return N(['Nisbah', 'Ratio'], [`Nisbah guli merah kepada guli biru ialah ${a} : ${b}. Jika ada ${a * k} guli merah, berapa guli biru?`, `The ratio of red to blue marbles is ${a} : ${b}. If there are ${a * k} red marbles, how many are blue?`],
      [`${a} darab berapa jadi ${a * k}? Darab ${b} dengan nombor yang sama.`, `${a} times what makes ${a * k}? Multiply ${b} by the same number.`], b * k);
  };
  const LIKELY = [['Mustahil', 'Impossible'], ['Kecil kemungkinan', 'Unlikely'], ['Sama kemungkinan', 'Equally likely'], ['Besar kemungkinan', 'Likely'], ['Pasti', 'Certain']];
  const chance = () => {
    const [q, i] = pick([[['Guli merah diambil dari beg yang hanya ada guli biru.', 'You take a red marble from a bag with only blue marbles.'], 0],
      [['Guli biru diambil dari beg yang hanya ada guli biru.', 'You take a blue marble from a bag with only blue marbles.'], 4],
      [['Syiling dilambung dan menunjukkan gambar.', 'A tossed coin lands on heads.'], 2],
      [['Dadu biasa dibaling dan dapat nombor 6.', 'You roll a normal dice and get a 6.'], 1],
      [['Dadu biasa dibaling dan dapat nombor 7.', 'You roll a normal dice and get a 7.'], 0],
      [['Dadu biasa dibaling dan dapat nombor genap.', 'You roll a normal dice and get an even number.'], 2],
      [['Dadu biasa dibaling dan dapat nombor kurang daripada 7.', 'You roll a normal dice and get a number less than 7.'], 4],
      [['Dadu biasa dibaling dan dapat nombor lebih daripada 1.', 'You roll a normal dice and get a number more than 1.'], 3]]);
    return M(['Kebolehjadian', 'Probability'], [`${q[0]} Apakah kebolehjadiannya?`, `${q[1]} How likely is this?`],
      ['Senaraikan semua yang boleh berlaku. Berapa banyak yang sepadan?', 'List everything that could happen. How many of those match?'], LIKELY[i], LIKELY);
  };
  const diameter = () => {
    const r = rnd(2, 25), up = Math.random() < 0.5;
    return N(['Bulatan', 'Circles'], up ? [`Jejari sebuah bulatan ialah ${r} cm. Berapa cm diameternya?`, `A circle has a radius of ${r} cm. What is its diameter in cm?`] : [`Diameter sebuah bulatan ialah ${2 * r} cm. Berapa cm jejarinya?`, `A circle has a diameter of ${2 * r} cm. What is its radius in cm?`],
      ['Diameter merentas penuh bulatan. Jejari hanya separuh, dari pusat ke tepi.', 'The diameter goes right across. The radius is half, from the centre to the edge.'], up ? 2 * r : r);
  };

  /* ---------- Year 1: follows the KP2027 Year 1 document (numbers to 100, sums to 30, full hours, pictographs) ---------- */
  const bond = () => {
    const a = rnd(1, 9), b = rnd(1, 9);
    return N(['Ikatan nombor', 'Number bonds'], [`${a} dan __ jadi ${a + b}`, `${a} and __ make ${a + b}`],
      [`Mula dari ${a}, kira ke depan sampai ${a + b}. Berapa langkah?`, `Start at ${a} and count on to ${a + b}. How many steps?`], b);
  };
  const add30 = () => {
    const s = rnd(6, 30), a = rnd(Math.ceil(s / 2), s - 1);
    return N(['Tambah', 'Addition'], `${a} + ${s - a} = ?`, [`Mula dari ${a}, kira ${s - a} langkah ke depan.`, `Start at ${a} and count on ${s - a} steps.`], s);
  };
  const sub30 = () => {
    const a = rnd(6, 30), b = rnd(1, a - 1);
    return N(['Tolak', 'Subtraction'], `${a} \u2212 ${b} = ?`, [`Mula dari ${a}, kira ${b} langkah ke belakang.`, `Start at ${a} and count back ${b} steps.`], a - b);
  };
  const sequence = () => {
    const s = pick([1, 10]), up = Math.random() < 0.5, a = s === 1 ? rnd(1, 95) : rnd(1, 5) * 10, k = rnd(1, 4), seq = [0, 1, 2, 3, 4].map(i => a + i * s);
    if (!up) seq.reverse();
    const x = seq.map((v, i) => (i === k ? '__' : v)).join(', ');
    return N(['Susunan nombor', 'Number order'], [`Isi tempat kosong: ${x}`, `Fill in the blank: ${x}`], ['Adakah nombor makin besar atau makin kecil? Berapa setiap kali?', 'Are the numbers going up or down? By how many each time?'], seq[k]);
  };
  const countNotes = () => {
    const f = rnd(0, 1), o = rnd(2, 5);
    return f ? N(MO, [`1 keping RM5 dan ${o} keping RM1. Berapa RM semuanya?`, `1 note of RM5 and ${o} notes of RM1. How many RM altogether?`], ['Mula dari 5, kemudian kira satu demi satu.', 'Start at 5, then count on one by one.'], 5 + o)
      : N(MO, [`Berapa keping RM1 sama nilai dengan RM${o * 2}?`, `How many RM1 notes make RM${o * 2}?`], ['Setiap keping bernilai 1 ringgit.', 'Each note is worth 1 ringgit.'], o * 2);
  };
  const countCoins = () => {
    const [a, k, b] = pick([[10, 2, 50], [10, 3, 50], [10, 4, 50], [20, 2, 10], [20, 3, 10], [20, 2, 50], [20, 4, 10], [10, 3, 20], [10, 5, 20], [20, 2, 5], [10, 4, 5]]);
    return N(MO, [`${k} keping syiling ${a} sen dan 1 keping syiling ${b} sen. Berapa sen semuanya?`, `${k} coins of ${a} sen and 1 coin of ${b} sen. How many sen altogether?`],
      [`Kira ${a}, ${2 * a}, ... dulu. Kemudian tambah ${b}.`, `Count ${a}, ${2 * a}, ... first. Then add ${b}.`], k * a + b);
  };
  const fullHour = () => {
    const h = rnd(1, 12), at = i => (h - 1 + i) % 12 + 1, o = i => [`Pukul ${at(i)}`, `${at(i)} o'clock`];
    return M(TI, ['Pukul berapakah ini?', 'What time does this clock show?'], ['Jarum panjang di 12 bermaksud tepat jam itu. Baca nombor pada jarum pendek.', 'The long hand on 12 means exactly on the hour. Read the number at the short hand.'],
      o(0), [o(1), o(3), o(6), o(11)], { visual: { t: 'clock', h, m: 0 } });
  };
  const hourNext = () => {
    const h = rnd(2, 11), after = Math.random() < 0.5;
    return N(TI, [`Sekarang pukul ${h}. Satu jam ${after ? 'selepas' : 'sebelum'} ini pukul berapa?`, `It is ${h} o'clock. What hour is it one hour ${after ? 'after' : 'before'} this?`],
      ['Bayangkan jarum pendek bergerak satu nombor.', 'Picture the short hand moving one number.'], after ? h + 1 : h - 1);
  };
  const corners = () => {
    const [s, x] = pick([[['segi tiga', 'triangle'], 3], [['segi empat sama', 'square'], 4], [['segi empat tepat', 'rectangle'], 4]]), side = Math.random() < 0.5;
    return N(SH, [`Berapakah bilangan ${side ? 'sisi' : 'bucu'} sebuah ${s[0]}?`, `How many ${side ? 'sides' : 'corners'} does a ${s[1]} have?`], ['Lukis bentuk itu di atas kertas, kemudian kira.', 'Draw it on paper, then count.'], x);
  };
  const ruler = () => {
    const a = pick([0, 0, 1, 2, 3]), len = rnd(3, 12 - a);
    return N(['Ukuran panjang', 'Length'], ['Berapa cm panjang pensel ini?', 'How many cm long is this pencil?'],
      a ? ['Pensel ini tidak bermula di 0. Kira ruang 1 cm dari hujung ke hujung.', 'This pencil does not start at 0. Count the 1 cm spaces from end to end.'] : ['Pensel bermula di 0. Baca nombor di hujung satu lagi.', 'The pencil starts at 0. Read the number at the other end.'],
      len, { visual: { t: 'ruler', a, b: a + len } });
  };
  const FRUIT = [['Durian', 'Durians'], ['Betik', 'Papayas'], ['Manggis', 'Mangosteens'], ['Tembikai', 'Watermelons'], ['Nanas', 'Pineapples'], ['Rambutan', 'Rambutans']];
  const PI = ['Piktograf', 'Pictographs'];
  const picto = (kind, bars) => () => {
    const names = shuffle(FRUIT).slice(0, 4), c = shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, 4), key = pick([1, 10]);
    const topic = bars ? ['Carta palang', 'Bar charts'] : PI, visual = { t: bars ? 'chart' : 'picto', key, rows: names.map((x, i) => ({ name: two(x), c: c[i] })) }, [i, j] = shuffle([0, 1, 2, 3]);
    const hint = bars ? ['Cari hujung bar, kemudian baca nombor di bawahnya.', 'Find the end of the bar, then read the number below it.'] : key === 1 ? ['Lihat petunjuk: 1 bulatan = 1 biji. Kira bulatan satu demi satu.', 'Check the key: 1 circle = 1 fruit. Count the circles one by one.'] : [`Lihat petunjuk: 1 bulatan = ${key} biji. Kira bulatan, kemudian kira dalam gandaan ${key}.`, `Check the key: 1 circle = ${key} fruits. Count the circles, then count in ${key}s.`];
    if (kind === 'read') return N(topic, [`Berapa biji ${names[i][0].toLowerCase()} dijual?`, `How many ${names[i][1].toLowerCase()} were sold?`], hint, c[i] * key, { visual });
    if (kind === 'diff') { const [p, q] = c[i] > c[j] ? [i, j] : [j, i];
      return N(topic, [`${names[p][0]} dijual lebih berapa biji daripada ${names[q][0].toLowerCase()}?`, `How many more ${names[p][1].toLowerCase()} than ${names[q][1].toLowerCase()} were sold?`], hint, (c[p] - c[q]) * key, { visual }); }
    const most = Math.random() < 0.5, x = names[c.indexOf(most ? Math.max(...c) : Math.min(...c))];
    return M(topic, most ? ['Buah manakah paling banyak dijual?', 'Which fruit was sold the most?'] : ['Buah manakah paling sedikit dijual?', 'Which fruit was sold the least?'],
      bars ? ['Banding panjang bar.', 'Compare how long the bars are.'] : ['Banding panjang barisan bulatan.', 'Compare how long the rows of circles are.'], x, names, { visual });
  };

  /* ---------- Added after comparing Years 2-6 with the KPM documents ---------- */
  const biggestFrac = () => {
    const d = pick([5, 6, 8, 10]), w = shuffle(Array.from({ length: d - 1 }, (_, i) => i + 1)).slice(0, 4), b = Math.max(...w);
    return M(FR, ['Pecahan manakah yang paling besar?', 'Which fraction is the biggest?'],
      ['Nombor bawah sama, jadi saiz setiap bahagian sama. Banding nombor atas.', 'The bottom numbers match, so the parts are the same size. Compare the top numbers.'], `${b}/${d}`, w.filter(x => x !== b).map(x => `${x}/${d}`));
  };
  const barDecimal = () => {
    const a = rnd(1, 9);
    return N(DE, ['Bar ini ada 10 petak. Tulis bahagian berwarna sebagai perpuluhan.', 'This bar has 10 blocks. Write the coloured part as a decimal.'],
      ['Setiap petak ialah 0.1.', 'Each block is 0.1.'], a / 10, { visual: { t: 'bar', n: a, d: 10 } });
  };
  const moneyShare = (max, sen) => () => {
    const k = rnd(2, 10), p = rnd(2, max) + (sen ? pick([0.1, 0.2, 0.5, 0.8]) : 0);
    return N(MO, [`Harga ${k} keping tiket ialah ${rm(p * k)}. Berapa RM harga sekeping tiket?`, `${k} tickets cost ${rm(p * k)}. How much is one ticket, in RM?`],
      [`Bahagi jumlah harga dengan ${k}.`, `Divide the total price by ${k}.`], p);
  };
  const moneyMix = () => {
    const k = rnd(2, 6), p = rnd(2, 12) + pick([0, 0.2, 0.5, 0.8]);
    return N(MO, [`Kamu beli ${k} keping tiket pada harga ${rm(p)} sekeping dan bayar RM100. Berapa RM bakinya?`, `You buy ${k} tickets at ${rm(p)} each and pay RM100. How much change do you get, in RM?`],
      [`Cari harga ${k} keping tiket dulu, kemudian tolak daripada RM100.`, `Find the cost of ${k} tickets first, then subtract it from RM100.`], 100 - k * p);
  };
  const THING_UNITS = [[['panjang sebatang pensel', 'the length of a pencil'], 0, 'cm'], [['tinggi sebuah rumah', 'the height of a house'], 0, 'm'], [['jisim seguni beras', 'the mass of a sack of rice'], 1, 'kg'],
    [['jisim sekeping biskut', 'the mass of a biscuit'], 1, 'g'], [['isi padu air dalam sebuah baldi', 'the volume of water in a bucket'], 2, 'l'], [['isi padu ubat dalam sebatang sudu', 'the volume of medicine in a spoon'], 2, 'ml']];
  const whichUnit = () => {
    const [x, i, u] = pick(THING_UNITS), opts = ['cm', 'kg', 'ml', ['jam', 'hours']];
    opts[i] = u;
    return M(ME, [`Unit manakah yang sesuai untuk menyatakan ${x[0]}?`, `Which unit suits ${x[1]}?`],
      ['Panjang: cm dan m. Jisim: g dan kg. Isi padu cecair: ml dan l.', 'Length: cm and m. Mass: g and kg. Liquid volume: ml and l.'], opts[i], opts);
  };
  const HUND = ['Peratus bermaksud "daripada 100". 7 daripada 100 = 7/100 = 0.07 = 7%.', 'Percent means "out of 100". 7 out of 100 = 7/100 = 0.07 = 7%.'];
  const hundredths = () => {
    const k = rnd(11, 99);
    return pick([() => N(PE, [`Tukar ${k}/100 kepada peratus. Jawapan: __%`, `Change ${k}/100 to a percentage. Answer: __%`], HUND, k),
      () => N(PE, [`Tukar ${k / 100} kepada peratus. Jawapan: __%`, `Change ${k / 100} to a percentage. Answer: __%`], HUND, k),
      () => N(PE, [`Tulis ${k}% sebagai perpuluhan.`, `Write ${k}% as a decimal.`], HUND, k / 100)])();
  };
  const gridPercent = () => {
    const k = rnd(1, 9) * 10 + rnd(0, 9);
    return N(PE, ['Berapa peratus petak seratus ini berwarna? Jawapan: __%', 'What percentage of this hundred grid is coloured? Answer: __%'],
      ['Satu baris penuh ialah 10%. Kira baris penuh dulu, kemudian petak yang lebih.', 'One full row is 10%. Count the full rows first, then the extra squares.'], k, { visual: { t: 'hundred', n: k } });
  };
  const polygon = () => {
    const [s, x] = pick([[['pentagon', 'pentagon'], 5], [['heksagon', 'hexagon'], 6], [['heptagon', 'heptagon'], 7], [['oktagon', 'octagon'], 8]]), side = Math.random() < 0.5;
    return N(SH, [`Berapakah bilangan ${side ? 'sisi' : 'paksi simetri'} sebuah ${s[0]} sekata?`, `How many ${side ? 'sides' : 'lines of symmetry'} does a regular ${s[1]} have?`],
      ['Penta = 5, heksa = 6, hepta = 7, okta = 8. Bilangan paksi simetri poligon sekata sama dengan bilangan sisinya.', 'Penta = 5, hexa = 6, hepta = 7, octa = 8. A regular polygon has as many lines of symmetry as sides.'], x);
  };
  const oddEven = digits => () => {
    const even = Math.random() < 0.5, v = odd => rnd(10 ** (digits - 1) / 2, 5 * 10 ** (digits - 1) - 1) * 2 + (odd ? 1 : 0);
    return M(['Genap dan ganjil', 'Odd and even'], [`Nombor manakah nombor ${even ? 'genap' : 'ganjil'}?`, `Which of these is an ${even ? 'even' : 'odd'} number?`],
      ['Lihat digit terakhir sahaja. 0, 2, 4, 6, 8 = genap.', 'Look only at the last digit. 0, 2, 4, 6, 8 = even.'], n(v(!even)), [1, 2, 3, 4, 5, 6].map(() => n(v(even))));
  };
  const LTR = ['Kira dari kiri ke kanan, satu operasi demi satu.', 'Work from left to right, one step at a time.'];
  const addSub = max => () => {
    const a = rnd(max / 10, max / 2 - 1), b = rnd(max / 100, max / 2 - 1), c = rnd(max / 100, a + b - 1);
    return N(['Operasi bergabung', 'Mixed operations'], `${n(a)} + ${n(b)} − ${n(c)} = ?`, LTR, a + b - c);
  };
  const mulDiv = () => {
    const a = rnd(12, 400), c = rnd(2, 9), k = rnd(2, 5);
    return N(['Operasi bergabung', 'Mixed operations'], `${a} × ${c * k} ÷ ${c} = ?`, LTR, a * k);
  };
  const UN = ['Anu', 'Unknowns'], ask = s => [`${s}. Berapakah nilai x?`, `${s}. What is the value of x?`];
  const unknownAdd = () => {
    const x = rnd(5, 60), b = rnd(5, 39);
    return Math.random() < 0.5 ? N(UN, ask(`x + ${b} = ${x + b}`), [`Fikir terbalik: ${x + b} tolak ${b}.`, `Think backwards: ${x + b} take away ${b}.`], x)
      : N(UN, ask(`${x + b} − x = ${b}`), [`Cari beza antara ${x + b} dan ${b}.`, `Find the difference between ${x + b} and ${b}.`], x);
  };
  const unknownMul = () => {
    const x = rnd(11, 90), b = rnd(3, 12);
    return Math.random() < 0.5 ? N(UN, ask(`x × ${b} = ${n(x * b)}`), [`Fikir terbalik: ${n(x * b)} bahagi ${b}.`, `Think backwards: ${n(x * b)} divided by ${b}.`], x)
      : N(UN, ask(`x ÷ ${b} = ${x}`), [`Fikir terbalik: ${x} darab ${b}.`, `Think backwards: ${x} times ${b}.`], x * b);
  };
  // [bm, en singular, en plural]
  const HOUR = ['jam', 'hour', 'hours'], DAY = ['hari', 'day', 'days'], YEAR = ['tahun', 'year', 'years'], CENT = ['abad', 'century', 'centuries'], MON = ['bulan', 'month', 'months'];
  const timeUnits = () => {
    const [big, small, f] = pick([[DAY, HOUR, 24], [['minggu', 'week', 'weeks'], DAY, 7], [YEAR, MON, 12], [['dekad', 'decade', 'decades'], YEAR, 10], [CENT, YEAR, 100]]), x = rnd(2, 9);
    const hint = [`1 ${big[0]} = ${f} ${small[0]}.`, `1 ${big[1]} = ${f} ${small[2]}.`];
    return Math.random() < 0.5 ? N(TI, [`${x} ${big[0]} = __ ${small[0]}`, `${x} ${big[2]} = __ ${small[2]}`], hint, x * f)
      : N(TI, [`${x * f} ${small[0]} = __ ${big[0]}`, `${x * f} ${small[2]} = __ ${big[2]}`], hint, x);
  };
  const timeParts = () => {
    const [big, small, f] = pick([[HOUR, ['minit', 'minute', 'minutes'], 60], [DAY, HOUR, 24], [YEAR, MON, 12], [CENT, YEAR, 100]]);
    const w = rnd(0, 4), [a, b] = pick([[1, 2], [1, 4], [3, 4]]), v = w + a / b, s = w && Math.random() < 0.5 ? String(v) : (w ? w + ' ' : '') + `${a}/${b}`;
    return N(TI, [`${s} ${big[0]} = __ ${small[0]}`, `${s} ${big[w ? 2 : 1]} = __ ${small[2]}`], [`1 ${big[0]} = ${f} ${small[0]}. Darab ${f} dengan ${s}.`, `1 ${big[1]} = ${f} ${small[2]}. Multiply ${f} by ${s}.`], v * f);
  };
  const decMixed = () => {
    const a = rnd(200, 4000), b = rnd(100, 3000), c = rnd(100, a + b - 1), d = x => (x / 100).toFixed(2);
    return N(DE, `${d(a)} + ${d(b)} − ${d(c)} = ?`, ['Pastikan titik perpuluhan sebaris. Kira dari kiri ke kanan.', 'Line up the decimal points. Work from left to right.'], (a + b - c) / 100);
  };
  const areaTwo = () => {
    const s = rnd(2, 9), w = s + rnd(1, 8), h = rnd(2, 9);
    return N(['Luas', 'Area'], [`Segi empat tepat ${w} cm × ${h} cm dicantum dengan segi empat sama bersisi ${s} cm. Berapa cm² luas keseluruhannya?`, `A rectangle of ${w} cm × ${h} cm is joined to a square with sides of ${s} cm. What is the total area in cm²?`],
      ['Cari luas setiap bentuk dulu, kemudian tambah.', 'Find the area of each shape first, then add.'], w * h + s * s);
  };
  const volumeTwo = () => {
    const a = rnd(3, 10), b = rnd(2, 6), c = rnd(2, 5), s = rnd(2, 5);
    return N(['Isi padu', 'Volume'], [`Kuboid ${a} cm × ${b} cm × ${c} cm dicantum dengan kubus bersisi ${s} cm. Berapa cm³ isi padu keseluruhannya?`, `A cuboid of ${a} cm × ${b} cm × ${c} cm is joined to a cube with sides of ${s} cm. What is the total volume in cm³?`],
      ['Cari isi padu setiap bentuk dulu, kemudian tambah.', 'Find the volume of each solid first, then add.'], a * b * c + s ** 3);
  };
  const stats = () => {
    const four = shuffle(Array.from({ length: 20 }, (_, i) => i + 3)).slice(0, 4), m = four[0], set = [...four, m], up = [...set].sort((x, y) => x - y), l = shuffle(set).join(', ');
    return pick([() => N(['Mod', 'Mode'], [`Apakah mod bagi ${l}?`, `What is the mode of ${l}?`], ['Mod ialah nilai yang paling kerap muncul.', 'The mode is the value that appears most often.'], m),
      () => N(['Median', 'Median'], [`Apakah median bagi ${l}?`, `What is the median of ${l}?`], ['Susun dari kecil ke besar, kemudian ambil nilai yang di tengah.', 'Put them in order, then take the middle value.'], up[2]),
      () => N(['Julat', 'Range'], [`Apakah julat bagi ${l}?`, `What is the range of ${l}?`], ['Julat = nilai terbesar tolak nilai terkecil.', 'Range = biggest value minus smallest value.'], up[4] - up[0])])();
  };
  const composite = () => {
    const ps = [], cs = [];
    for (let i = 5; i < 100; i += 2) (isPrime(i) ? ps : cs).push(i);
    return M(['Nombor gubahan', 'Composite numbers'], ['Nombor manakah nombor gubahan?', 'Which of these is a composite number?'],
      ['Nombor gubahan boleh dibahagi tepat dengan nombor lain selain 1 dan dirinya. Cuba 3, 5 dan 7.', 'A composite number divides exactly by something other than 1 and itself. Try 3, 5 and 7.'], String(pick(cs)), ps.map(String));
  };
  const fracMillion = () => {
    const [a, b] = pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 8], [3, 8], [5, 8], [7, 8], [3, 10], [7, 10], [9, 10]]), v = 1e6 * a / b;
    return M(['Juta', 'Millions'], [`${a}/${b} juta sama dengan...`, `${a}/${b} million is the same as...`],
      [`Bahagi ${n(1e6)} dengan ${b}, kemudian darab dengan ${a}.`, `Divide ${n(1e6)} by ${b}, then multiply by ${a}.`], n(v), [n(v / 10), n(v / 100), n(v * 10)]);
  };
  const fracFrac = () => {
    const a = rnd(1, 4), b = rnd(a + 1, 7), c = rnd(1, 4), d = rnd(c + 1, 7), s = (x, y) => { const g = gcd(x, y); return `${x / g}/${y / g}`; }, ok = s(a * d, b * c);
    if (/\/1$/.test(ok) || gcd(a, b) > 1 || gcd(c, d) > 1) return fracFrac();
    return M(FR, [`${a}/${b} ÷ ${c}/${d} = ? (bentuk termudah)`, `${a}/${b} ÷ ${c}/${d} = ? (simplest form)`],
      [`Tukar ÷ ${c}/${d} kepada × ${d}/${c}, kemudian darab.`, `Change ÷ ${c}/${d} to × ${d}/${c}, then multiply.`],
      ok, [s(a * c, b * d), s(b * c, a * d), s(a * d + 1, b * c), s(a * d, b * c + 1), s(a * c + 1, b * d), s(a * d + 2, b * c), s(a * d, b * c + 2)].filter(x => !/\/1$/.test(x)));
  };
  const decDec = () => {
    const a = rnd(11, 99), b = rnd(2, 9);
    return Math.random() < 0.5 ? N(DE, `${(a / 10).toFixed(1)} × 0.${b} = ?`, [`Kira ${a} × ${b} dulu. Kemudian letak semula dua tempat perpuluhan.`, `Work out ${a} × ${b} first. Then put back two decimal places.`], a * b / 100)
      : N(DE, `${(a * b / 10).toFixed(1)} ÷ 0.${b} = ?`, [`Darab kedua-dua nombor dengan 10: ${a * b} ÷ ${b}.`, `Multiply both numbers by 10: ${a * b} ÷ ${b}.`], a);
  };
  const decPercent = () => {
    const k = rnd(101, 350);
    return N(PE, [`Tukar ${k / 100} kepada peratus. Jawapan: __%`, `Change ${k / 100} to a percentage. Answer: __%`], ['1 = 100%. Darab perpuluhan dengan 100.', '1 = 100%. Multiply the decimal by 100.'], k);
  };
  const serviceTax = () => {
    const p = pick([5, 6, 8, 10]), a = rnd(1, 10) * 50;
    return N(['Cukai perkhidmatan', 'Service tax'], [`Bil sebuah restoran ialah RM${a}. Jika cukai perkhidmatan ${p}%, berapa RM cukainya?`, `A restaurant bill is RM${a}. If the service tax is ${p}%, how much is the tax in RM?`],
      [`Cari 1% daripada RM${a}, kemudian darab dengan ${p}.`, `Find 1% of RM${a}, then multiply by ${p}.`], a * p / 100);
  };
  const dividend = () => {
    const a = rnd(2, 20), r = rnd(2, 7);
    return N(['Dividen', 'Dividends'], [`Pelaburan RM${n(a * 100)} dapat dividen ${r}% setahun. Berapa RM dividennya?`, `An investment of RM${n(a * 100)} pays a ${r}% dividend for the year. How much is the dividend in RM?`],
      [`1% daripada RM${n(a * 100)} ialah RM${a}. Darab dengan ${r}.`, `1% of RM${n(a * 100)} is RM${a}. Multiply by ${r}.`], a * r);
  };
  const scale = () => {
    const k = rnd(2, 10), d = rnd(2, 12);
    return N(['Skala', 'Scale'], [`Pada sebuah peta, 1 cm mewakili ${k} km. Jarak dua bandar pada peta ialah ${d} cm. Berapa km jarak sebenar?`, `On a map, 1 cm stands for ${k} km. Two towns are ${d} cm apart on the map. How many km apart are they really?`],
      [`Setiap 1 cm ialah ${k} km. Darab dengan ${d}.`, `Every 1 cm is ${k} km. Multiply by ${d}.`], k * d);
  };
  const ratioSimple = () => {
    const a = rnd(1, 6), b = rnd(a + 1, 9), k = rnd(2, 6);
    if (gcd(a, b) > 1) return ratioSimple();
    return M(['Nisbah', 'Ratio'], [`Apakah bentuk termudah bagi nisbah ${a * k} : ${b * k}?`, `What is the simplest form of the ratio ${a * k} : ${b * k}?`],
      [`Bahagi kedua-dua nombor dengan ${k}.`, `Divide both numbers by ${k}.`], `${a} : ${b}`, [`${b} : ${a}`, `${a} : ${b + 1}`, `${a + 1} : ${b + 1}`, `${a} : ${b + 2}`]);
  };
  const pieAngle = () => {
    const [deg, f] = pick([[45, 8], [90, 4], [180, 2]]), k = rnd(3, 15);
    return N(['Carta pai', 'Pie charts'], [`Carta pai menunjukkan haiwan kegemaran ${f * k} orang murid. Sektor kucing bersudut ${deg}°. Berapa orang murid yang suka kucing?`, `A pie chart shows the favourite animals of ${f * k} pupils. The cat sector has an angle of ${deg}°. How many pupils like cats?`],
      [`Satu bulatan ialah 360°. ${deg}° ialah 1/${f} daripada bulatan.`, `A full circle is 360°. ${deg}° is 1/${f} of the circle.`], k);
  };
  const wire = () => {
    const g = rnd(3, 30) * 5, k = rnd(3, 12);
    return N(ME, [`Jisim 1 m dawai ialah ${g} g. Berapa g jisim ${k} m dawai yang sama?`, `1 m of wire has a mass of ${g} g. What is the mass of ${k} m of the same wire, in g?`], [`Setiap meter berjisim ${g} g. Darab dengan ${k}.`, `Every metre is ${g} g. Multiply by ${k}.`], g * k);
  };

  /* ---------- Years 1-6, each with worlds 1-4 ----------
     Year 1: KP2027. Years 2-3: Dokumen Penjajaran KSSR Edisi 3. Years 4-6: DSKP KSSR Semakan 2017. */
  const SMALL = [[1, 2], [1, 4], [3, 4], [1, 3], [2, 3], [1, 5], [2, 5], [3, 5], [4, 5], [3, 8], [5, 8], [1, 6], [5, 6], [7, 10]];
  const LEVELS = {
    1: [[add30, sub30, bond, sequence, tensOnes, biggest(10, 100)],
      [picto('read'), picto('most'), picto('diff')],
      [countNotes, countCoins, fullHour, hourNext, days],
      [shapeName, corners, longer, ruler]],
    2: [[add(1000), sub(1000), mul(2, 9, 2, 10), div(2, 10, 2, 9), digitValue(3), pattern([2, 5, 10, 100], 1000), round(1000, [1, 2])],
      [barFraction(SMALL), biggestFrac, tenths, barDecimal, biggestDec],
      [moneyAdd(100), change([20, 50, 100]), moneyMul(false, 10), moneyShare(10), clock(5)],
      [solids(false), corners, whichUnit, ruler, picto('read', true), picto('most', true)]],
    3: [[add(10000), sub(10000), addSub(10000), mul(21, 900, 2, 9), div(2, 9, 12, 200), digitValue(4), round(10000, [1, 2, 3])],
      [equiv, fracAdd, decAdd(2, 0.49), decAdd(2, 0.99, true), hundredths, gridPercent],
      [moneyAdd(100, true), change([10, 20, 50], true), moneyMul(false), hm(5, true), endTime],
      [convert([M_CM, KG_G, L_ML]), solids(true), polygon, measureAdd('g', 400), measureAdd('ml', 400)]],
    4: [[add(100000), sub(100000), mul(101, 2500, 3, 12), div(3, 12, 50, 900), digitValue(5), round(100000, [2, 3, 4]), oddEven(5), addSub(100000), mulDiv, unknownAdd],
      [mixedNum, fracOf([3, 4, 5, 6, 8], 80), decMul, dec10, barPercent, toPercent([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 10], [3, 20], [7, 20], [9, 25], [13, 50]]), percentOf([10, 25, 50, 75])],
      [to24, endTime, timeUnits, moneyMul(true), change([50, 100], true), moneyShare(20, true)],
      [perimeter, area, volume, coord, convert([CM_MM, KM_M]), unitary]],
    5: [[add(1000000), sub(1000000), mul(1001, 9000, 11, 40), div(11, 25, 50, 900), digitValue(6), prime, mixed, brackets, unknownMul, round(1000000, [3, 4, 5])],
      [fracMul, decMixed, decMul, dec10, percentOf([5, 15, 20, 30, 35, 60, 80, 120, 150])],
      [moneyMul(true), moneyMix, moneyShare(60, true), timeParts],
      [areaTwo, volumeTwo, coordDist, average, stats, ratio, unitary, convert([M_CM, KG_G, L_ML, CM_MM, KM_M], true)]],
    6: [[brackets, mixed, millions, fracMillion, prime, composite, digitValue(7), mul(1001, 9999, 15, 60)],
      [fracDiv, fracFrac, decDec, decPercent, percentOf([12, 15, 35, 45, 65, 85, 110, 125, 150])],
      [profit, discount, zone, interest, dividend, serviceTax],
      [diameter, scale, ratioSimple, ratio, pieAngle, chance, wire]]
  };

  // Every topic name a question can carry, BM to English. Progress reports are stored by the BM name.
  const TOPICS = {
    Tambah: 'Addition', Tolak: 'Subtraction', 'Ikatan nombor': 'Number bonds', 'Susunan nombor': 'Number order', Nombor: 'Numbers',
    Piktograf: 'Pictographs', Wang: 'Money', 'Masa dan waktu': 'Time', Bentuk: 'Shapes', Ukuran: 'Measurement', 'Ukuran panjang': 'Length',
    Darab: 'Multiplication', Bahagi: 'Division', 'Nilai digit': 'Digit value', 'Pola nombor': 'Number patterns', Bundarkan: 'Rounding',
    Pecahan: 'Fractions', Perpuluhan: 'Decimals', 'Bentuk 3D': '3D shapes', 'Carta palang': 'Bar charts', 'Operasi bergabung': 'Mixed operations',
    'Pecahan setara': 'Equivalent fractions', Peratus: 'Percentages', 'Genap dan ganjil': 'Odd and even', Anu: 'Unknowns',
    'Nombor bercampur': 'Mixed numbers', 'Sistem 24 jam': '24-hour time', Perimeter: 'Perimeter', Luas: 'Area', 'Isi padu': 'Volume',
    Koordinat: 'Coordinates', 'Kaedah unitari': 'Unitary method', 'Nombor perdana': 'Prime numbers', Kurungan: 'Brackets',
    'Min (purata)': 'Mean (average)', Julat: 'Range', Mod: 'Mode', Median: 'Median', Nisbah: 'Ratio', Juta: 'Millions',
    'Nombor gubahan': 'Composite numbers', 'Untung dan rugi': 'Profit and loss', Diskaun: 'Discounts', 'Zon masa': 'Time zones', Simpanan: 'Savings',
    Dividen: 'Dividends', 'Cukai perkhidmatan': 'Service tax', Bulatan: 'Circles', Skala: 'Scale', 'Carta pai': 'Pie charts',
    Kebolehjadian: 'Probability'
  };

  // Topics in each river, by year, shown on the river cards. A test keeps this equal to what LEVELS really asks.
  const RIVERS = {
    1: [
      ['Tambah', 'Tolak', 'Ikatan nombor', 'Susunan nombor', 'Nombor'],
      ['Piktograf'],
      ['Wang', 'Masa dan waktu'],
      ['Bentuk', 'Ukuran', 'Ukuran panjang']
    ],
    2: [
      ['Tambah', 'Tolak', 'Darab', 'Bahagi', 'Nilai digit', 'Pola nombor', 'Bundarkan'],
      ['Pecahan', 'Perpuluhan'],
      ['Wang', 'Masa dan waktu'],
      ['Bentuk 3D', 'Bentuk', 'Ukuran', 'Ukuran panjang', 'Carta palang']
    ],
    3: [
      ['Tambah', 'Tolak', 'Operasi bergabung', 'Darab', 'Bahagi', 'Nilai digit', 'Bundarkan'],
      ['Pecahan setara', 'Pecahan', 'Perpuluhan', 'Peratus'],
      ['Wang', 'Masa dan waktu'],
      ['Ukuran', 'Bentuk 3D', 'Bentuk']
    ],
    4: [
      ['Tambah', 'Tolak', 'Darab', 'Bahagi', 'Nilai digit', 'Bundarkan', 'Genap dan ganjil', 'Operasi bergabung', 'Anu'],
      ['Nombor bercampur', 'Pecahan', 'Perpuluhan', 'Peratus'],
      ['Sistem 24 jam', 'Masa dan waktu', 'Wang'],
      ['Perimeter', 'Luas', 'Isi padu', 'Koordinat', 'Ukuran', 'Kaedah unitari']
    ],
    5: [
      ['Tambah', 'Tolak', 'Darab', 'Bahagi', 'Nilai digit', 'Nombor perdana', 'Operasi bergabung', 'Kurungan', 'Anu', 'Bundarkan'],
      ['Pecahan', 'Perpuluhan', 'Peratus'],
      ['Wang', 'Masa dan waktu'],
      ['Luas', 'Isi padu', 'Koordinat', 'Min (purata)', 'Mod', 'Median', 'Julat', 'Nisbah', 'Kaedah unitari', 'Ukuran']
    ],
    6: [
      ['Kurungan', 'Operasi bergabung', 'Juta', 'Nombor perdana', 'Nombor gubahan', 'Nilai digit', 'Darab'],
      ['Pecahan', 'Perpuluhan', 'Peratus'],
      ['Untung dan rugi', 'Diskaun', 'Zon masa', 'Simpanan', 'Dividen', 'Cukai perkhidmatan'],
      ['Bulatan', 'Skala', 'Nisbah', 'Carta pai', 'Kebolehjadian', 'Ukuran']
    ]
  };

  const RUN = 8;
  // Every template appears before any repeats, and no identical question twice in a run.
  function makeRun(year, world) {
    const pool = LEVELS[year].flatMap((fs, i) => (world === 'mix' || i === world - 1 ? fs.map(f => [f, i + 1]) : []));
    const out = [], seen = new Set(); let bag = [];
    for (let guard = 0; out.length < RUN && guard < 500; guard++) {
      if (!bag.length) bag = shuffle(pool);
      const [f, w] = bag.pop(), q = { ...f(), w }, id = q.q.en + JSON.stringify(q.visual || '') + (/^Which (number|decimal|fraction is|rope|of)/.test(q.q.en) ? q.options[q.answer].en : '');
      if (!seen.has(id)) { seen.add(id); out.push(q); }
    }
    return out;
  }

  // Accepts 1500, 1 500, 1,500, 7.5, 7,5, RM7.50 and 25%
  function parseAnswer(s) {
    s = String(s).replace(/\s/g, '').replace(/^rm|%$/gi, '');
    s = /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.');
    return /^(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : NaN;
  }

  const api = { LEVELS, TOPICS, RIVERS, RUN, makeRun, parseAnswer, formatNumber: n };
  if (typeof module !== 'undefined') module.exports = api; else root.Q = api;
})(typeof window !== 'undefined' ? window : globalThis);
