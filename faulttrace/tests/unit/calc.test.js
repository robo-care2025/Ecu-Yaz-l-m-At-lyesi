import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../../js/calc.js';

const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps * Math.max(1, Math.abs(b)), `${a} ≈ ${b}`);

test('parseValue', () => {
  close(C.parseValue('4k7'), 4700);
  close(C.parseValue('4.7k'), 4700);
  close(C.parseValue('100n'), 100e-9);
  close(C.parseValue('2M2'), 2.2e6);
  close(C.parseValue('10µ'), 10e-6);
  close(C.parseValue('0,5'), 0.5);
  close(C.parseValue('1R5'), 1.5);
  close(C.parseValue('220Ω'), 220);
  assert.ok(Number.isNaN(C.parseValue('abc')));
});

test('fmt', () => {
  assert.equal(C.fmt(4700, 'Ω'), '4.7 kΩ');
  assert.equal(C.fmt(0.0001, 'F'), '100 µF');
  assert.equal(C.fmt(1e-7, 'F'), '100 nF');
  assert.equal(C.fmt(0, 'V'), '0 V');
});

test('ohm kanunu', () => {
  const r = C.ohm({ V: 12, I: 0.5 });
  close(r.R, 24); close(r.P, 6);
  const r2 = C.ohm({ R: 100, P: 1 });
  close(r2.V, 10); close(r2.I, 0.1);
  assert.throws(() => C.ohm({ V: 5 }));
});

test('renk kodu', () => {
  assert.equal(C.resistorFromColors(['Kahverengi', 'Siyah', 'Kırmızı', 'Altın']).value, 1000);
  assert.equal(C.resistorFromColors(['Sarı', 'Mor', 'Kırmızı', 'Altın']).value, 4700);
  assert.equal(C.resistorFromColors(['Kahverengi', 'Siyah', 'Siyah', 'Kırmızı', 'Kahverengi']).value, 10000);
  assert.equal(C.resistorFromColors(['Kırmızı', 'Kırmızı', 'Altın', 'Altın']).value, 2.2);
  assert.equal(C.resistorFromColors(['Kırmızı', 'Kırmızı', 'Kahverengi']).tolerance, 20);
  assert.deepEqual(C.colorsFromResistor(4700), ['Sarı', 'Mor', 'Kırmızı']);
  assert.deepEqual(C.colorsFromResistor(10), ['Kahverengi', 'Siyah', 'Siyah']);
  assert.deepEqual(C.colorsFromResistor(220000), ['Kırmızı', 'Kırmızı', 'Sarı']);
});

test('SMD kodları', () => {
  assert.equal(C.smdResistor('103').value, 10000);
  assert.equal(C.smdResistor('4R7').value, 4.7);
  assert.equal(C.smdResistor('R010').value, 0.01);
  assert.equal(C.smdResistor('1002').value, 10000);
  assert.equal(C.smdResistor('01C').value, 10000);
  assert.equal(C.smdResistor('68X').value, 49.9);
  assert.throws(() => C.smdResistor('ZZZ'));
});

test('kondansatör kodu', () => {
  close(C.capCode('104').farad, 100e-9);
  close(C.capCode('472').farad, 4.7e-9);
  assert.equal(C.capCode('105K').tolerance, '±%10');
  close(C.capCode('4n7').farad, 4.7e-9);
});

test('LED direnci', () => {
  const r = C.ledResistor({ vs: 12, vf: 2, i: 0.02 });
  close(r.r, 500); assert.equal(r.nearest, 510); close(r.p, 0.2); assert.equal(r.pSuggest, 0.5);
  assert.throws(() => C.ledResistor({ vs: 3, vf: 2, i: 0.02, count: 2 }));
});

test('gerilim bölücü / seri / paralel', () => {
  close(C.voltageDivider({ vin: 12, r1: 10000, r2: 10000 }).vout, 6);
  close(C.series([100, 220]), 320);
  close(C.parallel([100, 100]), 50);
  assert.equal(C.parallel([0, 100]), 0);
});

test('555 / RC / LC / regülatör', () => {
  const a = C.ne555Astable({ r1: 1000, r2: 10000, c: 1e-6 });
  close(a.f, 1.44 / 21000 / 1e-6); assert.ok(a.duty > 50 && a.duty < 53);
  close(C.rcFilter({ r: 1000, c: 1e-6 }).fc, 159.1549430919, 1e-6);
  close(C.lcResonance({ l: 1e-3, c: 1e-6 }).f, 5032.9212104487, 1e-6);
  const l = C.linearRegLoss({ vin: 12, vout: 5, i: 0.5 });
  close(l.p, 3.5); assert.equal(l.needsHeatsink, true);
  close(C.capEnergy({ c: 470e-6, v: 400 }).j, 37.6);
});

test('E serisi', () => {
  assert.equal(C.nearestE(4600), 4700);
  assert.equal(C.nearestE(500, 'E24', 'up'), 510);
  assert.equal(C.nearestE(1000, 'E12', 'up'), 1000);
});
