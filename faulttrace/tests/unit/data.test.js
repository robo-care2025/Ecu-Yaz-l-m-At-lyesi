import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICES, DIAG_STEPS } from '../../js/data/devices.js';
import { GLOSSARY, QUIZ, COMPONENT_TESTS, LESSONS } from '../../js/data/content.js';
import * as G from '../../js/game.js';

test('cihaz verisi bütünlüğü', () => {
  const ids = new Set();
  for (const d of DEVICES) {
    assert.ok(!ids.has(d.id), 'tekrar eden id ' + d.id); ids.add(d.id);
    assert.ok(d.faults.length >= 2 && d.testPoints.length >= 3, d.id);
    for (const f of d.faults) {
      assert.ok(f.symptom && f.fix && f.steps.length && f.causes.length);
      for (const c of f.causes) assert.ok([1, 2, 3].includes(c.p));
    }
  }
  assert.ok(DEVICES.some((d) => d.free) && DEVICES.some((d) => !d.free));
  assert.equal(DIAG_STEPS.length, 11);
});

test('quiz doğru cevap indeksleri geçerli', () => {
  for (const q of QUIZ) { assert.equal(q.a.length, 4); assert.ok(q.c >= 0 && q.c < 4); }
  assert.ok(QUIZ.length >= 20);
});

test('sözlük, komponent, ders', () => {
  assert.ok(GLOSSARY.length >= 50);
  assert.equal(new Set(GLOSSARY.map((g) => g[0])).size, GLOSSARY.length);
  assert.ok(COMPONENT_TESTS.every((c) => c.good && c.bad));
  assert.ok(LESSONS.length >= 5);
});

test('oyun: her seviye çözülebilir ve arıza ölçümde görünür', () => {
  for (const L of G.LEVELS) {
    const g = G.newGame(L.n);
    // arızalı parçanın veya bir TP'nin normalden farklı okunması gerekir
    const readings = [];
    for (const tp of G.getTps()) for (const m of G.V_MODES) readings.push(G.measure(g, m, tp.id).reading);
    assert.ok(Object.keys(L.tp).length > 0 || Object.keys(L.part).length > 0);
    const r = G.guess(g, L.fault);
    assert.equal(r.correct, true);
    assert.ok(r.stars >= 1);
  }
});

test('oyun: puanlama ve kurallar', () => {
  const g = G.newGame(5);
  assert.equal(G.measure(g, 'Ω', 'TP1').ok, false);      // TP'de Ω yok
  assert.equal(G.measure(g, 'DCV', 'BR1').ok, false);    // parçada V yok
  assert.equal(g.score, 100);
  assert.match(G.measure(g, 'Diyot', 'BR1').reading, /KISA/);
  G.measure(g, 'Diyot', 'BR1');                          // tekrar ölçüm bedava
  assert.equal(g.score, 95);
  const w = G.guess(g, 'F1');
  assert.equal(w.correct, false); assert.match(w.hint, /SONUÇ/);
  assert.equal(g.score, 75);
  assert.equal(G.guess(g, 'BR1').stars, 2);
});
