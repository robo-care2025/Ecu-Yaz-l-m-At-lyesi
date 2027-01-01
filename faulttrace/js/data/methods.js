// Ölçüm yöntemleri kütüphanesi: her tespit adımına "Nasıl ölçerim?" tarifi.
// pwr: 'off' = enerjisiz ölç, 'on' = enerji verili ölç, 'hv' = şebeke gerilimi (tehlikeli)
// Değerler genel kabul görmüş servis pratiği ve datasheet bilgisidir; "tipik" yazanlar modele göre değişir,
// mümkünse aynı modelin sağlam kartıyla karşılaştır (对比法).

export const METHODS = {
  dcv: {
    t: 'DC gerilim ölçümü', tool: 'Multimetre', pwr: 'on',
    dial: 'V⎓ (DCV). Kademeli cihazda beklenen değerin bir üstü: 5 V için 20 V, 48 V için 200 V.',
    red: 'Ölçülecek nokta (regülatör çıkışı, bobin ucu, konnektör pini)',
    black: 'Kartın GND’si: batarya B−, büyük elektrolitiğin şeritli (−) bacağı, konnektörün siyah kablosu',
    steps: [
      'Siyah prob COM soketinde, kırmızı prob V/Ω soketinde olsun. Kırmızı 10A soketinde kalmışsa gerilim ölçerken kısa devre yaparsın.',
      'Multimetreyi önce bilinen bir gerilimde dene (ör. 9 V pil). Pili zayıf multimetre yanlış değer gösterir.',
      'Siyah probu krokodil uçla GND’ye sabitle. Elin serbest kalır, prob kayıp kısa devre yapmaz.',
      'Cihaza enerji ver, kırmızı probu ölçüm noktasına dik ve sabit tut.',
      'Değer 2–3 saniye sabitlendikten sonra oku ve kaydet.',
    ],
    read: [
      ['Beklenen değer (±%5)', 'Hat sağlam, bir sonraki kademeye geç.'],
      ['Eksi (−) işaretli değer', 'Problar ters. Değer doğrudur, sadece yönü ters.'],
      ['0 V', 'Gerilim gelmiyor: önceki kademe (regülatör, sigorta, seri eleman) veya hat kısa devre.'],
      ['Beklenenden düşük', 'Hat yük altında çöküyor (kısa / aşırı yük) veya regülatör zayıf. Yükü ayırıp tekrar ölç.'],
      ['Sürekli oynayan değer', 'Ripple, temassızlık veya regülatör salınımı. Osiloskopla bak.'],
    ],
    err: [
      'Prob ucunu iki pine birden değdirmek: SMD bacaklar arasında kısa devre yapıp parçayı yakar. İnce uçlu prob kullan.',
      'Yanlış GND: şebekeli kartlarda primer (sıcak) taraf ile sekonder (soğuk) tarafın GND’si farklıdır.',
    ],
  },

  'dcv-hv': {
    t: 'Şebekeli kartta DC gerilim ölçümü', tool: 'Multimetre (CAT II/III, 600 V)', pwr: 'hv',
    dial: 'V⎓ (DCV), 1000 V veya otomatik. Bulk kondansatör ~310 V DC (230 V AC × 1.41) gösterir.',
    red: 'Ölçülecek nokta', black: 'Ölçülen tarafın kendi GND’si: primerde bulk kondansatör (−), sekonderde çıkış GND’si',
    steps: [
      'Kartı izolasyon trafosu üzerinden besle. Yoksa en azından kaçak akım rölesi (30 mA) olan prizde çalış.',
      'Enerji yokken probları yerleştir, krokodil uçla sabitle. Enerji verildiğinde karta elini sokma.',
      'Tek el kuralı: diğer elin cebinde veya masada olsun. Akım kalbinden geçmesin.',
      'Enerji ver, değeri oku, enerjiyi kes. Problara ancak kondansatör boşaldıktan sonra dokun.',
    ],
    read: [
      ['Bulk ≈ 300–330 V', 'Giriş, köprü diyot ve NTC sağlam.'],
      ['Bulk 0 V', 'Sigorta, NTC veya köprü diyot açık.'],
      ['Sekonder 0 V, primer normal', 'SMPS çalışmıyor: start-up direnci, PWM IC, MOSFET veya geri besleme.'],
    ],
    err: ['Enerji kesildikten sonra bulk kondansatör dakikalarca 300 V tutabilir. Her işten önce ölç: 0 V olmalı.'],
    safe: 'ÖLÜMCÜL GERİLİM. 300 V DC kalbi durdurabilir. Emin değilsen ölçme, ustana sor.',
  },

  'dcv-hall': {
    t: 'Hall sensör sinyallerini multimetreyle ölçme', tool: 'Multimetre', pwr: 'on',
    dial: 'V⎓ (DCV), 20 V kademe',
    red: 'Sırayla sarı, yeşil, mavi hall sinyal kabloları (konnektör arkasından, kablo içine iğne ile)',
    black: 'Hall konnektörünün siyah kablosu (GND)',
    steps: [
      'Hall konnektörü takılı kalsın. Kablonun arkasından ince iğne veya arka-prob ucu ile temas et.',
      'Önce kırmızı (+5 V) kabloyu ölç: 4.8–5.2 V olmalı. Yoksa sinyal ölçmenin anlamı yok.',
      'Tekeri elle çok yavaş çevir. Her sinyal kablosunda değer 0 V ile ~5 V arasında atlamalı.',
      'Üç kabloyu da ayrı ayrı dene. Çeyrek tur içinde her biri birkaç kez değişmeli.',
    ],
    read: [
      ['Üçü de 0 ↔ 5 V değişiyor', 'Hall sensörleri ve kablo sağlam.'],
      ['Biri hep 0 V veya hep 5 V', 'O sensör veya kablosu arızalı.'],
      ['Değer 2–3 V civarında takılı', 'Sensör yarı arızalı veya pull-up direnci yok.'],
    ],
    err: ['Tekeri hızlı çevirmek: multimetre yetişemez, hep ortalama (~2.5 V) görürsün. Çok yavaş çevir.'],
  },

  'dcv-signal': {
    t: 'Sensör / kol sinyali ölçümü (gaz, fren, potansiyometre)', tool: 'Multimetre', pwr: 'on',
    dial: 'V⎓ (DCV), 20 V kademe',
    red: 'Sinyal kablosu (genelde yeşil veya beyaz)', black: 'Aynı konnektörün GND kablosu (siyah)',
    steps: [
      'Önce besleme kablosunu ölç (genelde kırmızı, ~5 V). Besleme yoksa sinyal de olmaz.',
      'Kol bırakılıyken sinyali ölç ve not al.',
      'Kolu yavaşça sonuna kadar çevir/sık. Değer düzgün ve kesintisiz artmalı.',
      'Kolu bırak: değer hemen başlangıç değerine dönmeli.',
    ],
    read: [
      ['Bırakılı ≈ 0.8 V, tam ≈ 3.5–4.2 V (hall tipi, tipik)', 'Kol sağlam.'],
      ['Bırakılıyken bile yüksek', 'Kol takılı / sensör arızalı: kontrol kartı hata verir veya motoru kilitler.'],
      ['Değer atlıyor, kesiliyor', 'Kablo veya konnektör temassız.'],
    ],
    err: ['Kart tarafından değil, kol tarafından kablo kopabilir: kabloyu esneterek ölç.'],
  },

  acv: {
    t: 'AC şebeke gerilimi ölçümü', tool: 'Multimetre (CAT III)', pwr: 'hv',
    dial: 'V~ (ACV), 750 V veya otomatik', red: 'Faz / AC giriş ucu', black: 'Nötr / diğer AC ucu',
    steps: [
      'Probların izolasyonu sağlam, uç koruyucuları takılı olsun.',
      'Ölçmeden önce multimetreyi bilinen bir prizde dene (≈ 220–230 V).',
      'Tek elle çalış, ayakkabın kuru zeminde olsun.',
    ],
    read: [['≈ 220–230 V', 'Şebeke karta ulaşıyor.'], ['0 V', 'Kablo, fiş, sigorta veya şalter açık.']],
    err: ['DCV kademede AC ölçmek ≈ 0 V gösterir. Kademeyi kontrol et.'],
    safe: 'ÖLÜMCÜL GERİLİM. Probun metal kısmına dokunma.',
  },

  'ohm-gnd': {
    t: 'Toprağa (GND’ye) direnç ölçümü – 对地阻值法', tool: 'Multimetre', pwr: 'off',
    dial: 'Ω, 200 Ω kademesinden başla, değer büyükse 2 kΩ / 20 kΩ’a çık',
    red: 'Ölçülen besleme hattı (regülatör çıkışı, bobin ucu, kondansatörün + ucu)', black: 'Kartın GND’si',
    steps: [
      'Enerjiyi kes, bataryayı / fişi çıkar. Büyük kondansatörleri boşalt (ölç: 0 V olmalı).',
      'Probları birbirine değdir: ekrandaki 0.2–0.5 Ω prob direncidir, sonuçtan çıkar.',
      'Probları yerleştir ve 3–5 saniye bekle: kondansatörler şarj olurken değer yükselir. Son değeri oku.',
      'Probları ters çevirip tekrar ölç. İki değeri de not al.',
      'En güvenilir yöntem: aynı noktayı sağlam bir kartta ölçüp karşılaştırmak (对比法).',
    ],
    read: [
      ['0–5 Ω, hiç yükselmiyor', 'Hatta kısa devre var: MLCC, MOSFET, diyot veya IC kısa. Akım enjeksiyonuna geç.'],
      ['Önce düşük, sonra yükseliyor', 'Normal: hattaki kondansatörler şarj oluyor.'],
      ['Sağlam kartla aynı', 'Hatta statik kısa yok.'],
      ['Sağlam karttan belirgin düşük', 'Kısmi kısa (sızdıran IC / kondansatör).'],
    ],
    err: [
      'Düşük gerilimli çekirdek hatları (1.0–1.8 V CPU / GPU) normalde de birkaç Ω gösterebilir. Bu yüzden sağlam kartla karşılaştır.',
      'Enerji varken Ω ölçmek multimetrenin sigortasını veya kendisini yakar.',
    ],
  },

  ohm: {
    t: 'Direnç ölçümü', tool: 'Multimetre', pwr: 'off',
    dial: 'Ω. Beklenen değerin bir üstündeki kademe (10 Ω gate direnci için 200 Ω)',
    red: 'Parçanın bir ucu', black: 'Parçanın diğer ucu',
    steps: [
      'Enerjiyi kes, kondansatörleri boşalt.',
      'Probları birbirine değdir, prob direncini not al.',
      'Parçanın iki ucunu ölç. Devre üzerinde paralel parçalar değeri düşürebilir.',
      'Şüpheli değerde parçanın bir bacağını kaldırıp (sökerek) tekrar ölç.',
    ],
    read: [
      ['Etiket değeri ±%5', 'Direnç sağlam.'],
      ['OL / 1 (sonsuz)', 'Açık devre: direnç yanmış, sigorta atmış, sargı kopuk.'],
      ['Etiketten düşük', 'Devrede paralel yol var veya parça bozuk. Bacak kaldırıp doğrula.'],
    ],
    err: ['Parmaklarınla iki probu birden tutmak: vücut direncin (100 kΩ+) ölçüme eklenir.'],
  },

  'ohm-motor': {
    t: 'Motor sargısı (faz) direnci', tool: 'Multimetre', pwr: 'off',
    dial: 'Ω, 200 Ω kademe (en düşük kademe)',
    red: 'Faz kablosu 1, sonra 2, sonra 3', black: 'Diğer faz kablosu; kaçak testinde motor gövdesi / aks',
    steps: [
      'Motor faz kablolarını kontrol kartından AYIR. Kart bağlıyken ölçüm yanıltır.',
      'Probları birbirine değdir, prob direncini not al (ör. 0.3 Ω). Sonuçlardan bunu çıkar.',
      'Sarı–yeşil, yeşil–mavi, mavi–sarı arasını ölç. Üçü birbirine çok yakın olmalı.',
      'Her fazdan motor gövdesine (aks) ölç: OL olmalı.',
    ],
    read: [
      ['Üçü eşit (tipik 0.1–0.5 Ω)', 'Sargılar sağlam.'],
      ['Biri belirgin farklı / OL', 'Sargı kopuk veya yanık: motor arızalı.'],
      ['Fazdan gövdeye düşük değer', 'Sargı gövdeye kaçak (su / yanık izolasyon). Bu motor yeni MOSFET’leri de yakar.'],
    ],
    err: ['Çok düşük değerleri ucuz multimetre doğru ölçmez. Önemli olan üç değerin birbirine eşit olması.'],
  },

  cont: {
    t: 'Süreklilik (kablo / iz) testi', tool: 'Multimetre', pwr: 'off',
    dial: 'Süreklilik (🔊 buzzer sembolü)',
    red: 'Kablonun / izin bir ucu', black: 'Aynı kablonun diğer ucu',
    steps: [
      'Enerjiyi kes. Probları birbirine değdir: cihaz ötmeli.',
      'Kablonun iki ucunu ölç. Ötüyorsa kablo bağlı.',
      'Ölçerken kabloyu kıvır, katlanma noktasında esnet. Ses kesilip geliyorsa kablo içinden kopuk.',
      'Komşu kablolar arasında da ölç: ötmemeli (kısa devre yok).',
    ],
    read: [['Sürekli ötüyor', 'Kablo sağlam.'], ['Hiç ötmüyor', 'Kopuk.'], ['Esnetince kesiliyor', 'İçten kopuk, değiştir.'], ['Komşu kablo ile ötüyor', 'Kablolar arası kısa (ezilme).']],
    err: ['Buzzer 30–50 Ω altını “bağlı” sayar. Gerçek değeri Ω kademesinde gör.'],
  },

  diode: {
    t: 'Diyot kademesiyle ölçüm', tool: 'Multimetre', pwr: 'off',
    dial: 'Diyot (▶| sembolü). Ekran, eklemdeki gerilim düşümünü volt olarak gösterir.',
    red: 'Diyotun anodu (çizgisiz uç)', black: 'Diyotun katodu (çizgili uç)',
    steps: [
      'Enerjiyi kes, kondansatörleri boşalt.',
      'Kırmızı anoda, siyah katoda: iletim değeri görülmeli.',
      'Probları ters çevir: OL görülmeli.',
      'Devre üzerinde şüpheli değerde parçanın bir bacağını kaldırıp tekrar ölç.',
    ],
    read: [
      ['Düz 0.4–0.7 V, ters OL', 'Silisyum diyot sağlam (Schottky 0.15–0.4 V).'],
      ['İki yönde 0.000–0.050', 'Kısa devre.'],
      ['İki yönde OL', 'Açık devre.'],
      ['İki yönde de düşük değer (ör. 0.2 / 0.3)', 'Sızdırıyor; değiştir.'],
    ],
    err: ['LED ve zener testinde ucuz multimetrelerin diyot gerilimi (~2–3 V) yetmeyebilir.'],
  },

  'diode-gnd': {
    t: 'Diyot kademesinde toprak değeri – 二极管对地值', tool: 'Multimetre', pwr: 'off',
    dial: 'Diyot (▶|)', red: 'GND (dikkat: kırmızı GND’de!)', black: 'Ölçülen pin / test noktası',
    steps: [
      'Çin onarım ekolünün temel yöntemi: kırmızı prob GND’ye, siyah prob ölçülen noktaya.',
      'Ekrandaki değeri not al. Her pinin kendine has bir değeri vardır (ör. 0.350, 0.520).',
      'Aynı noktayı sağlam kartta veya şemadaki değer listesinde karşılaştır.',
    ],
    read: [['Sağlam kartla aynı (±0.05)', 'O hat / pin sağlam.'], ['0.000–0.050', 'Hat GND’ye kısa.'], ['OL (sağlamda değer var)', 'Hat kopuk (iz, via, çatlak lehim).']],
    err: ['Değer listesi ve sağlam kart olmadan bu yöntem tek başına kesin sonuç vermez.'],
  },

  'diode-bridge': {
    t: 'MOSFET / IGBT köprüsünü faz faz ölçme', tool: 'Multimetre', pwr: 'off',
    dial: 'Diyot (▶|)',
    red: 'Alt MOSFET’ler için B− ; üst MOSFET’ler için sırayla fazlar',
    black: 'Alt MOSFET’ler için sırayla fazlar ; üst MOSFET’ler için B+',
    steps: [
      'Bataryayı ayır, motor faz kablolarını da karttan ayır. Bus kondansatörünü boşalt (0 V ölç).',
      'ALT MOSFET’ler: kırmızı B−, siyah sırayla faz 1, faz 2, faz 3. Bu MOSFET’in iç (body) diyotudur.',
      'ÜST MOSFET’ler: kırmızı sırayla faz 1, 2, 3; siyah B+.',
      'Ters yönler (siyah B−, kırmızı faz): OL veya kondansatör şarjıyla yükselen değer görülmeli.',
      'B+ ile B− arası (iki yön): kısa olmamalı.',
      'Altı değeri bir tabloya yaz: üç faz aynı satırda birbirine eşit olmalı.',
    ],
    read: [
      ['Üç fazda eşit 0.3–0.6 V (tipik)', 'Köprü sağlam.'],
      ['Bir fazda 0.000–0.050', 'O fazın MOSFET’i kısa. Paralel MOSFET varsa hepsi aynı ölçülür: bacak kaldırarak hangisi olduğunu bul.'],
      ['Bir faz diğerlerinden farklı (ör. 0.45 / 0.45 / 0.62)', 'O fazda açık MOSFET veya kopuk iz.'],
      ['B+ – B− kısa', 'Aynı fazın üst ve alt MOSFET’i birlikte kısa (shoot-through) veya bus kondansatörü kısa.'],
    ],
    err: [
      'Motor bağlıyken ölçmek: sargılar fazları birbirine bağladığından tüm fazlar aynı görünür.',
      'Sadece kısa olan MOSFET’i değiştirmek: aynı fazın eşi de zarar görmüştür. Faz çiftini birlikte değiştir.',
    ],
  },

  dca: {
    t: 'Akım ölçümü (ampermetre)', tool: 'Multimetre veya akım göstergeli güç kaynağı', pwr: 'on',
    dial: 'A⎓ (DCA). Kırmızı probu 10A soketine tak!',
    red: 'Kaynak tarafı (+)', black: 'Yük tarafı: devre açılıp ampermetre araya SERİ bağlanır',
    steps: [
      'Akım ölçmek için devreyi aç: ampermetre kaynağın + ucu ile kartın + girişi arasına seri girer.',
      'Kırmızıyı 10A soketine al. Akımı bilmiyorsan en yüksek kademeden başla.',
      'Enerji ver, akımı oku. 10A kademede 10–15 saniyeden uzun ölçme.',
      'BİTİNCE kırmızı probu hemen V/Ω soketine geri tak.',
    ],
    read: [['Beklenen boşta akım', 'Kart normal çekiyor.'], ['Sıfır', 'Kart açılmıyor veya devre açık.'], ['Çok yüksek', 'Kısa devre veya sürekli çalışan yük.']],
    err: ['Prob 10A soketindeyken gerilim ölçmeye kalkmak: kaynağı kısa devre eder, multimetre sigortası atar veya patlar.'],
  },

  boot: {
    t: 'Açılış akımı analizi – 开机电流 (telefon / tablet)', tool: 'Ayarlı DC güç kaynağı (akım göstergeli)', pwr: 'on',
    dial: 'Güç kaynağı: 4.0–4.2 V, akım sınırı 1–2 A. Batarya yerine boot kablosu ile bağla.',
    red: 'Batarya konnektörü + (boot kablosu)', black: 'Batarya konnektörü −',
    steps: [
      'Bataryayı çıkar, telefonu güç kaynağına boot kablosuyla bağla.',
      'Güç kaynağını 4.0 V ve 1 A sınıra ayarla, açık.',
      'Bağlar bağlamaz akım göstergesine bak (power butonuna basmadan).',
      'Power butonuna bas ve akımın nasıl değiştiğini 30 saniye izle. Değerleri not al.',
    ],
    read: [
      ['Basmadan akım çekiyor', 'Ana hatta kaçak / kısa (VBAT / VPH_PWR hattı).'],
      ['Basınca hiç değişmiyor (0 mA)', 'Power butonu, PMIC açılmıyor veya ana besleme yok.'],
      ['Basınca küçük bir akım (≈ 20–80 mA) çekip kalıyor', 'Kristal / CPU / bellek: sistem ilerlemiyor.'],
      ['Akım yükselip dalgalanıyor, sonra düşüp tekrar başlıyor', 'Yazılım / bellek (NAND / eMMC) arızası: açılış döngüsü.'],
      ['Akım sınırına dayanıyor', 'Kısa devre: termal kamera / kolofon ile ısınan parçayı bul.'],
    ],
    err: ['Gerilimi 4.4 V üstüne çıkarmak telefonu yakabilir. Akım sınırını yüksek bırakmak kısa devrede parça yakar.'],
  },

  usb: {
    t: 'USB ampermetre ile şarj ölçümü', tool: 'USB ampermetre (USB tester)', pwr: 'on',
    dial: 'Tester, şarj cihazı ile kablo arasına takılır; gerilim, akım ve protokol gösterir.',
    red: '—', black: '—',
    steps: [
      'Testeri şarj adaptörüne tak, kabloyu testere tak, cihazı bağla.',
      'Önce cihaz bağlı değilken boşta gerilimi oku (≈ 5.0–5.2 V).',
      'Cihazı bağla: akım ve gerilimi oku. Hızlı şarjda gerilim 9 / 12 / 20 V’a çıkabilir.',
      'Bilinen sağlam bir kabloyla tekrar dene: kablo arızası çok sık.',
    ],
    read: [['5 V, 0.00 A', 'Cihaz şarj kabul etmiyor: soket, OVP IC veya şarj IC.'], ['Akım çok düşük (< 0.2 A)', 'Kablo / soket teması veya şarj IC sınırlıyor.'], ['Gerilim yükte 4.5 V altına çöküyor', 'Adaptör veya kablo zayıf.']],
    err: ['Ucuz kablolar uzunluk ve ince damar yüzünden akımı düşürür. Önce kabloyu ele.'],
  },

  'psu-inject': {
    t: 'Akım enjeksiyonu ile kısa devre bulma – 跑电流法', tool: 'Ayarlı güç kaynağı (CC/CV) + termal kamera veya izopropil alkol / kolofon',
    pwr: 'on',
    dial: 'Güç kaynağı: gerilimi hattın normal geriliminden DÜŞÜK ayarla (1.8 V hat için 1 V, 3.3 V için 1.5–2 V). Akım sınırı 0.5–1 A ile başla.',
    red: 'Kısa devre olan hat (kondansatörün + ucu gibi geniş bir nokta)', black: 'Kartın GND’si',
    steps: [
      'Güç kaynağının çıkışı kapalıyken gerilim ve akım sınırını ayarla.',
      'Problar kısa devre hatta ve GND’ye bağlanır. Çıkışı aç: kaynak “CC” moduna geçer (akım sınırında).',
      'Akımı yavaş yavaş 1–3 A’ya kadar artır. Kısa devre olan parça ısınmaya başlar.',
      'Isınan parçayı bul: termal kamera, karta sürülen izopropil alkolün ilk buharlaştığı yer, veya kolofon dumanıyla kaplanmış bölgede ilk eriyen yer (松香法).',
      'Bulduğun parçayı sök, hattın GND’ye direncini tekrar ölç: kısa kalktıysa doğru parça.',
    ],
    read: [['Tek bir küçük parça ısınıyor', 'O parça kısa: genelde MLCC kondansatör.'], ['IC ısınıyor', 'IC içten kısa. Ama önce aynı hattaki kondansatörleri kontrol et.'], ['Hiçbir şey ısınmıyor', 'Akımı biraz artır veya kısa kartın iç katmanında / BGA altında.']],
    err: ['Gerilimi hattın normal değerinden yüksek vermek sağlam parçaları da yakar.', 'Akımı aniden yüksek vermek: parça değil, ince iz yanar.'],
  },

  'dim-bulb': {
    t: 'Seri ampulle güvenli ilk enerji – 串灯泡法', tool: 'Seri ampul düzeneği (60–100 W akkor ampul)', pwr: 'hv',
    dial: 'Prizden gelen fazın üzerine akkor ampul seri bağlanır, kart bu düzenekten beslenir.',
    red: '—', black: '—',
    steps: [
      'Akkor (LED değil) 60–100 W ampulü bir duy ile fazın üzerine seri bağla. Düzeneği yalıtımlı bir kutuya yap.',
      'Onarılan kartı bu düzenekten besle.',
      'Enerji ver ve ampulü izle.',
    ],
    read: [['Bir an parlayıp söner veya çok sönük yanar', 'Normal: kondansatörler şarj oldu, kart az çekiyor.'], ['Sürekli tam parlak yanar', 'Kartta hâlâ kısa devre var. Kes, tekrar ölç.'], ['Yanıp sönerek titreşir', 'SMPS çalışıp korumaya giriyor: çıkış kısa veya geri besleme arızası.']],
    err: ['Yüksek güçlü cihazlar (kaynak makinesi, klima) ampulle tam yükte çalışmaz; sadece ilk enerji testi içindir.'],
    safe: 'Şebeke gerilimi. Düzeneği açık kablo bırakmadan yap.',
  },

  esr: {
    t: 'Elektrolitik kondansatör ESR ölçümü', tool: 'ESR metre (veya ESR ölçen komponent test cihazı)', pwr: 'off',
    dial: 'ESR metre devre üzerinde ölçebilir (düşük test gerilimi). Kapasite ölçümü için kondansatör sökülmelidir.',
    red: 'Kondansatörün + ucu', black: 'Kondansatörün − ucu (gövdedeki şeritli taraf)',
    steps: [
      'Enerjiyi kes ve kondansatörü BOŞALT. Dolu kondansatör ESR metreyi bozar.',
      'Probları bacaklara bastır, değeri oku.',
      'Değeri kondansatörün datasheet ESR değeri veya ESR metre üzerindeki tabloyla karşılaştır.',
      'Gövdeye de bak: tepesi şişmiş, altından sızıntı varsa ölçmeden değiştir.',
    ],
    read: [['Düşük (tablo değeri civarında)', 'Kondansatör sağlam.'], ['Tablo değerinin 2–3 katı veya üstü', 'Kurumuş. Değiştir.'], ['OL', 'İçten kopuk.']],
    err: ['Küçük kapasitelerin (1–10 µF) ESR’si doğal olarak yüksektir (birkaç Ω). Hep tabloya bak.', 'Kapasite normal çıkması kondansatörün sağlam olduğunu göstermez: kurumuş kondansatörde kapasite normal, ESR yüksek olabilir.'],
  },

  'scope-basic': {
    t: 'Osiloskopla sinyal görme (temel)', tool: 'Osiloskop', pwr: 'on',
    dial: 'Prob ×10, kanal DC kuplaj. Önce AUTO / AUTOSET tuşuna bas, sonra V/div ve zaman/div ayarını incelt.',
    red: 'Prob ucu: ölçülen nokta', black: 'Prob toprak klipsi: kartın GND’si (en yakın GND noktası)',
    steps: [
      'Probu ×10’a al, osiloskopta da kanal ×10 seçili olsun. Ekrandaki V/div bu sayede doğru gösterilir.',
      'Toprak klipsini GND’ye tak, ucu ölçüm noktasına değdir.',
      'AUTO tuşuna bas. Sonra dikey (V/div) ayarla dalgayı ekranın 4–6 karesine sığdır.',
      'Yatay (zaman/div) ayarla 2–4 periyot görünsün.',
      'Tetik (trigger) seviyesini dalganın ortasına al ki görüntü kaymasın.',
    ],
    read: [['Beklenen dalga şekli', 'Sinyal sağlam.'], ['Düz çizgi', 'Sinyal yok.'], ['Gürültülü / bozuk', 'Önce toprak bağlantını kontrol et, sonra devreyi.']],
    err: ['Toprak klipsini GND dışında bir noktaya takmak: osiloskobun toprağı şebeke toprağına bağlıdır, o noktayı kısa devre eder.'],
  },

  'scope-pwm': {
    t: 'Osiloskopla gate (PWM) sinyali ölçme', tool: 'Osiloskop', pwr: 'on',
    dial: 'Prob ×10, DC kuplaj, 5 V/div, 20 µs/div, tetik yükselen kenar ~5 V',
    red: 'Prob ucu: ALT MOSFET’in gate bacağı (veya gate direncinin MOSFET tarafı)',
    black: 'Toprak klipsi: B− (alt MOSFET’in source’u)',
    steps: [
      'Tekeri havaya kaldır. Motor serbest dönebilsin.',
      'Toprak klipsini B−’ye sabitle, prob ucunu alt MOSFET gate’ine değdir (krokodil veya prob kancası).',
      'Kartı aç, gaza yavaşça bas. Gate’te PWM görünmeli.',
      'Gazı artırdıkça darbe genişliği (doluluk) değişmeli.',
      'Üç fazın alt gate’lerini sırayla ölç ve dalgaları karşılaştır: aynı olmalılar.',
      'ÜST MOSFET gate’ini B−’ye göre ölçme: o sinyal faz ucuna göredir. Ya diferansiyel prob kullan ya da üst tarafı enerjisiz (Ω / diyot) kontrol et.',
    ],
    read: [
      ['0 V ↔ 12–15 V temiz kare (tipik)', 'Sürücü ve gate devresi sağlam.'],
      ['Genlik 10 V altında', 'Sürücü beslemesi düşük, bootstrap diyotu / kondansatörü veya sürücü IC zayıf.'],
      ['Kenarlar yuvarlak', 'Gate direnci yükselmiş veya MOSFET gate’i bozulmuş (kapasitesi değişmiş).'],
      ['Hiç sinyal yok, diğer fazlarda var', 'O fazın sürücü çıkışı arızalı.'],
      ['Hiçbir fazda yok', 'MCU PWM vermiyor: hall, gaz, fren veya koruma girişi engelliyor.'],
    ],
    waves: ['gate-ok', 'gate-low', 'gate-slow', 'gate-none'],
    err: ['Gaz verirken prob kayarsa gate ile drain’i kısa edip MOSFET’i yakarsın. Prob kancası veya lehimli test teli kullan.'],
  },

  'scope-phase': {
    t: 'Osiloskopla faz çıkışlarını karşılaştırma', tool: 'Osiloskop', pwr: 'on',
    dial: 'Prob ×10, DC kuplaj, 36 V sistemde 10 V/div, 48 V’ta 20 V/div, 20 µs/div (PWM darbelerini görmek için)',
    red: 'Prob ucu: faz kablosu (karttaki faz çıkış vidası)', black: 'Toprak klipsi: B−',
    steps: [
      'Teker havada, motor bağlı. Kartı aç ve gazı hafifçe tut.',
      'Faz 1, faz 2, faz 3’ü sırayla ölç. Her biri 0 V ile bus gerilimi arasında doğranmış dalga göstermeli.',
      'Üç dalganın genliği ve şekli aynı olmalı.',
    ],
    read: [['Üç faz aynı', 'Çıkış katı sağlam.'], ['Bir faz hep 0 V', 'O fazın alt MOSFET’i kısa veya üst MOSFET hiç iletmiyor.'], ['Bir faz hep bus geriliminde', 'O fazın üst MOSFET’i kısa.']],
    waves: ['phase-ok', 'phase-dead'],
    err: ['Prob ×1’de iken 48 V ölçmek çoğu osiloskopta sorun değil ama ×10 daha güvenli ve doğru.'],
  },

  'scope-hall': {
    t: 'Osiloskopla hall sensörlerini ölçme', tool: 'Osiloskop (2–4 kanal ideal)', pwr: 'on',
    dial: 'Prob ×10, DC kuplaj, 5 V/div (2 V/div da olur), 10 ms/div, tetik CH1 yükselen ~2.5 V',
    red: 'CH1 sarı, CH2 yeşil, CH3 mavi hall sinyal kablosu', black: 'Hepsinin toprağı: hall konnektörünün siyah kablosu',
    steps: [
      'Hall konnektörü takılı kalsın, kabloların arkasından ölç.',
      'Tekeri elle sabit hızla çevir.',
      'Her kanal 0 V ile ~5 V arasında kare dalga göstermeli. Doluluk ~%50.',
      'Üç dalga birbirinden 1/3 periyot kaymış olmalı (120° motor).',
    ],
    read: [['Üçü kare ve sırayla kayık', 'Hall sensörleri sağlam.'], ['Bir kanal sabit', 'O sensör / kablo arızalı.'], ['Kenarlarda titreme (çift sıçrama)', 'Pull-up / filtre kondansatörü sorunu, parazit veya sensör zayıf.']],
    waves: ['hall-ok', 'hall-stuck'],
    err: [],
  },

  'scope-xtal': {
    t: 'Osiloskopla MCU kristalini ölçme', tool: 'Osiloskop', pwr: 'on',
    dial: 'Prob MUTLAKA ×10, 1 V/div, zaman/div kristal frekansına göre (8 MHz için ~50 ns/div)',
    red: 'Prob ucu: kristalin MCU çıkış tarafı (OSC_OUT / XOUT)', black: 'Toprak: kristalin yanındaki GND (kısa toprak yayı kullan)',
    steps: [
      'Probu ×10’a al. ×1 prob kristale fazla yük olur ve salınımı durdurabilir: sağlam kristali bozuk sanırsın.',
      'Uzun toprak klipsi yerine probun kısa toprak yayını kullan.',
      'Kartı aç, kristalin iki ucunu sırayla ölç.',
      'Osiloskobun frekans ölçümü (Measure → Freq) kristal üzerindeki yazıyla uyuşmalı.',
    ],
    read: [['Düzgün sinüs, frekans doğru', 'Kristal ve osilatör sağlam.'], ['Düz çizgi', 'Kristal, yük kondansatörleri veya MCU’nun osilatörü arızalı. Önce MCU beslemesini doğrula.'], ['Frekans yanlış', 'Yanlış kristal takılmış veya kristal arızalı.']],
    waves: ['xtal-ok', 'xtal-none'],
    err: ['Bazı MCU’lar dahili osilatörle çalışır: kristal yoksa bu normal olabilir.'],
  },

  'scope-ripple': {
    t: 'Osiloskopla besleme ripple’ı ölçme', tool: 'Osiloskop', pwr: 'on',
    dial: 'Prob ×10 (veya ×1 daha hassas), AC kuplaj, 50 mV/div, 10 µs/div (şebeke ripple için 5 ms/div)',
    red: 'Prob ucu: çıkış kondansatörünün + ucu', black: 'Kısa toprak yayı: aynı kondansatörün − ucu',
    steps: [
      'Kanalı AC kuplaja al: DC seviye silinir, sadece dalgalanma görünür.',
      'Uzun toprak klipsini değil, probun kısa toprak yayını kondansatör bacağına bastır. Uzun klips parazit toplar.',
      'Cihazı yük altında çalıştır (boşta ripple küçük görünür).',
      'Tepe-tepe değeri (Measure → Vpp) oku.',
    ],
    read: [['Birkaç 10 mV (çıkışın %1’inden az)', 'Filtre sağlam.'], ['Büyük testere dişi (anahtarlama frekansında)', 'Çıkış kondansatörü kurumuş (ESR yüksek).'], ['10 ms aralıklı dalga (100 Hz)', 'Şebeke tarafı bulk kondansatör zayıf.']],
    waves: ['ripple-ok', 'ripple-bad', 'ripple-100'],
    err: ['DC kuplajda 50 mV/div’e almak: dalga ekrandan çıkar, hiçbir şey göremezsin.'],
  },

  'scope-data': {
    t: 'Osiloskopla haberleşme hattını ölçme (UART / tek tel)', tool: 'Osiloskop', pwr: 'on',
    dial: 'Prob ×10, DC kuplaj, 2 V/div, 0.5–1 ms/div, tetik düşen kenar ~1.5 V, SINGLE modu',
    red: 'Prob ucu: veri kablosu', black: 'Toprak: aynı konnektörün GND’si',
    steps: [
      'Toprak klipsini konnektör GND’sine, ucu veri kablosuna bağla.',
      'Tetiği SINGLE’a al ve kartı aç: ilk veri paketi ekranda donar.',
      'Ardından NORMAL tetikte paketlerin düzenli tekrarlandığını gör.',
    ],
    read: [['Boşta yüksek, aralıklı paketler', 'Haberleşme var; sorun yazılım uyumu veya karşı taraf.'], ['Sürekli 0 V', 'Hat kısa devre veya ezilmiş kablo.'], ['Yüksek ama paket yok', 'Gönderen kart çalışmıyor veya kablo kopuk.']],
    waves: ['data-ok', 'data-low', 'data-idle'],
    err: [],
  },

  'scope-hv': {
    t: 'Şebekeli kartta osiloskop kullanımı (ileri seviye)', tool: 'Osiloskop + izolasyon trafosu veya diferansiyel prob', pwr: 'hv',
    dial: 'Diferansiyel prob veya izolasyon trafosu ŞART. ×100 prob, DC kuplaj.',
    red: 'Ölçülen nokta', black: 'Ölçülen tarafın kendi GND’si',
    steps: [
      'Osiloskobun toprak klipsi şebeke toprağına bağlıdır. Kartın primer (sıcak) tarafına takarsan patlama olur.',
      'Kartı izolasyon trafosundan besle VEYA diferansiyel prob kullan. Osiloskobun toprak bağlantısını asla iptal etme.',
      'Probları enerji yokken bağla, sonra enerji ver.',
    ],
    read: [['Beklenen dalga', 'Devre sağlam.'], ['Dalga yok', 'O katı enerjisiz ölçümlerle (Ω / diyot) kontrol et.']],
    err: ['“Osiloskobun topraklama ucunu kopardım, şimdi güvenli” düşüncesi: osiloskobun gövdesi şebeke gerilimine çıkar. ÖLÜMCÜL.'],
    safe: 'Bu ölçüm deneyim ister. Emin değilsen enerjisiz ölçümlerle devam et.',
  },

  visual: {
    t: 'Görsel kontrol (ilk ve en ucuz ölçüm)', tool: 'Büyüteç / mikroskop, iyi ışık, burun', pwr: 'off',
    dial: '—', red: '—', black: '—',
    steps: [
      'Kartı iyi ışık altında, ışığı yandan vererek incele: çatlak lehimler yandan gelen ışıkta parlar.',
      'Koklayarak yanık bölgeyi bul. Yanık parçanın etrafındaki kart rengi koyulaşır.',
      'Kondansatörlerin tepesine bak: şişkin veya sızıntılı olanlar arızalıdır.',
      'Ağır parçaların (trafo, bobin, konnektör, büyük kondansatör) bacaklarında halka şeklinde çatlak ara.',
      'Sıvı teması: yeşil / beyaz oksit, konnektör pinlerinde renk değişimi.',
      'Fotoğraf çek: sökme / takma sırasında neyin nerede olduğunu hatırlamak için.',
    ],
    read: [['Yanık / patlak parça', 'Değiştir ama önce NEDEN yandığını bul.'], ['Çatlak lehim', 'Lehimi yenile.'], ['Temiz', 'Ölçümlere geç.']],
    err: ['Görünen yanık parçayı değiştirip enerji vermek: neden yandığı bulunmadıysa yenisi de yanar.'],
  },

  thermal: {
    t: 'Isı ile arıza tetikleme', tool: 'Sıcak hava (ayarlı) + soğutucu sprey, termal kamera varsa', pwr: 'on',
    dial: 'Sıcak hava 80–120 °C, düşük üfleme. Parçayı lehim erime sıcaklığına (180 °C+) çıkarma.',
    red: '—', black: '—',
    steps: [
      'Cihaz çalışırken şüpheli bölgeyi 10–20 saniye ılık hava ile ısıt.',
      'Arıza oluşursa o bölgeye soğutucu sprey sık: arıza kalkıyorsa bölge bulundu.',
      'Bölgeyi daralt: parça parça soğutarak hangi parçanın tepki verdiğini bul.',
    ],
    read: [['Belirli bir parça ısı / soğukla tepki veriyor', 'O parça veya lehimi arızalı.'], ['Kart esnetince arıza oluyor', 'Çatlak lehim veya kopuk iz.']],
    err: ['Elektrolitik kondansatöre ve plastik konnektörlere doğrudan yüksek sıcak hava tutmak onları bozar.'],
  },

  'led-test': {
    t: 'LED tester ile backlight LED testi', tool: 'LED tester (0–300 V ayarlı, akım sınırlı)', pwr: 'off',
    dial: 'Tester akım sınırı ~10–20 mA. Gerilimi sıfırdan yavaşça artır.',
    red: 'Şeridin + ucu (veya tek LED’in anodu)', black: 'Şeridin − ucu (veya LED’in katodu)',
    steps: [
      'TV’nin fişini çek, LED şerit konnektörünü power / sürücü karttan ayır.',
      'Tester problarını şerit uçlarına bağla, gerilimi yavaşça artır.',
      'Şerit yanmıyorsa LED’leri tek tek ölç: her LED’in üzerine probları değdir.',
      'Yanmayan veya diğerlerinden sönük yanan LED arızalıdır.',
    ],
    read: [['Tüm LED’ler eşit parlaklıkta yanıyor', 'Şerit sağlam.'], ['Şerit hiç yanmıyor', 'Seri bağlı LED’lerden en az biri açık.'], ['Bir LED sönük / renkli (mor, kırmızı)', 'O LED zayıflamış: şeridi değiştir.']],
    err: ['Multimetrenin diyot kademesi 3 V ve 6 V’luk TV LED’lerini yakamaz; LED tester kullan.', 'Akım sınırı olmayan kaynakla test etmek LED’i yakar.'],
  },

  swap: {
    t: 'Değiştirme ile doğrulama – 替换法', tool: 'Sağlam yedek parça / modül', pwr: 'off',
    dial: '—', red: '—', black: '—',
    steps: [
      'Şüpheli parçayı veya modülü (gösterge, sensör, kablo) bilinen sağlam bir parçayla geçici olarak değiştir.',
      'Arıza kalkıyorsa sorun o parçada. Kalkmıyorsa parçayı geri tak ve başka yerde ara.',
      'Değiştirmeden önce sağlam parçayı yakmayacağından emin ol: besleme hattında kısa olmamalı.',
    ],
    read: [['Arıza kalktı', 'Değiştirilen parça arızalı.'], ['Arıza devam ediyor', 'Sorun başka yerde.']],
    err: ['Kısa devre olan karta sağlam parçayı takıp onu da yakmak.'],
  },
};

// Şebeke gerilimiyle çalışan cihazlar: ölçümlerde ek güvenlik uyarısı
export const HV_DEVICES = new Set(['smps', 'tv', 'kombi', 'klima', 'buzdolabi', 'camasir', 'atx', 'kaynak', 'sarj', 'amfi']);

// Adıma uygun yöntemi seç: önce adımda elle yazılan m, yoksa ölçüm türü + metne göre
export function methodFor(node, devId = '') {
  if (!node || !node.q) return null;
  if (node.m) return node.m;
  const mode = (node.mode || '').toLowerCase();
  const txt = `${node.q} ${node.where || ''} ${node.expect || ''}`.toLowerCase();
  const hv = HV_DEVICES.has(devId);
  if (mode.includes('scope')) {
    if (hv && !/sekonder|çıkış|5v|12v|ripple/.test(txt)) return 'scope-hv';
    if (/kristal|osilatör/.test(txt)) return 'scope-xtal';
    if (/hall/.test(txt)) return 'scope-hall';
    if (/veri|uart|can|haberleş/.test(txt)) return 'scope-data';
    if (/gate/.test(txt)) return 'scope-pwm';
    if (/faz/.test(txt)) return 'scope-phase';
    if (/pwm/.test(txt)) return 'scope-pwm';
    if (/ripple|esr/.test(txt)) return 'scope-ripple';
    return 'scope-basic';
  }
  if (mode.includes('esr')) return 'esr';
  if (mode.includes('usb')) return 'usb';
  if (mode.includes('amper') || mode === 'dca') return devId === 'telefon' ? 'boot' : 'dca';
  if (mode.includes('psu')) return 'psu-inject';
  if (mode.startsWith('diyot') || mode.includes('/ diyot') || mode.includes('diyot /')) {
    if (/mosfet|igbt|köprü/.test(txt) && /faz|b−|b-|köprü/.test(txt)) return 'diode-bridge';
    if (/对地|toprak değeri/.test(txt)) return 'diode-gnd';
    return 'diode';
  }
  if (mode.startsWith('ω') || mode.includes('ω')) {
    if (/sargı|faz direnci|motor faz/.test(txt)) return 'ohm-motor';
    if (/gnd|toprağa|对地|kısa/.test(txt)) return 'ohm-gnd';
    if (/süreklilik|kablo|demet/.test(txt) && !/direnç değeri/.test(txt)) return 'cont';
    return 'ohm';
  }
  if (mode.startsWith('acv')) return 'acv';
  if (mode.startsWith('dcv')) {
    if (/hall/.test(txt) && /çevir|sinyal/.test(txt)) return 'dcv-hall';
    if (/gaz|fren|potansiyometre|sinyal/.test(txt)) return 'dcv-signal';
    return hv && !/sekonder|çıkış|5v|5 v|12 v|12v|3.3|stand/.test(txt) ? 'dcv-hv' : 'dcv';
  }
  if (mode.includes('gözle') || mode.includes('dinle')) return 'visual';
  if (/[iı]s[iı] testi|termal/.test(mode)) return 'thermal';
  if (mode.includes('led tester')) return 'led-test';
  if (mode.includes('değiştirme')) return 'swap';
  return null;
}
