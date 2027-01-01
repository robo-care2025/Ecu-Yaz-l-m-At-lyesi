// Uçtan uca test: node tests/e2e.mjs [ekran-görüntüsü-klasörü]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = process.argv[2];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };

const server = createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  try {
    const body = await readFile(join(ROOT, p === '/' ? 'index.html' : p));
    res.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'text/html' }); res.end(body);
  } catch { res.writeHead(404); res.end('nf'); }
}).listen(0);
const BASE = `http://127.0.0.1:${server.address().port}/`;

let passed = 0;
const errors = [];
async function step(name, fn) {
  try { await fn(); passed++; console.log('✔', name); }
  catch (e) { console.log('✘', name, '\n   ', e.message); process.exitCode = 1; }
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1, hasTouch: true });
await ctx.route('https://wa.me/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: 'wa' }));
const page = await ctx.newPage();
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('dialog', (d) => { errors.push('native dialog: ' + d.message()); d.accept(); });
const go = async (h) => { await page.goto(BASE + '#/' + h); await page.waitForTimeout(80); };
const shot = async (n) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${n}.png` }); };

await step('Ana sayfa: 9 kutu, başlık', async () => {
  await go('');
  assert.equal(await page.locator('.tile').count(), 9);
  assert.equal(await page.textContent('#title'), 'FaultTrace');
  await shot('01-ana-sayfa');
});

await step('Tüm sayfalar hatasız açılıyor', async () => {
  const routes = ['temel', 'komponent', 'sozluk', 'hesap', 'quiz', 'ariza', 'ariza/rehber', 'ariza/cihaz', 'ariza/cihaz/smps', 'ariza/cihaz/tv',
    'ariza/cihaz/ecu', 'sim', 'sim/1', 'tespit', 'tespit/smps', 'tespit/smps/0', 'tespit/smps/1', 'tespit/tv/3', 'tespit/genel', 'tespit/genel/0', 'tespit/genel/1', 'tespit/genel/2', 'tespit/genel/3', 'kod', 'servis', 'servis/yeni', 'ayarlar', 'pro', 'ara',
    'hesap/ohm', 'hesap/renk', 'hesap/smd', 'hesap/kond', 'hesap/led', 'hesap/bolucu', 'hesap/seripar', 'hesap/555', 'hesap/rc', 'hesap/lc', 'hesap/reg', 'hesap/enerji'];
  for (const r of routes) {
    await go(r);
    const txt = await page.textContent('#view');
    assert.ok(txt.trim().length > 20, r + ' boş');
    assert.ok(!txt.includes('Sayfa bulunamadı'), r + ' bulunamadı');
    assert.ok(!(await page.locator('.result.err').count()), r + ' varsayılan değerlerle hata veriyor');
  }
  assert.deepEqual(errors, []);
});

await step('Ohm kanunu: 12V / 24Ω = 500 mA, 6 W', async () => {
  await go('hesap/ohm');
  const t = await page.textContent('#res');
  assert.match(t, /500 mA/); assert.match(t, /6 W/);
  await page.fill('[name=V]', '5'); await page.fill('[name=R]', '1k');
  assert.match(await page.textContent('#res'), /5 mA/);
  await page.fill('[name=V]', ''); await page.fill('[name=R]', '');
  assert.match(await page.textContent('#res'), /En az iki/);
});

await step('Renk kodu: Sarı-Mor-Kırmızı = 4.7 kΩ, ters çeviri', async () => {
  await go('hesap/renk');
  assert.match(await page.textContent('#cres'), /4\.7 kΩ/);
  await page.fill('#rev', '220');
  assert.match(await page.textContent('#revres'), /Kırmızı.*Kırmızı.*Kahverengi/);
  await shot('02-renk-kodu');
});

await step('LED ve SMD hesapları', async () => {
  await go('hesap/led');
  assert.match(await page.textContent('#res'), /510 Ω/);
  await go('hesap/smd'); await page.fill('[name=code]', '4R7');
  assert.match(await page.textContent('#res'), /4\.7 Ω/);
});

await step('Ücretsiz sürümde Pro kilitleri', async () => {
  await go('ariza/cihaz/ecu');
  assert.ok(await page.locator('.paywall').count());
  await go('sim/3');
  assert.ok(await page.locator('.paywall').count());
  await go('ariza');
  await shot('03-ariza-teshis');
});

await step('Ölçüm simülatörü senaryo 1: ölç, yanlış ve doğru tespit', async () => {
  await go('sim/1');
  await page.click('.modes button[data-m=ACV]');
  await page.click('.tpb[data-t=TP0]');
  assert.match(await page.textContent('#lcd'), /230/);
  await page.click('.tpb[data-t=TP1]');
  assert.match(await page.textContent('#lcd'), /0\.00/);
  await page.click('.part[data-t=F1]');            // ACV modunda parça → uyarı, puan düşmez
  assert.equal(await page.textContent('#score'), '90');
  await page.click('.modes button[data-m="Ω"]');
  await page.click('.part[data-t=F1]');
  assert.match(await page.textContent('#lcd'), /OL/);
  await shot('04-arıza-avi');
  await page.click('[data-g=T1]');
  assert.equal(await page.textContent('#score'), '65');
  await page.click('[data-g=F1]');
  assert.match(await page.textContent('#gamebox'), /Arızalı parça: F1/);
  assert.match(await page.textContent('#gamebox'), /3 ölçüm · 1 yanlış/);
  await shot('05-oyun-sonuc');
  await go('sim');
  assert.match(await page.textContent('#view'), /verimlilik %65/);
});

await step('Servis defteri: kayıt, XSS koruması, WhatsApp, istatistik', async () => {
  await go('ayarlar');
  await page.fill('[name=name]', 'Test Elektronik');
  await go('servis/yeni');
  await page.fill('[name=customer]', '<img src=x onerror="window.__xss=1">');
  await page.fill('[name=phone]', '0532 111 22 33');
  await page.fill('[name=device]', 'Vestel LED TV');
  await page.fill('[name=price]', '1250');
  await page.selectOption('[name=status]', 'hazir');
  await page.click('#jf button[type=submit]');
  await page.waitForURL(/servis\/1$/);
  assert.equal(await page.evaluate(() => window.__xss), undefined);
  const popup = page.waitForEvent('popup'); popup.catch(() => {});
  await page.click('#wa');
  const url = (await popup).url();
  assert.match(url, /wa\.me\/905321112233/); assert.match(decodeURIComponent(url), /Test Elektronik/);
  await go('servis');
  assert.match(await page.textContent('.stats'), /1\s*Teslime hazır/);
  assert.match(await page.textContent('#jl'), /Vestel LED TV/);
});

await step('Arıza tespit sihirbazı: SMPS sigorta atık → köprü diyot → servis kaydı', async () => {
  await go('');
  await page.click('.start-card');
  await page.click('a[href="#/tespit/smps"]');
  await page.click('a[href="#/tespit/smps/0"]');
  assert.match(await page.textContent('.mstep'), /MOSFET/);
  assert.match(await page.textContent('.mstep'), /Diyot/);
  await page.click('.ansb >> text=Normal');                       // MOSFET sağlam
  assert.match(await page.textContent('.mstep'), /Köprü/);
  await shot('03b-tespit-adim');
  await page.click('.ansb >> text=kısa');                         // köprü kısa
  assert.match(await page.textContent('.verdict'), /Köprü diyot kısa devre/);
  assert.equal(await page.locator('.mlog .mrow').count(), 2);
  await shot('03c-tespit-sonuc');
  await page.click('#undo');                                      // geri al
  assert.match(await page.textContent('.mstep'), /Köprü/);
  await page.click('.ansb >> text=kısa');
  await page.click('#tosrv');
  await page.waitForURL(/servis\/yeni/);
  assert.equal(await page.inputValue('[name=device]'), 'SMPS / Adaptör');
  assert.match(await page.inputValue('[name=diagnosis]'), /Köprü diyot kısa devre[\s\S]*MOSFET Drain–Source/);
  assert.match(await page.inputValue('[name=parts]'), /Köprü diyot/);
});

await step('Genel kart (ücretsiz): ölü kart → besleme hattı kısa → akım enjeksiyonu', async () => {
  await go('tespit');
  assert.match(await page.textContent('#view'), /Genel Elektronik Kart/);
  await page.click('a[href="#/tespit/genel"]');
  await page.click('a[href="#/tespit/genel/0"]');
  await page.click('.ansb >> text=Temiz');
  await page.click('.ansb >> text=Var');
  await page.click('.ansb >> text=Normal');
  await page.click('.ansb >> text=Bir hat');
  assert.match(await page.textContent('.mstep'), /对地阻值法/);
  await page.click('.ansb >> text=Kısa');
  assert.match(await page.textContent('.verdict'), /Besleme hattında kısa devre/);
  assert.match(await page.textContent('.verdict'), /跑电流法/);
});

await step('E-scooter kartı ücretsiz sürümde kilitli', async () => {
  await go('');
  await page.click('a.tile[href="#/tespit/scooter"]');
  await page.waitForSelector('.paywall', { timeout: 3000 });
  assert.match(await page.textContent('#title'), /E-Scooter/);
});

await step('Ağacı olmayan arızada kontrol listesi', async () => {
  await go('tespit/tv/3');
  await page.click('#chk input >> nth=0');
  assert.match(await page.textContent('#chkn'), /1\/3/);
});

await step('Arıza sayfasından servis kaydı ön doldurma', async () => {
  await go('ariza/cihaz/smps');
  await page.click('details.fault summary');
  await page.click('details.fault[open] a[href*=servis]');
  assert.equal(await page.inputValue('[name=device]'), 'SMPS / Adaptör');
  assert.match(await page.inputValue('[name=complaint]'), /sigorta/);
});

await step('Kayıt silme onay penceresi', async () => {
  await go('servis/yeni'); await page.fill('[name=customer]', 'Silinecek'); await page.click('#jf button[type=submit]');
  await page.waitForURL(/servis\/\d+$/);
  await page.click('#del'); await page.click('.modal [data-a="0"]');         // vazgeç
  assert.match(page.url(), /servis\/\d+$/);
  await page.click('#del'); await page.click('.modal [data-a="1"]');         // sil
  await page.waitForURL(/#\/servis$/);
  assert.ok(!(await page.textContent('#jl')).includes('Silinecek'));
});

await step('Ücretsiz 5 kayıt sınırı', async () => {
  for (let i = 0; i < 4; i++) {
    await go('servis/yeni'); await page.fill('[name=customer]', 'Müşteri ' + i); await page.click('#jf button[type=submit]');
    await page.waitForURL(/servis\/\d+$/);
  }
  await go('servis/yeni');
  assert.match(await page.textContent('#view'), /Kayıt sınırı doldu/);
});

await step('Pro satın alma (test modu) kilitleri açıyor', async () => {
  await go('pro');
  await page.click('[data-buy]');
  await page.click('.modal [data-a="1"]');
  await page.waitForTimeout(100);
  await go('ariza/cihaz/ecu');
  assert.equal(await page.locator('.paywall').count(), 0);
  assert.match(await page.textContent('#view'), /CAN/);
  await page.click('details.fault summary');
  await shot('06-oto-ecu');
  await go('servis/yeni');
  assert.ok(await page.locator('#jf').count());
  await go('sim/5');
  assert.ok(await page.locator('.meter').count());
});

await step('Hata kodu 18 → scooter hall tespiti → hall sensörü sonucu', async () => {
  await go('kod');
  await page.fill('#kq', '18');
  assert.equal(await page.locator('#kl .list-item').count(), 1);
  assert.match(await page.textContent('#kl'), /hall/);
  await shot('08-hata-kodu');
  await page.click('#kl .list-item');
  await page.waitForURL(/tespit\/scooter\/1$/);
  assert.match(await page.textContent('.mstep'), /Hall sensör beslemesi/);
  await page.click('.ansb >> text=Normal');
  await page.click('.ansb >> text=Biri sabit');
  assert.match(await page.textContent('.verdict'), /Motor hall sensörü arızalı/);
  await shot('09-scooter-sonuc');
});

await step('Scooter: MOSFET yanığı akışı', async () => {
  await go('tespit/scooter/5');
  await page.click('.ansb >> text=Yanık MOSFET');
  await page.click('.ansb >> text=Gate sürücü de');
  assert.match(await page.textContent('.verdict'), /gate sürücü yanmış/);
});

await step('Yeni kartların tüm belirtileri hatasız açılıyor', async () => {
  const counts = { hover: 4, esc: 4, kaynak: 4, sarj: 4, telefon: 5 };
  for (const [dev, n] of Object.entries(counts)) {
    await go('tespit/' + dev);
    assert.equal(await page.locator('#view .list-item').count(), n, dev);
    for (let i = 0; i < n; i++) {
      await go(`tespit/${dev}/${i}`);
      assert.ok(await page.locator('.mstep').count(), `${dev}:${i} ölçüm adımı yok`);
    }
  }
  assert.deepEqual(errors, []);
});

await step('Hoverboard: bir teker dönmüyor → MOSFET (对比法)', async () => {
  await go('tespit/hover/1');
  await page.click('.ansb >> text=Normal');
  await page.click('.ansb >> text=Hepsi değişiyor');
  assert.match(await page.textContent('.mstep'), /对比法/);
  await page.click('.ansb >> text=Arızalı tarafta');
  assert.match(await page.textContent('.verdict'), /MOSFET köprüsü arızalı/);
});

await step('Drone ESC: bip yok → LDO arızası', async () => {
  await go('tespit/esc/1');
  await page.click('.ansb >> text=Bip yok');
  await page.click('.ansb >> text=Yok');
  assert.match(await page.textContent('.verdict'), /MCU beslemesi yok/);
});

await step('Kaynak makinesi: şalter atıyor → IGBT + gate devresi', async () => {
  await go('tespit/kaynak/1');
  await page.click('.ansb >> text=Normal');
  await page.click('.ansb >> text=kısa');
  await page.click('.ansb >> text=Gate devresi hasarlı');
  assert.match(await page.textContent('.verdict'), /IGBT \+ gate devresi/);
});

await step('Şarj cihazı: hızlı şarj yok → protokol IC', async () => {
  await go('tespit/sarj/1');
  await page.click('.ansb >> text=Düzelmedi');
  await page.click('.ansb >> text=Normal');
  assert.match(await page.textContent('.verdict'), /protokol IC/);
});

await step('Telefon: açılış akımı analizi → NAND / yazılım', async () => {
  await go('tespit/telefon/0');
  assert.match(await page.textContent('.mstep'), /Ampermetre/);
  await page.click('.ansb >> text=Normal');
  assert.match(await page.textContent('.mstep'), /开机电流/);
  await shot('10-telefon-akim');
  await page.click('.ansb >> text=100–300');
  assert.match(await page.textContent('.verdict'), /NAND/);
});

await step('Global aramada hata kodu', async () => {
  await go('ara'); await page.fill('#aq', 'hata 18');
  assert.match(await page.textContent('#ar'), /Hata 18/);
});

await step('CSV dışa aktarma (Pro)', async () => {
  await go('servis');
  const dl = page.waitForEvent('download');
  await page.click('#csv');
  const d = await dl;
  assert.match(d.suggestedFilename(), /\.csv$/);
  await shot('07-servis-defteri');
});

await step('Quiz 10 soru tamamlanıyor', async () => {
  await go('quiz');
  for (let i = 0; i < 10; i++) { await page.click('.qopt >> nth=0'); await page.click('#next'); }
  assert.match(await page.textContent('#qz'), /\/ 10/);
});

await step('Global arama: ESR ve müşteri', async () => {
  await go('ara');
  await page.fill('#aq', 'esr');
  assert.ok(await page.locator('#ar .list-item').count() >= 2);
  await page.fill('#aq', 'vestel');
  assert.match(await page.textContent('#ar'), /Servis kaydı/);
  await page.fill('#aq', 'kısa devre');
  assert.ok(await page.locator('#ar .list-item').count() >= 1);
});

await step('Sözlük arama', async () => {
  await go('sozluk');
  await page.fill('#gq', 'mosfet');
  assert.ok(await page.locator('#gl dt').count() >= 1);
});

await step('Çevrimdışı (internetsiz) çalışma', async () => {
  await go('');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); await page.waitForTimeout(300);
  await ctx.setOffline(true);
  await page.goto(BASE + '#/hesap/renk');
  await page.waitForTimeout(300);
  assert.match(await page.textContent('#cres'), /kΩ/);
  await ctx.setOffline(false);
});

await step('Eksik bildir: not al, ayarlarda listele, kopyala, sil', async () => {
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  await go('tespit/scooter/1');
  await page.click('#fb');
  await page.fill('#ntext', 'Hall adımına resim eklenmeli');
  await page.click('.modal [data-a="1"]');
  await go('hesap/ohm');
  await page.click('#fb');
  await page.fill('#ntext', '<b>kalın</b> XSS denemesi');
  await page.click('.modal [data-a="1"]');
  await go('ayarlar');
  assert.match(await page.textContent('#view'), /Eksik notlarım \(2\)/);
  assert.equal(await page.locator('ol.notes b:has-text("kalın")').count(), 0);   // HTML çalışmadı, metin olarak kaldı
  await shot('11-eksik-notlari');
  await page.click('#ncopy');
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(clip, /\[Arıza Tespit\] Hall adımına resim eklenmeli/);
  assert.match(clip, /\[Ohm Kanunu\]/);
  await page.click('[data-del="0"]');
  assert.match(await page.textContent('#view'), /Eksik notlarım \(1\)/);
});

await step('Eksik bildir butonu alt menüyle çakışmıyor', async () => {
  await go('');
  const fb = await page.locator('#fb').boundingBox(), tab = await page.locator('#tabbar').boundingBox();
  assert.ok(fb.y + fb.height <= tab.y, 'buton alt menünün üstünde olmalı');
});

await step('Geri tuşu: pencere → üst sayfa → ana sayfa → çift basınca çıkış', async () => {
  const back = () => page.evaluate(() => window.ftBack());
  const hash = () => page.evaluate(() => location.hash);
  await go('tespit/scooter/0');
  await page.click('#fb'); await page.waitForSelector('.modal');
  assert.equal(await back(), 'modal'); assert.equal(await page.$('.modal'), null);
  assert.equal(await hash(), '#/tespit/scooter/0', 'pencere kapanınca sayfa değişmemeli');
  assert.equal(await back(), 'parent'); await page.waitForTimeout(200);
  assert.equal(await hash(), '#/tespit/scooter');
  await go('servis'); assert.equal(await back(), 'home'); await page.waitForTimeout(200);
  assert.ok(['', '#/'].includes(await hash()));
  assert.equal(await back(), 'confirm'); assert.match(await page.textContent('#toast'), /tekrar geri/);
  assert.equal(await back(), 'exit');
  await page.waitForTimeout(2100); assert.equal(await back(), 'confirm', '2 sn sonra yeniden onay istemeli');
});

await step('Tespit adımı: Nasıl ölçerim? (kademe, problar, enerji durumu)', async () => {
  await page.evaluate(() => { localStorage.setItem('du.pro', 'true'); localStorage.removeItem('du.howOpen'); });
  await go('tespit/scooter/0');
  const how = page.locator('#how');
  assert.equal(await how.getAttribute('open'), '', 'ilk açılışta açık olmalı');
  const t = await how.textContent();
  for (const w of ['Kademe / ayar', 'Kırmızı prob', 'Siyah prob', 'Adım adım', 'Okuduğun değer ne demek?']) assert.ok(t.includes(w), w);
  assert.match(await page.textContent('.mstep .mtop'), /ENERJİ VERİLİ/);
  assert.match(await page.textContent('.mstep'), /Usta notu/);
  const viz = page.locator('#how figure.probeviz svg');
  assert.equal(await viz.count(), 1, 'prob yerleşim görseli olmalı');
  assert.ok((await viz.boundingBox()).width > 250, 'görsel telefon genişliğinde okunur olmalı');
  assert.equal(await page.locator('.mstep').evaluate((e) => /[\u{1F300}-\u{1FAFF}]/u.test(e.textContent)), false, 'renkli emoji kalmamalı');
  await page.click('#how > summary'); await page.waitForTimeout(100);
  await go('tespit/scooter/0');
  assert.equal(await page.locator('#how').getAttribute('open'), null, 'kapatma tercihi hatırlanmalı');
  await page.evaluate(() => localStorage.removeItem('du.howOpen'));
});

await step('Enerjisiz adımda doğru uyarı, osiloskop adımında dalga çizimleri', async () => {
  await go('tespit/scooter/0');
  for (const i of [0, 1, 0]) { await page.click(`.ansb >> nth=${i}`); await page.waitForTimeout(80); }
  assert.match(await page.textContent('.mstep .mtop'), /ENERJİSİZ/);
  assert.match(await page.textContent('#how'), /MOSFET \/ IGBT köprüsünü faz faz/);
  await go('tespit/scooter/2'); await page.click('.ansb >> nth=1'); await page.waitForTimeout(80); await page.click('.ansb >> nth=-1'); await page.waitForTimeout(80);
  const n = await page.locator('#how figure.scope').count(); assert.ok(n >= 2, 'dalga sayısı ' + n);
  const w = (await page.locator('#how figure.scope svg').first().boundingBox()).width; assert.ok(w > 250, 'dalga genişliği ' + w);
});

await step('Sonuç ekranı: adım adım onarım prosedürü ve onarım sonrası kontrol', async () => {
  await go('tespit/scooter/0');
  for (const i of [0, 1, 0, 0]) { await page.click(`.ansb >> nth=${i}`); await page.waitForTimeout(80); }
  const pr = await page.textContent('.proc-d');
  for (const w of ['Güç MOSFET', 'Gereken alet', 'Onarım adımları', 'Yedek parçayı doğru seç', 'Onarım sonrası kontrol', 'Kök neden']) assert.ok(pr.includes(w), w);
  assert.ok(await page.locator('.proc-d .psteps input[type=checkbox]').count() >= 8);
});

await step('Ölçüm Okulu: ana sayfa girişi ve tüm dersler açılıyor', async () => {
  await go('');
  await page.click('.school-entry'); await page.waitForTimeout(100);
  assert.equal(await page.textContent('#title'), 'Ölçüm Okulu');
  const links = await page.$$eval('#view a.list-item', (as) => as.map((a) => a.getAttribute('href')));
  assert.ok(links.length >= 8, 'ders sayısı ' + links.length);
  for (const h of links) {
    await go(h.replace('#/', ''));
    assert.match(await page.textContent('.lesson h3'), /\S/);
    assert.equal(await page.$('.card.lesson:empty'), null, h + ' boş kart');
  }
  await go('okul/dalga-atlasi');
  assert.ok(await page.locator('figure.scope').count() >= 15);
  await go('ara'); await page.fill('#aq', 'osiloskop'); await page.waitForTimeout(100);
  assert.match(await page.textContent('#ar'), /Ölçüm Okulu/);
});

await step('Konsol/sayfa hatası yok', async () => { assert.deepEqual(errors, []); });

await browser.close(); server.close();
console.log(`\n${passed} test geçti${process.exitCode ? ', HATA VAR' : ''}`);
