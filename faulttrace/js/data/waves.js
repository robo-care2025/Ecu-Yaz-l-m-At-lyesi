// Osiloskop ekranı çizimleri (SVG): 10 x 8 kare ızgara, gerçek cihaz ayarlarıyla etiketli.
// Her dalga: { t: başlık, ch: kanal ayarı, tb: zaman tabanı, tr: tetik, traces: [[renk, yol fonksiyonu]] }

const W = 300, H = 240, DX = W / 10, DY = H / 8;
const y = (div) => H / 2 - div * DY; // div: merkezden yukarı kare sayısı
const C1 = '#facc15', C2 = '#22d3ee', C3 = '#f472b6';

// Kare / PWM dalga: lo..hi (kare), periyot ve doluluk (kare cinsinden)
function square({ lo = -2, hi = 1, per = 2.5, duty = 0.4, ph = 0, rise = 0.04, ring = 0 } = {}) {
  let d = '', x = -ph * per;
  d += `M0 ${y(lo)}`;
  while (x < 10) {
    const a = x, b = x + per * duty, c = x + per;
    d += ` L${Math.max(0, a) * DX} ${y(lo)} L${Math.max(0, a + rise) * DX} ${y(hi + ring)}`;
    if (ring) d += ` L${Math.max(0, a + rise * 3) * DX} ${y(hi - ring * 0.5)} L${Math.max(0, a + rise * 5) * DX} ${y(hi)}`;
    d += ` L${Math.max(0, b) * DX} ${y(hi)} L${Math.max(0, b + rise) * DX} ${y(lo)} L${Math.min(10, c) * DX} ${y(lo)}`;
    x = c;
  }
  return d;
}
// Yuvarlak kenarlı kare (yavaş gate şarjı / az kompanze prob)
function rounded({ lo = -2, hi = 1, per = 2.5, duty = 0.5, tau = 0.25, over = false } = {}) {
  let d = '';
  for (let i = 0; i <= 400; i++) {
    const x = (i / 400) * 10, t = x % per, on = t < per * duty;
    const tt = on ? t : t - per * duty;
    let k = 1 - Math.exp(-tt / tau);
    if (over) k = 1 + Math.exp(-tt / tau) * 0.6 * (tt > 0.01 ? 1 : 0) - (tt < 0.01 ? 1 : 0);
    const v = on ? lo + (hi - lo) * Math.min(k, over ? 2 : 1) : hi - (hi - lo) * Math.min(k, over ? 2 : 1);
    d += `${i ? 'L' : 'M'}${(x * DX).toFixed(1)} ${y(v).toFixed(1)} `;
  }
  return d;
}
function sine({ amp = 1.5, per = 2, off = 0, noise = 0 } = {}) {
  let d = '';
  for (let i = 0; i <= 300; i++) {
    const x = (i / 300) * 10;
    const v = off + amp * Math.sin((2 * Math.PI * x) / per) + noise * Math.sin(37 * x) * Math.sin(11 * x);
    d += `${i ? 'L' : 'M'}${(x * DX).toFixed(1)} ${y(v).toFixed(1)} `;
  }
  return d;
}
// Testere dişi ripple (kondansatör şarj/deşarj)
function saw({ amp = 1.5, per = 2, off = 0 } = {}) {
  let d = '';
  for (let i = 0; i <= 400; i++) {
    const x = (i / 400) * 10, t = (x % per) / per;
    const v = off + (t < 0.15 ? -amp + (2 * amp * t) / 0.15 : amp - (2 * amp * (t - 0.15)) / 0.85);
    d += `${i ? 'L' : 'M'}${(x * DX).toFixed(1)} ${y(v).toFixed(1)} `;
  }
  return d;
}
const flat = (lvl = 0) => `M0 ${y(lvl)} L${W} ${y(lvl)}`;
// Seri veri paketleri (UART: boşta yüksek)
function data({ lo = -2, hi = 1, stuck = null } = {}) {
  if (stuck !== null) return flat(stuck === 'lo' ? lo : hi);
  const bits = '1111111101001101101001011111111111111010110010111001101111111111';
  let d = `M0 ${y(hi)}`;
  const bw = 10 / bits.length;
  for (let i = 0; i < bits.length; i++) {
    const v = bits[i] === '1' ? hi : lo, x0 = i * bw * DX, x1 = (i + 1) * bw * DX;
    d += ` L${x0.toFixed(1)} ${y(v)} L${x1.toFixed(1)} ${y(v)}`;
  }
  return d;
}

export const WAVES = {
  // ---- Prob kompanzasyonu (osiloskobun kendi 1 kHz kalibrasyon çıkışı) ----
  'cal-ok': { t: 'Doğru kompanze: köşeler keskin, üstü düz', ch: 'CH1 1V/div ×10', tb: '0.5ms/div', tr: '↑ 1V', traces: [[C1, () => square({ lo: -1.5, hi: 1.5, per: 2, duty: 0.5, rise: 0.01 })]] },
  'cal-over': { t: 'Aşırı kompanze: köşelerde sivri taşma', ch: 'CH1 1V/div ×10', tb: '0.5ms/div', tr: '↑ 1V', traces: [[C1, () => rounded({ lo: -1.5, hi: 1.5, per: 2, duty: 0.5, tau: 0.12, over: true })]] },
  'cal-under': { t: 'Az kompanze: köşeler yuvarlak', ch: 'CH1 1V/div ×10', tb: '0.5ms/div', tr: '↑ 1V', traces: [[C1, () => rounded({ lo: -1.5, hi: 1.5, per: 2, duty: 0.5, tau: 0.22 })]] },

  // ---- Gate (alt MOSFET, B−’ye göre) ----
  'gate-ok': { t: 'Sağlam: 0 V ile ~12–15 V arasında temiz kare PWM', ch: 'CH1 5V/div', tb: '20µs/div', tr: '↑ 5V', traces: [[C1, () => square({ lo: -2.5, hi: 0.3, per: 3, duty: 0.4, rise: 0.05 })]] },
  'gate-low': { t: 'Arızalı: genlik düşük (< 10 V) → sürücü beslemesi / bootstrap', ch: 'CH1 5V/div', tb: '20µs/div', tr: '↑ 3V', traces: [[C1, () => square({ lo: -2.5, hi: -1.1, per: 3, duty: 0.4, rise: 0.05 })]] },
  'gate-slow': { t: 'Arızalı: kenarlar yuvarlak → gate direnci yüksek / MOSFET gate’i bozuk', ch: 'CH1 5V/div', tb: '20µs/div', tr: '↑ 5V', traces: [[C1, () => rounded({ lo: -2.5, hi: 0.3, per: 3, duty: 0.4, tau: 0.35 })]] },
  'gate-none': { t: 'Arızalı: düz çizgi → sürücü çıkışı yok veya MCU PWM vermiyor', ch: 'CH1 5V/div', tb: '20µs/div', tr: '↑ 5V', traces: [[C1, () => flat(-2.5)]] },

  // ---- Faz çıkışı (B−’ye göre, motor dönerken) ----
  'phase-ok': { t: 'Sağlam: 0 V ile bus gerilimi arasında doğranmış dalga, 3 fazda aynı', ch: 'CH1 20V/div', tb: '20µs/div', tr: '↑ 20V', traces: [[C1, () => square({ lo: -2.5, hi: -0.2, per: 2.5, duty: 0.55, rise: 0.04, ring: 0.25 })]] },
  'phase-dead': { t: 'Arızalı: faz hep 0 V’ta (alt MOSFET kısa) veya hep yukarıda (üst kısa)', ch: 'CH1 20V/div', tb: '20µs/div', tr: '↑ 20V', traces: [[C1, () => flat(-2.5)]] },

  // ---- Hall sensörleri ----
  'hall-ok': { t: 'Sağlam: üç kanal 0 ↔ 5 V kare, birbirine göre 1/3 periyot kayık', ch: 'CH1-3 5V/div', tb: '10ms/div', tr: 'CH1 ↑ 2.5V', traces: [
    [C1, () => square({ lo: 2, hi: 3, per: 3, duty: 0.5, ph: 0 })], [C2, () => square({ lo: -0.5, hi: 0.5, per: 3, duty: 0.5, ph: 1 / 3 })], [C3, () => square({ lo: -3, hi: -2, per: 3, duty: 0.5, ph: 2 / 3 })]] },
  'hall-stuck': { t: 'Arızalı: bir kanal (mavi) sabit kalıyor → o hall sensörü / kablosu', ch: 'CH1-3 5V/div', tb: '10ms/div', tr: 'CH1 ↑ 2.5V', traces: [
    [C1, () => square({ lo: 2, hi: 3, per: 3, duty: 0.5, ph: 0 })], [C2, () => flat(-0.5)], [C3, () => square({ lo: -3, hi: -2, per: 3, duty: 0.5, ph: 2 / 3 })]] },

  // ---- MCU kristali ----
  'xtal-ok': { t: 'Sağlam: kristal çıkışında düzgün sinüs (birkaç V tepe-tepe)', ch: 'CH1 1V/div ×10', tb: '50ns/div', tr: '↑ 0V', traces: [[C1, () => sine({ amp: 1.4, per: 1.25 })]] },
  'xtal-none': { t: 'Arızalı: düz çizgi → kristal salınmıyor (veya ×1 prob salınımı durdurdu)', ch: 'CH1 1V/div ×10', tb: '50ns/div', tr: '↑ 0V', traces: [[C1, () => flat(0)]] },

  // ---- Besleme ripple’ı (AC kuplaj) ----
  'ripple-ok': { t: 'Sağlam: birkaç on mV’luk küçük dalgalanma', ch: 'CH1 50mV/div AC', tb: '10µs/div', tr: 'Otomatik', traces: [[C1, () => saw({ amp: 0.35, per: 1.6 })]] },
  'ripple-bad': { t: 'Arızalı: büyük testere dişi → çıkış kondansatörü kurumuş (ESR yüksek)', ch: 'CH1 50mV/div AC', tb: '10µs/div', tr: 'Otomatik', traces: [[C1, () => saw({ amp: 2.6, per: 1.6 })]] },
  'ripple-100': { t: 'Arızalı: 10 ms aralıklı büyük dalga (100 Hz) → şebeke filtre / bulk kondansatörü', ch: 'CH1 0.5V/div AC', tb: '5ms/div', tr: 'Otomatik', traces: [[C1, () => saw({ amp: 2, per: 2 })]] },

  // ---- Seri haberleşme (UART / gösterge hattı) ----
  'data-ok': { t: 'Sağlam: boşta yüksek, aralıklarla veri paketleri', ch: 'CH1 2V/div', tb: '0.5ms/div', tr: '↓ 1.5V Single', traces: [[C1, () => data({ lo: -2, hi: 0.5 })]] },
  'data-low': { t: 'Arızalı: hat sürekli 0 V → kısa devre / ezilmiş kablo', ch: 'CH1 2V/div', tb: '0.5ms/div', tr: '↓ 1.5V Single', traces: [[C1, () => data({ lo: -2, hi: 0.5, stuck: 'lo' })]] },
  'data-idle': { t: 'Arızalı: hat yüksek ama hiç paket yok → gönderen taraf çalışmıyor', ch: 'CH1 2V/div', tb: '0.5ms/div', tr: '↓ 1.5V Single', traces: [[C1, () => data({ lo: -2, hi: 0.5, stuck: 'hi' })]] },
};

export function waveSvg(id) {
  const w = WAVES[id];
  if (!w) return '';
  let grid = '';
  for (let i = 1; i < 10; i++) grid += `<line x1="${i * DX}" y1="0" x2="${i * DX}" y2="${H}" class="${i === 5 ? 'ax' : ''}"/>`;
  for (let j = 1; j < 8; j++) grid += `<line x1="0" y1="${j * DY}" x2="${W}" y2="${j * DY}" class="${j === 4 ? 'ax' : ''}"/>`;
  const tr = w.traces.map(([c, f]) => `<path d="${f()}" stroke="${c}"/>`).join('');
  return `<figure class="scope"><svg viewBox="0 0 ${W} ${H + 22}" role="img" aria-label="${w.t}">
    <rect width="${W}" height="${H}" class="bg"/><g class="grid">${grid}</g><g class="tr">${tr}</g>
    <text x="4" y="${H + 15}" class="lbl">${w.ch}</text><text x="${W / 2}" y="${H + 15}" class="lbl" text-anchor="middle">${w.tb}</text><text x="${W - 4}" y="${H + 15}" class="lbl" text-anchor="end">Tetik ${w.tr}</text>
  </svg><figcaption>${w.t}</figcaption></figure>`;
}
