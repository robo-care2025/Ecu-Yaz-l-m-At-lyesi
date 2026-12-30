// Onarım prosedürleri: her tespit sonucuna adım adım sökme-takma, parça seçimi ve onarım sonrası test.
// Parça seçimi kuralları datasheet parametrelerine dayanır; örnek parçalar yalnızca yol göstericidir,
// her zaman sökülen parçanın üzerindeki kodu okuyup datasheet’iyle karşılaştır.

export const PROCS = {
  mosfet: {
    t: 'Güç MOSFET’i değişimi (motor sürücü / scooter / hoverboard / ESC)',
    tools: ['60–80 W ayarlı havya, kalın (keski) uç', 'Lehim pompası + lehim fitili', 'Flux', 'Termal ped / termal macun + izolasyon pulu', 'Ayarlı güç kaynağı veya sigortalı test kablosu'],
    steps: [
      'Bataryayı ayır. Bus kondansatörünü bir dirençle (ör. 1 kΩ 5 W) boşalt, multimetreyle 0 V olduğunu gör.',
      'Değiştirmeden önce fotoğraf çek: MOSFET yönü, pul ve vida sırası.',
      'Soğutucu vidalarını sök. MOSFET tabı (metal sırtı) genelde DRAIN’dir ve soğutucuya pul ile yalıtılmıştır.',
      'Kısa fazın üst ve alt MOSFET’lerinin HEPSİNİ sök (paralel varsa grubun tamamı). Pad koparmamak için gerekirse bacakları keskiyle kes, sonra bacakları tek tek sök.',
      'Delikleri lehim pompasıyla temizle. Yanık iz varsa kazıyıp tel ile köprüle.',
      'Gate devresini kontrol et: gate seri direnci (etiket değeri, tipik 10–47 Ω), gate–source arası direnç / zener. Yanmış MOSFET’ler bunları da götürür.',
      'Gate sürücü çıkışını diyot kademesinde sağlam fazlarla karşılaştır (diyot kademesinde toprak değeri). Farklıysa sürücü IC de değişmeli.',
      'Yeni MOSFET’leri yerleştir, önce soğutucuya pul + termal ped/macun ile vidala, SONRA lehimle. Böylece bacaklar gerilmez.',
      'Tab ile soğutucu arasını Ω kademesinde ölç: OL olmalı. Kısa varsa pul delik / kaymış.',
      'Flux artıklarını izopropil alkolle temizle.',
      'Diyot kademesinde köprü ölçümünü tekrarla: üç faz eşit olmalı.',
    ],
    choose: [
      'Gerilim (Vds): batarya geriliminin en az 1.5 katı. 36 V sistem → ≥ 60 V, 48 V sistem → ≥ 80–100 V.',
      'Akım (Id) ve Rds(on): eski parçaya eşit veya daha iyi (Rds(on) eşit veya düşük).',
      'Gate yükü (Qg): eskiye yakın olmalı. Çok yüksek Qg sürücüyü zorlar, MOSFET yavaş açılır ve ısınır.',
      'Kılıf aynı olmalı (TO-220 / TO-247 / TO-263). Bacak sırası G-D-S standart ama datasheet’ten doğrula.',
      'Aynı fazdaki ve paralel bağlı MOSFET’lerin hepsi aynı model ve parti olmalı.',
      'Örnek: HY1908P = 80 V, 90 A, Rds(on) tipik 7 mΩ, TO-220 (Huayi datasheet). Söktüğün parçanın kodunu her zaman datasheet’ten kontrol et.',
    ],
    verify: [
      'İlk enerjiyi akım sınırlı güç kaynağıyla ver (36 V, akım sınırı 0.3–0.5 A) veya bataryayı sigortalı test kablosuyla bağla.',
      'Motor bağlı değilken boşta akım düşük olmalı (tipik < 0.1–0.2 A). Kaynak akım sınırına dayanıyorsa hemen kes.',
      'Motoru bağla, teker havada iken gaza yavaşça bas: ses / titreme olmadan dönmeli.',
      'MOSFET’lerin sıcaklığını kontrol et: bir faz diğerlerinden sıcaksa gate devresine tekrar bak.',
      'Son olarak yük altında (sürüş) kısa test.',
    ],
    why: ['Motor sargısı gövdeye kaçak mı? (Ω ölç)', 'Faz konnektörü yanık mı?', 'Su teması var mı?', 'Akım limiti yazılımla yükseltilmiş mi?', 'Termal ped yerinde mi?'],
  },

  igbt: {
    t: 'IGBT / güç modülü değişimi (kaynak makinesi, indüksiyon, inverter)',
    tools: ['Ayarlı havya / sıcak hava', 'Termal macun', 'Seri ampul düzeneği', 'Multimetre (diyot)'],
    steps: [
      'Fişi çek, bulk kondansatörleri boşalt ve 0 V olduğunu ÖLÇ (300 V+ tutabilir).',
      'Arızalı IGBT’nin eşini (aynı köprü kolu) de ölç: biri kısa ise diğeri genelde zarar görmüştür.',
      'Gate dirençlerini, gate–emitter zenerlerini (tipik 15–18 V çift zener) ve gate trafosunu / sürücüsünü kontrol et.',
      'Soğutucudaki eski macunu temizle, yeni IGBT’ye ince ve eşit macun sür, vidaları eşit sık.',
      'Lehimle, flux temizle, diyot testini tekrarla.',
    ],
    choose: ['Vce, Ic ve kılıf eskiye eşit veya üstü.', 'Dahili antiparalel diyotlu modelin yerine diyotlu takılmalı.', 'Anahtarlama hızı (IGBT sınıfı: hızlı / ultra hızlı) eskiye uygun olmalı.'],
    verify: ['İlk enerji seri ampul ile: ampul bir an yanıp sönmeli.', 'Boşta fan ve göstergeler normal, IGBT’ler soğuk.', 'Düşük akımda kısa kaynak denemesi, sonra normal akım.'],
    why: ['Fan çalışıyor mu, soğutucu tozlu mu?', 'Termal macun kurumuş muydu?', 'Uzatma kablosu ince mi (gerilim düşümü)?'],
  },

  'smd-cap': {
    t: 'SMD (MLCC) kondansatör değişimi',
    tools: ['Sıcak hava istasyonu', 'İki cımbız veya ince uçlu havya', 'Flux', 'Mikroskop / büyüteç'],
    steps: [
      'Kısa devre olan kondansatörü akım enjeksiyonuyla (ısınan parça) bul.',
      'Bölgeye flux sür. Sıcak havayı 330–380 °C, düşük üflemeye al (küçük parçalar uçar).',
      'Parçayı cımbızla al. Komşu parçaları kaydırmamak için havayı dairesel hareket ettir.',
      'Hattın GND’ye direncini tekrar ölç: kısa kalktıysa doğru parça.',
      'Padleri fitil ile düzle, yeni kondansatörü yerleştir ve lehimle.',
    ],
    choose: ['Kapasite aynı.', 'Gerilim aynı veya yüksek.', 'Dielektrik aynı veya daha iyi (X7R ≥ X5R; Y5V yerine X5R/X7R olur).', 'Kılıf boyutu aynı (0402 / 0603 / 0805).', 'Değer bilinmiyorsa: söktüğün kondansatörü kapasite ölçerle ölç veya sağlam karttaki aynı konumdan al.'],
    verify: ['Hattın direnci sağlam kartla aynı.', 'Akım sınırlı enerji ver, hat gerilimi normal.'],
    why: ['Kart düştü / büküldü mü (MLCC çatlağı)?', 'Hatta aşırı gerilim geldi mi (regülatör arızası, yanlış adaptör)?'],
  },

  elcap: {
    t: 'Elektrolitik kondansatör değişimi',
    tools: ['Havya', 'Lehim pompası', 'Multimetre / ESR metre'],
    steps: [
      'Kondansatörü boşalt ve 0 V olduğunu ölç (şebeke kartlarında bulk kondansatör 300 V+ tutar).',
      'Kutup yönünü fotoğrafla: gövdedeki şerit EKSİ (−) taraftır, kartta genelde taralı yarım daire − ’dir.',
      'Bacakları tek tek ısıt, kondansatörü çıkar. Deliği pompayla temizle.',
      'Yenisini doğru yönde tak, lehimle, fazla bacakları kes.',
    ],
    choose: ['Kapasite aynı (±%20 kabul).', 'Gerilim aynı veya yüksek (16 V yerine 25 V olur).', '105 °C sınıfı ve low-ESR seri (anahtarlamalı kaynak çıkışlarında şart).', 'Çap ve bacak aralığı uymalı.', 'Ters takılan elektrolitik ısınır ve patlar.'],
    verify: ['Ripple’ı osiloskopla ölç: küçük olmalı.', 'Kondansatör çalışırken ısınmamalı.'],
    why: ['Yanındaki ısı kaynağı (soğutucu, diyot) mu kurutdu?', 'Gerilim sınırında mı çalışıyordu?'],
  },

  'ic-smd': {
    t: 'SMD entegre / regülatör değişimi',
    tools: ['Sıcak hava istasyonu', 'Flux', 'Lehim fitili', 'Mikroskop'],
    steps: [
      'Değiştirmeden önce IC’nin gerçekten arızalı olduğunu doğrula: giriş besleme var, EN (enable) var, çıkışta kısa yok ama çıkış yok.',
      'Pin 1 noktasının yönünü fotoğrafla.',
      'Flux sür, sıcak havayı 330–380 °C’de IC üzerinde dairesel gezdir, lehim erir erimez cımbızla kaldır.',
      'Padleri fitille temizle, yeni IC’yi pin 1 yönüne dikkat ederek yerleştir ve lehimle.',
      'Mikroskopla bacaklar arasında köprü olmadığını kontrol et.',
    ],
    choose: ['Aynı parça kodu (üzerindeki markajdan datasheet ara; SOT-23 parçalarda “markaj kodu” araması gerekir).', 'Eşdeğer seçerken: giriş gerilim aralığı, çıkış akımı, pin dizilimi ve geri besleme gerilimi (Vfb) aynı olmalı.'],
    verify: ['İlk enerjiyi akım sınırlı ver.', 'Çıkış gerilimini ölç (etiket ±%5).', 'IC ısınmamalı.'],
    why: ['Çıkışta kısa devre vardı mı?', 'Girişe aşırı gerilim geldi mi?'],
  },

  'hall-sensor': {
    t: 'Motor hall sensörü değişimi (hub motor)',
    tools: ['Motor sökme aletleri (segman, çektirme)', 'İnce uçlu havya', 'Sıcak tutkal / epoksi', 'Makaron'],
    steps: [
      'Motoru sök, kapağını aç. Mıknatısların güçlü olduğunu unutma: parmağını sıkıştırma.',
      'Hall sensörlerinin yerini ve yönünü fotoğrafla: yazılı (markajlı) yüzün hangi yöne baktığı önemli.',
      'Üç sensörü birden değiştir (biri bozulduysa diğerleri de aynı yaşta).',
      'Yeni sensörleri aynı yönde yerleştir, bacakları kablolara lehimle, makaronla yalıt.',
      'Tutkal / epoksi ile sabitle; mıknatıslara sürtmemeli.',
      'Kapatmadan önce kart bağlıyken tekeri elle çevirip her sinyalin 0 ↔ 5 V değiştiğini ölç.',
    ],
    choose: ['Hub motorlarda genelde bipolar latch tip hall kullanılır (ör. SS41F / “41F” markajlı). Eski sensörün markajını oku ve aynısını al.', 'Besleme gerilimi aralığı 5 V’u kapsamalı.'],
    verify: ['Üç hall sinyali sırayla 0 ↔ 5 V.', 'Teker havada iken yumuşak, sessiz dönüş.', 'Hata kodu kalktı.'],
    why: ['Aks çıkışındaki kablo ezilmiş mi?', 'Motor içine su girmiş mi?'],
  },

  'cable': {
    t: 'Kablo / konnektör onarımı',
    tools: ['Multimetre (süreklilik)', 'Havya', 'Daralan makaron', 'Kontak temizleyici sprey'],
    steps: [
      'Kopuk noktayı süreklilik testinde kabloyu esneterek bul.',
      'Kopuk bölgeyi kes, kabloları farklı uzunlukta kesip ek yerlerini kaydır (hepsi aynı yerde şişkinlik yapmasın).',
      'Ekleri lehimle, her birini makaronla, sonra tümünü kalın makaronla yalıt.',
      'Oksitli konnektör pinlerini kontak spreyi ve fırçayla temizle. Yanık pinli konnektörü değiştir.',
    ],
    choose: ['Kablo kesiti aynı veya kalın (faz ve batarya kablolarında asla ince kablo kullanma).', 'Su riski olan yerde su geçirmez konnektör.'],
    verify: ['Süreklilik: kablo esnetilirken kesilmiyor.', 'Komşu kablolar arasında kısa yok.', 'Cihaz çalışırken katlama / sarsıntıda arıza tekrar etmiyor.'],
    why: ['Kablo katlanma noktasında mı sürtünüyor? Kılavuz / spiral ekle.'],
  },

  sensor: {
    t: 'Sensör / kol / modül değişimi',
    tools: ['Tornavida seti', 'Multimetre'],
    steps: [
      'Yeni parçanın konnektörü ve kablo renk sırası eskisiyle aynı mı karşılaştır. Bazı yedeklerde renkler farklıdır.',
      'Eski parçayı sök, yenisini tak.',
      'Gerekiyorsa kalibrasyon yap (gaz / fren kolu için cihazın uygulaması veya kılavuzdaki prosedür).',
    ],
    choose: ['Aynı model veya pin uyumlu eşdeğer.', 'Hall tipi kol yerine potansiyometreli kol takılmamalı (sinyal aralığı farklı).'],
    verify: ['Sinyal gerilimleri bırakılı ve tam konumda doğru.', 'Hata kodu kalktı.'],
    why: ['Kol / sensör kablosu ezilmiş veya su almış mı?'],
  },

  fuse: {
    t: 'Sigorta değişimi',
    tools: ['Multimetre', 'Havya (lehimli sigortalarda)'],
    steps: [
      'SİGORTAYI DEĞİŞTİRMEDEN ÖNCE neden attığını bul: sigortanın arkasındaki hattı GND’ye ölç. Kısa varsa önce onu gider.',
      'Cam sigorta içi kararmış / patlamışsa ciddi kısa devre vardır.',
      'Yeni sigortayı tak.',
    ],
    choose: ['Akım değeri AYNI (daha büyüğü kartı yakar).', 'Tip aynı: F (hızlı) / T (gecikmeli).', 'Gerilim sınıfı aynı veya üstü (şebeke için 250 V).', 'Şebeke girişinde seramik gövdeli sigorta tercih edilir.'],
    verify: ['İlk enerji seri ampul veya akım sınırlı güç kaynağı ile.', 'Sigorta ısınmıyor, cihaz çalışıyor.'],
    why: ['Sigortayı attıran parça (MOSFET, köprü diyot, varistör, MLCC) bulundu mu?'],
  },

  'smps-primary': {
    t: 'SMPS primer tarafı onarımı (MOSFET, PWM IC, sense direnci)',
    tools: ['Multimetre', 'Seri ampul düzeneği', 'Havya / sıcak hava'],
    steps: [
      'Fişi çek, bulk kondansatörü boşalt ve 0 V ölç.',
      'Primer tarafta bir parça yandıysa hepsini birlikte kontrol et: sigorta, köprü diyot, NTC, MOSFET, sense direnci (source’taki düşük değerli direnç, ör. 0.2–1 Ω), gate direnci, PWM IC.',
      'MOSFET kısa ise sense direnci genelde açılır, PWM IC’nin gate çıkışı da zarar görür. Üçünü birlikte değiştir.',
      'Snubber (RCD) diyotu ve direncini kontrol et.',
      'VCC (besleme) kondansatörünü ESR ile ölç: kurumuşsa SMPS “tık tık” yapar.',
    ],
    choose: ['MOSFET: Vds ≥ eski (genelde 600–650 V), Id ve Rds(on) eşit veya iyi.', 'Sense direnci: aynı değer ve güç (yanlış değer çıkış gücünü / korumayı bozar).', 'PWM IC: aynı kod veya pin uyumlu eşdeğer.'],
    verify: ['İlk enerji seri ampulle: ampul bir an parlayıp sönmeli.', 'Çıkış gerilimi boşta ve yükte doğru.', 'MOSFET ve trafo 10 dakika çalışmada aşırı ısınmamalı.'],
    why: ['Çıkışta kısa (sekonder diyot / kondansatör) var mıydı?', 'Şebekede yıldırım / dalgalanma (varistör patlak mı)?'],
  },

  reflow: {
    t: 'Lehim yenileme (çatlak lehim)',
    tools: ['Havya', 'Taze lehim', 'Flux', 'Lehim fitili / pompa'],
    steps: [
      'Çatlak lehimi bul (yandan ışıkla bak, halka şeklinde çizgi).',
      'Eski lehimi pompayla al. Eski lehimin üzerine lehim eklemek çatlağı içeride bırakır.',
      'Flux sür, taze lehimle bacağı tamamen saran, parlak ve konik lehim yap.',
      'Ağır parçalarda (trafo, bobin, konnektör) bölgedeki tüm bacakları yenile.',
    ],
    choose: ['Kurşunlu lehim (Sn63/Pb37) daha kolay akar; kurşunsuz kartta flux ile karıştırarak kullan.'],
    verify: ['Kartı hafifçe esnet / titreştir: arıza oluşmamalı.', 'Isı testinde (sıcak hava) arıza tekrar etmemeli.'],
    why: ['Parça titreşimde mi (motor, fan)? Gerekiyorsa silikon ile destekle.'],
  },

  firmware: {
    t: 'Yazılım (firmware) yükleme – 刷程序',
    tools: ['Programlayıcı (ST-Link / J-Link / USB-UART / CH341A)', 'Programlama kabloları', 'Cihazın orijinal yazılım dosyası'],
    steps: [
      'Programlama pinlerini bul: SWD için SWDIO, SWCLK, GND, 3.3 V; UART için TX, RX, GND.',
      'Önce mevcut yazılımı OKUMAYI dene ve yedek al. Okuma koruması varsa okunmaz; bu normaldir.',
      'Yalnızca aynı modele ve donanım sürümüne ait yazılımı yükle.',
      'Yükleme sırasında beslemeyi kesme.',
    ],
    choose: ['Kaynağı belirsiz değiştirilmiş (modlu) yazılımlar garanti ve güvenlik riskidir; müşterinin onayı olmadan yükleme.'],
    verify: ['Cihaz açılıyor, hata kodu yok.', 'Tüm fonksiyonlar (gösterge, fren, ışık) çalışıyor.'],
    why: ['Yazılım neden bozuldu? Besleme kesintisi, yarıda kalmış güncelleme veya MCU beslemesinde dalgalanma.'],
  },

  'battery-cells': {
    t: 'Batarya hücre grubu onarımı',
    tools: ['Punta kaynak makinesi', 'Nikel şerit', 'Hücre iç direnç ölçer', 'Multimetre', 'İzole eldiven'],
    steps: [
      'Paketi açmadan önce izole alet kullan. Lityum paket kısa devrede yangın çıkarır.',
      'Her hücre grubunun gerilimini ölç, zayıf grubu bul.',
      'Zayıf gruptaki hücreleri iç direnç ve kapasite ile test et.',
      'Hücre üzerine ASLA havyayla lehim yapma: ısı hücreye zarar verir. Punta kaynak kullan.',
      'Yeni hücreleri diğer gruplarla aynı gerilime getirip sonra bağla.',
    ],
    choose: ['Aynı kimya, aynı tip (ör. 18650), aynı kapasite ve benzer iç direnç.', 'Orijinal marka / sınıf hücre; sahte yüksek kapasiteli hücrelerden uzak dur.'],
    verify: ['Tüm gruplar arasında fark < 0.05 V.', 'Yük altında hiçbir grup diğerlerinden hızlı düşmüyor.', 'Tam şarj sonrası BMS dengeleme yapıyor.'],
    why: ['Paket su aldı mı?', 'Uzun süre boş bekletildi mi (derin deşarj)?'],
  },

  clean: {
    t: 'Sıvı teması / korozyon temizliği',
    tools: ['%99 izopropil alkol', 'Yumuşak fırça', 'Ultrasonik yıkama (varsa)', 'Mikroskop'],
    steps: [
      'Bataryayı / fişi hemen ayır.',
      'Kalkanları (shield) sök, korozyonlu bölgeyi alkol ve fırçayla temizle. Ağır korozyonda ultrasonik yıkama.',
      'Kartı tamamen kurut (ılık hava, birkaç saat).',
      'Korozyon altındaki bacak ve via’ları mikroskopla incele, kopuk yolları ince telle köprüle.',
    ],
    choose: [],
    verify: ['Beslemelerin GND’ye direnci normal.', 'Akım sınırlı ilk enerji.', 'Tüm fonksiyonları test et.'],
    why: [],
  },

  'th-part': {
    t: 'Ayrık parça değişimi (diyot, köprü, transistör, TVS, röle, NTC, kristal, direnç)',
    tools: ['Havya', 'Lehim pompası', 'Multimetre (diyot / Ω)'],
    steps: [
      'Enerjiyi kes, kondansatörleri boşalt.',
      'Parçanın yönünü fotoğrafla: diyotta çizgi (katot), transistörde düz yüz / bacak sırası, elektrolitikte şerit.',
      'Parçayı sök ve karttan bağımsız ölç: arızasını doğrula.',
      'Aynı yerdeki komşu parçaları da ölç (yanan diyot genelde seri direncini, kısa transistör baz direncini de götürür).',
      'Yenisini doğru yönde tak, lehimle.',
    ],
    choose: [
      'Diyot: akım (If) ve ters gerilim (Vrrm) eşit veya büyük; HIZ sınıfı aynı (SMPS sekonderinde Schottky / ultra hızlı, şebekede standart). Yavaş diyot hızlı diyot yerine takılırsa ısınıp yanar.',
      'Köprü diyot: akım ve gerilim eşit veya büyük (şebeke için ≥ 600 V).',
      'Transistör: Vce / Vds, Ic / Id eşit veya büyük; bacak sırası (B-C-E / G-D-S) datasheet’ten doğrula, eşdeğerlerde farklı olabilir.',
      'TVS / varistör: kırılma gerilimi AYNI (daha düşüğü sürekli iletir, daha yükseği korumaz).',
      'Röle: bobin gerilimi aynı (5 / 12 / 24 V), kontak akımı eşit veya büyük.',
      'NTC (inrush): soğuk direnç (ör. 5 Ω) ve akım aynı.',
      'Kristal: frekans aynı; SMD kristalde kılıf ve yük kapasitesi (pF) yakın.',
      'Direnç: değer aynı, güç eşit veya büyük (yanan direncin değeri okunmuyorsa renk kodunu sağlam karttan veya şemadan al).',
    ],
    verify: ['Parça karttan bağımsız sağlam ölçüldü, takıldıktan sonra devre ölçümü normal.', 'İlk enerji akım sınırlı / seri ampul.', 'Parça çalışırken aşırı ısınmıyor.'],
    why: ['Parçanın neden yandığını bul: aşırı akım (kısa yük), aşırı gerilim (yıldırım, yanlış adaptör) veya ısı.'],
  },

  motor: {
    t: 'Motor kontrolü ve onarımı (BLDC hub motor / fırçasız motor)',
    tools: ['Multimetre', 'Motor sökme aletleri', 'Rulman çektirme', 'Yalıtım test cihazı (megger) varsa'],
    steps: [
      'Faz kablolarını karttan ayırıp faz–faz direncini ve faz–gövde kaçağını ölç.',
      'Tekeri elle çevir: üç faz kablosu birbirine kısa yapılınca çevirmek zorlaşmalı (sargılar sağlam). Biri kısa yapılınca fark yoksa o sargı kopuk.',
      'Motoru aç: su, pas, yanık sargı kokusu, kopmuş mıknatıs, aşınmış rulman kontrol et.',
      'Aks çıkışında ezilmiş kablo çok yaygındır: kılıfı açıp kontrol et.',
      'Sargı yanıksa motor değişimi genelde sarımdan ekonomiktir. Rulman sesinde rulmanları değiştir.',
    ],
    choose: ['Yedek motor: aynı gerilim, güç, faz sayısı, hall tipi ve konnektör.', 'Rulman: üzerindeki kod (ör. 6001-2RS) ile aynı.'],
    verify: ['Faz–faz direnci eşit, faz–gövde OL.', 'Teker havada sessiz ve titreşimsiz dönüyor.', 'Kontrol kartı ısınmadan çalışıyor.'],
    why: ['Su girişi (conta / kablo çıkışı)?', 'Aşırı yük, yokuşta uzun kullanım?', 'Kablo ezilmesi aks çıkışında mı?'],
  },

  battery: {
    t: 'Batarya / şarj sistemi kontrolü',
    tools: ['Multimetre', 'Yük testi (elektronik yük veya bilinen yük)', 'Bilinen sağlam şarj cihazı'],
    steps: [
      'Paket gerilimini boşta ölç, sonra yük altında (sürüş / elektronik yük) ölç. Yükte büyük çökme zayıf hücre demektir.',
      'BMS’li paketlerde hücre gruplarını balans soketinden tek tek ölç.',
      'Şarj cihazını çıkış gerilimi (boşta) ile kontrol et: 36 V paket için ≈ 42 V, 48 V için ≈ 54.6 V (Li-ion, tipik).',
      'Şüphede sağlam şarj cihazı / sağlam batarya ile değiştirerek doğrula.',
    ],
    choose: ['Batarya: aynı gerilim (seri hücre sayısı), eşit veya büyük kapasite, aynı konnektör ve BMS akım değeri.', 'Şarj cihazı: aynı çıkış gerilimi ve kimya (Li-ion / LiFePO4 farklıdır!), akım eşit veya düşük.'],
    verify: ['Tam şarjda gerilim doğru, gruplar dengeli.', 'Yük altında gerilim kabul edilir seviyede.'],
    why: ['Batarya derin deşarjda bekletildi mi?', 'Yanlış şarj cihazı kullanıldı mı?'],
  },

  feedback: {
    t: 'Geri besleme / algılama devresi onarımı (TL431, optokuplör, bölücü dirençler, akım şöntü)',
    tools: ['Multimetre', 'Ayarlı güç kaynağı', 'Havya'],
    steps: [
      'Enerjisiz: geri besleme bölücü dirençlerini ölç (değer kayan yüksek değerli dirençler çok yaygın).',
      'TL431: REF pini normalde 2.5 V’ta tutulur. Enerjisiz testte bacak kaldırarak veya ayrı test devresinde dene.',
      'Optokuplör: LED tarafını diyot kademesinde ölç (≈ 1.0–1.2 V); transistör tarafı LED sürülünce iletmeli.',
      'Akım şöntü (düşük değerli direnç) değeri: etiketten çok yükselmişse akım koruması erken devreye girer.',
      'Şüpheli parçayı değiştir.',
    ],
    choose: ['Bölücü dirençleri %1 toleranslı aynı değer.', 'TL431 ve optokuplör (PC817 sınıfı) aynı kod.', 'Şönt: aynı değer ve güç, düşük sıcaklık katsayılı.'],
    verify: ['Çıkış gerilimi boşta ve yükte doğru.', 'Koruma normal yükte devreye girmiyor.'],
    why: ['Aşırı ısı (dirençler kayar)?', 'Çıkışa aşırı gerilim geldi mi?'],
  },

  'led-strip': {
    t: 'TV LED şerit (backlight) değişimi',
    tools: ['LED tester', 'Vantuz / panel açma aletleri', 'Çift taraflı termal bant', 'Eldiven (panele parmak izi bırakma)'],
    steps: [
      'TV’yi kapat, fişi çek. Arka kapağı aç, paneli tozsuz bir yüzeye yüzü aşağı yerleştir.',
      'Panel çerçevesini aç, difüzör ve yansıtıcı tabakaların SIRASINI fotoğrafla.',
      'LED tester ile şeritleri tek tek, sonra LED’leri tek tek test et.',
      'Bir LED bozulsa bile şeridin TAMAMINI (tercihen tüm seti) değiştir: kalan LED’ler aynı yaşta ve yakında bozulur.',
      'Lensleri (LED üzerindeki küçük mercekler) yerinde ve doğru yönde olacak şekilde yerleştir.',
      'Tabakaları sırasıyla geri koy, tozsuz kapat.',
    ],
    choose: ['Şerit seti: TV’nin panel koduna veya şerit üzerindeki koda göre (LED sayısı, uzunluk, gerilim aynı).', 'LED gerilimi (ör. 3 V veya 6 V LED) aynı olmalı.'],
    verify: ['Kapatmadan önce şeritleri TV’ye bağlayıp dene.', 'Ekranda koyu / parlak bölge yok.', '30 dakika çalıştır: backlight koruması devreye girmiyor.'],
    why: ['Backlight akımı fabrika ayarında çok yüksek olabilir: servis menüsünden %10–20 düşürmek ömrü uzatır.'],
  },

  module: {
    t: 'Modül / kart değişimi',
    tools: ['Tornavida seti', 'Fotoğraf makinesi / telefon'],
    steps: [
      'Sökmeden önce tüm konnektörlerin fotoğrafını çek.',
      'Yeni kartın üzerindeki kodu ve yazılım sürümünü eskisiyle karşılaştır.',
      'Konnektörleri sırasıyla tak, kablo demetlerini sıkıştırmadan yerleştir.',
      'Gerekiyorsa eşleştirme / kalibrasyon / yazılım güncellemesi yap.',
    ],
    choose: ['Aynı parça kodu veya üreticinin onayladığı yedek.', 'Farklı donanım sürümleri konnektör aynı olsa bile uyumsuz olabilir.'],
    verify: ['Tüm fonksiyonlar çalışıyor, hata kodu yok.'],
    why: ['Eski kartı onarılabilir mi diye ayrıca tespit et: kart değişimi en pahalı çözümdür.'],
  },

  config: {
    t: 'Ayar / kalibrasyon',
    tools: ['Cihazın uygulaması / yapılandırma yazılımı', 'Kullanım kılavuzu'],
    steps: [
      'Mevcut ayarları not al veya yedekle.',
      'Üreticinin kalibrasyon prosedürünü uygula (cihaz düz ve hareketsiz, kollar bırakılı gibi şartlara dikkat).',
      'Değiştirdiğin ayarı tek tek dene: birden fazla ayarı aynı anda değiştirme.',
    ],
    choose: [],
    verify: ['Cihaz hatasız açılıyor, ilgili fonksiyon normal.'],
    why: ['Ayar neden bozuldu? Güncelleme, düşük batarya ile kapanma veya sensör değişimi.'],
  },

  winding: {
    t: 'Trafo / bobin kontrolü',
    tools: ['Multimetre', 'LCR metre veya halka (ring) test cihazı'],
    steps: [
      'Sargıların sürekliliğini ve sargılar arası / sargı–nüve yalıtımını Ω kademesinde ölç.',
      'Kısa spir (sarım arası kısa) multimetreyle görülmez: halka testi veya sağlam trafoyla endüktans karşılaştırması yap.',
      'Trafo bacaklarındaki lehimleri kontrol et: ağır parça olduğundan çatlak lehim çok sık.',
    ],
    choose: ['Aynı kod veya aynı nüve, sarım oranı ve endüktans.'],
    verify: ['Çıkış gerilimleri doğru, trafo aşırı ısınmıyor ve ötmüyor.'],
    why: ['Çıkışta aşırı yük / kısa devre?', 'Soğutma yetersiz mi?'],
  },

  generic: {
    t: 'Parça değişimi (genel kurallar)',
    tools: ['Havya / sıcak hava', 'Flux', 'Multimetre'],
    steps: [
      'Enerjiyi kes, kondansatörleri boşalt.',
      'Parçanın yönünü ve konumunu fotoğrafla.',
      'Parçayı sök, padleri temizle.',
      'Yeni parçayı doğru yönde tak ve lehimle, flux artıklarını temizle.',
    ],
    choose: ['Söktüğün parçanın kodunu oku, datasheet’ini bul; yenisi aynı veya daha iyi değerlerde olmalı.'],
    verify: ['İlk enerjiyi akım sınırlı güç kaynağıyla veya seri ampulle ver.', 'Arızanın giderildiğini ve başka hata olmadığını kontrol et.'],
    why: ['Parça neden bozuldu? Kök nedeni bul, yoksa arıza tekrar eder.'],
  },
};

// Tespit sonucuna uygun prosedürü seç: önce sonuçta elle yazılan proc, yoksa parça / tanıma göre
export function procFor(res) {
  if (!res || !res.r) return null;
  if (res.proc) return res.proc;
  if (!res.part || res.part === '—') return null;
  // Önce değişecek parçanın adına bak; yetmezse tespit açıklamasına
  const a = classify(res.part.toLowerCase());
  return a !== 'generic' ? a : classify(`${res.part} ${res.r}`.toLowerCase());
}

function classify(t) {
  if (/igbt/.test(t) && !/ecu/.test(t)) return 'igbt';
  if (/ön şarj|soft-start|sekonder eleman/.test(t)) return 'th-part';
  if (/gaz kolu|fren kolu|fren sensör|ayak sensör|potansiyometre/.test(t)) return 'sensor';
  if (/power kart/.test(t)) return 'module';
  if (/ecu sürücü|ön sürücü|güç açma|sürücü beslemesi/.test(t)) return 'ic-smd';
  if (/giriş koruma|anahtarlama elemanı/.test(t)) return 'th-part';
  if (/smps|primer|pwm ic|sense direnc|start-up/.test(t)) return 'smps-primary';
  if (/bms mosfet|bms şarj mosfet/.test(t)) return 'th-part';
  if (/mosfet|faz çifti|çıkış katı/.test(t)) return 'mosfet';
  if (/mlcc/.test(t)) return 'smd-cap';
  if (/elektrolitik|bulk kondansatör|çıkış kondansatör|kondansatörler|5vsb kondansatör|vcc kondansatör/.test(t)) return 'elcap';
  if (/hall sensör/.test(t)) return 'hall-sensor';
  if (/sigorta/.test(t)) return 'fuse';
  if (/lehim/.test(t)) return 'reflow';
  if (/yazılım|firmware|emmc|nand/.test(t)) return 'firmware';
  if (/hücre|punta/.test(t)) return 'battery-cells';
  if (/temizlik|korozyon/.test(t)) return 'clean';
  if (/led şerit/.test(t)) return 'led-strip';
  if (/geri besleme|bölücü|akım algılama|cv ayar|tl431|optokuplör/.test(t)) return 'feedback';
  if (/motor/.test(t) && !/kart/.test(t)) return 'motor';
  if (/batarya|şarj cihazı|\bbms\b/.test(t)) return 'battery';
  if (/kablo|konnektör|demet|soket|flex|can hattı|toprak bağlantısı/.test(t)) return 'cable';
  if (/trafo|bobin \/ enjektör/.test(t)) return /trafo/.test(t) ? 'winding' : 'sensor';
  if (/\bayar\b|kalibrasyon/.test(t)) return 'config';
  if (/regülatör|ldo|\bic\b|ic’|entegre|pmic|sürücü ic|transceiver|supervisor|buck|backlight sürücü|dc-dc|standby/.test(t)) return 'ic-smd';
  if (/diyot|köprü|transistör|tvs|röle|ntc|varistör|kristal|direnc|direnç|termik|rezistans|elektrot/.test(t)) return 'th-part';
  if (/ana kart|kontrol kartı|power kart|yan kart|gösterge kartı|kombi kartı|ekran|ön panel|bağlı cihaz/.test(t)) return 'module';
  if (/sensör|kol|gösterge|potansiyometre/.test(t)) return 'sensor';
  return 'generic';
}
