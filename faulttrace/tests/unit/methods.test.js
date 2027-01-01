import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TREES } from '../../js/data/trees.js';
import { DEVICES } from '../../js/data/devices.js';
import { METHODS, methodFor } from '../../js/data/methods.js';
import { PROCS, procFor } from '../../js/data/procedures.js';
import { WAVES, waveSvg } from '../../js/data/waves.js';
import { SCHOOL } from '../../js/data/school.js';
import { NODE_TIPS } from '../../js/data/tips.js';

const nodes = [];
for (const [k, t] of Object.entries(TREES)) for (const [id, n] of Object.entries(t)) if (id !== 'start') nodes.push({ key: k, dev: k.split(':')[0], id, n });

test('her ölçüm yöntemi eksiksiz: alet, enerji durumu, adımlar, okuma tablosu', () => {
  for (const [id, m] of Object.entries(METHODS)) {
    assert.ok(m.t && m.tool, id);
    assert.ok(['off', 'on', 'hv'].includes(m.pwr), id + ' pwr');
    assert.ok(m.steps.length >= 2, id + ' adım');
    assert.ok(m.read.length >= 1 && m.read.every((r) => r.length === 2), id + ' okuma');
    for (const w of m.waves || []) assert.ok(WAVES[w], `${id} → ${w}`);
    if (m.pwr === 'hv') assert.ok(m.safe || m.err.length, id + ' şebeke uyarısı');
  }
});

test('ölçüm adımlarının en az %97’sine yöntem bağlı', () => {
  const q = nodes.filter((x) => x.n.q);
  const linked = q.filter((x) => METHODS[methodFor(x.n, x.dev)]);
  for (const x of q) { const m = methodFor(x.n, x.dev); if (m) assert.ok(METHODS[m], `${x.key}/${x.id} → ${m}`); }
  assert.ok(linked.length / q.length >= 0.97, `${linked.length}/${q.length}`);
});

test('parça değişen her sonuca bir onarım prosedürü bağlı', () => {
  for (const x of nodes.filter((x) => x.n.r && x.n.part && x.n.part !== '—')) {
    const p = procFor(x.n);
    assert.ok(PROCS[p], `${x.key}/${x.id} ${x.n.part} → ${p}`);
  }
});

test('her prosedürde alet, adım, onarım sonrası kontrol var', () => {
  for (const [id, p] of Object.entries(PROCS)) {
    assert.ok(p.t && p.tools.length && p.steps.length >= 3 && p.verify.length, id);
    assert.ok(Array.isArray(p.choose) && Array.isArray(p.why), id);
  }
});

test('kritik eşleşmeler doğru', () => {
  const m = (k, id) => methodFor(TREES[k][id], k.split(':')[0]);
  assert.equal(m('scooter:0', 'mos'), 'diode-bridge');
  assert.equal(m('scooter:2', 'scope'), 'scope-phase');
  assert.equal(m('scooter:1', 'hallsig'), 'dcv-hall');
  assert.equal(m('genel:0', 'railgnd'), 'ohm-gnd');
  assert.equal(m('genel:1', 'pwr'), 'psu-inject');
  assert.equal(m('genel:3', 'heat'), 'thermal');
  assert.equal(procFor({ r: 'x', part: 'Gaz kolu' }), 'sensor');
  assert.equal(procFor({ r: 'x', part: 'Fren kolu sensörü' }), 'sensor');
  assert.equal(procFor({ r: 'x', part: 'MOSFET (faz çifti), gate direnci' }), 'mosfet');
  assert.equal(procFor({ r: 'x', part: 'MLCC' }), 'smd-cap');
  assert.equal(procFor({ r: 'x', part: '—' }), null);
});

test('şebekeli cihazlarda DC ölçümleri şebeke uyarılı yönteme gider', () => {
  const hvDcv = nodes.filter((x) => x.dev === 'smps' && x.n.q && methodFor(x.n, x.dev) === 'dcv-hv');
  assert.ok(hvDcv.length >= 1);
  assert.ok(DEVICES.some((d) => d.id === 'smps'));
});

test('osiloskop çizimleri geçerli SVG üretiyor', () => {
  for (const id of Object.keys(WAVES)) {
    const s = waveSvg(id);
    assert.match(s, /<svg[\s\S]*<path d="M/, id);
    assert.doesNotMatch(s, /NaN|undefined/, id);
  }
  assert.equal(waveSvg('yok'), '');
});

test('Ölçüm Okulu dersleri geçerli yöntem ve dalgalara bağlı', () => {
  assert.ok(SCHOOL.length >= 6);
  for (const l of SCHOOL) for (const b of l.body) {
    if (b.m) assert.ok(METHODS[b.m], `${l.id} → ${b.m}`);
    if (b.w) assert.ok(WAVES[b.w], `${l.id} → ${b.w}`);
  }
});

test('usta notları var olan adımlara bağlı', () => {
  for (const k of Object.keys(NODE_TIPS)) { const [t, n] = k.split('/'); assert.ok(TREES[t]?.[n]?.q, k); }
});

test('her ölçüm yönteminin prob yerleşim görseli var ve geçerli', async () => {
  const { sceneSvg } = await import('../../js/visual.js');
  const { METHODS } = await import('../../js/data/methods.js');
  for (const id of Object.keys(METHODS)) {
    if (id === 'swap') continue; // parça değiştirme denemesi: ölçüm yok
    const h = sceneSvg(id);
    assert.ok(h.includes('<svg'), id + ' görseli yok');
    assert.ok(!/NaN|undefined/.test(h), id + ' bozuk koordinat');
    assert.equal((h.match(/<g\b/g) || []).length, (h.match(/<\/g>/g) || []).length, id + ' kapanmamış grup');
  }
});
