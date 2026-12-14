import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TREES, validateTree } from '../../js/data/trees.js';
import { DEVICES } from '../../js/data/devices.js';

test('her karar ağacı gerçek bir arızaya bağlı', () => {
  for (const key of Object.keys(TREES)) {
    const [dev, fi] = key.split(':');
    const d = DEVICES.find((x) => x.id === dev);
    assert.ok(d, 'cihaz yok: ' + key);
    assert.ok(d.faults[+fi], 'arıza yok: ' + key);
  }
  assert.ok(Object.keys(TREES).length >= 15);
});

test('ağaçlar tutarlı: kopuk bağlantı, döngü, ulaşılamayan düğüm yok', () => {
  for (const [key, t] of Object.entries(TREES)) assert.deepEqual(validateTree(t), [], key);
});

test('ölçüm düğümlerinde ne/nerede/beklenen bilgisi var, sonuçlarda onarım var', () => {
  for (const [key, t] of Object.entries(TREES)) for (const [id, n] of Object.entries(t)) {
    if (id === 'start') continue;
    if (n.r) assert.ok(n.fix && n.part, key + ':' + id);
    else assert.ok(n.where && n.mode && n.expect && n.a.length >= 2, key + ':' + id);
  }
});

test('validateTree hataları yakalar', () => {
  assert.ok(validateTree({ start: 'a', a: { q: 'x', a: [['y', 'yok']] } }).length);
  assert.ok(validateTree({ start: 'a', a: { q: 'x', a: [['y', 'a']] } }).some((e) => e.includes('döngü')));
});
