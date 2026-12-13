// FaultTrace - Hesaplama motoru (saf fonksiyonlar, tarayıcı ve Node'da çalışır)

const PREFIXES = [
  [1e12, 'T'], [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''],
  [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'],
];

/** Sayıyı mühendislik önekiyle biçimler: 4700 -> "4.7 k" */
export function fmt(value, unit = '', digits = 3) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return '∞ ' + unit;
  if (value === 0) return '0 ' + unit;
  const abs = Math.abs(value);
  for (const [mult, p] of PREFIXES) {
    if (abs >= mult * 0.9999999) {
      const n = value / mult;
      return `${trimNum(n, digits)} ${p}${unit}`;
    }
  }
  return `${trimNum(value / 1e-12, digits)} p${unit}`;
}

function trimNum(n, digits) {
  return String(parseFloat(n.toPrecision(digits)));
}

/** "4k7", "4.7k", "100n", "2M2", "0.1u", "10µ" gibi girişleri sayıya çevirir */
export function parseValue(str) {
  if (typeof str === 'number') return str;
  if (str === null || str === undefined) return NaN;
  let s = String(str).trim().replace(',', '.').replace(/\s+/g, '');
  s = s.replace(/(Ω|ohm|F|H|V|A|W|Hz)$/i, '');
  if (s === '') return NaN;
  const mult = { T: 1e12, G: 1e9, M: 1e6, k: 1e3, K: 1e3, R: 1, r: 1, m: 1e-3, u: 1e-6, 'µ': 1e-6, n: 1e-9, p: 1e-12 };
  // 4k7 biçimi
  const mid = s.match(/^(\d+)([TGMkKRrmuµnp])(\d+)$/);
  if (mid) return parseFloat(`${mid[1]}.${mid[3]}`) * mult[mid[2]];
  const m = s.match(/^(-?\d*\.?\d+(?:e-?\d+)?)([TGMkKRrmuµnp])?$/);
  if (!m) return NaN;
  return parseFloat(m[1]) * (m[2] ? mult[m[2]] : 1);
}

/** Ohm kanunu: verilen herhangi iki değerden diğerlerini hesaplar. {V,I,R,P} */
export function ohm({ V, I, R, P }) {
  const has = (x) => typeof x === 'number' && Number.isFinite(x);
  const known = [V, I, R, P].filter(has).length;
  if (known < 2) throw new Error('En az iki değer girin');
  if (has(V) && has(I)) { R = V / I; P = V * I; }
  else if (has(V) && has(R)) { I = V / R; P = (V * V) / R; }
  else if (has(V) && has(P)) { I = P / V; R = (V * V) / P; }
  else if (has(I) && has(R)) { V = I * R; P = I * I * R; }
  else if (has(I) && has(P)) { V = P / I; R = P / (I * I); }
  else if (has(R) && has(P)) { V = Math.sqrt(P * R); I = Math.sqrt(P / R); }
  return { V, I, R, P };
}

// ---- Direnç renk kodu ----
export const COLORS = [
  { name: 'Siyah', hex: '#111', digit: 0, mult: 1, tc: 250 },
  { name: 'Kahverengi', hex: '#7b3f00', digit: 1, mult: 10, tol: 1, tc: 100 },
  { name: 'Kırmızı', hex: '#d32f2f', digit: 2, mult: 100, tol: 2, tc: 50 },
  { name: 'Turuncu', hex: '#f57c00', digit: 3, mult: 1e3, tc: 15 },
  { name: 'Sarı', hex: '#fbc02d', digit: 4, mult: 1e4, tc: 25 },
  { name: 'Yeşil', hex: '#388e3c', digit: 5, mult: 1e5, tol: 0.5, tc: 20 },
  { name: 'Mavi', hex: '#1976d2', digit: 6, mult: 1e6, tol: 0.25, tc: 10 },
  { name: 'Mor', hex: '#7b1fa2', digit: 7, mult: 1e7, tol: 0.1, tc: 5 },
  { name: 'Gri', hex: '#9e9e9e', digit: 8, mult: 1e8, tol: 0.05, tc: 1 },
  { name: 'Beyaz', hex: '#fafafa', digit: 9, mult: 1e9 },
  { name: 'Altın', hex: '#c9a227', mult: 0.1, tol: 5 },
  { name: 'Gümüş', hex: '#bdbdbd', mult: 0.01, tol: 10 },
];

/** Renk bantlarından direnç değeri. bands: renk isimleri dizisi (4 veya 5 bant) */
export function resistorFromColors(bands) {
  const c = (n) => {
    const col = COLORS.find((x) => x.name === n);
    if (!col) throw new Error('Bilinmeyen renk: ' + n);
    return col;
  };
  const cols = bands.map(c);
  const nDigits = cols.length >= 5 ? 3 : 2;
  let base = 0;
  for (let i = 0; i < nDigits; i++) {
    if (cols[i].digit === undefined) throw new Error('Rakam bandı geçersiz');
    base = base * 10 + cols[i].digit;
  }
  const multCol = cols[nDigits];
  if (multCol.mult === undefined) throw new Error('Çarpan bandı geçersiz');
  const value = round(base * multCol.mult);
  const tolCol = cols[nDigits + 1];
  const tolerance = tolCol ? tolCol.tol ?? null : 20;
  return { value, tolerance, min: value * (1 - (tolerance ?? 0) / 100), max: value * (1 + (tolerance ?? 0) / 100) };
}

/** Değerden 4 bant renk (en yakın 2 anlamlı basamak) */
export function colorsFromResistor(value) {
  if (!(value > 0)) throw new Error('Geçersiz değer');
  let exp = Math.floor(Math.log10(value)) - 1;
  let digits = Math.round(value / Math.pow(10, exp));
  if (digits >= 100) { digits = Math.round(digits / 10); exp += 1; }
  const d1 = Math.floor(digits / 10), d2 = digits % 10;
  const multCol = COLORS.find((x) => Math.abs(Math.log10(x.mult) - exp) < 1e-9);
  if (!multCol) throw new Error('Aralık dışı');
  return [COLORS[d1].name, COLORS[d2].name, multCol.name];
}

// ---- SMD kodları ----
const EIA96 = [100,102,105,107,110,113,115,118,121,124,127,130,133,137,140,143,147,150,154,158,162,165,169,174,178,182,187,191,196,200,205,210,215,221,226,232,237,243,249,255,261,267,274,280,287,294,301,309,316,324,332,340,348,357,365,374,383,392,402,412,422,432,442,453,464,475,487,499,511,523,536,549,562,576,590,604,619,634,649,665,681,698,715,732,750,768,787,806,825,845,866,887,909,931,953,976];
const EIA96_MULT = { Z: 0.001, Y: 0.01, R: 0.01, X: 0.1, S: 0.1, A: 1, B: 10, H: 10, C: 100, D: 1e3, E: 1e4, F: 1e5 };

/** SMD direnç kodu çözümü: "103", "4R7", "1002", "R010", "01C" (EIA-96) */
export function smdResistor(code) {
  const s = String(code).trim().toUpperCase();
  if (/^\d*R\d*$/.test(s) && s.includes('R')) {
    const v = parseFloat(s.replace('R', '.'));
    if (Number.isNaN(v)) throw new Error('Geçersiz kod');
    return { value: v, type: 'R ondalık' };
  }
  if (/^\d{2}[A-Z]$/.test(s)) {
    const idx = parseInt(s.slice(0, 2), 10);
    const m = EIA96_MULT[s[2]];
    if (idx < 1 || idx > 96 || m === undefined) throw new Error('Geçersiz EIA-96 kodu');
    return { value: round(EIA96[idx - 1] * m), type: 'EIA-96 (%1)' };
  }
  if (/^\d{3}$/.test(s)) {
    return { value: parseInt(s.slice(0, 2), 10) * Math.pow(10, +s[2]), type: '3 haneli (%5)' };
  }
  if (/^\d{4}$/.test(s)) {
    return { value: parseInt(s.slice(0, 3), 10) * Math.pow(10, +s[3]), type: '4 haneli (%1)' };
  }
  throw new Error('Tanınmayan kod');
}

/** Kondansatör kodu: "104" -> 100nF, "4n7", "105J" */
export function capCode(code) {
  const s = String(code).trim().toUpperCase();
  const tolMap = { B: '±0.1pF', C: '±0.25pF', D: '±0.5pF', F: '±%1', G: '±%2', J: '±%5', K: '±%10', M: '±%20', Z: '+%80/-%20' };
  const m = s.match(/^(\d{2})(\d)([BCDFGJKMZ])?$/);
  if (m) {
    const pF = parseInt(m[1], 10) * Math.pow(10, +m[2]);
    return { farad: pF * 1e-12, tolerance: m[3] ? tolMap[m[3]] : null };
  }
  const v = parseValue(s.replace(/F$/, '').toLowerCase().replace('u', 'u'));
  if (!Number.isNaN(v)) return { farad: v, tolerance: null };
  throw new Error('Tanınmayan kod');
}

// ---- Devre hesapları ----
export function ledResistor({ vs, vf, i, count = 1 }) {
  const drop = vs - vf * count;
  if (drop <= 0) throw new Error('Besleme, LED gerilimlerinin toplamından büyük olmalı');
  const r = drop / i;
  const p = drop * i;
  return { r, p, nearest: nearestE(r, 'E24', 'up'), pSuggest: suggestPower(p) };
}

export function voltageDivider({ vin, r1, r2 }) {
  const vout = (vin * r2) / (r1 + r2);
  const i = vin / (r1 + r2);
  return { vout, i, p1: i * i * r1, p2: i * i * r2 };
}

export function series(values) { return values.reduce((a, b) => a + b, 0); }
export function parallel(values) {
  if (values.some((v) => v === 0)) return 0;
  return 1 / values.reduce((a, b) => a + 1 / b, 0);
}

export function ne555Astable({ r1, r2, c }) {
  const th = 0.693 * (r1 + r2) * c;
  const tl = 0.693 * r2 * c;
  const f = 1.44 / ((r1 + 2 * r2) * c);
  return { f, th, tl, duty: (th / (th + tl)) * 100 };
}

export function rcFilter({ r, c }) {
  return { fc: 1 / (2 * Math.PI * r * c), tau: r * c, t99: 5 * r * c };
}

export function lcResonance({ l, c }) {
  return { f: 1 / (2 * Math.PI * Math.sqrt(l * c)) };
}

export function linearRegLoss({ vin, vout, i }) {
  const p = (vin - vout) * i;
  return { p, eff: (vout / vin) * 100, needsHeatsink: p > 1 };
}

export function capEnergy({ c, v }) {
  return { j: 0.5 * c * v * v };
}

// ---- E serileri ----
const E = {
  E12: [1.0,1.2,1.5,1.8,2.2,2.7,3.3,3.9,4.7,5.6,6.8,8.2],
  E24: [1.0,1.1,1.2,1.3,1.5,1.6,1.8,2.0,2.2,2.4,2.7,3.0,3.3,3.6,3.9,4.3,4.7,5.1,5.6,6.2,6.8,7.5,8.2,9.1],
};

/** En yakın standart değer. dir: 'near' | 'up' */
export function nearestE(value, series = 'E24', dir = 'near') {
  const exp = Math.floor(Math.log10(value));
  const cands = [];
  for (const e of [exp - 1, exp, exp + 1]) for (const b of E[series]) cands.push(round(b * Math.pow(10, e)));
  if (dir === 'up') return Math.min(...cands.filter((c) => c >= value - 1e-12));
  return cands.reduce((best, c) => (Math.abs(c - value) < Math.abs(best - value) ? c : best));
}

export function suggestPower(p) {
  const std = [0.125, 0.25, 0.5, 1, 2, 3, 5, 10];
  const need = p * 2; // %100 güvenlik payı
  return std.find((x) => x >= need) ?? Math.ceil(need);
}

function round(n) { return parseFloat(n.toPrecision(12)); }
