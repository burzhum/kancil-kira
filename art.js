/* All drawings are original inline SVG. */
(function () {
  const flower = (x, y, r) => [0, 72, 144, 216, 288].map(a => `<ellipse cx="${x}" cy="${y - r}" rx="${r * .62}" ry="${r}" fill="#D93664" transform="rotate(${a} ${x} ${y})"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${r * .45}" fill="#FFC93C"/>`;
  const HAT = {
    hat_none: '',
    hat_flower: flower(64, 22, 6.5),
    hat_cap: '<path d="M57 26Q58 12 71 13Q82 14 82 25Z" fill="#2C6FD1"/><path d="M78 22Q92 21 95 27L80 28Z" fill="#1D4F9C"/>',
    hat_songkok: '<path d="M57 25L60 11Q71 7 81 11L83 26Q70 21 57 25Z" fill="#20202E"/><path d="M57.500 23Q70 19 82.600 24" stroke="#E2B93B" stroke-width="1.800" fill="none"/>',
    hat_crown: '<path d="M57 25L55 10L64 17L70 7L76 17L85 10L83 26Q70 21 57 25Z" fill="#FFC93C" stroke="#B57F00" stroke-width="1.500"/><circle cx="70" cy="18" r="2.200" fill="#D93664"/>'
  };
  const EYE = {
    eye_none: '',
    eye_round: '<circle cx="76" cy="33" r="6.500" fill="#fff" fill-opacity=".35" stroke="#20202E" stroke-width="2"/><path d="M70 32L61 30M82 33L87 34" stroke="#20202E" stroke-width="2"/>',
    eye_shades: '<path d="M68 28H86Q86 39 77 39Q68 39 68 28Z" fill="#20202E"/><path d="M68 29L60 28" stroke="#20202E" stroke-width="2.500"/><path d="M72 31L76 35" stroke="#8FD3F0" stroke-width="1.800"/>'
  };
  const TOP = {
    top_none: '',
    top_scarf: '<path d="M54 41Q62 52 74 48L72 55Q58 58 50 47Z" fill="#D93664"/><path d="M58 52L52 70L62 67L64 55Z" fill="#B32450"/>',
    top_batik: '<path d="M30 45Q44 39 58 45L61 66Q45 76 28 68Z" fill="#2C6FD1"/>' + [[36, 52], [47, 50], [42, 61], [54, 59], [34, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="none" stroke="#FFC93C" stroke-width="1.500"/><circle cx="${x}" cy="${y}" r="1" fill="#fff"/>`).join(''),
    top_cape: '<path d="M60 42Q36 36 6 50Q12 58 8 70Q30 64 54 58Z" fill="#7A3FC0"/><circle cx="60" cy="46" r="3.500" fill="#FFC93C"/>'
  };
  const PAL = {
    pal_none: '',
    pal_bird: '<g transform="translate(36 34)"><ellipse rx="8" ry="6.500" fill="#2C9FD1"/><circle cx="7" cy="-6" r="5" fill="#2C9FD1"/><path d="M11 -7L18 -5L11 -3Z" fill="#FFB020"/><circle cx="8" cy="-7" r="1.300" fill="#20202E"/><path d="M-6 0L-16 -4L-14 4Z" fill="#1D6F94"/></g>',
    pal_turtle: '<g transform="translate(11 84)"><circle cx="13" cy="1" r="4" fill="#7FB069"/><circle cx="14.500" cy="0" r="1" fill="#20202E"/><path d="M-9 8V4M7 8V4" stroke="#7FB069" stroke-width="4" stroke-linecap="round"/><path d="M-12 5Q-10 -9 0 -9Q10 -9 12 5Z" fill="#4D7C3A"/><path d="M-5 4L-3 -6M5 4L3 -6" stroke="#36592A" stroke-width="1.500"/></g>',
    pal_croc: '<g transform="translate(10 86) scale(.42)"><path d="M-36 8Q-28 -8 -10 -9H8Q20 -10 24 -4L38 0Q40 7 34 9L-22 11Z" fill="#4FA35B"/><circle cx="14" cy="-11" r="6" fill="#fff"/><circle cx="16" cy="-11" r="3" fill="#20202E"/></g>'
  };
  const shade = { fur_brown: '#8E4A1C', fur_dark: '#54301C', fur_grey: '#6B7782', fur_gold: '#B57C0C' };

  function body(eq) {
    const f = S.ITEMS.find(i => i.id === eq.fur).color, d = shade[eq.fur], cape = eq.top === 'top_cape';
    return `
      <g class="legs"><path d="M30 64L28 91M55 64L58 91" stroke="${d}" stroke-width="5" stroke-linecap="round"/><path d="M36 66L38 91M49 66L49 91" stroke="${f}" stroke-width="5" stroke-linecap="round"/></g>
      <path d="M21 52Q12 48 13 41Q20 42 25 48Z" fill="${d}"/>
      <ellipse cx="43" cy="57" rx="23" ry="15" fill="${f}"/><path d="M26 65Q43 76 60 64Q44 69 26 65Z" fill="#F7E3C8"/>
      <path d="M51 50Q60 46 61 33L76 42Q70 58 60 64Z" fill="${f}"/><path d="M66 47L61 61L56 64L60 49Z" fill="#F7E3C8"/>
      ${[[32, 51], [40, 49], [37, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.700" fill="#F7E3C8" opacity=".8"/>`).join('')}
      ${cape ? TOP.top_cape : ''}
      <ellipse cx="59" cy="22" rx="5" ry="10" fill="${d}" transform="rotate(-28 59 22)"/><ellipse cx="59.500" cy="23" rx="2.500" ry="7" fill="#F2B8A0" transform="rotate(-28 59.500 23)"/>
      <path d="M58 32Q60 21 72 21Q82 22 86 31L95 37Q97 43 90 45Q80 48 70 46Q58 44 58 32Z" fill="${f}"/>
      <path d="M78 46Q88 47 93 42Q88 41 80 42Z" fill="#F7E3C8"/><ellipse cx="94" cy="38" rx="3.200" ry="2.600" fill="#20202E"/>
      <circle cx="76" cy="33" r="4.600" fill="#20202E"/><circle cx="77.500" cy="31.500" r="1.600" fill="#fff"/><circle cx="72" cy="41" r="2.600" fill="#F08A7A" opacity=".6"/>
      ${cape ? '' : TOP[eq.top]}${HAT[eq.hat]}${EYE[eq.eye]}${PAL[eq.pal]}`;
  }
  const kancil = eq => `<svg class="kancil" viewBox="-2 0 104 96" aria-hidden="true">${body(eq)}</svg>`;

  const croc = (i, cls) => `<g transform="translate(${crocX(i)} 128)"><g class="croc ${cls}" style="animation-delay:${-i * .7}s">
    <path d="M-42 9Q-34 -8 -12 -9H10Q22 -10 27 -4L42 0Q45 8 38 10L-26 13Z" fill="#3F9350"/>
    <path d="M-30 -2L-26 -9L-21 -6L-17 -13L-12 -9L-7 -14L-3 -9L2 -13L6 -9Z" fill="#2F7540"/>
    <path class="jaw" d="M18 6L42 5Q43 9 38 10L16 11Z" fill="#2F7540"/><path d="M24 5L26 8L28 5L30 8L32 5L34 8L36 5" fill="#fff"/>
    <circle cx="16" cy="-10" r="6" fill="#3F9350"/><circle cx="16" cy="-11" r="4.200" fill="#fff"/><circle cx="17" cy="-11" r="2" fill="#20202E"/>
    <text x="-9" y="6" text-anchor="middle" class="croc-n">${i}</text></g></g>`;
  const crocX = i => 130 + (i - 1) * 100;
  const kx = pos => (pos < 1 ? 2 : pos > 8 ? 872 : crocX(pos) - 38); // 9 = far bank
  const camera = pos => Math.max(0, Math.min(460, kx(pos) - 110));
  const tree = (x, s) => `<g transform="translate(${x} 62) scale(${s})"><path d="M-3 40Q0 10 4 -8" stroke="#8A5A33" stroke-width="6" fill="none"/>${[-70, -35, 0, 40, 75].map(a => `<path d="M4 -8Q20 -24 40 -8Q22 -12 4 -8Z" fill="#2E8B57" transform="rotate(${a - 10} 4 -8)"/><path d="M4 -8Q-12 -24 -32 -8Q-14 -12 4 -8Z" fill="#237247" transform="rotate(${a / 3} 4 -8)"/>`).join('')}</g>`;
  const wave = (y, o) => `<path d="M0 ${y}${' q12.500 -5 25 0 t25 0'.repeat(21)} V180 H0Z" fill="#1E8C93" opacity="${o}"/>`;

  // The river. `pos` 0 = left bank, 1-8 = standing on that crocodile, 9 = far bank. `from` lets the hop animate.
  function scene(eq, pos, opt = {}) {
    const from = opt.from ?? pos;
    return `<svg class="scene" viewBox="0 0 500 170" role="img" aria-label="${opt.label || ''}">
      <rect width="500" height="170" fill="#BFE9EE"/><circle cx="${pos > 8 ? 250 : 430}" cy="32" r="17" fill="#FFD95A"/>
      <path d="M0 92Q60 52 130 84T280 78T400 70T500 86V120H0Z" fill="#8ACB9B"/>
      <g class="world" style="transform:translateX(${-camera(from)}px)">
        ${[335, 545, 760].map((x, i) => tree(x, .55 + i % 2 * .15)).join('')}
        <rect x="-10" y="104" width="1000" height="70" fill="#37AEB2"/>
        <path d="M-10 100H62Q84 112 88 140L96 180H-10Z" fill="#E9C46A"/><path d="M-10 100H62Q72 104 77 110H-10Z" fill="#6DB65B"/>
        <path d="M980 100H892Q876 112 870 140L860 180H980Z" fill="#E9C46A"/><path d="M980 100H892Q882 104 878 110H980Z" fill="#6DB65B"/>
        ${[1, 2, 3, 4, 5, 6, 7, 8].map(i => croc(i, i === opt.snap ? 'snap' : i < pos ? 'done' : i === pos ? 'under' : '')).join('')}
        <g class="walker" style="transform:translateX(${kx(from)}px)"><g class="jump${from !== pos ? ' go' : ''}"><g transform="translate(0 ${pos && pos < 9 ? 46 : 28}) scale(.82)">${body(eq)}</g></g></g>
        ${wave(141, .55)}${wave(152, .5)}
      </g></svg>`;
  }
  function hop(root, pos) {
    const w = root.querySelector('.world'), k = root.querySelector('.walker');
    if (!w) return;
    w.getBoundingClientRect(); // commit the start position so the transition runs
    w.style.transform = `translateX(${-camera(pos)}px)`; k.style.transform = `translateX(${kx(pos)}px)`;
  }

  /* ---------- Question pictures ---------- */
  const poly = (cx, cy, r, k) => Array.from({ length: k }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / k; return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1); }).join(' ');
  function visual(v, done, lang) {
    const open = (w, h, l) => `<svg class="visual" viewBox="0 0 ${w} ${h}" role="img" aria-label="${l}">`;
    if (v.t === 'bar') {
      const w = 280 / v.d;
      return open(290, 60, v.n + ' / ' + v.d) + Array.from({ length: v.d }, (_, i) => `<rect x="${5 + i * w + 2}" y="8" width="${w - 4}" height="44" rx="6" fill="${i < v.n ? '#D93664' : '#fff'}" stroke="#12373B" stroke-width="2"/>`).join('') + '</svg>';
    }
    if (v.t === 'clock') {
      const h = (v.h % 12 + v.m / 60) * 30, m = v.m * 6;
      return open(160, 160, '') + '<circle cx="80" cy="80" r="74" fill="#fff" stroke="#12373B" stroke-width="5"/>'
        + Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * Math.PI / 6; return `<text x="${80 + 58 * Math.sin(a)}" y="${80 - 58 * Math.cos(a) + 5.5}" text-anchor="middle" class="num">${i + 1}</text>`; }).join('')
        + `<path d="M80 80V45" stroke="#12373B" stroke-width="7" stroke-linecap="round" transform="rotate(${h} 80 80)"/><path d="M80 80V28" stroke="#D93664" stroke-width="4" stroke-linecap="round" transform="rotate(${m} 80 80)"/><circle cx="80" cy="80" r="5" fill="#12373B"/></svg>`;
    }
    if (v.t === 'picto') {
      return open(300, 178, '') + v.rows.map((r, i) => `<text x="4" y="${25 + i * 36}" class="num">${r.name[lang]}</text>` + Array.from({ length: r.c }, (_, k) => `<circle cx="${122 + k * 27}" cy="${20 + i * 36}" r="11" fill="#FFC93C" stroke="#12373B" stroke-width="2"/>`).join('') + `<path d="M0 ${38 + i * 36}H300" stroke="#BBDDDB"/>`).join('')
        + `<circle cx="14" cy="164" r="9" fill="#FFC93C" stroke="#12373B" stroke-width="2"/><text x="32" y="169" class="num">= ${v.key} ${lang === 'bm' ? 'biji' : v.key > 1 ? 'fruits' : 'fruit'}</text></svg>`;
    }
    if (v.t === 'chart') {
      const X = i => 118 + i * 24;
      return open(300, 172, '') + Array.from({ length: 8 }, (_, i) => `<path d="M${X(i)} 4V146" stroke="${i ? '#BBDDDB' : '#12373B'}" stroke-width="2"/><text x="${X(i)}" y="165" text-anchor="middle" class="num">${i * v.key}</text>`).join('')
        + v.rows.map((r, i) => `<text x="4" y="${27 + i * 36}" class="num">${r.name[lang]}</text><rect x="${X(0)}" y="${10 + i * 36}" width="${r.c * 24}" height="24" fill="#FFC93C" stroke="#12373B" stroke-width="2"/>`).join('') + '</svg>';
    }
    if (v.t === 'hundred') return open(210, 210, '') + Array.from({ length: 100 }, (_, i) => `<rect x="${5 + i % 10 * 20}" y="${5 + Math.floor(i / 10) * 20}" width="20" height="20" fill="${i < v.n ? '#D93664' : '#fff'}" stroke="#12373B"/>`).join('') + '</svg>';
    if (v.t === 'ruler') {
      const X = i => 14 + i * 22, a = X(v.a), b = X(v.b);
      return open(292, 92, '') + `<path d="M${a} 12H${b - 14}L${b} 21L${b - 14} 30H${a}Z" fill="#D93664" stroke="#12373B" stroke-width="2" stroke-linejoin="round"/><path d="M${a} 32V44M${b} 22V44" stroke="#12373B" stroke-width="1.500" stroke-dasharray="3 3"/><rect x="3" y="44" width="286" height="42" rx="5" fill="#FFE08A" stroke="#12373B" stroke-width="2"/>`
        + Array.from({ length: 13 }, (_, i) => `<path d="M${X(i)} 45v11" stroke="#12373B" stroke-width="2"/><text x="${X(i)}" y="74" text-anchor="middle" class="num">${i}</text>`).join('') + '</svg>';
    }
    if (v.t === 'shape') {
      const s = { circle: '<circle cx="80" cy="60" r="46"/>', triangle: `<polygon points="${poly(80, 70, 56, 3)}"/>`, square: '<rect x="36" y="16" width="88" height="88"/>', rect: '<rect x="10" y="28" width="140" height="66"/>' }[v.k];
      return open(160, 120, '') + `<g fill="#FFC93C" stroke="#12373B" stroke-width="4" stroke-linejoin="round">${s}</g></svg>`;
    }
    if (v.t === 'rect') {
      const k = Math.min(200 / v.w, 100 / v.h), w = v.w * k, h = v.h * k, x = (260 - w) / 2;
      return open(260, 140, `${v.w} m × ${v.h} m`) + `<rect x="${x}" y="8" width="${w}" height="${h}" fill="#CDEBD3" stroke="#12373B" stroke-width="4"/><text x="130" y="${h + 30}" text-anchor="middle" class="num">${v.w} m</text><text x="${x + w + 8}" y="${8 + h / 2 + 5}" class="num">${v.h} m</text></svg>`;
    }
    // Grid: guide lines appear only after the question is finished, so they never give the answer away.
    const g = 34, X = i => 30 + i * g, Y = i => 200 - i * g;
    let o = open(240, 232, '');
    for (let i = 0; i <= 5; i++) o += `<path d="M${X(i)} ${Y(0)}V${Y(5)}M${X(0)} ${Y(i)}H${X(5)}" stroke="#9CC3C4" stroke-width="1.5"/><text x="${X(i)}" y="219" text-anchor="middle" class="num">${i}</text>${i ? `<text x="16" y="${Y(i) + 5}" text-anchor="middle" class="num">${i}</text>` : ''}`;
    o += `<path d="M${X(0)} ${Y(5) - 10}V${Y(0)}H${X(5) + 12}" stroke="#12373B" stroke-width="3" fill="none"/><text x="${X(5) + 18}" y="${Y(0) + 5}" class="num">x</text><text x="${X(0) - 4}" y="${Y(5) - 15}" class="num">y</text>`;
    if (done) o += `<path d="M${X(v.x)} ${Y(0)}V${Y(v.y)}H${X(0)}" stroke="#D93664" stroke-width="3" stroke-dasharray="5 4" fill="none"/>`;
    return o + `<circle cx="${X(v.x)}" cy="${Y(v.y)}" r="9" fill="#fff" stroke="#D93664" stroke-width="4"/><circle cx="${X(v.x) - 2.5}" cy="${Y(v.y) - 2.5}" r="2.500" fill="#F6B9CB"/></svg>`;
  }

  window.Art = { kancil, scene, hop, visual };
})();
