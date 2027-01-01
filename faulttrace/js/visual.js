// Ölçüm sahneleri: multimetre / osiloskop / güç kaynağı + kart parçası + prob yerleşimi (SVG, SMIL animasyon)
// Her sahne bir ölçüm yöntemine (METHODS) bağlıdır. Hareket azaltma ayarı açıksa animasyonsuz ilk kare çizilir.
import { WAVES } from './data/waves.js';

const still = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const C = { holster: '#c8692a', holsterD: '#7e3d12', face: '#24272c', lcd: '#b9c6a2', lcdInk: '#1d2618', knob: '#454a52',
  pcb: '#1b5638', pcbL: '#2a7550', cu: '#c07a3c', silk: '#e9efe6', red: '#d8383d', redD: '#8e1d22', blk: '#2a2d31', blkD: '#0e0f11', tip: '#d9dde2', gold: '#f0c35a' };

// ---------- 7 segment LCD ----------
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', O: 'abcdef', L: 'def', ' ': '' };
function seg7(str, x, y, h, ink = C.lcdInk) {
  const w = h * 0.5, t = Math.max(1.6, h * 0.13), g = t * 0.35, hh = h / 2, out = [];
  const R = (rx, ry, rw, rh) => `<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" rx="${(t / 3).toFixed(1)}" fill="${ink}"/>`;
  let cx = x;
  for (const ch of String(str)) {
    if (ch === '.') { out.push(R(cx - t * 1.1, y + h - t, t, t)); continue; }
    const s = SEG[ch] ?? '';
    const segs = { a: [cx + g, y, w - 2 * g, t], g: [cx + g, y + hh - t / 2, w - 2 * g, t], d: [cx + g, y + h - t, w - 2 * g, t],
      f: [cx - t / 2, y + g, t, hh - 2 * g], b: [cx + w - t / 2, y + g, t, hh - 2 * g], e: [cx - t / 2, y + hh + g, t, hh - 2 * g], c: [cx + w - t / 2, y + hh + g, t, hh - 2 * g] };
    for (const k of s) out.push(R(...segs[k]));
    cx += w + t * 2.2;
  }
  return `<g transform="skewX(-6)" style="transform-box:fill-box">${out.join('')}</g>`;
}

// Kare kare değişen görünürlük (SMIL, discrete)
function frames(n, dur, i) {
  if (n < 2 || still()) return i === 0 ? '' : '<set attributeName="opacity" to="0"/>';
  const vals = Array.from({ length: n + 1 }, (_, k) => (k % n === i ? 1 : 0)).join(';');
  const kt = Array.from({ length: n + 1 }, (_, k) => (k / n).toFixed(3)).join(';');
  return `<animate attributeName="opacity" values="${vals}" keyTimes="${kt}" dur="${dur}s" calcMode="discrete" repeatCount="indefinite"/>`;
}
// Bekle-kay zamanlaması: her karede %82 bekler, %18 sonraki konuma kayar
function timing(n) {
  const kt = [0], idx = [0];
  for (let i = 0; i < n; i++) { kt.push((i + 0.82) / n, (i + 1) / n); idx.push(i, (i + 1) % n); }
  return { kt: kt.map((x) => x.toFixed(3)).join(';'), idx };
}

// ---------- Multimetre ----------
const DIAL = [['V⎓', -100], ['V~', -60], ['Ω', -20], ['▶|', 20], ['·)))', 60], ['A', 100]];
const JACK = { a: [38, 188], com: [64, 188], v: [90, 188] };
function meter({ dial = 'V⎓', lcd = [{ v: '0.00', u: 'V' }], dur = 6, jack = 'v' }) {
  const sel = DIAL.find((d) => d[0] === dial) || DIAL[0];
  const lab = DIAL.map(([t, a]) => {
    const r = 41, x = 64 + r * Math.sin((a * Math.PI) / 180), y = 124 - r * Math.cos((a * Math.PI) / 180);
    return `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle" class="v-dl" fill="${t === dial ? C.gold : '#c9cfd6'}">${t}</text>`;
  }).join('');
  const lcds = lcd.map((f, i) => `<g>${frames(lcd.length, dur, i)}${seg7(f.v, 30, 35, 19)}<text x="101" y="58" text-anchor="end" class="v-lu" fill="${C.lcdInk}">${f.u}</text></g>`).join('');
  const jk = Object.entries(JACK).map(([k, [x, y]]) => {
    const ring = k === 'com' ? '#6b7078' : k === jack ? C.red : '#5a3033';
    return `<circle cx="${x}" cy="${y}" r="8" fill="#0c0d0f" stroke="${ring}" stroke-width="3"/><text x="${x}" y="${y + 20}" text-anchor="middle" class="v-jl" fill="#e9efe6">${{ a: '10A', com: 'COM', v: 'VΩ' }[k]}</text>`;
  }).join('');
  return `<g class="meter">
    <rect x="8" y="10" width="112" height="216" rx="18" fill="${C.holsterD}"/>
    <rect x="8" y="8" width="112" height="214" rx="18" fill="${C.holster}"/>
    <path d="M22 12 h84" stroke="#f0a468" stroke-width="2" stroke-linecap="round" opacity=".7"/>
    <rect x="17" y="18" width="94" height="196" rx="10" fill="${C.face}"/>
    <rect x="24" y="26" width="80" height="40" rx="4" fill="${C.lcd}" stroke="#56644a" stroke-width="2"/>
    <rect x="26" y="28" width="76" height="6" rx="2" fill="#ffffff" opacity=".18"/>
    ${lcds}
    <circle cx="64" cy="124" r="31" fill="#33373d"/><circle cx="64" cy="126" r="22" fill="#15171a"/><circle cx="64" cy="124" r="22" fill="${C.knob}"/>
    <rect x="61" y="100" width="6" height="26" rx="3" fill="${C.gold}" transform="rotate(${sel[1]} 64 124)"/>
    ${lab}${jk}
  </g>`;
}

// ---------- Problar ----------
function probeShape(color, dark) {
  return `<line x1="0" y1="0" x2="0" y2="-15" stroke="${C.tip}" stroke-width="2.4" stroke-linecap="round"/>
    <rect x="-5" y="-21" width="10" height="7" rx="2" fill="${dark}"/>
    <rect x="-6" y="-62" width="12" height="42" rx="4" fill="${color}"/>
    <rect x="-6" y="-62" width="4" height="42" rx="2" fill="#ffffff" opacity=".18"/>
    <rect x="-8" y="-25" width="16" height="4" rx="2" fill="${dark}"/>`;
}
const wireD = ([jx, jy], [x, y], a) => {
  const r = (a * Math.PI) / 180, ex = x + 62 * Math.sin(r), ey = y - 62 * Math.cos(r);
  return `M${jx} ${jy} C${jx} ${jy + 46} ${(ex + 70 * Math.sin(r)).toFixed(1)} ${(ey - 70 * Math.cos(r)).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
};
// pos: [[x,y], ...] kare konumları; from: kablonun çıktığı soket [x,y]
function probe(color, dark, pos, a, from, dur) {
  const n = pos.length, moving = n > 1 && !still();
  let anim = '', wanim = '';
  if (moving) {
    const { kt, idx } = timing(n);
    anim = `<animateTransform attributeName="transform" type="translate" values="${idx.map((i) => pos[i].join(',')).join(';')}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"/>`;
    wanim = `<animate attributeName="d" values="${idx.map((i) => wireD(from, pos[i], a)).join(';')}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"/>`;
  }
  return `<path d="${wireD(from, pos[0], a)}" fill="none" stroke="${dark}" stroke-width="4.5" stroke-linecap="round">${wanim}</path>
    <g transform="translate(${pos[0].join(',')})">${anim}<g transform="rotate(${a})">${probeShape(color, dark)}</g></g>`;
}

// ---------- Kart parçaları ----------
const board = (extra = '') => `<rect x="142" y="14" width="210" height="208" rx="8" fill="${C.pcb}"/>
  <rect x="142" y="14" width="210" height="208" rx="8" fill="none" stroke="${C.pcbL}" stroke-width="2"/>
  <path d="M150 196 H214 L236 174 H344 M150 40 H188 L204 56 H250" fill="none" stroke="${C.cu}" stroke-width="3" opacity=".45"/>
  <circle cx="214" cy="196" r="4" fill="none" stroke="${C.cu}" stroke-width="2" opacity=".7"/><circle cx="250" cy="56" r="4" fill="none" stroke="${C.cu}" stroke-width="2" opacity=".7"/>${extra}`;
const silk = (x, y, t, a = 'middle', cls = 'v-sk') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${cls}">${t}</text>`;
const pad = (x, y, w = 16, h = 16) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="2" fill="#d8b070"/><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="3" rx="1" fill="#fff" opacity=".35"/>`;
const tp = (x, y, label) => `<circle cx="${x}" cy="${y}" r="9" fill="#d8b070"/><circle cx="${x}" cy="${y}" r="4" fill="#8a6a35"/>${silk(x, y + 22, label)}`;
const sot223 = (x, y, label) => `<rect x="${x - 20}" y="${y - 30}" width="40" height="14" rx="1" fill="#b9bec4"/><rect x="${x - 24}" y="${y - 18}" width="48" height="30" rx="3" fill="#1f2124"/>
  <rect x="${x - 24}" y="${y - 18}" width="48" height="4" rx="2" fill="#fff" opacity=".12"/>${[-14, 0, 14].map((d) => `<rect x="${x + d - 3}" y="${y + 12}" width="6" height="12" fill="#b9bec4"/>`).join('')}${silk(x, y + 38, label)}`;
const ecap = (x, y, r, label, plus = true) => `<circle cx="${x}" cy="${y + 3}" r="${r}" fill="#0d1a26"/><circle cx="${x}" cy="${y}" r="${r}" fill="#25476a"/>
  <path d="M${x - r * 0.7} ${y - r * 0.7} A${r} ${r} 0 0 0 ${x - r * 0.7} ${y + r * 0.7}" fill="none" stroke="#c9d6e2" stroke-width="${r * 0.28}"/>
  <path d="M${x - r * 0.45} ${y} h${r * 0.9} M${x} ${y - r * 0.45} v${r * 0.9}" stroke="#8aa0b6" stroke-width="1.5"/>${plus ? silk(x + r + 8, y - r + 4, '+', 'middle', 'v-sk v-b') : ''}${silk(x, y + r + 16, label)}`;
const to220 = (x, y, label) => `<rect x="${x - 13}" y="${y - 44}" width="26" height="18" rx="2" fill="#b9bec4"/><circle cx="${x}" cy="${y - 35}" r="4" fill="${C.pcb}"/>
  <rect x="${x - 14}" y="${y - 28}" width="28" height="32" rx="2" fill="#1f2124"/><rect x="${x - 14}" y="${y - 28}" width="28" height="4" fill="#fff" opacity=".12"/>
  ${[-8, 0, 8].map((d) => `<rect x="${x + d - 2}" y="${y + 4}" width="4" height="14" fill="#b9bec4"/>`).join('')}${silk(x, y + 30, label)}`;
const conn = (x, y, cols, label) => `<rect x="${x - 6}" y="${y - 14}" width="${cols.length * 16 + 12}" height="28" rx="3" fill="#ece6d6"/>
  <rect x="${x - 6}" y="${y - 14}" width="${cols.length * 16 + 12}" height="5" rx="2" fill="#fff" opacity=".5"/>
  ${cols.map((c, i) => `<rect x="${x + i * 16}" y="${y - 7}" width="12" height="14" rx="2" fill="#c8bfa9"/><path d="M${x + 6 + i * 16} ${y + 14} v60" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`).join('')}${silk(x + cols.length * 8, y - 22, label)}`;

// ---------- Sahneler ----------
// Her sahne: { t: kısa açıklama, meter?: {...}, red: [[x,y]..], black: [[x,y]..], ra, ba: prob açıları, body: kart çizimi, inst?: özel alet }
const S = {};
S.rail = (o = {}) => ({
  body: board(`${sot223(206, 88, 'U3 · 5V REG')}${ecap(286, 92, 22, 'C12')}${tp(300, 172, 'GND')}${pad(228, 150, 20, 10)}
    <path d="M206 112 V150 H218 M238 150 H286 V114" stroke="${C.cu}" stroke-width="4" fill="none" opacity=".75"/>${o.off ? silk(180, 212, 'ENERJİSİZ', 'middle', 'v-sk v-warn') : ''}`),
  red: [[292, 72]], black: [[300, 168]], ra: -28, ba: -6,
  meter: o.meter || { dial: 'V⎓', lcd: [{ v: '5.02', u: 'V' }] },
});
S.gnd = () => ({ ...S.rail({ off: true, meter: { dial: 'Ω', lcd: [{ v: '0.6', u: 'Ω' }, { v: '38.2', u: 'Ω' }, { v: '412', u: 'Ω' }, { v: '1.86', u: 'kΩ' }], dur: 6 } }), t: 'Değer kondansatör şarj oldukça yükselir' });
S.bulk = () => ({
  body: board(`${ecap(262, 96, 44, 'C1 · 400V')}<path d="M160 30 l14 0 l-8 14 l12 0 l-20 24 l6 -18 l-10 0z" fill="${C.red}"/>${silk(246, 212, 'PRİMER · SICAK TARAF', 'middle', 'v-sk v-warn')}`),
  red: [[300, 66]], black: [[300, 128]], ra: -30, ba: -8,
  meter: { dial: 'V⎓', lcd: [{ v: '311', u: 'V' }] },
});
S.hall = () => {
  const wheel = still() ? '' : '<animateTransform attributeName="transform" type="rotate" from="0 300 176" to="360 300 176" dur="6s" repeatCount="indefinite"/>';
  return {
    body: board(`${conn(170, 60, ['#d8383d', '#1a1a1a', '#e6c229', '#2fa84f', '#2f6fd1'], 'HALL')}
      <g>${wheel}<circle cx="300" cy="176" r="34" fill="#2b2e33"/><circle cx="300" cy="176" r="26" fill="#3d4249"/>${[0, 60, 120].map((r) => `<rect x="297" y="146" width="6" height="60" fill="#5d636b" transform="rotate(${r} 300 176)"/>`).join('')}<circle cx="300" cy="176" r="6" fill="#aab"/></g>
      ${silk(300, 124, 'TEKERİ ÇEVİR')}`),
    red: [[210, 110]], black: [[186, 112]], ra: 18, ba: -14,
    meter: { dial: 'V⎓', lcd: [{ v: '0.02', u: 'V' }, { v: '4.98', u: 'V' }, { v: '0.02', u: 'V' }, { v: '4.98', u: 'V' }], dur: 6 },
    t: 'Teker dönerken okuma 0 V ile 5 V arasında atlar',
  };
};
S.signal = () => {
  const lev = still() ? '' : '<animateTransform attributeName="transform" type="rotate" values="0 300 170;-38 300 170;0 300 170" dur="6s" repeatCount="indefinite"/>';
  return {
    body: board(`${conn(178, 60, ['#d8383d', '#1a1a1a', '#2fa84f'], 'GAZ')}<rect x="268" y="160" width="64" height="20" rx="10" fill="#2b2e33"/>
      <g>${lev}<rect x="296" y="120" width="10" height="52" rx="5" fill="#4a4f57"/></g>${silk(300, 206, 'KOLU ÇEVİR')}`),
    red: [[216, 112]], black: [[200, 114]], ra: 20, ba: -10,
    meter: { dial: 'V⎓', lcd: [{ v: '0.82', u: 'V' }, { v: '2.46', u: 'V' }, { v: '4.15', u: 'V' }], dur: 6 },
    t: 'Kol çevrildikçe sinyal düzgün artmalı',
  };
};
S.mains = () => ({
  body: `<rect x="176" y="40" width="150" height="150" rx="18" fill="#e9e6de"/><rect x="176" y="40" width="150" height="8" rx="4" fill="#fff" opacity=".7"/>
    <circle cx="251" cy="115" r="52" fill="#d7d3c8"/><circle cx="231" cy="115" r="7" fill="#2b2b2b"/><circle cx="271" cy="115" r="7" fill="#2b2b2b"/>
    ${silk(231, 146, 'L', 'middle', 'v-sk v-dk')}${silk(271, 146, 'N', 'middle', 'v-sk v-dk')}${silk(251, 214, '230 V ~ · TEK EL KURALI', 'middle', 'v-sk v-warn')}`,
  red: [[231, 112]], black: [[271, 112]], ra: -24, ba: 10,
  meter: { dial: 'V~', lcd: [{ v: '229', u: 'V~' }] },
});
S.resistor = () => ({
  body: board(`<path d="M178 120 H214 M288 120 H322" stroke="#b9bec4" stroke-width="3"/>${pad(178, 120, 14, 14)}${pad(322, 120, 14, 14)}
    <rect x="212" y="106" width="78" height="28" rx="12" fill="#d9c6a0"/><rect x="212" y="106" width="78" height="6" rx="3" fill="#fff" opacity=".35"/>
    ${['#8b5a2b', '#1a1a1a', '#1a1a1a', '#c9a227'].map((c, i) => `<rect x="${226 + i * 14 + (i === 3 ? 8 : 0)}" y="106" width="7" height="28" fill="${c}"/>`).join('')}${silk(251, 162, 'R7 · 10 Ω')}`),
  red: [[178, 118]], black: [[322, 118]], ra: -18, ba: 14,
  meter: { dial: 'Ω', lcd: [{ v: '10.1', u: 'Ω' }] },
});
S.motor = () => {
  const P = { A: [190, 150], B: [250, 150], C: [310, 150] };
  return {
    body: `<circle cx="250" cy="70" r="52" fill="#34383e"/><circle cx="250" cy="70" r="40" fill="#4a4f57"/><circle cx="250" cy="70" r="8" fill="#aab"/>
      ${[['A', '#e6c229'], ['B', '#2fa84f'], ['C', '#2f6fd1']].map(([k, c]) => `<path d="M250 112 Q${P[k][0]} 120 ${P[k][0]} ${P[k][1] - 6}" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="${P[k][0] - 6}" y="${P[k][1] - 8}" width="12" height="16" rx="2" fill="#c9a06a"/>${silk(P[k][0], P[k][1] + 28, 'FAZ ' + k)}`).join('')}
      ${silk(250, 214, 'KARTTAN AYRIK', 'middle', 'v-sk v-warn')}`,
    red: [P.A, P.B, P.C].map(([x, y]) => [x, y - 8]), black: [P.B, P.C, P.A].map(([x, y]) => [x, y - 8]), ra: -16, ba: 16,
    meter: { dial: 'Ω', lcd: [{ v: '0.31', u: 'Ω' }, { v: '0.30', u: 'Ω' }, { v: '0.31', u: 'Ω' }], dur: 7.5 },
    t: 'Üç sargı çiftini sırayla ölç: değerler eşit olmalı',
  };
};
S.cable = () => ({
  body: `<path d="M170 60 C240 20 300 200 330 170" stroke="#1f2124" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M170 60 C240 20 300 200 330 170" stroke="#3a3e45" stroke-width="3" fill="none" stroke-linecap="round" transform="translate(-1 -2)"/>
    ${pad(170, 60, 14, 14)}${pad(330, 170, 14, 14)}${silk(250, 214, 'KABLOYU ESNETEREK ÖLÇ')}
    ${still() ? '' : [0, 1, 2].map((i) => `<path d="M${124 + i * 8} 70 q6 10 0 20" stroke="${C.gold}" stroke-width="2.5" fill="none" opacity="0"><animate attributeName="opacity" values="0;1;0" dur="1.2s" begin="${i * 0.2}s" repeatCount="indefinite"/></path>`).join('')}`,
  red: [[170, 58]], black: [[330, 168]], ra: -62, ba: 20,
  meter: { dial: '·)))', lcd: [{ v: '0.4', u: 'Ω' }] },
});
S.diode = () => ({
  body: board(`<path d="M178 120 H214 M288 120 H322" stroke="#b9bec4" stroke-width="3"/>${pad(178, 120, 14, 14)}${pad(322, 120, 14, 14)}
    <rect x="214" y="108" width="74" height="24" rx="6" fill="#1f2124"/><rect x="270" y="108" width="9" height="24" fill="#c9cfd6"/>
    <path d="M230 120 h40 M246 110 v20 l16 -10z M262 110 v20" stroke="${C.silk}" stroke-width="2" fill="none"/>${silk(178, 150, 'ANOT')}${silk(322, 150, 'KATOT')}${silk(251, 190, 'D4')}`),
  red: [[178, 118], [322, 118]], black: [[322, 118], [178, 118]], ra: -18, ba: 18,
  meter: { dial: '▶|', lcd: [{ v: '0.562', u: 'V' }, { v: '0L', u: '' }], dur: 6 },
  t: 'Düz yönde ~0.56 V, problar ters çevrilince OL',
});
S.diodegnd = () => {
  const pins = [0, 1, 2, 3].map((i) => [206 + i * 24, 92]);
  return {
    body: board(`<rect x="194" y="96" width="96" height="56" rx="3" fill="#1f2124"/><circle cx="204" cy="142" r="4" fill="#3a3e45"/>
      ${pins.map(([x, y], i) => `<rect x="${x - 5}" y="${y - 6}" width="10" height="12" fill="#b9bec4"/>${silk(x, y - 12, String(i + 1))}`).join('')}${tp(318, 176, 'GND')}${silk(242, 176, 'U1')}`),
    red: [[318, 172]], black: pins.slice(0, 3).map(([x, y]) => [x, y - 2]), ra: -8, ba: -18,
    meter: { dial: '▶|', lcd: [{ v: '0.452', u: 'V' }, { v: '0.618', u: 'V' }, { v: '0.397', u: 'V' }], dur: 7.5 },
    t: 'Kırmızı GND’de sabit, siyah pinleri gezer; sağlam kartla karşılaştır',
  };
};
S.bridge = () => {
  const ph = { A: [196, 118], B: [250, 118], C: [304, 118] };
  return {
    body: board(`<rect x="160" y="30" width="184" height="12" rx="3" fill="${C.cu}"/>${silk(150, 40, 'B+', 'start', 'v-sk v-b')}
      <rect x="160" y="192" width="184" height="12" rx="3" fill="${C.cu}"/>${silk(150, 218, 'B−', 'start', 'v-sk v-b')}
      ${Object.entries(ph).map(([k, [x, y]]) => `${to220(x - 16, 88, '')}${to220(x + 16, 180, '')}<rect x="${x - 10}" y="${y - 8}" width="20" height="16" rx="2" fill="#d8b070"/>${silk(x, y + 4, k, 'middle', 'v-sk v-dk')}`).join('')}
      ${silk(250, 158, 'ÜST: Q1 Q3 Q5 · ALT: Q2 Q4 Q6', 'middle', 'v-sk v-s')}`),
    red: [[178, 196]], black: Object.values(ph).map(([x, y]) => [x, y - 4]), ra: -4, ba: -24,
    meter: { dial: '▶|', lcd: [{ v: '0.452', u: 'V' }, { v: '0.451', u: 'V' }, { v: '0.453', u: 'V' }], dur: 7.5 },
    t: 'Kırmızı B−’de, siyah A → B → C: üç değer eşit olmalı',
  };
};
S.series = () => ({
  body: board(`<rect x="160" y="40" width="60" height="34" rx="4" fill="#2b2e33"/>${silk(190, 62, 'PSU +', 'middle', 'v-sk')}
    <rect x="262" y="150" width="76" height="52" rx="4" fill="#123d2a" stroke="${C.silk}" stroke-width="1.5" stroke-dasharray="4 3"/>${silk(300, 180, 'KART', 'middle', 'v-sk')}
    <path d="M220 57 H250" stroke="#d8383d" stroke-width="4"/>${pad(254, 57, 12, 12)}${pad(300, 124, 12, 12)}<path d="M300 130 V150" stroke="#d8383d" stroke-width="4"/>
    ${silk(206, 110, 'DEVRE AÇILDI', 'middle', 'v-sk v-warn')}`),
  red: [[254, 55]], black: [[300, 122]], ra: 64, ba: 20, jack: 'a',
  meter: { dial: 'A', lcd: [{ v: '0.12', u: 'A' }], jack: 'a' },
  t: 'Ampermetre devreye SERİ girer; kırmızı 10A soketinde',
});
S.esr = () => ({ ...S.rail(), body: board(`${ecap(250, 110, 34, 'C8 · 470µF')}${silk(250, 196, 'BOŞALTILMIŞ', 'middle', 'v-sk v-warn')}`),
  red: [[262, 80]], black: [[262, 140]], ra: -30, ba: -4, meter: { dial: 'Ω', lcd: [{ v: '0.08', u: 'Ω' }] }, t: 'ESR metre ekranı: düşük değer sağlam' });

// Laboratuvar güç kaynağı (multimetre yerine)
function psu({ v = '1.00', a = ['0.50'], cc = true, dur = 6 }) {
  const amps = a.map((x, i) => `<g>${frames(a.length, dur, i)}${seg7(x, 30, 96, 18, '#ff5a4f')}</g>`).join('');
  return `<g><rect x="8" y="30" width="118" height="170" rx="10" fill="#d9dcdf"/><rect x="8" y="30" width="118" height="10" rx="5" fill="#fff" opacity=".6"/>
    <rect x="18" y="46" width="98" height="80" rx="4" fill="#111"/>${seg7(v, 30, 56, 18, '#ffb347')}${amps}
    <text x="112" y="74" text-anchor="end" class="v-jl" fill="#ffb347">V</text><text x="112" y="114" text-anchor="end" class="v-jl" fill="#ff5a4f">A</text>
    <circle cx="40" cy="150" r="14" fill="#2b2e33"/><circle cx="94" cy="150" r="14" fill="#2b2e33"/>
    <rect x="58" y="142" width="18" height="10" rx="3" fill="${cc ? '#ff5a4f' : '#555'}"/><text x="67" y="166" text-anchor="middle" class="v-jl" fill="#333">CC</text>
    <circle cx="44" cy="186" r="7" fill="#0c0d0f" stroke="${C.red}" stroke-width="3"/><circle cx="90" cy="186" r="7" fill="#0c0d0f" stroke="#6b7078" stroke-width="3"/></g>`;
}
S.inject = () => {
  const glow = still() ? '' : '<animate attributeName="opacity" values="0;0;.9;.9" keyTimes="0;.3;.7;1" dur="4s" repeatCount="indefinite"/>';
  return {
    inst: psu({ v: '1.00', a: ['0.20', '1.00', '1.50'], dur: 4 }), from: { red: [44, 186], black: [90, 186] },
    body: board(`${[0, 1, 2, 3].map((i) => `<rect x="${196 + i * 30}" y="100" width="16" height="9" rx="1" fill="#b48a5a"/>`).join('')}${silk(250, 128, 'C21 · C22 · C23 · C24')}
      <circle cx="294" cy="104" r="16" fill="#ff6a3d" opacity="${still() ? 0.8 : 0}">${glow}</circle>${silk(294, 74, 'ISINAN PARÇA', 'middle', 'v-sk v-warn')}${tp(170, 170, '1V8')}${tp(320, 180, 'GND')}`),
    red: [[170, 166]], black: [[320, 176]], ra: -14, ba: 6,
    t: 'Düşük gerilim + akım sınırı: kısa devre olan parça ısınır',
  };
};
S.boot = () => ({
  inst: psu({ v: '4.00', a: ['0.000', '0.045', '0.210', '0.380'], cc: false, dur: 6 }), from: { red: [44, 186], black: [90, 186] },
  body: board(`<rect x="178" y="60" width="150" height="90" rx="6" fill="#123d2a" stroke="${C.silk}" stroke-width="1.5"/>${silk(253, 110, 'TELEFON ANAKARTI')}
    ${conn(276, 176, ['#d8383d', '#1a1a1a'], 'BATARYA')}`),
  red: [[282, 170]], black: [[298, 170]], ra: -20, ba: 8,
  t: 'Power tuşuna basınca akımın nasıl değiştiğini izle',
});
S.bulb = () => {
  const lit = still() ? '' : '<animate attributeName="opacity" values="0;1;.15;.15" keyTimes="0;.15;.4;1" dur="4s" repeatCount="indefinite"/>';
  return {
    inst: `<g><rect x="30" y="80" width="70" height="60" rx="10" fill="#e9e6de"/><circle cx="52" cy="110" r="6" fill="#2b2b2b"/><circle cx="78" cy="110" r="6" fill="#2b2b2b"/><text x="65" y="160" text-anchor="middle" class="v-jl" fill="#e9efe6">PRİZ</text></g>`,
    body: `<path d="M100 110 H170" stroke="#1f2124" stroke-width="6"/><circle cx="200" cy="96" r="26" fill="#f7e7a8" opacity=".25"/>
      <circle cx="200" cy="96" r="30" fill="#ffd54a" opacity="0">${lit}</circle><circle cx="200" cy="96" r="22" fill="#fff6cf" stroke="#c9b15a" stroke-width="2"/>
      <rect x="190" y="118" width="20" height="18" fill="#9aa0a6"/><path d="M200 136 V160 H250" stroke="#1f2124" stroke-width="6" fill="none"/>
      <rect x="250" y="120" width="96" height="80" rx="6" fill="${C.pcb}"/>${silk(298, 164, 'ONARILAN KART')}${silk(200, 212, '60–100 W AKKOR AMPUL')}`,
    red: [], black: [], t: 'Ampul bir an parlayıp sönmeli; sürekli parlaksa kısa devre var',
  };
};
S.led = () => ({
  inst: `<g><rect x="16" y="60" width="104" height="110" rx="10" fill="#2b2e33"/><rect x="28" y="74" width="80" height="34" rx="4" fill="#111"/>${seg7('120', 38, 82, 18, '#ffb347')}<text x="64" y="130" text-anchor="middle" class="v-jl" fill="#ddd">LED TESTER</text>
    <circle cx="44" cy="186" r="7" fill="#0c0d0f" stroke="${C.red}" stroke-width="3"/><circle cx="90" cy="186" r="7" fill="#0c0d0f" stroke="#6b7078" stroke-width="3"/></g>`,
  from: { red: [44, 186], black: [90, 186] },
  body: `<rect x="150" y="100" width="200" height="30" rx="4" fill="#f1f1ee"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${172 + i * 39}" cy="115" r="9" fill="#fff7d6" stroke="#c9c1a0"/>
    <circle cx="${172 + i * 39}" cy="115" r="12" fill="#fff3b0" opacity="${still() ? 1 : 0}">${still() ? '' : `<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.2;.8;1" dur="3s" begin="${i * 0.15}s" repeatCount="indefinite"/>`}</circle>`).join('')}
    ${pad(160, 140, 12, 12)}${pad(340, 140, 12, 12)}${silk(160, 162, '+')}${silk(340, 162, '−')}${silk(250, 80, 'BACKLIGHT LED ŞERİDİ')}`,
  red: [[160, 138]], black: [[340, 138]], ra: -20, ba: 20,
  t: 'Sağlam şeritte tüm LED’ler eşit parlaklıkta yanar',
});
S.usb = () => ({
  inst: `<g><rect x="20" y="70" width="96" height="90" rx="8" fill="#2b2e33"/><rect x="30" y="80" width="76" height="46" rx="3" fill="#0b1c2c"/>${seg7('5.08', 38, 86, 14, '#7fd8ff')}${seg7('1.92', 38, 106, 14, '#ffd36a')}
    <rect x="52" y="160" width="32" height="14" fill="#9aa0a6"/><text x="68" y="146" text-anchor="middle" class="v-jl" fill="#ddd">USB TESTER</text></g>`,
  body: `<path d="M84 174 C120 220 180 200 196 150" stroke="#1f2124" stroke-width="7" fill="none"/><rect x="190" y="40" width="96" height="176" rx="16" fill="#1f2124"/><rect x="198" y="52" width="80" height="140" rx="6" fill="#2d3748"/>${silk(238, 128, 'CİHAZ', 'middle', 'v-sk')}`,
  red: [], black: [], t: 'Gerilim ve akım aynı anda okunur',
});
S.visual = () => {
  const mv = still() ? '' : '<animateTransform attributeName="transform" type="translate" values="0,0;60,20;20,70;0,0" dur="7s" repeatCount="indefinite"/>';
  return {
    body: board(`${to220(210, 100, 'Q2')}${ecap(290, 90, 20, 'C3')}<circle cx="226" cy="122" r="5" fill="none" stroke="#ffef9a" stroke-width="2"/>${silk(250, 196, 'YANDAN IŞIK VER')}
      <g>${mv}<circle cx="200" cy="80" r="34" fill="#cfe8ff" opacity=".18" stroke="#c9cfd6" stroke-width="6"/><path d="M224 104 l30 30" stroke="#6b4a2b" stroke-width="12" stroke-linecap="round"/></g>`),
    red: [], black: [], t: 'Çatlak lehim, şişkin kondansatör, yanık izi ara',
  };
};
S.thermal = () => ({
  body: board(`<rect x="224" y="130" width="50" height="40" rx="3" fill="#1f2124"/>${silk(249, 190, 'U5')}
    <rect x="200" y="40" width="26" height="60" rx="6" fill="#9aa0a6" transform="rotate(-30 213 70)"/><rect x="176" y="20" width="40" height="30" rx="8" fill="#4a4f57" transform="rotate(-30 196 35)"/>
    ${still() ? '' : [0, 1, 2].map((i) => `<path d="M${236 + i * 8} 104 q-6 8 0 16 q6 8 0 16" stroke="#ff7a45" stroke-width="2.5" fill="none" opacity="0"><animate attributeName="opacity" values="0;1;0" dur="1.5s" begin="${i * 0.3}s" repeatCount="indefinite"/></path>`).join('')}
    ${silk(300, 60, '80–120 °C', 'middle', 'v-sk v-b')}`),
  red: [], black: [], t: 'Bölgeyi ılık havayla ısıt, arıza oluşunca soğutucu sprey sık',
});

// ---------- Osiloskop sahnesi ----------
function scopeInst(waveId) {
  const w = WAVES[waveId];
  const tr = w ? w.traces[0] : null;
  const d = tr ? tr[1]() : 'M0 120 L300 120';
  const anim = still() ? '' : '<animate attributeName="stroke-dashoffset" values="100;0;0" keyTimes="0;.7;1" dur="3s" repeatCount="indefinite"/>';
  return `<g><rect x="6" y="18" width="128" height="120" rx="8" fill="#d9dcdf"/><rect x="6" y="18" width="128" height="8" rx="4" fill="#fff" opacity=".6"/>
    <rect x="14" y="30" width="84" height="66" rx="3" fill="#020617"/>
    <g transform="translate(14 30) scale(0.28 0.275)">${Array.from({ length: 9 }, (_, i) => `<line x1="${(i + 1) * 30}" y1="0" x2="${(i + 1) * 30}" y2="240" stroke="#1e3a5f" stroke-width="2"/>`).join('')}
      <path d="${d}" fill="none" stroke="${tr ? tr[0] : '#facc15'}" stroke-width="6" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0">${anim}</path></g>
    ${[0, 1, 2].map((i) => `<circle cx="116" cy="${42 + i * 20}" r="7" fill="#4a4f57"/>`).join('')}
    <circle cx="30" cy="118" r="8" fill="#0c0d0f" stroke="#e6c229" stroke-width="3"/><text x="30" y="106" text-anchor="middle" class="v-jl" fill="#333">CH1</text>
    <text x="70" y="122" text-anchor="middle" class="v-jl" fill="#333">${w ? w.ch.replace('CH1 ', '').replace('CH1-3 ', '') : ''}</text></g>`;
}
function scopeProbe(pos, clip) {
  const [x, y] = pos, [cx, cy] = clip;
  return `<path d="M30 126 C40 200 ${x - 60} ${y - 90} ${x - 20} ${y - 44}" fill="none" stroke="#2a2d31" stroke-width="5"/>
    <g transform="translate(${x} ${y}) rotate(-24)"><line x1="0" y1="0" x2="0" y2="-12" stroke="${C.tip}" stroke-width="2.4"/><rect x="-5" y="-50" width="10" height="38" rx="4" fill="#3a3e45"/><rect x="-7" y="-20" width="14" height="6" rx="2" fill="#e6c229"/></g>
    <path d="M${x - 14} ${y - 30} C${x - 30} ${y + 10} ${cx - 30} ${cy - 30} ${cx - 6} ${cy - 6}" fill="none" stroke="#111" stroke-width="3"/>
    <path d="M${cx - 10} ${cy - 10} l14 6 l-6 6 z" fill="#1a1a1a"/><path d="M${cx - 12} ${cy - 4} l12 10" stroke="#888" stroke-width="3"/>`;
}
const SCOPE_T = {
  'scope-pwm': ['gate-ok', () => `${to220(250, 110, 'Q2 · ALT MOSFET')}${silk(236, 152, 'G D S', 'middle', 'v-sk v-s')}${tp(318, 180, 'B−')}`, [242, 128], [318, 176], 'Prob ucu alt MOSFET gate’inde, toprak klipsi B−’de'],
  'scope-phase': ['phase-ok', () => `<rect x="214" y="80" width="70" height="40" rx="4" fill="#c9a06a"/>${silk(249, 104, 'FAZ A', 'middle', 'v-sk v-dk')}${tp(318, 180, 'B−')}`, [249, 84], [318, 176], 'Prob ucu faz çıkışında, toprak klipsi B−’de'],
  'scope-hall': ['hall-ok', () => `${conn(190, 70, ['#d8383d', '#1a1a1a', '#e6c229', '#2fa84f', '#2f6fd1'], 'HALL')}`, [230, 116], [206, 122], 'Her hall kablosunu sırayla ölç, toprak siyah kabloda'],
  'scope-xtal': ['xtal-ok', () => `<rect x="226" y="96" width="46" height="20" rx="10" fill="#c9cfd6"/>${silk(249, 136, 'Y1 · 8 MHz')}${tp(318, 180, 'GND')}`, [266, 100], [318, 176], 'Prob ×10! Ucu kristal çıkışında, kısa toprak yayı'],
  'scope-ripple': ['ripple-bad', () => `${ecap(256, 104, 28, 'C12 · ÇIKIŞ')}`, [266, 80], [266, 134], 'AC kuplaj: kondansatör uçlarında kısa toprak yayıyla'],
  'scope-data': ['data-ok', () => `${conn(200, 70, ['#d8383d', '#1a1a1a', '#e6c229'], 'GÖSTERGE')}`, [240, 116], [216, 122], 'Veri kablosu ve aynı konnektörün GND’si'],
  'scope-basic': ['gate-ok', () => `${tp(240, 110, 'TP5')}${tp(318, 180, 'GND')}`, [240, 106], [318, 176], 'Prob ucu test noktasında, toprak klipsi GND’de'],
  'scope-hv': ['ripple-100', () => `${ecap(256, 96, 36, 'C1 · 400V')}${silk(250, 200, 'İZOLASYON TRAFOSU ŞART', 'middle', 'v-sk v-warn')}`, [268, 64], [268, 136], 'Şebekeli kart: izolasyon trafosu veya diferansiyel prob'],
};

// Yöntem → sahne
const MAP = { dcv: 'rail', 'dcv-hv': 'bulk', 'dcv-hall': 'hall', 'dcv-signal': 'signal', acv: 'mains', 'ohm-gnd': 'gnd', ohm: 'resistor', 'ohm-motor': 'motor',
  cont: 'cable', diode: 'diode', 'diode-gnd': 'diodegnd', 'diode-bridge': 'bridge', dca: 'series', boot: 'boot', usb: 'usb', 'psu-inject': 'inject',
  'dim-bulb': 'bulb', esr: 'esr', visual: 'visual', thermal: 'thermal', 'led-test': 'led' };

export function hasScene(methodId) { return !!(MAP[methodId] || SCOPE_T[methodId]); }

export function sceneSvg(methodId) {
  let inner = '', cap = '';
  if (SCOPE_T[methodId]) {
    const [wave, bodyFn, pos, clip, t] = SCOPE_T[methodId];
    inner = `${board(bodyFn())}${scopeInst(wave)}${scopeProbe(pos, clip)}`;
    cap = t;
  } else if (MAP[methodId]) {
    const s = S[MAP[methodId]]();
    const bare = !s.inst && !s.red.length && !s.black.length; // sadece gözle / ısıyla bakılan adım: alet çizme
    const inst = bare ? '' : s.inst ?? meter({ ...s.meter, jack: s.jack || s.meter?.jack || 'v' });
    if (bare) s.body = `<g transform="translate(-70 0)">${s.body}</g>`;
    const from = s.from || { red: JACK[s.jack || 'v'], black: JACK.com };
    const dur = s.meter?.dur || 6;
    const pr = (s.red.length ? probe(C.red, C.redD, s.red, s.ra, from.red, dur) : '') + (s.black.length ? probe(C.blk, C.blkD, s.black, s.ba, from.black, dur) : '');
    inner = `${s.body}${inst}${pr}`;
    cap = s.t || '';
  } else return '';
  return `<figure class="probeviz"><svg viewBox="0 0 360 236" role="img" aria-label="Prob yerleşimi">${inner}</svg>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
}
