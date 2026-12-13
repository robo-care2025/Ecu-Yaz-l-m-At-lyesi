import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as U from '../../js/util.js';

test('esc XSS', () => {
  assert.equal(U.esc('<img onerror="x">'), '&lt;img onerror=&quot;x&quot;&gt;');
});
test('norm Türkçe', () => {
  assert.equal(U.norm('ŞIĞÜÖÇ İnverter'), 'siguoc inverter');
});
test('telefon', () => {
  assert.equal(U.normalizePhone('0532 123 45 67'), '905321234567');
  assert.equal(U.normalizePhone('532-123-4567'), '905321234567');
  assert.equal(U.normalizePhone('+90 532 123 45 67'), '905321234567');
  assert.equal(U.normalizePhone('123'), '');
  assert.match(U.waLink('05321234567', 'a b'), /^https:\/\/wa\.me\/905321234567\?text=a%20b$/);
});
test('hazır mesajı', () => {
  const m = U.readyMessage({ no: 7, customer: 'Ali', device: 'LG TV', price: 1500 }, { name: 'Usta Elektronik' });
  assert.match(m, /Ali/); assert.match(m, /#7/); assert.match(m, /1\.500 ₺/); assert.match(m, /Usta Elektronik/);
});
test('CSV', () => {
  const csv = U.toCSV([{ a: 'x;y', b: 'he said "hi"' }], [{ key: 'a', label: 'A' }, { key: 'b', label: 'B' }]);
  assert.equal(csv, '﻿A;B\r\n"x;y";"he said ""hi"""');
});
test('istatistik', () => {
  const now = new Date('2026-12-13');
  const s = U.jobStats([
    { status: 'bekliyor' }, { status: 'tamirde' }, { status: 'hazir' },
    { status: 'teslim', price: '500', deliveredAt: '2026-12-01' },
    { status: 'teslim', price: 300, deliveredAt: '2026-11-01' },
  ], now);
  assert.deepEqual(s, { open: 2, ready: 1, monthRevenue: 500 });
});
