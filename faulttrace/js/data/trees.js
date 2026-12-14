// Etkileşimli arıza tespit karar ağaçları
// Anahtar: "cihazId:arızaIndeksi" (devices.js içindeki faults sırası)
// Düğüm: { q: soru/ölçüm, where, mode, expect, a: [[cevap, sonrakiDüğüm]] }
// Sonuç: { r: arızalı parça/teşhis, fix: onarım, part: servis kaydına yazılacak parça }

import { BOARD_TREES } from './boards.js';
import { BOARD_TREES2 } from './boards2.js';

export const TREES = {
  ...BOARD_TREES,
  ...BOARD_TREES2,
  // ---------------- SMPS ----------------
  'smps:0': {
    start: 'mos',
    mos: { q: 'MOSFET Drain–Source arasını ölç', where: 'Enerjisiz, MOSFET D–S', mode: 'Diyot', expect: 'Bir yönde 0.4–0.6 V, ters OL',
      a: [['0.000 / kısa devre', 'mosR'], ['Normal', 'br']] },
    mosR: { q: 'MOSFET kısa. Gate direncini ve sense (akım algılama) direncini ölç', where: 'Gate seri direnci, Source–GND direnci', mode: 'Ω', expect: 'Gate 10–100 Ω, sense 0.1–1 Ω',
      a: [['Açık (OL) veya değer çok yüksek', 'R_mos_plus'], ['Normal', 'R_mos']] },
    br: { q: 'Köprü diyotun 4 kolunu ölç', where: 'Enerjisiz, ~ uçlar → + ve – uçları', mode: 'Diyot', expect: 'Her kol tek yönde 0.4–0.6 V',
      a: [['Bir veya daha fazla kol kısa', 'R_br'], ['Normal', 'ntc']] },
    ntc: { q: 'NTC ve varistöre bak ve ölç', where: 'Giriş bölümü', mode: 'Ω', expect: 'NTC: 2–10 Ω (soğuk), varistör OL',
      a: [['Varistör kısa / patlak', 'R_mov'], ['NTC açık', 'R_ntc'], ['Normal', 'cap']] },
    cap: { q: 'Bulk kondansatörün uçları arasını ölç', where: 'Enerjisiz, bulk kondansatör', mode: 'Ω', expect: 'Şarj olarak yükselir, OL',
      a: [['Kısa devre', 'R_cap'], ['Normal', 'R_unk']] },
    R_mos: { r: 'MOSFET kısa devre', fix: 'MOSFET’i değiştir. PWM IC’nin VCC ve gate çıkışını kontrol et. İlk enerjiyi seri ampul ile ver.', part: 'MOSFET, sigorta' },
    R_mos_plus: { r: 'MOSFET + gate/sense direnci yanmış', fix: 'MOSFET, gate direnci, sense direnci ve büyük ihtimalle PWM IC birlikte değişir. Seri ampul ile test et.', part: 'MOSFET, gate direnci, sense direnci, PWM IC, sigorta' },
    R_br: { r: 'Köprü diyot kısa devre', fix: 'Köprü diyotu değiştir. MOSFET’i de tekrar kontrol et; şebeke darbesi ikisini birden yakabilir.', part: 'Köprü diyot, sigorta' },
    R_mov: { r: 'Varistör (MOV) kısa', fix: 'Şebeke yüksek gerilim darbesi. Varistör ve sigortayı değiştir, arkasındaki katları da kontrol et.', part: 'Varistör, sigorta' },
    R_ntc: { r: 'NTC açık devre', fix: 'Aynı değer ve akımda NTC ile değiştir. Neden yandığını araştır (kısa devre sonrası aşırı akım).', part: 'NTC' },
    R_cap: { r: 'Bulk kondansatör kısa', fix: 'Aynı kapasite, 400–450 V ve 105°C kondansatörle değiştir.', part: 'Bulk kondansatör, sigorta' },
    R_unk: { r: 'Kısa devre bulunamadı', fix: 'Sigortayı değiştirip seri ampul ile enerji ver. Ampul parlak yanıyorsa kısa devre hâlâ var: primerdeki snubber diyotlarını ve PFC katını kontrol et.', part: 'Sigorta' },
  },
  'smps:1': {
    start: 'bulk',
    bulk: { q: 'Bulk kondansatörde DC gerilim var mı?', where: 'Enerjili, bulk kondansatör + / –', mode: 'DCV', expect: '≈ 310 V',
      a: [['≈ 310 V var', 'vcc'], ['0 V veya çok düşük', 'R_input']] },
    vcc: { q: 'PWM IC besleme (VCC) gerilimini ölç', where: 'PWM IC VCC pini – primer GND', mode: 'DCV', expect: '12–20 V, sabit',
      a: [['0 V', 'startup'], ['Yükselip düşüyor (tik-tak)', 'tick'], ['Normal ve sabit', 'R_ic']] },
    startup: { q: 'Start-up direncini ölç', where: 'Enerjisiz, bulk + → VCC hattındaki yüksek değerli dirençler', mode: 'Ω', expect: 'Etiket değeri (100k–1M)',
      a: [['Açık / değer yükselmiş', 'R_start'], ['Normal', 'R_ic']] },
    tick: { q: 'Sekonder çıkış hattında GND’ye kısa devre var mı?', where: 'Enerjisiz, çıkış + – GND', mode: 'Ω', expect: 'Birkaç yüz Ω ve üzeri',
      a: [['0–5 Ω kısa', 'R_sec'], ['Normal', 'vcccap']] },
    vcccap: { q: 'VCC kondansatörünün ESR’sini ölç', where: 'PWM IC yanındaki küçük elektrolitik (22–100 µF)', mode: 'ESR', expect: '< 1–2 Ω',
      a: [['Yüksek ESR', 'R_vcccap'], ['Normal', 'R_fb']] },
    R_input: { r: 'Giriş katı arızalı (sigorta / NTC / köprü açık)', fix: 'Giriş zincirini sigortadan köprüye kadar Ω ile takip et.', part: 'Giriş katı' },
    R_start: { r: 'Start-up direnci açık', fix: 'Aynı değer ve güçte direnç tak. En sık görülen SMPS arızalarından biri.', part: 'Start-up direnci' },
    R_sec: { r: 'Sekonderde kısa devre (diyot / kondansatör)', fix: 'Sekonder Schottky diyotunu ve çıkış kondansatörlerini tek tek ayırarak bul.', part: 'Sekonder diyot / kondansatör' },
    R_vcccap: { r: 'VCC kondansatörü kurumuş', fix: '105°C low-ESR kondansatörle değiştir.', part: 'VCC kondansatörü' },
    R_fb: { r: 'Geri besleme / yardımcı sargı devresi', fix: 'Yardımcı sargı diyodunu, optokuplörü ve TL431’i kontrol et.', part: 'Geri besleme devresi' },
    R_ic: { r: 'PWM IC arızalı veya MOSFET sürülemiyor', fix: 'Gate’de osiloskopla sinyal ara. Sinyal yoksa PWM IC değişir.', part: 'PWM IC' },
  },
  'smps:2': {
    start: 'esr',
    esr: { q: 'Çıkış kondansatörlerinin ESR’sini ölç', where: 'Sekonder elektrolitikleri', mode: 'ESR', expect: '< 0.1–0.3 Ω',
      a: [['Yüksek ESR / şişmiş', 'R_outcap'], ['Normal', 'vcc']] },
    vcc: { q: 'VCC kondansatörünün ESR’sini ölç', where: 'PWM IC yanındaki elektrolitik', mode: 'ESR', expect: '< 1–2 Ω',
      a: [['Yüksek', 'R_vcccap'], ['Normal', 'load']] },
    load: { q: 'Yükü ayırıp çıkışı boşta ölç', where: 'Çıkış konnektörü', mode: 'DCV', expect: 'Nominal çıkış, sabit',
      a: [['Boşta düzgün', 'R_load'], ['Boşta da dalgalı', 'R_opto']] },
    R_outcap: { r: 'Çıkış kondansatörleri kurumuş', fix: 'Tümünü low-ESR 105°C ile değiştir.', part: 'Çıkış kondansatörleri' },
    R_vcccap: { r: 'VCC kondansatörü zayıf', fix: 'Değiştir.', part: 'VCC kondansatörü' },
    R_load: { r: 'Arıza yükte (beslenen kart çok akım çekiyor)', fix: 'Beslenen kartta kısmi kısa devre ara.', part: '—' },
    R_opto: { r: 'Geri besleme zayıf (optokuplör / TL431)', fix: 'Optokuplör ve TL431’i değiştir.', part: 'Optokuplör, TL431' },
  },
  'smps:3': {
    start: 'ref',
    ref: { q: 'DİKKAT: Yükü ayır. TL431 REF gerilimini ölç', where: 'TL431 REF – Anot', mode: 'DCV', expect: '2.495 V',
      a: [['2.495 V değil', 'div'], ['2.495 V', 'opto']] },
    div: { q: 'Geri besleme bölücü dirençlerini ölç', where: 'Enerjisiz, çıkış → REF → GND dirençleri', mode: 'Ω', expect: 'Etiket değerleri',
      a: [['Biri değişmiş / açık', 'R_div'], ['Normal', 'R_tl']] },
    opto: { q: 'Optokuplör LED’ini ölç', where: 'Enerjisiz, optokuplör pin 1–2', mode: 'Diyot', expect: '1.0–1.2 V tek yön',
      a: [['OL / kısa', 'R_opto'], ['Normal', 'R_tl']] },
    R_div: { r: 'Geri besleme bölücü direnci bozuk', fix: 'Direnci değiştir.', part: 'Bölücü direnci' },
    R_tl: { r: 'TL431 arızalı', fix: 'TL431 değiştir, çıkışı yüksüz kontrol et.', part: 'TL431' },
    R_opto: { r: 'Optokuplör arızalı', fix: 'Optokuplör ve TL431’i birlikte değiştir.', part: 'Optokuplör, TL431' },
  },
  // ---------------- LED TV ----------------
  'tv:0': {
    start: 'torch',
    torch: { q: 'Ekrana fenerle yakından bak. Görüntü seçiliyor mu?', where: 'Panel ön yüzü', mode: 'Gözle', expect: 'Soluk görüntü seçilir',
      a: [['Evet, görüntü var', 'blv'], ['Hayır', 'R_board']] },
    blv: { q: 'Backlight çıkış gerilimini açılışta izle', where: 'LED+ – LED– konnektörü', mode: 'DCV', expect: 'Sabit 40–200 V',
      a: [['Yükselip 1–2 sn sonra düşüyor', 'strip'], ['Hiç gerilim yok', 'blon'], ['Sabit var ama ışık yok', 'R_strip']] },
    strip: { q: 'LED şeritleri LED tester ile tek tek test et', where: 'Panel içi şeritler', mode: 'LED tester', expect: 'Tüm LED’ler yanar',
      a: [['Yanmayan LED var', 'R_strip'], ['Hepsi yanıyor', 'R_drv']] },
    blon: { q: 'BL_ON sinyali geliyor mu?', where: 'Power kart konnektörü BL_ON', mode: 'DCV', expect: '3.3 V',
      a: [['Geliyor', 'R_drv'], ['Gelmiyor', 'R_board']] },
    R_strip: { r: 'LED şerit arızası', fix: 'Tüm şeritleri değiştir (bir LED bozulduysa diğerleri de yorgundur). Akımı %10–20 düşür.', part: 'LED şerit seti' },
    R_drv: { r: 'Backlight sürücü (boost) arızası', fix: 'Boost MOSFET’i, diyotu ve sürücü IC’yi kontrol et.', part: 'Backlight sürücü' },
    R_board: { r: 'Ana kart görüntü ve/veya BL_ON vermiyor', fix: 'Ana kart DC-DC beslemelerini ve yazılımı kontrol et.', part: 'Ana kart' },
  },
  'tv:1': {
    start: 'bl',
    bl: { q: 'Backlight konnektörünü ayırıp aç. Standby yanıp sönmesi devam ediyor mu?', where: '—', mode: 'Gözle', expect: '—',
      a: [['Durdu, ses / menü geliyor', 'R_bl'], ['Devam ediyor', 'dcdc']] },
    dcdc: { q: 'Ana kart DC-DC çıkışlarını ölç', where: 'Bobin çıkışları: 1.0 V, 1.5 V, 3.3 V', mode: 'DCV', expect: 'Nominal ±%5',
      a: [['Biri yok / düşük', 'R_dcdc'], ['Hepsi normal', 'R_emmc']] },
    R_bl: { r: 'Backlight koruması TV’yi kapatıyor', fix: 'LED şeritleri test et.', part: 'LED şerit seti' },
    R_dcdc: { r: 'Ana kart DC-DC regülatör arızası', fix: 'Regülatörü değiştir. Çıkışta kısa devre yapan MLCC olup olmadığını önce kontrol et.', part: 'DC-DC regülatör' },
    R_emmc: { r: 'Yazılım / eMMC bozuk', fix: 'USB ile yazılım güncellemesi dene, olmazsa eMMC programla.', part: 'eMMC yazılımı' },
  },
  'tv:2': {
    start: 'sb',
    sb: { q: 'Konnektörde standby 5 V var mı?', where: 'Power kart çıkışı, ana kart takılı', mode: 'DCV', expect: '5 V',
      a: [['Var', 'R_board'], ['Yok', 'sbfree']] },
    sbfree: { q: 'Konnektörü ayırıp 5 V’u boşta ölç', where: 'Power kart çıkışı', mode: 'DCV', expect: '5 V',
      a: [['Boşta 5 V var', 'R_short'], ['Boşta da yok', 'R_psu']] },
    R_board: { r: 'Ana kart açmıyor (IR / MCU / yazılım)', fix: 'Kumanda alıcısı, tuş takımı ve standby MCU’yu kontrol et.', part: 'Ana kart' },
    R_short: { r: 'Ana kartta 5 V hattında kısa devre', fix: 'Ana kartta 5 V hattını GND’ye Ω ile ölç, termal kamera ile kısa yapan parçayı bul.', part: 'Ana kart 5V hattı' },
    R_psu: { r: 'Power kart standby bölümü arızalı', fix: 'SMPS teşhisini uygula (standby).', part: 'Power kart' },
  },
  // ---------------- ATX ----------------
  'atx:0': {
    start: 'sb',
    sb: { q: '5VSB (mor kablo) gerilimini ölç', where: '24 pin mor – siyah', mode: 'DCV', expect: '5 V',
      a: [['Yok veya < 4.5 V', 'sbcap'], ['5 V var', 'pson']] },
    sbcap: { q: 'Standby bölümü kondansatörlerinin ESR’sini ölç', where: '5VSB çıkış ve VCC kondansatörleri', mode: 'ESR', expect: 'Düşük',
      a: [['Yüksek ESR', 'R_sbcap'], ['Normal', 'R_sb']] },
    pson: { q: 'PS_ON (yeşil) gerilimini ölç', where: 'Yeşil – siyah', mode: 'DCV', expect: '3–5 V',
      a: [['Var, köprüleyince 0 V oluyor ama açılmıyor', 'R_main'], ['Yok', 'R_sup']] },
    R_sbcap: { r: '5VSB kondansatörleri kurumuş', fix: 'Değiştir. Çok sık görülen arıza.', part: '5VSB kondansatörleri' },
    R_sb: { r: '5VSB kaynağı arızalı', fix: 'Standby SMPS katını (genelde TOP/VIPer IC) kontrol et.', part: 'Standby IC' },
    R_main: { r: 'Ana SMPS veya supervisor koruma', fix: 'Supervisor IC çıkışlarını ve ana anahtarlama katını kontrol et.', part: 'Ana SMPS / supervisor' },
    R_sup: { r: 'Supervisor IC beslemesi / çıkışı yok', fix: 'Supervisor IC’yi kontrol et.', part: 'Supervisor IC' },
  },
  'atx:1': {
    start: 'short',
    short: { q: 'Çıkış hatlarında GND’ye direnç ölç', where: 'Enerjisiz, 3.3 / 5 / 12 V – GND', mode: 'Ω', expect: '> 50–100 Ω',
      a: [['Bir hat kısa', 'diode'], ['Normal', 'esr']] },
    diode: { q: 'O hattın Schottky diyotunu ölç', where: 'Soğutucudaki çift diyot', mode: 'Diyot', expect: '0.15–0.4 V tek yön',
      a: [['Kısa', 'R_diode'], ['Normal', 'R_cap']] },
    esr: { q: 'Çıkış kondansatörlerinin ESR’sini ölç', where: 'Sekonder', mode: 'ESR', expect: 'Düşük',
      a: [['Yüksek', 'R_esr'], ['Normal', 'R_ovp']] },
    R_diode: { r: 'Çıkış Schottky diyotu kısa', fix: 'Diyotu değiştir.', part: 'Schottky diyot' },
    R_cap: { r: 'Çıkış kondansatörü kısa', fix: 'Kısa yapan kondansatörü bul ve değiştir.', part: 'Çıkış kondansatörü' },
    R_esr: { r: 'Çıkış kondansatörleri kurumuş (ripple → koruma)', fix: 'Tümünü değiştir.', part: 'Çıkış kondansatörleri' },
    R_ovp: { r: 'Aşırı gerilim koruması / geri besleme', fix: 'TL431 ve supervisor algılama dirençlerini kontrol et.', part: 'Geri besleme' },
  },
  // ---------------- Oto ECU ----------------
  'ecu:0': {
    start: 'pwr',
    pwr: { q: 'ECU beslemelerini yük altında ölç', where: 'ECU konnektörü: KL30, KL15, GND', mode: 'DCV', expect: '12–14.5 V, GND’ler < 0.1 V',
      a: [['Besleme yok / GND kopuk', 'R_harness'], ['Normal', 'can']] },
    can: { q: 'CAN-H ve CAN-L gerilimlerini ölç', where: 'Kontak açık, CAN-H / CAN-L – GND', mode: 'DCV', expect: 'H ≈ 2.6 V, L ≈ 2.4 V',
      a: [['0 V / 12 V / ikisi eşit', 'term'], ['Normal', 'reg']] },
    term: { q: 'Akü sökülü CAN-H – CAN-L direncini ölç', where: 'OBD pin 6 – 14', mode: 'Ω', expect: '≈ 60 Ω',
      a: [['≈ 120 Ω', 'R_term'], ['≈ 0 Ω', 'R_canshort'], ['≈ 60 Ω', 'R_trans']] },
    reg: { q: 'ECU kartı üzerinde regülatör çıkışlarını ölç', where: 'Kart üzerinde 5 V / 3.3 V', mode: 'DCV', expect: 'Nominal',
      a: [['Yok / düşük', 'R_reg'], ['Normal', 'R_flash']] },
    R_harness: { r: 'Besleme / şase hattı (sigorta, röle, kablo)', fix: 'Ana röleyi, sigortaları ve şase noktalarını kontrol et.', part: 'Kablo / sigorta / röle' },
    R_term: { r: 'Bir sonlandırma direnci yok (hat kopuk veya ECU’dan biri bağlı değil)', fix: 'Hat sürekliliğini ve diğer modülün bağlantısını kontrol et.', part: 'CAN hattı' },
    R_canshort: { r: 'CAN-H ile CAN-L kısa devre', fix: 'Modülleri tek tek ayırarak kısa yapanı bul.', part: 'CAN hattı / modül' },
    R_trans: { r: 'ECU CAN transceiver arızası', fix: 'Transceiver IC’yi (TJA1050/1040 vb.) değiştir.', part: 'CAN transceiver' },
    R_reg: { r: 'ECU ana regülatör arızası', fix: 'Regülatörü değiştir. Önce çıkışta kısa devre olmadığını kontrol et.', part: 'ECU regülatörü' },
    R_flash: { r: 'Yazılım bozuk / MCU', fix: 'Bench modda okuma yap, yedek al, yazılımı yenile.', part: 'ECU yazılımı' },
  },
  'ecu:1': {
    start: 'swap',
    swap: { q: 'Bobini veya enjektörü başka silindirle yer değiştir. Arıza yer değiştirdi mi?', where: '—', mode: 'Gözle', expect: '—',
      a: [['Evet, arıza parçayla gitti', 'R_part'], ['Hayır, aynı silindirde', 'sig']] },
    sig: { q: 'Noid lamba / osiloskop ile sürücü sinyalini kontrol et', where: 'Enjektör veya bobin soketi', mode: 'Scope', expect: 'Diğer silindirlerle aynı darbe',
      a: [['Sinyal var', 'R_wire'], ['Sinyal yok', 'harn']] },
    harn: { q: 'ECU pininden sokete kablo sürekliliğini ölç', where: 'Akü sökülü, ECU pin – soket', mode: 'Ω', expect: '< 1 Ω',
      a: [['Kopuk', 'R_harn'], ['Normal', 'drv']] },
    drv: { q: 'ECU kartında ilgili sürücüyü diğerleriyle karşılaştır', where: 'Enerjisiz, sürücü MOSFET/IGBT', mode: 'Diyot', expect: 'Diğer kanallarla aynı değer',
      a: [['Farklı / kısa', 'R_drv'], ['Aynı', 'R_mcu']] },
    R_part: { r: 'Bobin / enjektör arızalı', fix: 'Parçayı değiştir.', part: 'Bobin / enjektör' },
    R_wire: { r: 'Soket / parça bağlantısı', fix: 'Soket temasını ve parçanın direncini kontrol et.', part: 'Soket' },
    R_harn: { r: 'Kablo demeti kopuk', fix: 'Kabloyu onar.', part: 'Kablo demeti' },
    R_drv: { r: 'ECU sürücü (MOSFET / IGBT) arızası', fix: 'Sürücüyü değiştir. Kısa devre bobin/enjektör yeni sürücüyü de yakar, önce onları kontrol et.', part: 'ECU sürücü' },
    R_mcu: { r: 'Sürücüye sinyal gelmiyor (MCU / ön sürücü)', fix: 'Gate sinyalini osiloskopla takip et.', part: 'ECU ön sürücü' },
  },
  'ecu:2': {
    start: 'ref',
    ref: { q: '5 V referansı ölç', where: 'Sensör soketinde 5V ref – sensör GND', mode: 'DCV', expect: '4.95–5.05 V',
      a: [['Düşük (< 4.8 V)', 'unplug'], ['Normal', 'R_sensor']] },
    unplug: { q: 'Sensörleri tek tek sök. Ref hangisinde düzeliyor?', where: 'MAP, TPS, pedal, basınç sensörleri', mode: 'DCV', expect: 'Bir sensör sökülünce 5 V geri gelir',
      a: [['Biri sökülünce düzeldi', 'R_shortsensor'], ['Hiçbirinde düzelmedi', 'ecuref']] },
    ecuref: { q: 'ECU konnektörünü ayırıp ECU tarafında ref çıkışını ölç', where: 'ECU pini (bench)', mode: 'DCV', expect: '5 V',
      a: [['ECU tarafında düşük', 'R_reg'], ['ECU tarafında normal', 'R_harn']] },
    R_sensor: { r: 'Sensör sinyali / sensörün kendisi', fix: 'Sinyal hattını ve sensörü ayrı ayrı test et.', part: 'Sensör' },
    R_shortsensor: { r: '5 V ref’i kısa devre eden sensör', fix: 'O sensörü değiştir.', part: 'Sensör' },
    R_reg: { r: 'ECU 5 V referans regülatörü', fix: 'Regülatörü değiştir.', part: 'ECU 5V regülatör' },
    R_harn: { r: 'Kablo demetinde ref hattı GND’ye sürtmüş', fix: 'Kablo demetinde ezilme ve sürtünme ara.', part: 'Kablo demeti' },
  },
  // ---------------- Kombi ----------------
  'kombi:0': {
    start: 'pol',
    pol: { q: 'Faz–nötr yönünü kontrol et', where: 'Kombi besleme klemensi', mode: 'ACV', expect: 'Faz–toprak 230 V, nötr–toprak < 2 V',
      a: [['Ters bağlı', 'R_pol'], ['Doğru', 'gnd']] },
    gnd: { q: 'Topraklama hattını ölç', where: 'Kart toprağı – brülör gövdesi', mode: 'Ω', expect: '< 1 Ω',
      a: [['Yüksek / kopuk', 'R_gnd'], ['Normal', 'el']] },
    el: { q: 'İyonizasyon elektrotunu kontrol et', where: 'Elektrot ucu ve kablosu', mode: 'Gözle', expect: 'Temiz, doğru mesafede',
      a: [['Kirli / oksitli / mesafe bozuk', 'R_el'], ['Normal', 'R_board']] },
    R_pol: { r: 'Faz–nötr ters', fix: 'Fişi veya bağlantıyı düzelt. İyonizasyon fazın doğru yönde olmasına bağlıdır.', part: '—' },
    R_gnd: { r: 'Topraklama kötü', fix: 'Toprak bağlantısını onar.', part: 'Toprak bağlantısı' },
    R_el: { r: 'İyonizasyon elektrotu', fix: 'Temizle veya değiştir, mesafeyi ayarla.', part: 'İyonizasyon elektrotu' },
    R_board: { r: 'Kartta iyonizasyon algılama devresi', fix: 'Algılama devresindeki yüksek değerli dirençleri ve kondansatörü kontrol et.', part: 'Kombi kartı' },
  },
  // ---------------- Buzdolabı ----------------
  'buzdolabi:0': {
    start: 'tot',
    tot: { q: 'Defrost devresinin toplam direncini karttan ölç', where: 'Kart konnektöründe defrost uçları', mode: 'Ω', expect: '200–500 Ω',
      a: [['OL (açık)', 'heat'], ['Normal', 'sens']] },
    heat: { q: 'Rezistansı ve termik sigortayı ayrı ayrı ölç', where: 'Evaporatör arkası', mode: 'Ω', expect: 'Rezistans 200–500 Ω, termik ≈ 0 Ω',
      a: [['Rezistans açık', 'R_heat'], ['Termik açık', 'R_fuse']] },
    sens: { q: 'Defrost sensörünü ölç', where: 'Sökülü sensör', mode: 'Ω', expect: 'Sıcaklık tablosuna uygun',
      a: [['Tabloya uymuyor / OL', 'R_sens'], ['Uygun', 'R_relay']] },
    R_heat: { r: 'Defrost rezistansı açık', fix: 'Rezistansı değiştir.', part: 'Defrost rezistansı' },
    R_fuse: { r: 'Termik sigorta açık', fix: 'Termik sigortayı değiştir.', part: 'Termik sigorta' },
    R_sens: { r: 'Defrost sensörü arızalı', fix: 'Sensörü değiştir.', part: 'Defrost sensörü' },
    R_relay: { r: 'Kartta defrost rölesi / sürücüsü', fix: 'Test modunda röle çıkışını ölç, röleyi değiştir.', part: 'Defrost rölesi' },
  },
  // ---------------- Amfi ----------------
  'amfi:0': {
    start: 'dc',
    dc: { q: 'Hoparlör çıkışında DC ofset ölç', where: 'Röle öncesi çıkış – GND', mode: 'DCV', expect: '< 50 mV',
      a: [['Yüksek (volt seviyesi)', 'out'], ['Normal', 'R_prot']] },
    out: { q: 'Çıkış transistörlerini ölç', where: 'Enerjisiz, B-E / B-C / C-E', mode: 'Diyot', expect: '0.5–0.7 V, C-E OL',
      a: [['Kısa var', 'R_out'], ['Normal', 'R_drv']] },
    R_out: { r: 'Çıkış transistörü kısa', fix: 'Eşlenik çifti birlikte değiştir, emiter dirençlerini ölç, bias ayarını yap.', part: 'Çıkış transistörleri' },
    R_drv: { r: 'Sürücü / ön kat transistörü', fix: 'Sürücü transistörlerini ve diferansiyel katı kontrol et.', part: 'Sürücü transistörleri' },
    R_prot: { r: 'Koruma devresi arızası', fix: 'Röle bobinini ve koruma transistörlerini kontrol et.', part: 'Koruma rölesi' },
  },
};

/** Ağacın tutarlılığını doğrular: tüm bağlantılar var mı, her yol bir sonuca ulaşıyor mu */
export function validateTree(t) {
  const errs = [];
  if (!t[t.start]) errs.push('start yok');
  const seen = new Set();
  const walk = (id, path) => {
    const n = t[id];
    if (!n) { errs.push('eksik düğüm: ' + id); return; }
    if (path.includes(id)) { errs.push('döngü: ' + id); return; }
    seen.add(id);
    if (n.r) return;
    if (!n.q || !n.a?.length) { errs.push('soru/cevap yok: ' + id); return; }
    for (const [, next] of n.a) walk(next, [...path, id]);
  };
  walk(t.start, []);
  for (const k of Object.keys(t)) if (k !== 'start' && !seen.has(k)) errs.push('ulaşılamayan: ' + k);
  return errs;
}
