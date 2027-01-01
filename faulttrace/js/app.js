// FaultTrace - ana uygulama (hash router + ekranlar)
import * as C from './calc.js';
import * as G from './game.js';
import { DEVICES, DIAG_STEPS } from './data/devices.js';
import { TREES } from './data/trees.js';
import { SCOOTER_CODES } from './data/codes.js';
import { METHODS, methodFor, HV_DEVICES } from './data/methods.js';
import { PROCS, procFor } from './data/procedures.js';
import { SCHOOL } from './data/school.js';
import { waveSvg } from './data/waves.js';
import { sceneSvg } from './visual.js';
import { NODE_TIPS } from './data/tips.js';
import { GLOSSARY, QUIZ, COMPONENT_TESTS, LESSONS } from './data/content.js';
import { esc, norm, waLink, readyMessage, formatTL, toCSV, jobStats, STATUSES, highlight } from './util.js';

// ---------- Ayarlar ----------
const PRO_PRICE = '149 ₺';
const FREE_JOB_LIMIT = 5;
// Ödeme entegrasyonu (Google Play Billing) bağlanana kadar Pro test modunda açılır.
const BILLING_DEMO = true;
// Test dönemi: her ekranda "Eksik bildir" butonu görünür. Mağaza sürümünde false yapılır.
const TEST_MODE = true;
const APP_VERSION = '1.4.0';
// Paketli uygulama (APK / EXE) derleme numarası: derleme sırasında yazılır, web sürümünde 0
const APP_BUILD = Number('__BUILD__') || 0;
// Dağıtım kanalı: 'play' = Google Play sürümü (güncellemeler yalnızca Play'den gelir)
const IS_PLAY = '__STORE__' === 'play';
const RELEASES_API = 'https://api.github.com/repos/robo-care2025/Ecu-Yaz-l-m-At-lyesi/releases/latest';
const IS_ANDROID_APP = !!window.Capacitor?.isNativePlatform?.();
const IS_DESKTOP_APP = /\bElectron\//.test(navigator.userAgent);
const IS_APP = IS_ANDROID_APP || IS_DESKTOP_APP;
const nativeCall = (plugin, method, opts) => window.Capacitor.nativePromise(plugin, method, opts);
async function nativeShare(title, { text, file, content } = {}) {
  const o = { title, dialogTitle: title };
  if (file) o.files = [(await nativeCall('Filesystem', 'writeFile', { path: file, data: content, directory: 'CACHE', encoding: 'utf8' })).uri];
  if (text) o.text = text;
  return nativeCall('Share', 'share', o);
}

// ---------- Kalıcı veri ----------
const store = {
  get(k, d) { try { const v = localStorage.getItem('du.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { localStorage.setItem('du.' + k, JSON.stringify(v)); },
};
const isPro = () => store.get('pro', false) === true;

// ---------- İkonlar ----------
const IC = {
  chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4M13 8l-3 4h4l-3 4"/>',
  calc: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 11h2M12 11h2M8 15h2M12 15h2M16 11v6"/>',
  quiz: '<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/><path d="M9.5 8a2.5 2.5 0 014.5 1.5c0 1.5-2 2-2 3M12 14.5h.01"/>',
  diag: '<rect x="2" y="4" width="14" height="11" rx="2"/><circle cx="17" cy="15" r="4"/><path d="M20 18l2.5 2.5M4 10h2l1.5-3 2 6 1.5-3H13"/>',
  game: '<rect x="3" y="2" width="12" height="20" rx="2"/><rect x="5.5" y="4.5" width="7" height="5" rx="1"/><circle cx="9" cy="15" r="3"/><path d="M15 8h3l3 13"/>',
  comp: '<path d="M2 12h5M17 12h5"/><rect x="7" y="8" width="10" height="8" rx="1"/><path d="M10 8v8M14 8v8"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 016.5 17H20V3H6.5A2.5 2.5 0 004 5.5z"/><path d="M4 19.5A2.5 2.5 0 006.5 22H20v-5"/><path d="M9 8h3l-2 5h3"/>',
  car: '<path d="M5 17h14v-5l-2-5H7l-2 5z"/><circle cx="8" cy="17" r="2"/><circle cx="16" cy="17" r="2"/><path d="M5 12h14"/>',
  scooter: '<circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="M8 18h8l-4-13h4M12 5H9"/>',
  code: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M7 9h2v5M12 9h3v2.5h-3V14h3M3 21h18"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
  crown: '<path d="M3 7l4 4 5-6 5 6 4-4-2 11H5z"/>',
  wa: '<path d="M3 21l1.6-4.8A9 9 0 1112 21a9 9 0 01-4.2-1z"/><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1 0-2.5-1.5-2.5-2.5l1-1-1-2z"/>',
  print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chev: '<path d="M9 18l6-6-6-6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
};
const icon = (n) => `<svg viewBox="0 0 24 24">${IC[n]}</svg>`;

// ---------- Yardımcılar ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const view = $('#view');
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}
/** Uygulama içi onay penceresi (confirm yerine) */
function ask(msg, ok = 'Evet', cancel = 'Vazgeç') {
  return new Promise((resolve) => {
    const d = document.createElement('div');
    d.className = 'modal'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = `<div class="modal-box"><p>${esc(msg)}</p><div class="row"><button class="btn" data-a="0">${esc(cancel)}</button><button class="btn primary" data-a="1">${esc(ok)}</button></div></div>`;
    d.addEventListener('click', (e) => { const a = e.target.closest('[data-a]'); if (a || e.target === d) { d.remove(); resolve(a?.dataset.a === '1'); } });
    document.body.appendChild(d); d.querySelector('[data-a="1"]').focus();
  });
}
const badge = (free) => free || isPro()
  ? ''
  : `<span class="badge pro">${icon('lock')} PRO</span>`;
// Emoji yerine kart üzerindeki parça etiketi (U1, Q2 gibi) görünümü
const EMOJI = /\p{Extended_Pictographic}/u;
// Renkli emoji yok: sade atölye görünümü (⚠ ☠ ⚡ ✓ gibi yazı sembolleri kalır)
const clean = (h) => h.replace(/[\u{1F000}-\u{1FAFF}]\uFE0F?\s?/gu, '');
function refMark(left) {
  if (EMOJI.test(left)) return '';
  if (/^[\p{L}\p{N}]{1,3}$/u.test(left)) return `<span class="ref">${esc(left)}</span>`;
  return `<span class="emoji">${left}</span>`;
}
// Kart için serigrafi etiketi: "E-Scooter / E-Bisiklet…" → "ES"
const REFS = { genel: 'PCB', bms: 'BMS', esc: 'ESC', smps: 'PSU', tv: 'TV', atx: 'ATX', ecu: 'ECU', kaynak: 'IGB', sarj: 'CHG', klima: 'AC', amfi: 'AMP', telefon: 'PH', hover: 'HB', scooter: 'ES' };
const devRef = (d) => {
  if (REFS[d.id]) return REFS[d.id];
  const w = d.name.replace(/\(.*?\)/g, '').split(/[\s/–-]+/).filter((x) => /^\p{L}/u.test(x));
  return (w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, 2)).toLocaleUpperCase('tr');
};
const li = (href, title, sub = '', left = '', right = '') => `
  <a class="list-item" href="${href}">${left ? refMark(left) : ''}
    <span class="body"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span>${right}<span class="chev">${icon('chev')}</span></a>`;

function paywall(title = 'Profesyonel Arıza Teşhis Merkezi') {
  if (isPro()) return '';
  const nDev = DEVICES.length, nTp = DEVICES.reduce((a, d) => a + d.testPoints.length, 0), nF = DEVICES.reduce((a, d) => a + d.faults.length, 0);
  return `<div class="paywall">
    <div class="kicker">${icon('crown')} PRO'DA BU BÖLÜM</div>
    <h3>${title}</h3>
    <p class="hint" style="font-size:15px">${nDev} cihazın tamamı açık: ${nTp} kritik test noktası, ${nF} arıza senaryosu, Oto ECU teşhisi, sınırsız servis defteri.</p>
    <ul>
      <li>Tüm cihazlarda adım adım arıza tespiti: ölç, sonucu seç, arızalı parçayı bul</li>
      <li>E-scooter / e-bisiklet kontrol kartı, BMS ve hata kodu → tespit bağlantısı</li>
      <li>Oto ECU (motor beyni) arızaları: CAN, 5V ref, enjektör/ateşleme sürücüleri</li>
      <li>Sınırsız servis kaydı, Excel (CSV) dışa aktarma, servis fişi yazdırma</li>
      <li>Ölçüm simülatörünün tüm senaryoları</li>
      <li>11 adımlı profesyonel teşhis rehberi</li>
      <li>Reklamsız, internetsiz çalışır</li>
    </ul>
    <div class="price">${PRO_PRICE} <small>tek seferlik · abonelik yok</small></div>
    <button class="btn gold block" data-buy style="margin-top:12px">${icon('crown')} Pro'ya Geç</button>
  </div>`;
}

function bindBuy() {
  $$('[data-buy]').forEach((b) => b.addEventListener('click', async () => {
    if (BILLING_DEMO) {
      if (await ask('TEST MODU: Ödeme sistemi henüz bağlı değil. Pro özellikleri test için açılsın mı?', 'Pro’yu aç')) {
        store.set('pro', true); toast('Pro etkin 🎉'); route();
      }
    }
  }));
}

// ---------- Ekranlar ----------
const TIPS = [
  'Sigorta attıysa yenisini takmadan önce kısa devre yapan parçayı bul.',
  'Onarım sonrası ilk enerjiyi seri ampul ile ver.',
  'Şişmemiş kondansatör de bozuk olabilir: ESR ölç.',
  'MOSFET değiştirirken gate direncini ve sürücü IC’yi de kontrol et.',
  'ECU’da birden fazla sensör hatası varsa önce 5V referansı ölç.',
  'Klima IPM’i değiştirmeden önce kompresör kaçağını kontrol et.',
  'Termal kamera veya izopropil alkol ile kısa devre MLCC’yi bulabilirsin.',
];

function home() {
  const tip = TIPS[new Date().getDate() % TIPS.length];
  const tiles = [
    ['#/ariza/cihaz', 'Arıza Rehberi', 'diag', 'var(--red)'],
    ['#/tespit/scooter', 'E-Scooter Kartı', 'scooter', 'var(--orange)', 'POPÜLER'],
    ['#/kod', 'Hata Kodu Çözücü', 'code', 'var(--gold)'],
    ['#/tespit/ecu', 'Oto ECU Tespit', 'car', 'var(--pink)', 'NADİR'],
    ['#/komponent', 'Komponent Testi', 'comp', 'var(--violet)'],
    ['#/hesap', 'Hesaplamalar', 'calc', 'var(--green)'],
    ['#/servis', 'Servis Defteri', 'wrench', 'var(--cyan)'],
    ['#/sim', 'Ölçüm Simülatörü', 'game', 'var(--blue)'],
    ['#/temel', 'Temel Elektronik', 'chip', 'var(--cyan)'],
  ];
  return `
    <section class="bench">
      <div class="bench-t"><h2>FaultTrace</h2><p>Ölçerek arıza bul. Her adımda probun nereye değeceği, ne okuman gerektiği ve nasıl onaracağın.</p></div>
      ${sceneSvg('diode-bridge')}
      <a class="start-card" href="#/tespit"><span><b>Arıza tespitine başla</b><small>Kartı ve belirtiyi seç, adım adım ölç</small></span>${icon('chev')}</a>
    </section>
    <a class="list-item school-entry" href="#/okul"><span class="ref">${icon('chip')}</span><span class="body"><b>Ölçüm Okulu</b><small>Yeni başlıyorsan önce burası: multimetre ve osiloskop sıfırdan</small></span><span class="chev">${icon('chev')}</span></a>
    <div class="grid">${tiles.map(([h, t, i, c, tag]) => `
      <a class="tile" href="${h}"><span class="ic">${icon(i)}</span><span class="tt">${t}${tag ? `<small>${tag.toLocaleLowerCase('tr')}</small>` : ''}</span></a>`).join('')}
    </div>
    ${!isStandalone() && installEvt ? `<button class="list-item" id="homeInstall" style="border-color:var(--cyan)"><span class="emoji">📲</span><span class="body"><b>Uygulamayı yükle</b><small>Ana ekrandan aç, internetsiz kullan</small></span></button>` : ''}
    <div class="section-title">Günün ipucu</div>
    <div class="card"><p style="color:var(--text)">${tip}</p></div>
    ${isPro() ? '' : `<a class="list-item" href="#/pro" style="border-color:var(--gold)"><span class="emoji" style="color:var(--gold)">${icon('crown')}</span>
      <span class="body"><b style="color:var(--gold)">FaultTrace Pro</b><small>E-scooter, BMS, Oto ECU ve tüm kartlar · sınırsız servis defteri · ${PRO_PRICE}</small></span><span class="chev">${icon('chev')}</span></a>`}`;
}

function temel() {
  return `<p class="hint" style="margin-top:0">Temel konular ve pratik saha bilgisi.</p>
    ${LESSONS.map((l) => `<details class="fault"><summary>${l.icon} ${esc(l.t)}</summary><div class="inner"><ol>${l.body.map((b) => `<li>${esc(b)}</li>`).join('')}</ol></div></details>`).join('')}
    ${li('#/komponent', 'Komponent Test Rehberi', 'Multimetre ile parça nasıl ölçülür?', '🧪')}
    ${li('#/sozluk', 'Elektronik Sözlük', `${GLOSSARY.length} terim`, '📖')}
    ${li('#/quiz', 'Bilgi Testi', '10 soruluk teknik test', '📝')}`;
}

function komponent() {
  return `<p class="hint" style="margin-top:0">Ölçümleri enerjisiz devrede ve kondansatörleri deşarj ettikten sonra yap.</p>
    ${COMPONENT_TESTS.map((c) => `<details class="fault"><summary><span><span class="mode" style="display:inline-block;width:38px">${esc(c.icon)}</span>${esc(c.name)}</span></summary>
      <div class="inner"><span class="chip">Mod: <b class="mode">${esc(c.mode)}</b></span>
      <h4>Nasıl ölçülür</h4><p>${esc(c.how)}</p>
      <h4 style="color:var(--green)">Sağlam</h4><p>${esc(c.good)}</p>
      <h4 style="color:var(--red)">Arızalı</h4><p>${esc(c.bad)}</p></div></details>`).join('')}`;
}

function sozluk() {
  const html = `<div class="search">${icon('search')}<input id="gq" placeholder="Terim ara… (örn. ESR)" autocomplete="off"></div><dl class="gl" id="gl"></dl>`;
  setTimeout(() => {
    const draw = (q) => {
      const nq = norm(q);
      const items = GLOSSARY.filter(([t, d]) => !nq || norm(t).includes(nq) || norm(d).includes(nq));
      $('#gl').innerHTML = items.length ? items.map(([t, d]) => `<dt>${highlight(t, q)}</dt><dd>${highlight(d, q)}</dd>`).join('') : '<div class="empty">Sonuç yok</div>';
    };
    $('#gq').addEventListener('input', (e) => draw(e.target.value)); draw('');
  });
  return html;
}

// ---- Hesaplamalar ----
const F = (k, label, unit, def = '', type = 'text') => ({ k, label, unit, def, type });
const n = (v) => C.parseValue(v);
const CALCS = [
  { id: 'ohm', t: 'Ohm Kanunu', s: 'V, I, R, P: herhangi ikisini gir', e: 'Ω',
    fields: [F('V', 'Gerilim', 'V', '12'), F('I', 'Akım', 'A', ''), F('R', 'Direnç', 'Ω', '24'), F('P', 'Güç', 'W', '')],
    run: (v) => { const o = {}; for (const k of ['V', 'I', 'R', 'P']) if (v[k] !== '') o[k] = n(v[k]);
      if (Object.values(o).some(Number.isNaN)) throw new Error('Geçersiz sayı');
      const r = C.ohm(o); return [['Gerilim', C.fmt(r.V, 'V')], ['Akım', C.fmt(r.I, 'A')], ['Direnç', C.fmt(r.R, 'Ω')], ['Güç', C.fmt(r.P, 'W')]]; } },
  { id: 'renk', t: 'Direnç Renk Kodu', s: '4 ve 5 bant, değerden renge', e: '🎨', custom: true },
  { id: 'smd', t: 'SMD Direnç Kodu', s: '103, 4R7, 1002, 01C (EIA-96)', e: '▪',
    fields: [F('code', 'Kod', '', '103')], run: (v) => { const r = C.smdResistor(v.code); return [['Değer', C.fmt(r.value, 'Ω')], ['Kod tipi', r.type]]; } },
  { id: 'kond', t: 'Kondansatör Kodu', s: '104, 472J, 4n7', e: '⊣⊢',
    fields: [F('code', 'Kod', '', '104')], run: (v) => { const r = C.capCode(v.code);
      return [['Değer', C.fmt(r.farad, 'F')], ['pF', C.fmt(r.farad * 1e12, '').trim() + ' pF'], ['Tolerans', r.tolerance ?? '—']]; } },
  { id: 'led', t: 'LED Ön Direnci', s: 'Seri LED’ler için direnç ve güç', e: '💡',
    fields: [F('vs', 'Besleme', 'V', '12'), F('vf', 'LED ileri gerilimi', 'V', '2'), F('i', 'LED akımı', 'mA', '20'), F('count', 'Seri LED sayısı', 'adet', '1')],
    run: (v) => { const r = C.ledResistor({ vs: n(v.vs), vf: n(v.vf), i: n(v.i) / 1000, count: n(v.count) || 1 });
      return [['Hesaplanan', C.fmt(r.r, 'Ω')], ['Standart (E24)', C.fmt(r.nearest, 'Ω')], ['Direnç gücü', C.fmt(r.p, 'W')], ['Önerilen', r.pSuggest + ' W']]; } },
  { id: 'bolucu', t: 'Gerilim Bölücü', s: 'Vout = Vin · R2 / (R1+R2)', e: '÷',
    fields: [F('vin', 'Giriş', 'V', '12'), F('r1', 'R1 (üst)', 'Ω', '10k'), F('r2', 'R2 (alt)', 'Ω', '4k7')],
    run: (v) => { const r = C.voltageDivider({ vin: n(v.vin), r1: n(v.r1), r2: n(v.r2) });
      return [['Çıkış', C.fmt(r.vout, 'V')], ['Akım', C.fmt(r.i, 'A')], ['R1 gücü', C.fmt(r.p1, 'W')], ['R2 gücü', C.fmt(r.p2, 'W')]]; } },
  { id: 'seripar', t: 'Seri / Paralel', s: 'Direnç ve kondansatör', e: '⫴',
    fields: [F('vals', 'Değerler (virgülle)', '', '10k, 10k, 4k7'), F('type', 'Tür', '', 'R', 'select:R=Direnç,C=Kondansatör')],
    run: (v) => { const vals = v.vals.split(/[,;\s]+/).filter(Boolean).map(n); if (!vals.length || vals.some(Number.isNaN)) throw new Error('Geçersiz değer');
      const u = v.type === 'C' ? 'F' : 'Ω'; const s = C.series(vals), p = C.parallel(vals);
      return v.type === 'C' ? [['Paralel', C.fmt(s, u)], ['Seri', C.fmt(p, u)]] : [['Seri', C.fmt(s, u)], ['Paralel', C.fmt(p, u)]]; } },
  { id: '555', t: '555 Astable', s: 'Frekans ve doluluk oranı', e: '⏱',
    fields: [F('r1', 'R1', 'Ω', '1k'), F('r2', 'R2', 'Ω', '10k'), F('c', 'C', 'F', '10u')],
    run: (v) => { const r = C.ne555Astable({ r1: n(v.r1), r2: n(v.r2), c: n(v.c) });
      return [['Frekans', C.fmt(r.f, 'Hz')], ['Yüksek süre', C.fmt(r.th, 's')], ['Düşük süre', C.fmt(r.tl, 's')], ['Doluluk', r.duty.toFixed(1) + ' %']]; } },
  { id: 'rc', t: 'RC Filtre / Zaman Sabiti', s: 'Kesim frekansı, τ', e: '∿',
    fields: [F('r', 'R', 'Ω', '1k'), F('c', 'C', 'F', '100n')],
    run: (v) => { const r = C.rcFilter({ r: n(v.r), c: n(v.c) }); return [['Kesim frekansı', C.fmt(r.fc, 'Hz')], ['τ (RC)', C.fmt(r.tau, 's')], ['%99 dolma (5τ)', C.fmt(r.t99, 's')]]; } },
  { id: 'lc', t: 'LC Rezonans', s: 'f = 1 / 2π√LC', e: '⌇',
    fields: [F('l', 'L', 'H', '1m'), F('c', 'C', 'F', '1u')],
    run: (v) => [['Rezonans', C.fmt(C.lcResonance({ l: n(v.l), c: n(v.c) }).f, 'Hz')]] },
  { id: 'reg', t: 'Lineer Regülatör Isısı', s: '7805/7812/LM317 güç kaybı', e: '🌡',
    fields: [F('vin', 'Giriş', 'V', '12'), F('vout', 'Çıkış', 'V', '5'), F('i', 'Yük akımı', 'A', '0.5')],
    run: (v) => { const r = C.linearRegLoss({ vin: n(v.vin), vout: n(v.vout), i: n(v.i) });
      return [['Isı kaybı', C.fmt(r.p, 'W')], ['Verim', r.eff.toFixed(0) + ' %'], ['Soğutucu', r.needsHeatsink ? 'Gerekli ⚠️' : 'Gerekmez']]; } },
  { id: 'enerji', t: 'Kondansatör Enerjisi', s: 'Deşarj tehlikesi', e: '⚡',
    fields: [F('c', 'Kapasite', 'F', '470u'), F('v', 'Gerilim', 'V', '400')],
    run: (v) => { const j = C.capEnergy({ c: n(v.c), v: n(v.v) }).j;
      return [['Enerji', C.fmt(j, 'J')], ['Risk', j > 10 ? 'TEHLİKELİ – dirençle deşarj et' : j > 1 ? 'Dikkat' : 'Düşük']]; } },
];

function hesapList() {
  return `<p class="hint" style="margin-top:0">Değerleri önekle girebilirsin: 4k7, 100n, 2M2, 10u</p>
    ${CALCS.map((c) => li('#/hesap/' + c.id, c.t, c.s, `<span style="color:var(--green);font-size:20px">${c.e}</span>`)).join('')}`;
}

function hesapCalc(id) {
  const c = CALCS.find((x) => x.id === id);
  if (!c) return notFound();
  if (c.custom) return colorCalc();
  const saved = store.get('calc.' + id, {});
  const fld = (f) => {
    const val = saved[f.k] ?? f.def;
    if (f.type.startsWith('select:')) {
      const opts = f.type.slice(7).split(',').map((o) => o.split('='));
      return `<label class="f">${f.label}<select name="${f.k}">${opts.map(([v, l]) => `<option value="${v}" ${v === val ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
    }
    return `<label class="f">${f.label}<span class="u">${f.unit}</span><input name="${f.k}" value="${esc(val)}" inputmode="text" autocomplete="off"></label>`;
  };
  setTimeout(() => {
    const form = $('#cf');
    const go = () => {
      const v = Object.fromEntries(new FormData(form));
      store.set('calc.' + id, v);
      try {
        const rows = c.run(v);
        if (rows.some(([, val]) => String(val).includes('NaN')) || rows[0][1] === '—') throw new Error('Değerleri kontrol et');
        $('#res').className = 'result'; $('#res').innerHTML = rows.map(([l, val]) => `<div class="r"><span>${l}</span><b>${esc(val)}</b></div>`).join('');
      } catch (e) { $('#res').className = 'result err'; $('#res').textContent = e.message; }
    };
    form.addEventListener('input', go); form.addEventListener('submit', (e) => { e.preventDefault(); go(); }); go();
  });
  return `<div class="card"><h3>${c.t}</h3><p>${c.s}</p></div>
    <form id="cf" class="card">${c.fields.map(fld).join('')}<div id="res" class="result"></div></form>`;
}

function colorCalc() {
  const digits = C.COLORS.filter((x) => x.digit !== undefined);
  const mults = C.COLORS.filter((x) => x.mult !== undefined);
  const tols = C.COLORS.filter((x) => x.tol !== undefined);
  const sel = (name, list, def) => `<select name="${name}">${list.map((x) => `<option ${x.name === def ? 'selected' : ''}>${x.name}</option>`).join('')}</select>`;
  setTimeout(() => {
    const form = $('#cc');
    const draw = () => {
      const fd = Object.fromEntries(new FormData(form));
      const five = fd.bands === '5';
      $('#b3wrap').style.display = five ? '' : 'none';
      const bands = five ? [fd.b1, fd.b2, fd.b3, fd.m, fd.t] : [fd.b1, fd.b2, fd.m, fd.t];
      const hex = (nm) => C.COLORS.find((x) => x.name === nm).hex;
      const xs = five ? [70, 105, 140, 175, 250] : [80, 120, 160, 250];
      $('#rsvg').innerHTML = `<path d="M0 40h50M310 40h50" stroke="#aaa" stroke-width="4"/>
        <rect x="50" y="14" width="260" height="52" rx="22" fill="#d8c3a0" stroke="none"/>
        ${bands.map((b, i) => `<rect x="${xs[i]}" y="14" width="16" height="52" fill="${hex(b)}" stroke="none"/>`).join('')}`;
      try {
        const r = C.resistorFromColors(bands);
        $('#cres').className = 'result';
        $('#cres').innerHTML = `<div class="r"><span>Değer</span><b>${C.fmt(r.value, 'Ω')}</b></div>
          <div class="r"><span>Tolerans</span><b>±%${r.tolerance}</b></div>
          <div class="r"><span>Aralık</span><b>${C.fmt(r.min, 'Ω')} – ${C.fmt(r.max, 'Ω')}</b></div>`;
      } catch (e) { $('#cres').className = 'result err'; $('#cres').textContent = e.message; }
    };
    form.addEventListener('input', draw); draw();
    const rev = $('#rev');
    const drawRev = () => {
      try {
        const cols = C.colorsFromResistor(C.parseValue(rev.value));
        $('#revres').className = 'result';
        $('#revres').innerHTML = `<div class="r"><span>4 bant</span><b>${cols.map((x) => `<span class="swatch" style="background:${C.COLORS.find((c) => c.name === x).hex}"></span> ${x}`).join(' · ')} · Altın</b></div>`;
      } catch { $('#revres').className = 'result err'; $('#revres').textContent = 'Geçerli bir değer gir (örn. 4k7)'; }
    };
    rev.addEventListener('input', drawRev); drawRev();
  });
  return `<form id="cc" class="card">
    <svg id="rsvg" class="resistor" viewBox="0 0 360 80"></svg>
    <label class="f">Bant sayısı<select name="bands"><option value="4">4 bant</option><option value="5">5 bant</option></select></label>
    <div class="row"><label class="f">1. bant${sel('b1', digits, 'Sarı')}</label><label class="f">2. bant${sel('b2', digits, 'Mor')}</label></div>
    <label class="f" id="b3wrap">3. bant${sel('b3', digits, 'Siyah')}</label>
    <div class="row"><label class="f">Çarpan${sel('m', mults, 'Kırmızı')}</label><label class="f">Tolerans${sel('t', tols, 'Altın')}</label></div>
    <div id="cres" class="result"></div></form>
    <div class="card"><h3>Değerden renge</h3><label class="f">Direnç değeri<input id="rev" value="10k"></label><div id="revres" class="result"></div></div>`;
}

// ---- Quiz ----
function quiz() {
  const best = store.get('quiz.best', 0);
  const qs = [...QUIZ].sort(() => Math.random() - 0.5).slice(0, 10);
  let i = 0, score = 0;
  const draw = () => {
    if (i >= qs.length) {
      if (score > best) store.set('quiz.best', score);
      $('#qz').innerHTML = `<div class="card" style="text-align:center"><div class="stars">%${score * 10}</div>
        <h3>${score} / ${qs.length}</h3><p>${score >= 9 ? 'Usta seviyesi!' : score >= 6 ? 'İyi gidiyorsun.' : 'Temel Elektronik bölümüne göz at.'}</p>
        <p class="hint">En iyi skor: ${Math.max(best, score)}/10</p>
        <button class="btn primary block" id="again" style="margin-top:12px">Tekrar oyna</button></div>`;
      $('#again').onclick = () => route();
      return;
    }
    const q = qs[i];
    $('#qz').innerHTML = `<div class="progress"><div style="width:${(i / qs.length) * 100}%"></div></div>
      <p class="hint">Soru ${i + 1}/${qs.length} · Puan ${score}</p><div class="card"><h3>${esc(q.q)}</h3></div>
      ${q.a.map((a, k) => `<button class="qopt" data-k="${k}">${esc(a)}</button>`).join('')}<div id="qe"></div>`;
    $$('.qopt').forEach((b) => b.onclick = () => {
      const k = +b.dataset.k;
      $$('.qopt').forEach((x) => { x.disabled = true; if (+x.dataset.k === q.c) x.classList.add('ok'); });
      if (k === q.c) score++; else b.classList.add('no');
      $('#qe').innerHTML = `<div class="card"><p>${k === q.c ? '✅ Doğru! ' : '❌ '}${esc(q.e)}</p></div><button class="btn primary block" id="next">${i + 1 < qs.length ? 'Sonraki' : 'Sonucu gör'}</button>`;
      $('#next').onclick = () => { i++; draw(); };
    });
  };
  setTimeout(draw);
  return `<div id="qz"></div>`;
}

// ---- Arıza teşhis ----
function ariza() {
  return `<div class="card warn"><h3>⚠️ Güvenlik Uyarısı</h3>
      <p>Şebeke gerilimi öldürücüdür. İzolasyon trafosu kullan, büyük kondansatörleri dirençle deşarj et. Yapılan işlemlerin sorumluluğu kullanıcıya aittir.</p></div>
    ${li('#/tespit', 'Arıza Tespit Başlat', 'Cihaz → belirti → ölçüm → arızalı parça', '🎯')}
    ${li('#/ariza/rehber', 'Adım Adım Teşhis Rehberi', 'Güvenlikten teslime 11 adım', '🧭', badge(false))}
    ${li('#/ariza/cihaz', 'Cihaza Göre Teşhis', `${DEVICES.length} cihaz · belirti → neden → ölçüm → onarım`, '🔎')}
    ${li('#/komponent', 'Komponent Test Rehberi', 'Diyot, MOSFET, kondansatör, röle…', '🧪')}
    ${li('#/sim', 'Ölçüm Simülatörü', 'Eğitim: sanal devrede ölçüm yaparak teşhis pratiği', '📟')}
    ${paywall()}`;
}

function rehber() {
  if (!isPro()) return paywall('Adım Adım Teşhis Rehberi');
  return DIAG_STEPS.map((s, i) => `<div class="step"><span class="n">${i + 1}</span><div class="b"><b>${esc(s.t)}</b><p>${esc(s.d)}</p></div></div>`).join('');
}

function cihazList() {
  return DEVICES.map((d) => li('#/ariza/cihaz/' + d.id, d.name, `${d.faults.length} arıza · ${d.testPoints.length} test noktası`, devRef(d),
    (d.badge ? `<span class="badge rare">${d.badge}</span>` : '') + (d.free ? '<span class="badge free">ÜCRETSİZ</span>' : badge(false)))).join('');
}

function cihaz(id) {
  const d = DEVICES.find((x) => x.id === id);
  if (!d) return notFound();
  if (!d.free && !isPro()) return `<div class="card"><h3>${d.icon} ${esc(d.name)}</h3><p>Bu cihaz rehberi Pro’da.</p></div>${paywall(d.name + ' Teşhis Rehberi')}`;
  return `<div class="card"><h3>${d.icon} ${esc(d.name)}</h3>
      <h4 style="margin:10px 0 8px;color:var(--muted);font-size:13px">BLOK DİYAGRAMI</h4>
      <div class="blocks">${d.blocks.map((b) => `<span class="blk">${esc(b)}</span>`).join('<span class="arr">→</span>')}</div></div>
    <div class="section-title">Arıza senaryoları</div>
    ${d.faults.map((f, fi) => `<details class="fault"><summary>${esc(f.symptom)}</summary><div class="inner">
      <a class="btn primary small" href="#/tespit/${d.id}/${fi}">${icon('diag')} Adım adım tespit et</a>
      <h4>Olası nedenler</h4>${[...f.causes].sort((a, b) => b.p - a.p).map((c) => `<span class="chip p${c.p}">${['', 'Düşük', 'Orta', 'Yüksek'][c.p]} · ${esc(c.t)}</span>`).join('')}
      <h4>Ölçüm adımları</h4><ol>${f.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
      <h4>Onarım önerisi</h4><p>${esc(f.fix)}</p>
      <a class="btn small" style="margin-top:12px" href="#/servis/yeni?cihaz=${encodeURIComponent(d.name)}&sikayet=${encodeURIComponent(f.symptom)}">${icon('plus')} Servis kaydı aç</a>
    </div></details>`).join('')}
    <div class="section-title">Kritik test noktaları</div>
    <div class="card" style="padding:8px 12px"><table class="tp"><tr><th>Nokta</th><th>Mod</th><th>Beklenen</th></tr>
      ${d.testPoints.map((t) => `<tr><td><b>${esc(t.name)}</b><br><small style="color:var(--muted)">${esc(t.where)}</small></td><td class="mode">${esc(t.mode)}</td><td>${esc(t.expected)}</td></tr>`).join('')}
    </table></div>`;
}

// ---- Arıza tespit sihirbazı ----
const deviceOpen = (d) => d.free || isPro();

// ---- Ölçüm yöntemi ve onarım prosedürü kartları ----
const PWR = {
  off: ['pwr-off', '⏻ ENERJİSİZ ölç', 'Fişi / bataryayı çıkar, kondansatörleri boşalt'],
  on: ['pwr-on', '⚡ ENERJİ VERİLİ ölç', 'Cihaz çalışırken ölçülür'],
  hv: ['pwr-hv', '☠ ŞEBEKE GERİLİMİ', 'Ölümcül gerilim: izolasyon trafosu, tek el kuralı'],
};
const pwrBadge = (k) => (PWR[k] ? `<span class="pwr ${PWR[k][0]}" title="${PWR[k][2]}">${PWR[k][1]}</span>` : '');
function methodCard(id) {
  const m = METHODS[id];
  if (!m) return '';
  const row = (k, v, cls = '') => (v && v !== '—' ? `<div class="mrow2 ${cls}"><span>${k}</span><b>${esc(v)}</b></div>` : '');
  return `<div class="method">
    <div class="mhead"><b>${esc(m.t)}</b>${pwrBadge(m.pwr)}</div>
    ${m.safe ? `<div class="danger-box">☠ ${esc(m.safe)}</div>` : ''}
    ${sceneSvg(id)}
    <div class="mrows">${row('Alet', m.tool)}${row('Kademe / ayar', m.dial)}${row('Kırmızı prob', m.red, 'probe-r')}${row('Siyah prob', m.black, 'probe-b')}</div>
    <h4>Adım adım</h4><ol class="steps">${m.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
    ${m.waves ? `<h4>Ekranda göreceğin</h4><div class="waves">${m.waves.map(waveSvg).join('')}</div>` : ''}
    <h4>Okuduğun değer ne demek?</h4><div class="readtbl">${m.read.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>
    ${m.err?.length ? `<h4>Sık yapılan hatalar</h4><ul class="errs">${m.err.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
  </div>`;
}
function procCard(id) {
  const p = PROCS[id];
  if (!p) return '';
  const ul = (arr, cls = '') => `<ul class="${cls}">${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  return `<div class="method proc">
    <div class="mhead"><b>${esc(p.t)}</b></div>
    <h4>Gereken alet</h4>${ul(p.tools, 'tools')}
    <h4>Onarım adımları</h4><div class="psteps">${p.steps.map((x, i) => `<label class="check"><input type="checkbox"> <span>${i + 1}. ${esc(x)}</span></label>`).join('')}</div>
    ${p.choose.length ? `<h4>Yedek parçayı doğru seç</h4>${ul(p.choose)}` : ''}
    <h4>Onarım sonrası kontrol</h4>${ul(p.verify, 'verify')}
    ${p.why.length ? `<h4>Kök neden: neden bozuldu?</h4>${ul(p.why, 'why')}` : ''}
  </div>`;
}

function tespitDevices() {
  return `<div class="card warn"><p>Şebeke gerilimiyle çalışırken izolasyon trafosu kullan. Enerjisiz ölçümlerden önce kondansatörleri deşarj et.</p></div>
    <div class="section-title" style="color:var(--cyan)">1 · Kartı / cihazı seç</div>
    <p class="hint" style="margin-top:-4px">Kartınız listede yoksa <b>Genel Elektronik Kart</b>’ı seçin: her tür kartta çalışan evrensel yöntem.</p>
    ${DEVICES.map((d) => li('#/tespit/' + d.id, d.name, `${d.faults.length} belirti`, devRef(d),
      (d.badge ? `<span class="badge rare">${d.badge}</span>` : '') + (deviceOpen(d) ? '' : badge(false)))).join('')}`;
}

function tespitSymptoms(id) {
  const d = DEVICES.find((x) => x.id === id);
  if (!d) return notFound();
  if (!deviceOpen(d)) return paywall(d.name + ' Arıza Tespiti');
  return `<div class="section-title" style="color:var(--cyan)">2 · Belirtiyi seç</div>
    ${d.faults.map((f, i) => li(`#/tespit/${d.id}/${i}`, esc(f.symptom), TREES[d.id + ':' + i] ? 'Ölçüme dayalı tespit' : 'Kontrol listesi', 'B' + (i + 1))).join('')}`;
}

function tespit(id, fiStr) {
  const d = DEVICES.find((x) => x.id === id);
  const f = d?.faults[+fiStr];
  if (!f) return notFound();
  if (!deviceOpen(d)) return paywall(d.name + ' Arıza Tespiti');
  const tree = TREES[d.id + ':' + fiStr];
  const head = `<div class="card"><small class="hint">${d.icon} ${esc(d.name)}</small><h3>${esc(f.symptom)}</h3></div>`;
  const servisLink = (diag, part) => `#/servis/yeni?cihaz=${encodeURIComponent(d.name)}&sikayet=${encodeURIComponent(f.symptom)}&tespit=${encodeURIComponent(diag)}&parca=${encodeURIComponent(part || '')}`;

  if (!tree) {
    // Ağaç yoksa: etkileşimli kontrol listesi
    setTimeout(() => {
      const upd = () => { const n = $$('#chk input:checked').length; $('#chkn').textContent = `${n}/${f.steps.length} adım tamamlandı`; };
      $$('#chk input').forEach((c) => c.onchange = upd); upd();
    });
    return `${head}<div class="section-title" style="color:var(--cyan)">Kontrol listesi</div>
      <div class="card" id="chk">${f.steps.map((s, i) => `<label class="check"><input type="checkbox"> <span>${i + 1}. ${esc(s)}</span></label>`).join('')}
      <p class="hint" id="chkn"></p></div>
      <div class="section-title">Olası nedenler (olasılık sırasıyla)</div>
      <div class="card">${[...f.causes].sort((a, b) => b.p - a.p).map((c) => `<span class="chip p${c.p}">${['', 'Düşük', 'Orta', 'Yüksek'][c.p]} · ${esc(c.t)}</span>`).join('')}
      <h4 style="margin:14px 0 4px;color:var(--cyan)">Onarım önerisi</h4><p>${esc(f.fix)}</p></div>
      <a class="btn primary block" href="${servisLink(f.fix, '')}">${icon('plus')} Servis kaydı aç</a>`;
  }

  const path = []; // {id, ans}
  setTimeout(() => {
    const box = $('#wiz');
    const draw = () => {
      const cur = path.length ? tree[path[path.length - 1].next] : tree[tree.start];
      const logHtml = path.length ? `<div class="section-title" style="color:var(--muted)">Ölçüm kaydı</div><div class="card mlog">${path.map((p, i) => {
        const n = tree[p.id];
        return `<div class="mrow"><span class="n">${i + 1}</span><span><b>${esc(n.q)}</b><small>${esc(n.mode || '')} · ${esc(n.where || '')}</small></span><span class="ans">${esc(p.ans)}</span></div>`;
      }).join('')}</div>` : '';
      if (cur.r) {
        const log = path.map((p) => `${tree[p.id].q}: ${p.ans}`).join('\n');
        const diag = `${cur.r}\n\nÖlçümler:\n${log}`;
        box.innerHTML = clean(`<div class="card verdict"><small>TESPİT</small><h3>${esc(cur.r)}</h3>
            <h4>Onarım</h4><p>${esc(cur.fix)}</p>${cur.part && cur.part !== '—' ? `<h4>Değişecek parça</h4><p>${esc(cur.part)}</p>` : ''}</div>
          ${procFor(cur) ? `<details class="how proc-d" open><summary>🛠 Onarım prosedürü <small>${esc(PROCS[procFor(cur)].t)}</small></summary>${procCard(procFor(cur))}</details>` : ''}
          <div class="row"><button class="btn" id="undo">← Son adımı geri al</button><a class="btn primary" id="tosrv" href="${servisLink(diag, cur.part === '—' ? '' : cur.part)}">${icon('plus')} Servis kaydı</a></div>
          ${logHtml}<button class="btn block" id="reset" style="margin-top:12px">Baştan başla</button>`);
      } else {
        const step = path.length + 1;
        const mid = methodFor(cur, d.id), meth = METHODS[mid];
        const curId = path.length ? path[path.length - 1].next : tree.start;
        const tip = cur.tip || NODE_TIPS[`${d.id}:${fiStr}/${curId}`];
        const pk = meth ? (HV_DEVICES.has(d.id) && meth.pwr === 'on' && mid.startsWith('dcv') ? 'hv' : meth.pwr) : null;
        box.innerHTML = clean(`<div class="card mstep"><div class="mtop"><small>ADIM ${step}</small>${pwrBadge(pk)}</div><h3>${esc(cur.q)}</h3>
            <div class="mgrid">${cur.where ? `<span>Nerede</span><b>${esc(cur.where)}</b>` : ''}${cur.mode ? `<span>Mod</span><b class="mode">${esc(cur.mode)}</b>` : ''}${cur.expect ? `<span>Beklenen</span><b>${esc(cur.expect)}</b>` : ''}</div>
            ${tip ? `<p class="tip">👷 <b>Usta notu:</b> ${esc(tip)}</p>` : ''}
            ${meth ? `<details class="how" id="how"${store.get('howOpen', true) ? ' open' : ''}><summary>🔧 Nasıl ölçerim? <small>${esc(meth.t)}</small></summary>${methodCard(mid)}</details>` : ''}</div>
          <p class="hint" style="margin:4px 0 8px">Ölçüm sonucun:</p>
          ${cur.a.map(([label], i) => `<button class="qopt ansb" data-i="${i}">${esc(label)}</button>`).join('')}
          ${path.length ? '<button class="btn small" id="undo" style="margin-top:6px">← Geri</button>' : ''}${logHtml}`);
        const how = $('#how'); if (how) how.ontoggle = () => store.set('howOpen', how.open);
        $$('.ansb').forEach((b) => b.onclick = () => {
          const [label, next] = cur.a[+b.dataset.i];
          path.push({ id: path.length ? path[path.length - 1].next : tree.start, ans: label, next });
          draw(); window.scrollTo(0, 0);
        });
      }
      const u = $('#undo'); if (u) u.onclick = () => { path.pop(); draw(); };
      const r = $('#reset'); if (r) r.onclick = () => { path.length = 0; draw(); };
    };
    draw();
  });
  return `${head}<div id="wiz"></div>`;
}

// ---- Hata kodu çözücü ----
function codeLink(go) { const [dev, fi] = go.split(':'); return `#/tespit/${dev}/${fi}`; }
function kod() {
  setTimeout(() => {
    const inp = $('#kq');
    const draw = () => {
      const q = inp.value.replace(/\D/g, '');
      const list = q ? SCOOTER_CODES.filter((x) => String(x.c).startsWith(q)) : SCOOTER_CODES;
      $('#kl').innerHTML = list.length ? list.map((x) => li(codeLink(x.go), `Hata ${x.c}`, esc(x.t), `<span class="code">${x.c}</span>`, '<span class="badge free">Tespit et</span>')).join('')
        : '<div class="empty">Bu kod listede yok. Genel Elektronik Kart tespitini kullanın.</div>';
    };
    inp.oninput = draw; draw();
  });
  return `<div class="card"><h3>E-Scooter Hata Kodları</h3><p>Göstergedeki kodu yaz; kodun anlamını gör ve tek dokunuşla adım adım tespite geç.</p>
      <p class="hint">Xiaomi ve Segway-Ninebot ailesinde yaygın kullanılan kodlar (üretici kılavuzları). Kodlar modele ve yazılım sürümüne göre değişebilir; modelinizin kılavuzuyla doğrulayın.</p></div>
    <div class="search">${icon('search')}<input id="kq" inputmode="numeric" placeholder="Hata kodu (örn. 18)" autocomplete="off"></div><div id="kl"></div>`;
}

// ---- Ölçüm simülatörü (eğitim) ----
function oyunList() {
  const best = store.get('game.best', {});
  return `<div class="card"><h3>📟 Ölçüm Simülatörü</h3><p>Eğitim amaçlı sanal devre. Multimetre modunu seç, test noktalarını ve parçaları ölç, arızalı parçayı tespit et. Gerilim enerjili, direnç/diyot/ESR enerjisiz ölçülür. Amaç: en az ölçümle doğru teşhis.</p></div>
    ${G.LEVELS.map((L) => {
      const open = L.free || isPro();
      return `<a class="list-item lvl" href="#/sim/${L.n}"><span class="num">${L.n}</span><span class="body"><b>${esc(L.title)}</b>
        <small>${best[L.n] ? '✓ Tamamlandı · verimlilik %' + best[L.n] : esc(L.story.slice(0, 60)) + '…'}</small></span>${open ? '' : badge(false)}<span class="chev">${icon('chev')}</span></a>`;
    }).join('')}
    ${isPro() ? '' : paywall('Tüm simülatör senaryoları')}`;
}

function oyun(nStr) {
  const L = G.LEVELS.find((x) => x.n === +nStr);
  if (!L) return notFound();
  if (!L.free && !isPro()) return paywall(`Senaryo ${L.n}: ${L.title}`);
  const game = G.newGame(L.n);
  let mode = 'DCV';
  const last = {};
  const parts = G.getParts(), tps = G.getTps();
  const tpBtn = (t) => `<button class="tpb" data-t="${t.id}">${t.id} · ${esc(t.label)}<span class="read" data-r="${t.id}"></span></button>`;
  const chain = () => {
    let h = tps.filter((t) => t.after === -1).map(tpBtn).join('');
    parts.forEach((p, i) => {
      h += `<button class="part" data-t="${p.id}" data-p="${p.id}"><span class="sym">${p.sym}</span><span class="body"><b>${esc(p.label)}</b>
        <small class="read" data-r="${p.id}" style="color:var(--muted);font-family:ui-monospace,monospace"></small></span></button>`;
      h += tps.filter((t) => t.after === i).map(tpBtn).join('');
    });
    return h;
  };
  setTimeout(() => {
    const lcd = $('#lcd');
    const setMode = (m) => {
      mode = m; $$('.modes button').forEach((b) => b.classList.toggle('on', b.dataset.m === m));
      $('#pwr').textContent = G.V_MODES.includes(m) ? '🔌 Cihaz ENERJİLİ · test noktalarına (TP) dokun' : '⛔ Fiş ÇEKİLDİ · parçalara dokun';
    };
    $$('.modes button').forEach((b) => b.onclick = () => setMode(b.dataset.m));
    setMode('DCV');
    $$('[data-t]').forEach((el) => el.onclick = () => {
      const r = G.measure(game, mode, el.dataset.t);
      if (!r.ok) { toast(r.msg); return; }
      lcd.innerHTML = `${esc(r.reading)}<small>${mode} · ${el.dataset.t}</small>`;
      last[el.dataset.t] = last[el.dataset.t] || {}; last[el.dataset.t][mode] = r.reading;
      const span = $(`[data-r="${el.dataset.t}"]`);
      span.textContent = Object.entries(last[el.dataset.t]).map(([m, v]) => `${m}: ${v}`).join(' | ');
      $('#score').textContent = game.score;
    });
    $$('[data-g]').forEach((b) => b.onclick = () => {
      const r = G.guess(game, b.dataset.g);
      $('#score').textContent = game.score;
      if (!r.correct) { b.classList.add('danger'); b.disabled = true; toast('Yanlış teşhis'); $('#ghint').innerHTML = `<div class="card warn"><p>${esc(r.hint)}</p></div>`; return; }
      const best = store.get('game.best', {}); if (!best[L.n] || r.score > best[L.n]) { best[L.n] = r.score; store.set('game.best', best); }
      const next = G.LEVELS.find((x) => x.n === L.n + 1);
      $('#gamebox').innerHTML = `<div class="card verdict"><small>TESPİT DOĞRU</small><h3>Arızalı parça: ${esc(L.fault)}</h3>
        <p class="hint">${game.measured.size} ölçüm · ${game.wrong.length} yanlış teşhis · verimlilik %${r.score}</p><p style="margin-top:8px">${esc(r.explain)}</p>
        <div class="row" style="margin-top:14px"><a class="btn" href="#/sim">Senaryolar</a>${next ? `<a class="btn primary" href="#/sim/${next.n}">Sonraki senaryo</a>` : ''}</div></div>`;
      window.scrollTo(0, 0);
    });
  });
  return `<div id="gamebox">
    <div class="card"><h3>Senaryo ${L.n}: ${esc(L.title)}</h3><p>${esc(L.story)}</p><p class="hint">Verimlilik: %<b id="score" style="color:var(--gold)">100</b></p></div>
    <div class="meter"><div class="lcd" id="lcd">– – – –<small>Mod seç ve ölç</small></div>
      <div class="modes">${G.MODES.map((m) => `<button data-m="${m}">${m}</button>`).join('')}</div><div class="pwr" id="pwr"></div></div>
    <div class="chain">${chain()}</div>
    <div class="section-title" style="color:var(--orange)">Tespitin: arızalı parça hangisi?</div>
    <div class="row">${parts.map((p) => `<button class="btn small" data-g="${p.id}">${p.id}</button>`).join('')}</div>
    <div id="ghint" style="margin-top:12px"></div></div>`;
}

// ---- Servis defteri ----
const jobs = () => store.get('jobs', []);
const saveJobs = (j) => store.set('jobs', j);
const shop = () => store.get('shop', {});
const stLabel = (id) => STATUSES.find((s) => s.id === id)?.label ?? id;
let jobFilter = 'aktif';

function servis() {
  const all = jobs().sort((a, b) => b.no - a.no);
  const s = jobStats(all);
  const flt = { aktif: (j) => j.status !== 'teslim', ...Object.fromEntries(STATUSES.map((x) => [x.id, (j) => j.status === x.id])), tumu: () => true };
  setTimeout(() => {
    const draw = () => {
      const q = norm($('#sq').value);
      const list = all.filter(flt[jobFilter]).filter((j) => !q || norm([j.customer, j.device, j.phone, j.complaint, '#' + j.no].join(' ')).includes(q));
      $('#jl').innerHTML = list.length ? list.map((j) => `<a class="list-item" href="#/servis/${j.no}"><span class="body">
        <b>#${j.no} · ${esc(j.customer || 'İsimsiz')}</b><small>${esc(j.device || '')} — ${esc(j.complaint || '')}</small></span>
        <span class="status st-${j.status}">${stLabel(j.status)}</span></a>`).join('')
        : `<div class="empty">${all.length ? 'Bu filtrede kayıt yok' : 'Henüz servis kaydı yok.<br>İlk cihazını kaydet!'}</div>`;
    };
    $$('.filters button').forEach((b) => b.onclick = () => { jobFilter = b.dataset.f; $$('.filters button').forEach((x) => x.classList.toggle('on', x === b)); draw(); });
    $('#sq').oninput = draw; draw();
    $('#csv').onclick = () => {
      if (!isPro()) { toast('Excel dışa aktarma Pro özelliği'); location.hash = '#/pro'; return; }
      const csv = toCSV(all.map((j) => ({ ...j, status: stLabel(j.status) })), [
        { key: 'no', label: 'No' }, { key: 'date', label: 'Tarih' }, { key: 'customer', label: 'Müşteri' }, { key: 'phone', label: 'Telefon' },
        { key: 'device', label: 'Cihaz' }, { key: 'complaint', label: 'Şikayet' }, { key: 'diagnosis', label: 'Tespit' }, { key: 'parts', label: 'Parçalar' },
        { key: 'price', label: 'Ücret' }, { key: 'status', label: 'Durum' }]);
      download(`servis-kayitlari-${new Date().toISOString().slice(0, 10)}.csv`, csv, 'text/csv');
    };
  });
  return `<div class="stats"><div class="stat"><b>${s.open}</b><small>Açık iş</small></div><div class="stat"><b>${s.ready}</b><small>Teslime hazır</small></div>
      <div class="stat"><b style="font-size:17px">${formatTL(s.monthRevenue)}</b><small>Bu ay ciro</small></div></div>
    <div class="row" style="margin-bottom:12px"><a class="btn primary" href="#/servis/yeni">${icon('plus')} Yeni kayıt</a><button class="btn" id="csv">Excel (CSV)</button></div>
    <div class="search">${icon('search')}<input id="sq" placeholder="Müşteri, cihaz, telefon, #no ara"></div>
    <div class="filters">${[['aktif', 'Aktif'], ...STATUSES.map((x) => [x.id, x.label]), ['tumu', 'Tümü']].map(([id, l]) => `<button data-f="${id}" class="${id === jobFilter ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div id="jl"></div>
    ${!isPro() ? `<p class="hint">Ücretsiz sürümde ${FREE_JOB_LIMIT} kayıt. Kullanılan: ${all.length}/${FREE_JOB_LIMIT}</p>` : ''}`;
}

function servisForm(noStr, params) {
  const all = jobs();
  const isNew = noStr === 'yeni';
  if (isNew && !isPro() && all.length >= FREE_JOB_LIMIT) return `<div class="card"><h3>Kayıt sınırı doldu</h3><p>Ücretsiz sürümde ${FREE_JOB_LIMIT} servis kaydı tutabilirsin.</p></div>${paywall('Sınırsız Servis Defteri')}`;
  const j = isNew
    ? { no: all.reduce((m, x) => Math.max(m, x.no), 0) + 1, date: new Date().toISOString().slice(0, 10), status: 'bekliyor', device: params.get('cihaz') || '', complaint: params.get('sikayet') || '', diagnosis: params.get('tespit') || '', parts: params.get('parca') || '' }
    : all.find((x) => x.no === +noStr);
  if (!j) return notFound();
  const f = (k, label, type = 'text', extra = '') => `<label class="f">${label}<input name="${k}" type="${type}" value="${esc(j[k] ?? '')}" ${extra}></label>`;
  const ta = (k, label) => `<label class="f">${label}<textarea name="${k}" rows="2">${esc(j[k] ?? '')}</textarea></label>`;
  setTimeout(() => {
    const form = $('#jf');
    form.onsubmit = (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      if (!data.customer.trim()) { toast('Müşteri adı gerekli'); return; }
      const list = jobs();
      const rec = { ...j, ...data, no: j.no, price: data.price === '' ? '' : Number(data.price) };
      if (rec.status === 'teslim' && !rec.deliveredAt) rec.deliveredAt = new Date().toISOString().slice(0, 10);
      const idx = list.findIndex((x) => x.no === j.no);
      if (idx >= 0) list[idx] = rec; else list.push(rec);
      saveJobs(list); toast('Kaydedildi'); location.hash = '#/servis/' + rec.no;
    };
    const del = $('#del');
    if (del) del.onclick = async () => { if (await ask(`#${j.no} numaralı kayıt silinsin mi?`, 'Sil')) { saveJobs(jobs().filter((x) => x.no !== j.no)); toast('Silindi'); location.hash = '#/servis'; } };
    const wa = $('#wa');
    if (wa) wa.onclick = (e) => { if (!j.phone) { e.preventDefault(); toast('Müşteri telefonu yok'); } };
    const pr = $('#print'); if (pr) pr.onclick = () => (IS_ANDROID_APP ? nativeShare('Servis fişi', { text: receiptText(j, sh) }).catch(() => toast('Paylaşılamadı')) : window.print());
  });
  const sh = shop();
  return `${!isNew ? `<div class="card print-only"><h3>${esc(sh.name || 'Servis Fişi')}</h3><p>${esc(sh.phone || '')} ${esc(sh.address || '')}</p>
      <div class="result"><div class="r"><span>Servis no</span><b>#${j.no}</b></div><div class="r"><span>Tarih</span><b>${esc(j.date)}</b></div>
      <div class="r"><span>Durum</span><b>${stLabel(j.status)}</b></div>${j.price !== '' && j.price !== undefined ? `<div class="r"><span>Ücret</span><b>${formatTL(j.price)}</b></div>` : ''}</div></div>
    <div class="row no-print" style="margin-bottom:12px"><a class="btn" id="wa" style="color:#4ade80" target="_blank" rel="noopener" href="${esc(waLink(j.phone || '', readyMessage(j, sh)))}">${icon('wa')} Hazır mesajı</a><button class="btn" id="print">${icon('print')} ${IS_ANDROID_APP ? 'Fişi paylaş' : 'Fiş yazdır'}</button></div>` : ''}
    <form id="jf" class="card no-print">
      <div class="row">${f('no', 'Servis no', 'number', 'readonly')}${f('date', 'Tarih', 'date')}</div>
      ${f('customer', 'Müşteri adı *', 'text', 'required')}${f('phone', 'Telefon', 'tel', 'placeholder="05xx xxx xx xx"')}
      ${f('device', 'Cihaz (marka / model)')}${ta('complaint', 'Müşteri şikayeti')}${ta('diagnosis', 'Tespit / yapılan işlem')}${ta('parts', 'Kullanılan parçalar')}
      <div class="row">${f('price', 'Ücret (₺)', 'number', 'min="0" step="any"')}
        <label class="f">Durum<select name="status">${STATUSES.map((s) => `<option value="${s.id}" ${s.id === j.status ? 'selected' : ''}>${s.label}</option>`).join('')}</select></label></div>
      ${f('warranty', 'Garanti (gün)', 'number', 'min="0" placeholder="90"')}
      <button class="btn primary block" type="submit">Kaydet</button>
      ${!isNew ? '<button class="btn danger block" type="button" id="del" style="margin-top:10px">Kaydı sil</button>' : ''}
    </form>`;
}

function receiptText(j, sh) {
  return [sh.name || 'Servis Fişi', [sh.phone, sh.address].filter(Boolean).join(' · '), '',
    `Servis no: #${j.no}`, `Tarih: ${j.date || ''}`, `Müşteri: ${j.customer || ''}`, j.device ? `Cihaz: ${j.device}` : '',
    j.complaint ? `Şikayet: ${j.complaint}` : '', j.diagnosis ? `Yapılan işlem: ${j.diagnosis}` : '',
    `Durum: ${stLabel(j.status)}`, j.price !== '' && j.price !== undefined ? `Ücret: ${formatTL(j.price)}` : '',
    j.warranty ? `Garanti: ${j.warranty} gün` : ''].filter((x, i) => x || i === 2).join('\n');
}

function download(name, content, type) {
  if (IS_ANDROID_APP) { nativeShare(name, { file: name, content }).catch(() => toast('Dosya paylaşılamadı')); return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ---- Ayarlar ----
function ayarlar() {
  const sh = shop();
  setTimeout(() => {
    $('#shopf').oninput = () => store.set('shop', Object.fromEntries(new FormData($('#shopf'))));
    $('#exp').onclick = () => {
      const data = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('du.')) data[k] = localStorage.getItem(k); }
      download(`faulttrace-yedek-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 1), 'application/json');
    };
    $('#imp').onchange = async (e) => {
      try {
        const data = JSON.parse(await e.target.files[0].text());
        Object.entries(data).forEach(([k, v]) => { if (k.startsWith('du.')) localStorage.setItem(k, v); });
        toast('Yedek geri yüklendi'); route();
      } catch { toast('Geçersiz yedek dosyası'); }
    };
    const ins = $('#install'); if (ins) ins.onclick = installApp;
    bindNotes();
    const upd = $('#upd'); if (upd) upd.onclick = async () => {
      if (IS_PLAY) return toast('Güncellemeler Google Play üzerinden gelir');
      if (IS_APP) return checkAppUpdate(true);
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) { await reg.update(); toast('Güncelleme denetlendi'); setTimeout(() => location.reload(), 800); } else location.reload();
    };
    const off = $('#prooff'); if (off) off.onclick = () => { store.set('pro', false); toast('Pro kapatıldı'); route(); };
  });
  return `${installCard()}${TEST_MODE ? notesCard() : ''}<div class="card"><div class="switch"><div><h3>${isPro() ? '👑 Pro etkin' : 'Ücretsiz sürüm'}</h3><p>${isPro() ? 'Tüm özellikler açık.' : 'Pro ile tüm cihazlar ve sınırsız servis defteri.'}</p></div>
      ${isPro() ? (BILLING_DEMO ? '<button class="btn small" id="prooff">Kapat (test)</button>' : '') : '<a class="btn gold small" href="#/pro">Pro</a>'}</div></div>
    <form id="shopf" class="card"><h3>Atölye bilgileri</h3><p class="hint">Servis fişinde ve WhatsApp mesajında kullanılır.</p>
      <label class="f">Atölye adı<input name="name" value="${esc(sh.name || '')}" placeholder="Örn. Usta Elektronik"></label>
      <label class="f">Telefon<input name="phone" value="${esc(sh.phone || '')}"></label>
      <label class="f">Adres<input name="address" value="${esc(sh.address || '')}"></label></form>
    <div class="card"><h3>Yedekleme</h3><p class="hint">Tüm veriler sadece bu cihazda saklanır. Telefon değiştirmeden önce yedek al.</p>
      <div class="row" style="margin-top:10px"><button class="btn" id="exp">Yedek al</button><label class="btn">Geri yükle<input id="imp" type="file" accept=".json" hidden></label></div></div>
    <div class="card"><h3>Hakkında</h3><p>FaultTrace v${APP_VERSION}${APP_BUILD ? ` (derleme ${APP_BUILD})` : ''} · İnternetsiz çalışır. <button class="btn small" id="upd" style="margin-top:8px">Güncellemeleri denetle</button><br> Bilgiler eğitim amaçlıdır; şebeke gerilimiyle çalışırken tüm güvenlik önlemlerini al.<br><a href="https://robo-care2025.github.io/Ecu-Yaz-l-m-At-lyesi/faulttrace/gizlilik.html" target="_blank" rel="noopener">Gizlilik politikası</a></p></div>`;
}

function proPage() { return isPro() ? '<div class="card"><h3>👑 Pro zaten etkin</h3><p>Teşekkürler!</p></div>' : paywall('FaultTrace Pro'); }

// ---- Kurulum (PWA) ----
let installEvt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; if (location.hash.includes('ayarlar') || !location.hash || location.hash === '#/') route(); });
window.addEventListener('appinstalled', () => { installEvt = null; toast('FaultTrace yüklendi ✓'); });
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
async function installApp() {
  if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null; route(); return; }
  toast(isIOS() ? 'Safari: Paylaş ⬆️ → Ana Ekrana Ekle' : 'Tarayıcı menüsü ⋮ → Uygulamayı yükle / Ana ekrana ekle');
}
async function checkAppUpdate(manual) {
  try {
    const r = await fetch(RELEASES_API, { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    const rel = await r.json();
    const build = Number((rel.tag_name || '').split('-b')[1]) || 0;
    if (build > APP_BUILD) {
      if (await ask(`Yeni sürüm var (derleme ${build}). İndirme sayfası açılsın mı? Verilerin silinmez.`, 'İndir')) location.href = rel.html_url;
    } else if (manual) toast('En güncel sürümü kullanıyorsun ✓');
  } catch { if (manual) toast('İnternet yok, denetlenemedi'); }
}

function installCard() {
  if (IS_APP || isStandalone()) return '';
  const how = isIOS()
    ? '<b>iPhone / iPad:</b> Safari’de aç → alttaki <b>Paylaş ⬆️</b> → <b>Ana Ekrana Ekle</b>.'
    : '<b>Android:</b> Chrome menüsü <b>⋮</b> → <b>Uygulamayı yükle</b> (veya Ana ekrana ekle).<br><b>Bilgisayar:</b> Chrome / Edge adres çubuğundaki <b>yükle ⊕</b> simgesi.';
  return `<div class="card install"><h3>📲 Uygulamayı yükle</h3><p>Ana ekrandan açılır, internetsiz çalışır.</p><p class="hint" style="margin-top:8px">${how}</p>
    ${installEvt ? '<button class="btn primary block" id="install" style="margin-top:10px">Şimdi yükle</button>' : ''}</div>`;
}

// ---- Test dönemi: eksik bildirimi ----
const notes = () => store.get('notes', []);
function addNote(text) {
  const list = notes();
  list.push({ at: new Date().toLocaleString('tr-TR'), screen: $('#title').textContent, path: location.hash || '#/', text: text.trim() });
  store.set('notes', list);
}
function notesText() {
  return `FaultTrace v${APP_VERSION} – eksik listesi (${notes().length})\n\n` + notes().map((x, i) => `${i + 1}. [${x.screen}] ${x.text}\n   (${x.path} · ${x.at})`).join('\n');
}
function notesCard() {
  const list = notes();
  return `<div class="card"><h3>📝 Eksik notlarım (${list.length})</h3>
    <p class="hint">Her ekranda sağ alttaki ✎ butonuyla not al. Bitince “Tümünü kopyala” deyip sohbete yapıştır.</p>
    ${list.length ? `<ol class="notes">${list.map((x, i) => `<li><b>${esc(x.screen)}</b> — ${esc(x.text)} <button class="linkbtn" data-del="${i}">sil</button></li>`).join('')}</ol>
    <div class="row"><button class="btn primary" id="ncopy">Tümünü kopyala</button><a class="btn" id="nwa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(notesText())}">WhatsApp</a></div>
    <button class="btn danger block" id="nclear" style="margin-top:10px">Notları temizle</button>` : '<p class="hint">Henüz not yok.</p>'}</div>`;
}
function bindNotes() {
  $$('[data-del]').forEach((b) => b.onclick = () => { const l = notes(); l.splice(+b.dataset.del, 1); store.set('notes', l); route(); });
  const c = $('#ncopy');
  if (c) c.onclick = async () => {
    try { await navigator.clipboard.writeText(notesText()); toast('Kopyalandı — sohbete yapıştır'); }
    catch {
      const t = document.createElement('textarea'); t.value = notesText(); document.body.appendChild(t); t.select();
      document.execCommand('copy'); document.body.removeChild(t); toast('Kopyalandı');
    }
  };
  const cl = $('#nclear'); if (cl) cl.onclick = async () => { if (await ask('Tüm notlar silinsin mi?', 'Sil')) { store.set('notes', []); route(); } };
}
function noteDialog() {
  const d = document.createElement('div');
  d.className = 'modal'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
  d.innerHTML = `<div class="modal-box"><p style="margin-bottom:6px">Eksik / hata bildir</p><small class="hint">Ekran: ${esc($('#title').textContent)}</small>
    <textarea id="ntext" rows="4" placeholder="Ne eksik, ne yanlış, ne olmalı?"></textarea>
    <div class="row" style="margin-top:12px"><button class="btn" data-a="0">Vazgeç</button><button class="btn primary" data-a="1">Kaydet</button></div></div>`;
  d.addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]');
    if (!a && e.target !== d) return;
    if (a?.dataset.a === '1') {
      const t = $('#ntext', d).value;
      if (!t.trim()) { toast('Not boş'); return; }
      addNote(t); toast(`Not kaydedildi (${notes().length})`);
    }
    document.body.removeChild(d);
  });
  document.body.appendChild(d); $('#ntext', d).focus();
}
if (TEST_MODE) {
  const fb = document.createElement('button');
  fb.id = 'fb'; fb.className = 'fab'; fb.setAttribute('aria-label', 'Eksik bildir'); fb.textContent = '✎';
  fb.onclick = noteDialog; document.body.appendChild(fb);
}

// ---- Global arama ----
function ara() {
  setTimeout(() => {
    const inp = $('#aq'); inp.focus();
    const draw = () => {
      const q = inp.value.trim(); const nq = norm(q);
      if (nq.length < 2) { $('#ar').innerHTML = '<div class="empty">En az 2 harf yaz: belirti, parça, terim…</div>'; return; }
      const res = [];
      for (const d of DEVICES) {
        if (norm(d.name).includes(nq)) res.push(['#/ariza/cihaz/' + d.id, d.name, 'Cihaz', d.icon]);
        for (const f of d.faults) if (norm(f.symptom + ' ' + f.causes.map((c) => c.t).join(' ')).includes(nq)) res.push(['#/ariza/cihaz/' + d.id, f.symptom, d.name + ' arızası', '🔎']);
      }
      for (const x of SCOOTER_CODES) if (nq.includes(String(x.c)) || norm(x.t).includes(nq)) res.push([codeLink(x.go), `Hata ${x.c}: ${x.t}`, 'E-scooter hata kodu', '⚠️']);
      for (const c of CALCS) if (norm(c.t + ' ' + c.s).includes(nq)) res.push(['#/hesap/' + c.id, c.t, 'Hesaplama', '🧮']);
      for (const l of SCHOOL) if (norm(l.t + ' ' + l.sub).includes(nq)) res.push(['#/okul/' + l.id, l.t, 'Ölçüm Okulu', l.icon]);
      for (const c of COMPONENT_TESTS) if (norm(c.name).includes(nq)) res.push(['#/komponent', c.name + ' nasıl ölçülür', 'Komponent testi', '🧪']);
      for (const [t, d] of GLOSSARY) if (norm(t).includes(nq)) res.push(['#/sozluk', t, d.slice(0, 60), '📖']);
      for (const j of jobs()) if (norm([j.customer, j.device, j.phone, '#' + j.no].join(' ')).includes(nq)) res.push(['#/servis/' + j.no, `#${j.no} ${j.customer}`, 'Servis kaydı', '🛠']);
      $('#ar').innerHTML = res.length ? res.slice(0, 40).map(([h, t, s, e]) => li(h, highlight(t, q), esc(s), e)).join('') : '<div class="empty">Sonuç bulunamadı</div>';
    };
    inp.oninput = draw; draw();
  });
  return `<div class="search">${icon('search')}<input id="aq" placeholder="Belirti, parça, terim, müşteri…" autocomplete="off"></div><div id="ar"></div>`;
}

// ---- Ölçüm Okulu ----
function okulList() {
  return `<div class="card"><h3>🎓 Ölçüm Okulu</h3><p>Hiç ölçü aleti kullanmadıysan buradan başla. Her ders, tespit adımlarında kullanacağın ölçümü sıfırdan anlatır.</p></div>
    ${SCHOOL.map((l, i) => li('#/okul/' + l.id, esc(l.t), esc(l.sub), String(i + 1))).join('')}`;
}
function okulDers(id) {
  const i = SCHOOL.findIndex((x) => x.id === id), l = SCHOOL[i];
  if (!l) return notFound();
  const part = (b) => {
    if (b.p) return `<p>${esc(b.p)}</p>`;
    if (b.h) return `<h4>${esc(b.h)}</h4>`;
    if (b.list) return `<ul>${b.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    if (b.table) return `<div class="readtbl">${b.table.map(([a, c]) => `<div><b>${esc(a)}</b><span>${esc(c)}</span></div>`).join('')}</div>`;
    if (b.warn) return `<div class="danger-box">⚠️ ${esc(b.warn)}</div>`;
    if (b.w) return waveSvg(b.w);
    if (b.m) return `</div><div class="card">${methodCard(b.m)}</div><div class="card lesson">`;
    return '';
  };
  const next = SCHOOL[i + 1];
  const html = `<div class="card lesson"><small class="hint">Ders ${i + 1} / ${SCHOOL.length}</small><h3>${l.icon} ${esc(l.t)}</h3>${l.body.map(part).join('')}</div>`.replace(/<div class="card lesson"><\/div>/g, '');
  return `${html}
    ${next ? `<a class="btn primary block" href="#/okul/${next.id}">Sonraki ders: ${esc(next.t)} →</a>` : `<a class="btn primary block" href="#/tespit">Arıza tespitine başla →</a>`}`;
}

function notFound() { return '<div class="empty">Sayfa bulunamadı. <a href="#/">Ana sayfa</a></div>'; }

// ---------- Router ----------
const ROUTES = [
  [/^$/, () => ['FaultTrace', home(), null, 'home']],
  [/^temel$/, () => ['Temel Elektronik', temel(), '']],
  [/^komponent$/, () => ['Komponent Testi', komponent(), '']],
  [/^sozluk$/, () => ['Elektronik Sözlük', sozluk(), '']],
  [/^hesap$/, () => ['Hesaplamalar', hesapList(), null, 'hesap']],
  [/^hesap\/([\w-]+)$/, (m) => [CALCS.find((c) => c.id === m[1])?.t ?? 'Hesap', hesapCalc(m[1]), 'hesap', 'hesap']],
  [/^quiz$/, () => ['Bilgi Testi', quiz(), '']],
  [/^ariza$/, () => ['Arıza Teşhis', ariza(), '']],
  [/^ariza\/rehber$/, () => ['Teşhis Rehberi', rehber(), 'ariza']],
  [/^ariza\/cihaz$/, () => ['Cihaza Göre Teşhis', cihazList(), 'ariza']],
  [/^ariza\/cihaz\/(\w+)$/, (m) => [DEVICES.find((d) => d.id === m[1])?.name ?? 'Cihaz', cihaz(m[1]), 'ariza/cihaz']],
  [/^tespit$/, () => ['Arıza Tespit', tespitDevices(), '']],
  [/^tespit\/(\w+)$/, (m) => [DEVICES.find((d) => d.id === m[1])?.name ?? 'Arıza Tespit', tespitSymptoms(m[1]), 'tespit']],
  [/^tespit\/(\w+)\/(\d+)$/, (m) => ['Arıza Tespit', tespit(m[1], m[2]), 'tespit/' + m[1]]],
  [/^kod$/, () => ['Hata Kodu Çözücü', kod(), '']],
  [/^okul$/, () => ['Ölçüm Okulu', okulList(), '']],
  [/^okul\/([\w-]+)$/, (m) => ['Ölçüm Okulu', okulDers(m[1]), 'okul']],
  [/^sim$/, () => ['Ölçüm Simülatörü', oyunList(), '']],
  [/^sim\/(\d+)$/, (m) => ['Simülatör · Senaryo ' + m[1], oyun(m[1]), 'sim']],
  [/^servis$/, () => ['Servis Defteri', servis(), null, 'servis']],
  [/^servis\/(yeni|\d+)$/, (m, p) => [m[1] === 'yeni' ? 'Yeni Servis Kaydı' : 'Servis #' + m[1], servisForm(m[1], p), 'servis', 'servis']],
  [/^ayarlar$/, () => ['Ayarlar', ayarlar(), null, 'ayarlar']],
  [/^pro$/, () => ['FaultTrace Pro', proPage(), '']],
  [/^ara$/, () => ['Ara', ara(), '']],
];

function route() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, qs] = raw.split('?');
  const params = new URLSearchParams(qs || '');
  let out = ['FaultTrace', notFound(), ''];
  for (const [re, fn] of ROUTES) { const m = path.match(re); if (m) { out = fn(m, params); break; } }
  const [title, html, parent, tab] = out;
  $('#title').textContent = title;
  document.title = title === 'FaultTrace' ? 'FaultTrace – PCB Arıza Tespit' : `${title} · FaultTrace`;
  view.innerHTML = clean(html);
  const back = $('#backBtn');
  back.hidden = parent === null || parent === undefined;
  back.onclick = () => { location.hash = '#/' + (parent || ''); };
  $$('#tabbar a').forEach((a) => a.classList.toggle('active', a.dataset.tab === (tab || (path === '' ? 'home' : ''))));
  bindBuy();
  const hi = $('#homeInstall'); if (hi) hi.onclick = installApp;
  window.scrollTo(0, 0);
}

// ---- Telefonun geri tuşu ----
// Sırası: açık pencereyi kapat → üstteki ← ile aynı yere git → ana sayfaya dön → ana sayfada iki kez basınca çık
let lastBackAt = 0;
function handleBack() {
  const modal = document.querySelector('.modal');
  if (modal) { modal.click(); return 'modal'; }
  const back = $('#backBtn');
  if (!back.hidden) { back.click(); return 'parent'; }
  const h = location.hash.replace(/^#\/?/, '');
  if (h) { location.hash = '#/'; return 'home'; }
  if (Date.now() - lastBackAt < 2000) { if (IS_ANDROID_APP) nativeCall('App', 'exitApp', {}); return 'exit'; }
  lastBackAt = Date.now(); toast('Çıkmak için tekrar geri basın'); return 'confirm';
}
window.ftBack = handleBack;
if (IS_ANDROID_APP) window.Capacitor.addListener('App', 'backButton', handleBack);

$('#searchBtn').onclick = () => { location.hash = '#/ara'; };
window.addEventListener('hashchange', route);
route();

if (IS_ANDROID_APP) {
  // Android uygulamasında yeni pencere açılmaz: dış bağlantıyı (WhatsApp vb.) sistem uygulamasına gönder
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[target="_blank"]');
    if (a && !e.defaultPrevented && /^https?:/.test(a.href)) { e.preventDefault(); location.href = a.href; }
  });
}
if (IS_APP && !IS_PLAY) setTimeout(() => checkAppUpdate(false), 4000);

if (!IS_APP && 'serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) toast('Yeni sürüm yüklendi ✓'); });
}
