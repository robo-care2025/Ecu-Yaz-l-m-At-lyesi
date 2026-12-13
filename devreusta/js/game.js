// Ölçüm Simülatörü (eğitim) - simülasyon motoru (saf mantık)
// Lineer güç kaynağı zinciri: AC → F1 → T1 → BR1 → C1 → U1 → C2 → Çıkış

const PARTS = [
  { id: 'F1', label: 'F1 Sigorta 500mA', sym: '⎓' },
  { id: 'T1', label: 'T1 Trafo 230/15V', sym: '⌇⌇' },
  { id: 'BR1', label: 'BR1 Köprü diyot', sym: '◇' },
  { id: 'C1', label: 'C1 2200µF 35V', sym: '⊣⊢' },
  { id: 'U1', label: 'U1 7812 Regülatör', sym: '▭' },
  { id: 'C2', label: 'C2 470µF 25V', sym: '⊣⊢' },
];

const TPS = [
  { id: 'TP0', label: 'Giriş (fiş)', after: -1 },
  { id: 'TP1', label: 'F1 sonrası', after: 0 },
  { id: 'TP2', label: 'Trafo sekonderi', after: 1 },
  { id: 'TP3', label: 'C1 (+) / U1 girişi', after: 3 },
  { id: 'TP4', label: 'Çıkış (U1 çıkışı)', after: 5 },
];

const NORMAL = {
  tp: {
    TP0: { ACV: '230.4 V~', DCV: '0.00 V' },
    TP1: { ACV: '230.2 V~', DCV: '0.00 V' },
    TP2: { ACV: '15.6 V~', DCV: '0.00 V' },
    TP3: { ACV: '0.32 V~ (ripple)', DCV: '20.4 V' },
    TP4: { ACV: '0.01 V~', DCV: '12.01 V' },
  },
  part: {
    F1: { 'Ω': '0.2 Ω', Diyot: '0.001 V (süreklilik ✓)', ESR: '—' },
    T1: { 'Ω': 'Primer 48 Ω · Sekonder 1.1 Ω', Diyot: 'Süreklilik ✓', ESR: '—' },
    BR1: { 'Ω': 'Devre içinde belirsiz', Diyot: '4 kol: 0.52 V ileri, ters OL ✓', ESR: '—' },
    C1: { 'Ω': 'Şarj oluyor… OL', Diyot: 'OL', ESR: '0.04 Ω' },
    U1: { 'Ω': 'Devre içinde belirsiz — gerilim ölç', Diyot: 'Devre içinde belirsiz — gerilim ölç', ESR: '—' },
    C2: { 'Ω': 'Şarj oluyor… OL', Diyot: 'OL', ESR: '0.08 Ω' },
  },
};

const DEAD_FROM = (tps) => Object.fromEntries(tps.map((t) => [t, { ACV: '0.00 V~', DCV: '0.00 V' }]));

export const LEVELS = [
  {
    n: 1, title: 'Ölü adaptör', free: true,
    story: 'Müşteri: "Dün akşam çalışıyordu, sabah hiç tepki vermiyor." Çıkışta gerilim yok.',
    fault: 'F1',
    tp: DEAD_FROM(['TP1', 'TP2', 'TP3', 'TP4']),
    part: { F1: { 'Ω': 'OL (açık devre!)', Diyot: 'OL' } },
    explain: 'Sigorta açık. Girişte 230V var ama F1 sonrası 0V. Önemli: Sigorta değiştirmeden önce köprü ve kondansatörde kısa olmadığını kontrol et.',
  },
  {
    n: 2, title: 'Sessiz trafo', free: true,
    story: 'Sigorta sağlam görünüyor ama cihaz yine çalışmıyor. Trafo hiç uğuldamıyor.',
    fault: 'T1',
    tp: DEAD_FROM(['TP2', 'TP3', 'TP4']),
    part: { T1: { 'Ω': 'Primer OL · Sekonder 1.1 Ω', Diyot: 'Primer OL' } },
    explain: 'Trafo primer sargısı kopuk. F1 sonrası 230V var, sekonderde 0V. Primer sargısında genelde dahili termik sigorta açılmıştır.',
  },
  {
    n: 3, title: 'Regülatör bilmecesi', free: false,
    story: 'Kart ısınmıyor, çıkış 0V. Önceki teknisyen trafo ve sigortayı değiştirmiş, sonuç yok.',
    fault: 'U1',
    tp: { TP3: { ACV: '0.05 V~ (ripple)', DCV: '21.6 V' }, TP4: { ACV: '0.00 V~', DCV: '0.00 V' } },
    part: {},
    explain: 'U1 girişinde 21.6V var (yük olmadığı için biraz yüksek), çıkışında 0V. Regülatör arızalı. Devre içinde diyot ölçümü regülatör için anlamlı değildir; gerilim ölçümü karar verdirir.',
  },
  {
    n: 4, title: 'Uğuldayan hoparlör', free: false,
    story: 'Bu adaptörle beslenen amfide uğultu var. Yük altında çıkış gerilimi düşüyor.',
    fault: 'C1',
    tp: { TP3: { ACV: '4.20 V~ (ripple!)', DCV: '14.8 V' }, TP4: { ACV: '1.85 V~', DCV: '11.2 V' } },
    part: { C1: { ESR: '9.6 Ω (çok yüksek!)' } },
    explain: 'C1 kurumuş: ESR 9.6 Ω. Filtreleme yapamadığı için ripple 4.2V’a çıkmış, tepe altı gerilim 7812’nin düşüm sınırının altına iniyor. Low-ESR 105°C kondansatörle değiştir.',
  },
  {
    n: 5, title: 'Seri katil', free: false,
    story: 'Müşteri sigortayı 2 kez değiştirmiş, takar takmaz atıyor. Kök nedeni bul!',
    fault: 'BR1',
    tp: DEAD_FROM(['TP1', 'TP2', 'TP3', 'TP4']),
    part: {
      F1: { 'Ω': 'OL (atık)', Diyot: 'OL' },
      BR1: { Diyot: 'Bir kol: 0.000 V (KISA!) · diğerleri 0.52 V', 'Ω': '0.3 Ω (kısa)' },
    },
    redHerring: { F1: 'Sigorta atık ama bu bir SONUÇ. Yenisini takınca yine atıyor; kök nedeni ara.' },
    explain: 'Köprü diyotun bir kolu kısa devre. Her enerji verişte trafo sekonderini kısa devre ettiği için sigorta atıyor. Önce BR1, sonra F1 değişir; ilk enerjiyi seri ampulle ver.',
  },
];

export const V_MODES = ['DCV', 'ACV'];
export const OFF_MODES = ['Ω', 'Diyot', 'ESR'];
export const MODES = [...V_MODES, ...OFF_MODES];

export function getParts() { return PARTS; }
export function getTps() { return TPS; }

export function newGame(levelNo) {
  const level = LEVELS.find((l) => l.n === levelNo);
  if (!level) throw new Error('Seviye yok');
  return { level, score: 100, measured: new Set(), wrong: [], log: [], done: false, won: false };
}

/** Ölçüm yap. target: TP id veya parça id */
export function measure(game, mode, target) {
  if (game.done) return { ok: false, msg: 'Seviye bitti.' };
  const isTp = TPS.some((t) => t.id === target);
  const isPart = PARTS.some((p) => p.id === target);
  if (!isTp && !isPart) return { ok: false, msg: 'Geçersiz nokta' };
  if (isTp && !V_MODES.includes(mode)) return { ok: false, msg: 'Test noktalarında gerilim ölçülür: DCV veya ACV seç (cihaz enerjili).' };
  if (isPart && !OFF_MODES.includes(mode)) return { ok: false, msg: 'Parça ölçümü enerjisiz yapılır: Ω, Diyot veya ESR seç.' };
  const L = game.level;
  const reading = isTp
    ? (L.tp[target]?.[mode] ?? NORMAL.tp[target][mode])
    : (L.part[target]?.[mode] ?? NORMAL.part[target][mode]);
  const key = mode + ':' + target;
  if (!game.measured.has(key)) {
    game.measured.add(key);
    game.score = Math.max(10, game.score - 5);
  }
  game.log.unshift({ mode, target, reading });
  return { ok: true, reading, powered: isTp };
}

/** Arızalı parça tahmini */
export function guess(game, partId) {
  if (game.done) return { correct: game.won };
  const L = game.level;
  if (partId === L.fault) {
    game.done = true; game.won = true;
    return { correct: true, explain: L.explain, score: game.score, stars: stars(game.score) };
  }
  game.wrong.push(partId);
  game.score = Math.max(10, game.score - 20);
  const hint = L.redHerring?.[partId] ?? 'Bu parça sağlam görünüyor. Ölçümlerine tekrar bak: gerilim nerede kayboluyor?';
  return { correct: false, hint, score: game.score };
}

export function stars(score) { return score >= 80 ? 3 : score >= 50 ? 2 : 1; }
