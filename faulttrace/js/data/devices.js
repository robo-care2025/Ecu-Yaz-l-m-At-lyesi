// Cihaz bazlı arıza teşhis veritabanı
// p: olasılık (3 = yüksek, 2 = orta, 1 = düşük)
// mode: ACV, DCV, Ω, Diyot, ESR, Scope

import { BOARD_DEVICES } from './boards.js';
import { BOARD_DEVICES2 } from './boards2.js';

export const DEVICES = [
  ...BOARD_DEVICES,
  ...BOARD_DEVICES2,
  {
    id: 'smps', name: 'SMPS / Adaptör', icon: '🔌', free: true,
    blocks: ['AC giriş + sigorta', 'EMI filtre', 'Köprü + ana kondansatör (~310V)', 'PWM IC + MOSFET', 'Trafo', 'Sekonder diyot + filtre', 'Geri besleme (TL431 + optokuplör)'],
    testPoints: [
      { name: 'Ana kondansatör (bulk)', where: 'Büyük elektrolitik uçları', mode: 'DCV', expected: '≈ 310 V DC (220V şebekede)' },
      { name: 'PWM IC besleme (VCC)', where: 'IC VCC pini – GND', mode: 'DCV', expected: '12–20 V (IC’ye göre), çalışırken salınım yok' },
      { name: 'MOSFET D-S', where: 'Enerjisiz, Drain–Source', mode: 'Diyot', expected: 'Bir yönde 0.4–0.6 V, ters OL; 0.000 = kısa' },
      { name: 'Çıkış diyotu', where: 'Schottky uçları', mode: 'Diyot', expected: '0.15–0.4 V tek yön' },
      { name: 'Çıkış kondansatörleri', where: 'Sökerek veya devrede', mode: 'ESR', expected: '< 0.1 Ω (low-ESR tipler)' },
      { name: 'TL431 ref', where: 'REF pini – Anot', mode: 'DCV', expected: '2.495 V' },
    ],
    faults: [
      {
        symptom: 'Hiç çalışmıyor, sigorta atık',
        causes: [{ t: 'Kısa devre MOSFET', p: 3 }, { t: 'Köprü diyot kısa', p: 3 }, { t: 'NTC / giriş varistörü patlak', p: 2 }, { t: 'Bulk kondansatör kısa', p: 1 }],
        steps: ['Enerjisiz: MOSFET D-S diyot ölç (0.000 = kısa)', 'Köprü diyotun 4 kolunu diyot modunda ölç', 'Varistör ve NTC görsel kontrol + Ω', 'MOSFET kısaysa gate direnci ve PWM IC’yi de kontrol et (birlikte yanar)', 'Sigortayı değiştirip seri ampul (100W) ile ilk enerji ver'],
        fix: 'Kısa parçaları ve beraberinde gate direnci, sense direnci, PWM IC’yi değiştir. Seri ampulle test et.',
      },
      {
        symptom: 'Sigorta sağlam, çıkış yok',
        causes: [{ t: 'Start-up direnci açık', p: 3 }, { t: 'VCC kondansatörü kurumuş', p: 3 }, { t: 'PWM IC arızalı', p: 2 }, { t: 'Sekonderde kısa devre (koruma)', p: 2 }],
        steps: ['Bulk kondansatörde 310V var mı?', 'PWM IC VCC’de gerilim: sıfırsa start-up direnci', 'VCC salınıyorsa (tik-tak) → VCC kondansatörü veya sekonder kısa', 'Sekonder diyotları ve çıkış kondansatörlerini ölç'],
        fix: 'Start-up direnci / VCC elkosu değişimi en sık çözümdür.',
      },
      {
        symptom: 'Çıkış var ama düşük / dalgalı, tıkırdıyor',
        causes: [{ t: 'Çıkış kondansatörleri yüksek ESR', p: 3 }, { t: 'VCC kondansatörü zayıf', p: 3 }, { t: 'Optokuplör zayıf', p: 1 }, { t: 'Yük fazla / kısmi kısa', p: 2 }],
        steps: ['Çıkış kondansatörlerini ESR ile ölç', 'VCC elkosunu ESR ile ölç', 'Yükü ayırıp boşta çıkışa bak', 'Osiloskopla çıkış ripple ölç'],
        fix: 'Low-ESR 105°C kondansatörlerle değiştir.',
      },
      {
        symptom: 'Çıkış gerilimi yüksek',
        causes: [{ t: 'TL431 arızalı', p: 3 }, { t: 'Optokuplör LED’i açık', p: 2 }, { t: 'Geri besleme bölücü direnci değişmiş', p: 2 }],
        steps: ['DİKKAT: Yükü ayır, aşırı gerilim yükü yakabilir', 'TL431 REF pininde 2.495V kontrol', 'Bölücü dirençlerini ölç', 'Optokuplör LED’ini diyot modunda ölç'],
        fix: 'TL431 ve optokuplörü birlikte değiştir.',
      },
    ],
  },
  {
    id: 'tv', name: 'LED TV', icon: '📺', free: true,
    blocks: ['Power kart (standby 5V + ana gerilimler)', 'Ana kart (SoC, eMMC, DDR)', 'Backlight sürücü (boost)', 'T-con kart', 'Panel'],
    testPoints: [
      { name: 'Standby 5V', where: 'Power kart çıkış konnektörü', mode: 'DCV', expected: '5 V (fiş takılı)' },
      { name: 'PS_ON / Power On', where: 'Konnektör PS_ON pini', mode: 'DCV', expected: 'Açılınca 3.3–5 V' },
      { name: 'Ana gerilim (12/24V)', where: 'Konnektör', mode: 'DCV', expected: '12 V veya 24 V' },
      { name: 'Backlight çıkış', where: 'LED+ konnektör', mode: 'DCV', expected: '40–200 V (dikkat)' },
      { name: 'BL_ON / DIM', where: 'Konnektör', mode: 'DCV', expected: 'BL_ON 3.3V, DIM PWM' },
      { name: 'T-con VDD', where: 'T-con sigortası', mode: 'DCV', expected: '12 V veya 5 V' },
    ],
    faults: [
      {
        symptom: 'Ses var, görüntü yok (ekran karanlık)',
        causes: [{ t: 'LED şerit arızası (açık devre LED)', p: 3 }, { t: 'Backlight sürücü arızası', p: 2 }, { t: 'BL_ON sinyali gelmiyor', p: 1 }],
        steps: ['Ekrana fenerle bak: görüntü varsa sorun backlight', 'Backlight çıkışında gerilim yükselip düşüyor mu? (koruma)', 'LED tester ile şeritleri tek tek test et', 'BL_ON sinyalini ölç'],
        fix: 'Arızalı şeritleri (genelde hepsi) değiştir; akımı %10-20 düşürmek ömrü uzatır.',
      },
      {
        symptom: 'Standby ışığı yanıp sönüyor, açılmıyor',
        causes: [{ t: 'eMMC / yazılım bozuk', p: 3 }, { t: 'Ana kart DC-DC regülatör arızası', p: 2 }, { t: 'Backlight koruması', p: 2 }],
        steps: ['Ana karttaki DC-DC çıkışlarını ölç (1.0V, 1.5V, 3.3V)', 'Backlight konnektörünü ayırıp dene', 'UART log al (varsa)', 'USB ile yazılım güncellemesi dene'],
        fix: 'eMMC yazılımı yenile veya regülatör değiştir.',
      },
      {
        symptom: 'Hiç tepki yok, standby ışığı yok',
        causes: [{ t: 'Power kart standby bölümü arızalı', p: 3 }, { t: 'Sigorta / köprü', p: 2 }, { t: 'Ana kartta 5V hattında kısa', p: 1 }],
        steps: ['Konnektörde standby 5V var mı?', 'Konnektörü ayırıp boşta ölç (kısa devre mi?)', 'SMPS arıza adımlarını uygula'],
        fix: 'Power kart onarımı (SMPS bölümüne bak).',
      },
      {
        symptom: 'Görüntüde dikey/yatay çizgi, yarım ekran',
        causes: [{ t: 'T-con kart arızası', p: 2 }, { t: 'Panel source sürücü (COF) arızası', p: 3 }, { t: 'LVDS kablo', p: 1 }],
        steps: ['Kablo değiştir/temizle', 'T-con üzerindeki sigortayı ve gamma voltajlarını ölç', 'Çizgi sabit ve tek renkliyse genelde panel'],
        fix: 'Panel arızasıysa ekonomik değil; müşteriye maliyet bildir.',
      },
    ],
  },
  {
    id: 'kombi', name: 'Kombi Kartı', icon: '🔥', free: false,
    blocks: ['Besleme (trafo/SMPS)', 'MCU', 'Ateşleme trafosu', 'Gaz valf sürücü', 'Pompa/fan röleleri', 'NTC sensör girişleri', 'İyonizasyon (alev algılama)'],
    testPoints: [
      { name: 'Kart beslemesi', where: 'Regülatör çıkışı', mode: 'DCV', expected: '5 V ve 12/24 V' },
      { name: 'NTC sensör', where: 'Sensör uçları (sökülü)', mode: 'Ω', expected: '25°C ≈ 10 kΩ, 60°C ≈ 3 kΩ' },
      { name: 'Gaz valf bobini', where: 'Valf uçları', mode: 'Ω', expected: 'Tipe göre 0.8–5 kΩ' },
      { name: 'İyonizasyon akımı', where: 'Elektrot seri', mode: 'DCV', expected: 'µA seviyesi (2–10 µA)' },
      { name: 'Röle bobini', where: 'Bobin uçları', mode: 'Ω', expected: '12V röle ≈ 400 Ω' },
    ],
    faults: [
      {
        symptom: 'Ateşleme yapıyor, alev sönüyor (alev hatası)',
        causes: [{ t: 'İyonizasyon elektrotu kirli/topraklama kötü', p: 3 }, { t: 'Faz-nötr ters bağlı', p: 3 }, { t: 'Kartta iyonizasyon devresi', p: 1 }],
        steps: ['Faz-nötr yönünü kontrol et', 'Topraklama ölç', 'Elektrotu temizle, mesafeyi ayarla', 'İyonizasyon akımını ölç'],
        fix: 'Çoğu zaman kart değil, elektrot/topraklama.',
      },
      {
        symptom: 'Ekran yok, kart ölü',
        causes: [{ t: 'Sigorta / varistör', p: 3 }, { t: 'SMPS bölümü', p: 3 }, { t: 'Regülatör', p: 2 }],
        steps: ['Sigortayı ölç', 'Varistörü kontrol et (şebeke yükselmesi sonrası sık)', '5V regülatör çıkışı'],
        fix: 'Sigorta + varistör + SMPS onarımı.',
      },
      {
        symptom: 'Pompa veya fan çalışmıyor',
        causes: [{ t: 'Röle kontakları yapışmış/yanmış', p: 3 }, { t: 'Röle sürücü transistörü', p: 2 }, { t: 'Pompa/fan motoru', p: 2 }],
        steps: ['Röle çıkışında 220V var mı?', 'Röle bobinine sinyal geliyor mu?', 'Motorun sargı direncini ölç'],
        fix: 'Röle değişimi en sık çözüm.',
      },
    ],
  },
  {
    id: 'klima', name: 'Klima (İnverter)', icon: '❄️', free: false,
    blocks: ['Dış ünite PFC', 'DC bus (~310-380V)', 'IPM modül', 'Kompresör', 'İç-dış haberleşme hattı', 'Fan motor sürücü'],
    testPoints: [
      { name: 'DC bus', where: 'IPM P-N uçları', mode: 'DCV', expected: '300–380 V' },
      { name: 'IPM çıkışları', where: 'Enerjisiz, P/N – U,V,W', mode: 'Diyot', expected: 'Simetrik 0.3–0.5 V' },
      { name: 'Kompresör sargıları', where: 'U-V, V-W, U-W', mode: 'Ω', expected: 'Eşit, 0.5–3 Ω' },
      { name: 'Haberleşme hattı', where: 'S – N', mode: 'DCV', expected: 'Dalgalı 0–24V / 0–60V (markaya göre)' },
      { name: 'Ortam / boru sensörü', where: 'Sensör (sökülü)', mode: 'Ω', expected: '25°C ≈ 5/10/15 kΩ (markaya göre)' },
    ],
    faults: [
      {
        symptom: 'Dış ünite çalışmıyor, haberleşme hatası',
        causes: [{ t: 'Bağlantı kablosu / klemens', p: 3 }, { t: 'Dış ünite besleme kartı', p: 2 }, { t: 'Haberleşme optokuplörü', p: 2 }],
        steps: ['Klemenslerde gevşeklik', 'S-N arasında dalgalanan gerilim var mı?', 'Dış kartta 5V/15V beslemeler'],
        fix: 'Kablo/klemens veya optokuplör.',
      },
      {
        symptom: 'IPM / kompresör koruma hatası',
        causes: [{ t: 'IPM modül kısa', p: 3 }, { t: 'Kompresör sargı kaçağı', p: 2 }, { t: 'DC bus kondansatörleri', p: 1 }],
        steps: ['Enerjisiz IPM diyot testi (simetri)', 'Kompresör sargılar eşit mi, gövdeye kaçak var mı (megger)?', 'IPM sürücü besleme 15V'],
        fix: 'Kompresör kaçaklıysa IPM değiştirmeden önce kompresörü çöz, yoksa yeni IPM de yanar.',
      },
    ],
  },
  {
    id: 'buzdolabi', name: 'Buzdolabı Kartı', icon: '🧊', free: false,
    blocks: ['Ana kart besleme', 'İnverter kompresör sürücü', 'Defrost rezistans rölesi', 'Sensörler (NTC)', 'Fan motorları'],
    testPoints: [
      { name: 'Defrost rezistans', where: 'Rezistans uçları', mode: 'Ω', expected: '200–500 Ω' },
      { name: 'Defrost sensör', where: 'Sökülü', mode: 'Ω', expected: '0°C ≈ 27 kΩ (5k tip ≈ 16 kΩ)' },
      { name: 'Termik sigorta', where: 'Uçları', mode: 'Ω', expected: '≈ 0 Ω' },
      { name: 'Kompresör sürücü çıkışı', where: 'U,V,W', mode: 'ACV', expected: 'Çalışırken dengeli' },
    ],
    faults: [
      {
        symptom: 'Alt bölme soğutuyor, üst soğutmuyor (buzlanma)',
        causes: [{ t: 'Defrost rezistansı açık', p: 3 }, { t: 'Termik sigorta açık', p: 3 }, { t: 'Defrost sensörü', p: 2 }, { t: 'Defrost rölesi', p: 1 }],
        steps: ['Defrost devresini kart konnektöründen toplam Ω ölç', 'Sensör direncini tabloyla karşılaştır', 'Test moduyla defrost başlat'],
        fix: 'Rezistans/termik değişimi; kart nadiren.',
      },
      {
        symptom: 'Kompresör çalışmıyor (inverter)',
        causes: [{ t: 'Sürücü kart', p: 3 }, { t: 'Kompresör', p: 1 }, { t: 'Ana kart → sürücü sinyali yok', p: 2 }],
        steps: ['Sürücü kart beslemesi', 'Ana karttan gelen frekans sinyali', 'Kompresör sargıları eşit mi'],
        fix: 'Sürücü kart onarımı / değişimi.',
      },
    ],
  },
  {
    id: 'camasir', name: 'Çamaşır / Bulaşık', icon: '🌀', free: false,
    blocks: ['Besleme', 'MCU', 'Kapı kilidi', 'Su giriş valfleri', 'Tahliye pompası', 'Motor sürücü (TRIAC / inverter)', 'Isıtıcı rölesi'],
    testPoints: [
      { name: 'Kapı kilidi', where: 'Bobin uçları', mode: 'Ω', expected: 'PTC tip: 500–1500 Ω' },
      { name: 'Valf bobini', where: 'Uçları', mode: 'Ω', expected: '3–5 kΩ' },
      { name: 'Rezistans', where: 'Uçları', mode: 'Ω', expected: '2000W ≈ 24–28 Ω' },
      { name: 'Tahliye pompası', where: 'Uçları', mode: 'Ω', expected: '150–200 Ω' },
      { name: 'Motor TRIAC', where: 'A1–A2 (enerjisiz)', mode: 'Ω', expected: 'OL (yüksek); kısa ise arızalı' },
    ],
    faults: [
      {
        symptom: 'Su ısıtmıyor / sigorta (kaçak akım) attırıyor',
        causes: [{ t: 'Rezistans gövdeye kaçak', p: 3 }, { t: 'Isıtıcı rölesi', p: 2 }, { t: 'NTC sensör', p: 2 }],
        steps: ['Rezistans direnci ve gövdeye izolasyon', 'NTC değeri', 'Röle kontağı'],
        fix: 'Rezistans değişimi en sık çözüm.',
      },
      {
        symptom: 'Tambur dönmüyor',
        causes: [{ t: 'Motor kömürü bitmiş', p: 3 }, { t: 'Motor TRIAC kısa/açık', p: 2 }, { t: 'Takometre bağlantısı', p: 2 }],
        steps: ['Kömür uzunluğu', 'Takometre direnci (50–200 Ω)', 'TRIAC testi'],
        fix: 'Kömür / TRIAC değişimi.',
      },
      {
        symptom: 'Kapı kilitlenmiyor, program başlamıyor',
        causes: [{ t: 'Kapı kilidi arızası', p: 3 }, { t: 'Kilit sürücü TRIAC', p: 2 }],
        steps: ['Kilit bobin direnci', 'Karttan kilide 220V geliyor mu'],
        fix: 'Kilit değişimi.',
      },
    ],
  },
  {
    id: 'amfi', name: 'Amfi / Ses Sistemi', icon: '🔊', free: false,
    blocks: ['Trafo / SMPS', 'Simetrik besleme (±V)', 'Ön kat', 'Sürücü kat', 'Çıkış transistörleri', 'Hoparlör koruma rölesi'],
    testPoints: [
      { name: 'Simetrik besleme', where: '+V / -V – GND', mode: 'DCV', expected: 'Eşit ±V' },
      { name: 'Çıkış DC ofset', where: 'Hoparlör çıkışı – GND', mode: 'DCV', expected: '< 50 mV' },
      { name: 'Emiter dirençleri', where: '0.22 Ω dirençler', mode: 'Ω', expected: '0.22 Ω (açık = OL)' },
      { name: 'Çıkış transistörleri', where: 'B-E, B-C', mode: 'Diyot', expected: '0.5–0.7 V' },
    ],
    faults: [
      {
        symptom: 'Röle çekmiyor (koruma), ses yok',
        causes: [{ t: 'Çıkış transistörü kısa (DC ofset)', p: 3 }, { t: 'Sürücü transistörler', p: 2 }, { t: 'Koruma devresi', p: 1 }],
        steps: ['Çıkışta DC ofset ölç', 'Çıkış transistörlerini diyot modunda', 'Emiter dirençlerini ölç'],
        fix: 'Eşlenik çiftleri birlikte değiştir, bias ayarını yap.',
      },
      {
        symptom: 'Bir kanalda ses bozuk / cızırtılı',
        causes: [{ t: 'Kuru lehim', p: 3 }, { t: 'Kuplaj kondansatörü', p: 2 }, { t: 'Potansiyometre kirli', p: 2 }],
        steps: ['Sinyal enjeksiyonu / osiloskopla kat kat takip', 'Lehim kontrolü'],
        fix: 'Lehim yenileme, kontak spreyi.',
      },
    ],
  },
  {
    id: 'atx', name: 'ATX PC Güç Kaynağı', icon: '🖥️', free: false,
    blocks: ['Standby (5VSB) kaynağı', 'Ana SMPS (yarım köprü/forward)', 'Supervisor IC', 'Çıkışlar: 3.3/5/12V', 'PS_ON / PWR_OK'],
    testPoints: [
      { name: '5VSB (mor)', where: '24 pin – mor kablo', mode: 'DCV', expected: '5 V (fiş takılı)' },
      { name: 'PS_ON (yeşil)', where: 'Yeşil – siyah', mode: 'DCV', expected: 'Kapalı: 3–5 V, kısa devre edince açılır' },
      { name: 'PWR_OK (gri)', where: 'Gri – siyah', mode: 'DCV', expected: 'Açılınca 5 V' },
      { name: '12V (sarı)', where: 'Sarı – siyah', mode: 'DCV', expected: '11.4–12.6 V' },
    ],
    faults: [
      {
        symptom: 'Yeşil-siyah köprülenince açılmıyor',
        causes: [{ t: '5VSB yok veya zayıf', p: 3 }, { t: 'Supervisor IC koruma', p: 2 }, { t: 'Ana SMPS arızası', p: 2 }],
        steps: ['5VSB ölç (yük altında)', 'Standby kondansatörleri ESR', 'Supervisor koruma pinleri'],
        fix: '5VSB bölümündeki kondansatörler sık arızalanır.',
      },
      {
        symptom: 'Açılıp hemen kapanıyor',
        causes: [{ t: 'Çıkışta kısa (diyot)', p: 2 }, { t: 'Aşırı gerilim koruması', p: 2 }, { t: 'Çıkış kondansatörleri', p: 3 }],
        steps: ['Çıkış hatlarında GND’ye direnç', 'Schottky diyotları test', 'Kondansatör ESR'],
        fix: 'Arızalı diyot/kondansatör değişimi.',
      },
    ],
  },
  {
    id: 'ecu', name: 'Oto ECU (Motor Beyni)', icon: '🚗', free: false, badge: 'Nadir',
    blocks: ['Akü girişi (KL30) + kontak (KL15)', 'Ters polarite + TVS koruması', 'Ana regülatör (5V sensör ref, 3.3V MCU)', 'MCU + Flash/EEPROM', 'CAN/K-Line transceiver', 'Enjektör sürücüleri', 'Ateşleme sürücüleri (IGBT)', 'Sensör girişleri (MAP, TPS, krank, eksantrik)'],
    testPoints: [
      { name: 'KL30 / KL15', where: 'ECU konnektörü', mode: 'DCV', expected: '12–14.5 V' },
      { name: 'Sensör referansı', where: '5V ref pini – sensör GND', mode: 'DCV', expected: '4.95–5.05 V' },
      { name: 'CAN hattı', where: 'CAN-H/CAN-L – GND', mode: 'DCV', expected: 'CAN-H ≈ 2.6 V, CAN-L ≈ 2.4 V' },
      { name: 'CAN sonlandırma', where: 'Akü sökülü, CAN-H – CAN-L', mode: 'Ω', expected: '≈ 60 Ω (iki 120Ω paralel)' },
      { name: 'Enjektör bobini', where: 'Enjektör uçları', mode: 'Ω', expected: 'Yüksek empedans 12–16 Ω' },
      { name: 'Krank sensörü (endüktif)', where: 'Sensör uçları', mode: 'Ω', expected: '200–1200 Ω' },
      { name: 'Ateşleme sürücü IGBT', where: 'Enerjisiz, C-E', mode: 'Diyot', expected: 'OL / bir yönde 0.4–0.6 V' },
    ],
    faults: [
      {
        symptom: 'Diyagnoz cihazı ECU’ya bağlanmıyor',
        causes: [{ t: 'ECU beslemesi / şasesi yok', p: 3 }, { t: 'CAN transceiver arızası', p: 2 }, { t: 'Ana regülatör arızası', p: 2 }, { t: 'Flash/yazılım bozuk', p: 1 }],
        steps: ['KL30, KL15 ve GND’leri yük altında ölç', 'CAN-H/CAN-L gerilimleri', 'Akü sökülü CAN direnci (60Ω)', 'Kart üzerinde 5V/3.3V regülatör çıkışları'],
        fix: 'Önce kablo/sigorta, sonra transceiver ve regülatör. Yazılım bozuksa bench modda okuma/yazma.',
      },
      {
        symptom: 'Bir silindir çalışmıyor (enjektör/ateşleme)',
        causes: [{ t: 'Enjektör sürücü MOSFET/IC arızası', p: 3 }, { t: 'Ateşleme IGBT arızası', p: 3 }, { t: 'Bobin / enjektör', p: 2 }, { t: 'Kablo demeti', p: 2 }],
        steps: ['Bobin/enjektör değişimiyle arıza yer değiştiriyor mu?', 'Noid lamba ile enjektör sinyali', 'Kart üzerinde ilgili sürücüyü diyot modunda diğerleriyle karşılaştır'],
        fix: 'Sürücü değişimi; kısa devre bobin/enjektör yeni sürücüyü de yakar, önce onu değiştir.',
      },
      {
        symptom: 'Sensör hataları birden çok (P0xxx 5V ref düşük)',
        causes: [{ t: 'Bir sensörde kısa devre 5V ref’i çökertiyor', p: 3 }, { t: 'ECU 5V regülatör arızası', p: 2 }, { t: 'Kablo demeti sürtünme', p: 2 }],
        steps: ['5V ref’i ölç', 'Sensörleri tek tek söküp ref’in düzelip düzelmediğine bak', 'ECU tarafında ref çıkışı boşta ölç'],
        fix: 'Kısa devre yapan sensör/kablo; ECU regülatörü ancak boşta da düşükse.',
      },
      {
        symptom: 'Marş basıyor, çalışmıyor (immobilizer)',
        causes: [{ t: 'Immo eşleşme / EEPROM verisi bozuk', p: 3 }, { t: 'Anahtar transponder', p: 2 }, { t: 'Immo anten bobini', p: 2 }],
        steps: ['Diyagnozla immo durumu', 'Yedek anahtar dene', 'Anten bobin direnci'],
        fix: 'EEPROM yedeği alarak immo onarımı (yasal ve araç sahibinin izniyle).',
      },
    ],
  },
];

export const DIAG_STEPS = [
  { t: 'Güvenlik', d: 'İzolasyon trafosu, seri ampul, gözlük. Büyük kondansatörleri deşarj et (direnç ile, tornavida ile değil).' },
  { t: 'Müşteri bilgisi', d: 'Arıza ne zaman, nasıl başladı? Yıldırım, su, düşme? Önceden müdahale var mı?' },
  { t: 'Görsel kontrol', d: 'Şişmiş kondansatör, yanık iz, çatlak lehim, korozyon, kokulu parça. Büyüteç/mikroskop kullan.' },
  { t: 'Koku ve ısı', d: 'Kısa süreli enerji verip termal kamera veya parmak (dikkatli) ile ısınan parçayı bul.' },
  { t: 'Enerjisiz ölçüm', d: 'Besleme hatlarında GND’ye direnç, diyot/MOSFET kısa taraması, sigortalar.' },
  { t: 'Besleme ağacı', d: 'Girişten çıkışa beslemeleri sırayla ölç: ana gerilim → regülatörler → IC VCC’ler.' },
  { t: 'Sinyal takibi', d: 'Osiloskopla clock, PWM, haberleşme hatlarını kontrol et.' },
  { t: 'Karşılaştırma', d: 'Simetrik kanalları veya sağlam kartı karşılaştır (diyot modu imza testi).' },
  { t: 'Kök neden', d: 'Yanan parçayı değiştirmeden önce NEDEN yandığını bul; yoksa yenisi de yanar.' },
  { t: 'Onarım', d: 'Orijinal veya eşdeğer parça, doğru gerilim/sıcaklık sınıfı. Temiz lehim.' },
  { t: 'Test ve teslim', d: 'Yük altında en az 30 dk test. Servis defterine kaydet, garanti süresini yaz.' },
];
