// Ölçüm Okulu: hiç bilmeyen birine ölçü aletlerini sıfırdan öğreten dersler.
// Bölüm türleri: p (paragraf), list (madde), table ([[sol, sağ]]), m (METHODS kartı), w (WAVES çizimi), warn (uyarı)

export const SCHOOL = [
  {
    id: 'multimetre', icon: '🔢', t: 'Multimetreyi tanı', sub: 'Soketler, kademeler, semboller',
    body: [
      { p: 'Multimetre bir teknisyenin en önemli aletidir. Gerilim (V), direnç (Ω), süreklilik, diyot ve akım (A) ölçer. Önce aletini tanı, sonra karta dokun.' },
      { h: 'Soketler (probların takıldığı delikler)' },
      { table: [['COM', 'Siyah prob HER ZAMAN buraya. Ortak (eksi) uç.'], ['V Ω ▶|', 'Kırmızı prob: gerilim, direnç, diyot, süreklilik ölçümleri için.'], ['mA / µA', 'Küçük akımlar (sigortalı, genelde 200–400 mA).'], ['10A / 20A', 'Büyük akımlar. İşin bitince kırmızıyı mutlaka V Ω soketine geri tak.']] },
      { h: 'Kademe semboller' },
      { table: [['V⎓ (düz çizgi)', 'DC gerilim: batarya, adaptör çıkışı, kart üzerindeki hatlar.'], ['V~ (dalgalı çizgi)', 'AC gerilim: şebeke (220–230 V), trafo sekonderi.'], ['Ω', 'Direnç. ENERJİSİZ ölçülür.'], ['▶| ', 'Diyot testi: eklem gerilim düşümünü volt olarak gösterir.'], ['🔊', 'Süreklilik: iki nokta bağlıysa öter.'], ['A⎓ / A~', 'Akım. Devreye SERİ bağlanır.'], ['F (⊣⊢)', 'Kapasite (sökülmüş kondansatörde ölç).']] },
      { h: 'Kademe seçimi' },
      { list: ['Otomatik (auto-range) multimetrede sadece ölçüm türünü seçersin.', 'Kademeli multimetrede beklenen değerin bir ÜSTÜNDEKİ kademeyi seç: 12 V için 20 V kademe.', 'Değeri bilmiyorsan en yüksek kademeden başla, sonra in.', 'Ekranda “1” veya “OL” görürsen: değer kademeden büyük (veya açık devre).'] },
      { h: 'Güvenlik sınıfı (CAT)' },
      { p: 'Multimetrenin üzerinde CAT II / CAT III yazar. Şebeke prizinde ölçüm için en az CAT II 600 V, sigorta panosunda CAT III gerekir. Ucuz, sınıfsız multimetre ile şebekede ölçüm yapma.' },
      { warn: 'Kırmızı prob 10A soketindeyken gerilim ölçmek kısa devre yapar. Bu, çırakların en sık yaptığı hatadır.' },
    ],
  },
  {
    id: 'multimetre-olcum', icon: '📏', t: 'Multimetreyle 6 temel ölçüm', sub: 'Gerilim, direnç, toprak değeri, diyot, süreklilik, akım',
    body: [
      { p: 'Aşağıdaki altı ölçüm, tespit adımlarının %90’ını oluşturur. Her birinin enerjili mi enerjisiz mi yapıldığına dikkat et.' },
      { m: 'dcv' }, { m: 'ohm' }, { m: 'ohm-gnd' }, { m: 'diode' }, { m: 'cont' }, { m: 'dca' },
    ],
  },
  {
    id: 'osiloskop', icon: '📈', t: 'Osiloskopu sıfırdan kullan', sub: 'Ekran, V/div, zaman/div, tetik, prob',
    body: [
      { p: 'Multimetre bir sayı gösterir; osiloskop gerilimin ZAMANLA nasıl değiştiğini çizer. PWM, kristal, hall, haberleşme ve ripple gibi değişen sinyaller ancak osiloskopla doğru görülür.' },
      { h: 'Ekranı okumak' },
      { table: [['Dikey eksen (V/div)', 'Her büyük karenin kaç volt olduğu. 5 V/div ayarında 3 kare yüksekliğindeki dalga 15 V’tur.'], ['Yatay eksen (zaman/div)', 'Her karenin süresi. 20 µs/div ayarında 2.5 karelik periyot 50 µs = 20 kHz’dir.'], ['Tetik (trigger)', 'Görüntüyü sabitler. Seviyeyi dalganın ortasına koy. Yükselen (↑) veya düşen (↓) kenar seçilir.'], ['Kuplaj DC / AC', 'DC: gerçek seviye. AC: DC kısmı siler, sadece dalgalanmayı gösterir (ripple ölçümü).'], ['AUTO / AUTOSET', 'Osiloskop kendisi ayar bulur. Başlangıç için iyidir, sonra elle incelt.'], ['SINGLE', 'Tek seferlik olayı yakalar ve dondurur (açılış anı, veri paketi).']] },
      { h: 'Frekans hesabı' },
      { p: 'Frekans = 1 / periyot. Periyot = bir tam dalganın kare sayısı × zaman/div. Örnek: 2.5 kare × 20 µs = 50 µs → 1 / 0.00005 = 20 kHz. Çoğu osiloskopta Measure → Freq ile otomatik ölçülür.' },
      { h: 'Prob ×1 / ×10' },
      { list: ['Probun gövdesindeki anahtar ×1 / ×10 ayarıdır. Osiloskopta da aynı ayar seçilmeli, yoksa değerler 10 kat yanlış görünür.', '×10 daha az yük bindirir ve daha geniş bant genişliği verir: kristal ve hızlı sinyallerde ŞART.', '×1 yalnızca çok küçük sinyallerde (ripple) kullanılır.'] },
      { h: 'Prob kompanzasyonu (ilk kullanımda ve prob değiştirince)' },
      { p: 'Probu osiloskobun önündeki kalibrasyon çıkışına (genelde 1 kHz, birkaç V kare dalga) bağla. Probun üzerindeki küçük vidayı plastik tornavidayla çevirerek köşeleri keskin yap.' },
      { w: 'cal-ok' }, { w: 'cal-over' }, { w: 'cal-under' },
      { m: 'scope-basic' },
    ],
  },
  {
    id: 'osiloskop-guvenlik', icon: '⚠️', t: 'Osiloskop güvenliği', sub: 'Toprak klipsi neden tehlikeli?',
    body: [
      { warn: 'Masaüstü osiloskobun probundaki toprak klipsi, fişteki toprak ucuna doğrudan bağlıdır.' },
      { p: 'Bu yüzden toprak klipsini bağladığın nokta, şebeke toprağına kısa devre edilir. Batarya ile çalışan kartlarda (scooter, telefon, drone) sorun yoktur. Ama şebekeye doğrudan bağlı kartlarda (SMPS primeri, TV besleme, kaynak makinesi, kombi kartı) toprak klipsi patlamaya ve ölümcül kazaya yol açar.' },
      { h: 'Şebekeli kartta doğru yöntem' },
      { list: ['Kartı izolasyon trafosundan besle (1:1 trafo, en az 300–500 VA).', 'Veya diferansiyel prob kullan.', 'Osiloskobun toprak ucunu ASLA kesme / iptal etme: gövde şebeke gerilimine çıkar.', 'Mümkünse primer tarafı enerjisiz ölçümlerle (Ω, diyot) kontrol et.'] },
      { m: 'scope-hv' },
    ],
  },
  {
    id: 'dalga-atlasi', icon: '〰️', t: 'Dalga şekilleri atlası', sub: 'Sağlam ve arızalı sinyaller yan yana',
    body: [
      { p: 'Tespit adımlarında göreceğin dalgaların sağlam ve arızalı halleri. Kendi ölçtüğünü buradakilerle karşılaştır.' },
      { h: 'Gate (PWM)' }, { w: 'gate-ok' }, { w: 'gate-low' }, { w: 'gate-slow' }, { w: 'gate-none' },
      { h: 'Faz çıkışı' }, { w: 'phase-ok' }, { w: 'phase-dead' },
      { h: 'Hall sensörleri' }, { w: 'hall-ok' }, { w: 'hall-stuck' },
      { h: 'MCU kristali' }, { w: 'xtal-ok' }, { w: 'xtal-none' },
      { h: 'Besleme ripple’ı' }, { w: 'ripple-ok' }, { w: 'ripple-bad' }, { w: 'ripple-100' },
      { h: 'Haberleşme hattı' }, { w: 'data-ok' }, { w: 'data-low' }, { w: 'data-idle' },
    ],
  },
  {
    id: 'guc-kaynagi', icon: '🔌', t: 'Ayarlı güç kaynağı ve seri ampul', sub: 'Kısa devre bulma, güvenli ilk enerji',
    body: [
      { p: 'Onarılan karta ilk enerjiyi asla doğrudan batarya veya prizden verme. Akım sınırlı güç kaynağı (DC kartlar) veya seri ampul (şebeke kartları) hem kartı hem seni korur.' },
      { h: 'Güç kaynağının iki modu' },
      { table: [['CV (sabit gerilim)', 'Ayarladığın gerilimi verir, kart ne kadar çekerse.'], ['CC (sabit akım)', 'Kart ayarladığın akım sınırından fazla çekmek isterse gerilimi düşürür. CC ışığı yanıyorsa kart sınırdan fazla çekmek istiyor: kısa devre veya aşırı yük.']] },
      { m: 'psu-inject' }, { m: 'dim-bulb' },
    ],
  },
  {
    id: 'lehim', icon: '🔥', t: 'Lehim, sökme ve parça seçimi', sub: 'Sıcaklıklar, flux, pad koparmamak',
    body: [
      { table: [['Kurşunlu lehim (Sn63/Pb37)', 'Havya 300–330 °C'], ['Kurşunsuz lehim', 'Havya 350–380 °C'], ['Sıcak hava (SMD)', '330–380 °C, küçük parçada düşük üfleme'], ['Büyük bakır alan / güç bacağı', 'Kalın uç ve yüksek güçlü havya; sıcaklığı artırmak yerine ucu büyüt']] },
      { list: ['Flux her zaman: lehimin akmasını sağlar, köprü oluşumunu azaltır.', 'Pad koparmamak için bacak tamamen erimeden çekme. Çok bacaklı parçalarda bacakları kesip tek tek sök.', 'Eski lehimi temizlemeden üzerine lehim ekleme.', 'İş bitince flux artığını izopropil alkolle temizle.'] },
      { h: 'Yedek parça seçmenin altın kuralı' },
      { p: 'Söktüğün parçanın üzerindeki kodu oku, datasheet’ini bul. Yenisinin gerilim, akım, güç ve kılıf değerleri aynı veya daha iyi olmalı. Kodu okunmuyorsa aynı modelin sağlam kartından bak.' },
    ],
  },
  {
    id: 'calisma-duzeni', icon: '🧭', t: 'Usta gibi arıza aramanın düzeni', sub: 'Her arızada aynı sıra',
    body: [
      { list: [
        '1. Müşteriyi dinle: ne zaman, nasıl bozuldu? (düştü, su aldı, patladı, yavaş yavaş mı?)',
        '2. Görsel kontrol: yanık, şişkin, çatlak, oksit.',
        '3. Enerjisiz ölçümler: kısa devre var mı? (toprağa direnç, diyot testi)',
        '4. Kısa yoksa güvenli ilk enerji: akım sınırlı / seri ampul.',
        '5. Besleme ağacını girişten sona sırayla takip et.',
        '6. Sinyalleri osiloskopla kontrol et.',
        '7. Arızalı parçayı bul, değiştirmeden önce NEDEN bozulduğunu bul.',
        '8. Onarım sonrası test ve müşteriye teslimden önce uzun süreli çalıştırma.',
      ] },
      { p: 'Çin onarım ekolünün temel yöntemleri: toprağa direnç (对地阻值法), akım enjeksiyonu (跑电流法), gerilim ölçümü (电压法), sağlam kartla karşılaştırma (对比法) ve değiştirme (替换法). FaultTrace’teki her adım bu yöntemlerden birine dayanır.' },
    ],
  },
];
