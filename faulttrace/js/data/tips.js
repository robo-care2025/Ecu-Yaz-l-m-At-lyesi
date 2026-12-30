// Usta notları: belirli tespit adımlarına deneyimli teknisyenin pratik uyarıları.
// Anahtar: 'cihaz:belirti/adım'. Adımda tip alanı varsa o öncelikli.

export const NODE_TIPS = {
  // ---- Genel kart ----
  'genel:0/vis': 'Önce müşteriye sor: düştü mü, su mu aldı, bir anda mı bozuldu? Cevap seni doğrudan bölgeye götürür. Fotoğraf çekmeyi unutma.',
  'genel:0/in': 'Adaptörü boşta ölçmek yetmez: karta bağlıyken de ölç. Yükte çöken adaptör çok yaygındır.',
  'genel:0/fuse': 'Sigorta sağlam görünse de ölç: SMD sigortalar dışarıdan hiç iz vermeden açılır.',
  'genel:0/rails': 'Besleme ağacını hep girişten sona doğru takip et: ilk hatalı hat arızanın yeridir, sonrakiler sadece sonuçtur.',
  'genel:0/railgnd': 'Aynı model sağlam kart en iyi öğretmendir. Elinde yoksa ölçtüğün değerleri not et; zamanla kendi değer arşivin oluşur.',
  'genel:0/clk': 'Kristali ölçerken prob ×10’da olmalı. ×1 probla salınım durur ve sağlam kristali bozuk sanarsın.',
  'genel:1/res': 'Değer birkaç saniye içinde yükseliyorsa kısa değil, kondansatör şarj oluyor. Sabırla bekle.',
  'genel:1/pwr': 'Gerilimi asla hattın normal değerinin üstüne çıkarma. Akımı yavaşça artır, ince izler 2–3 A’de yanabilir.',
  'genel:3/heat': 'Arızayı tetikleyemezsen müşterinin tarif ettiği koşulu yeniden yarat: uzun süre çalıştır, titreşim ver, kapağı kapalı ısınmaya bırak.',

  // ---- E-scooter kontrol kartı ----
  'scooter:0/bat': 'Scooterı kapalıyken değil, güç butonuna basılıyken de ölç: bazı BMS’ler yük görmeden çıkış vermez.',
  'scooter:0/short': 'Kart girişinde büyük bus kondansatörü var: değer önce düşük başlayıp yükselir. 2–3 saniye bekle, kΩ’a çıkıyorsa kısa yok.',
  'scooter:0/mos': 'Bu ölçümü yapmadan karta ASLA batarya bağlama. Kısa bir MOSFET varken enerji vermek kartı ve bataryayı birlikte yakar.',
  'scooter:0/aux': '5 V hattı hall, gaz ve fren kollarını besler. Bunlardan birinde ezilmiş kablo 5 V’u çökertir ve kart hiç açılmıyor gibi görünür.',
  'scooter:0/v5': 'Konnektörleri tek tek sök ve her seferinde tekrar ölç: kısa hangisinde kalkarsa suçlu odur.',
  'scooter:0/uart': 'Katlanma mekanizmasındaki kablo demeti bu modellerin en zayıf noktasıdır. Ölçerken gidonu katlayıp aç.',
  'scooter:1/hall5': 'Hall konnektörünü sökmeden, kabloların arkasından iğne ile ölç. Sökersen yük kalkar ve kısa devreyi göremezsin.',
  'scooter:1/hallsig': 'Tekeri çok yavaş çevir. Multimetre hızlı değişimi yakalayamaz, osiloskop varsa daha kesin sonuç verir.',
  'scooter:1/phase': 'Motor kablolarının aks çıkışında ezilip birbirine kısa yaptığı çok görülür. Kabloyu oynatarak tekrar ölç.',
  'scooter:1/brk': 'Fren kolu takılı kalırsa birçok kart güvenlik için motoru hiç sürmez. Kolu söküp tekrar dene.',
  'scooter:2/mos': 'Altı değeri bir kağıda tablo olarak yaz. Farkı gözle görmek, aklında tutmaktan çok daha güvenilir.',
  'scooter:2/gate': 'Yanmış MOSFET genelde gate direncini de açar. Direnç sağlam görünse bile değerini etiketle karşılaştır.',
  'scooter:2/conn': 'Yanık faz konnektörü direnç yaratır, ısınır ve sonunda MOSFET’i de yakar. Konnektörü onarmadan MOSFET değiştirme.',
  'scooter:2/scope': 'Prob ucunu sürüş sırasında elle tutma. Faz çıkışına krokodil ile sabitle, teker havadayken ölç.',
  'scooter:3/thr': 'Kalibrasyon bozulduysa sinyal doğru olsa bile hata kodu çıkar. Kol değişiminden sonra kalibrasyon yap.',
  'scooter:4/cable': 'Telleri tek tek ölçerken gidonu katlayıp açarak ve sağa sola çevirerek ölç. İçten kopuk tel ancak hareket ettirince belli olur.',
  'scooter:4/swap': 'Sağlam göstergeyi takmadan önce kablonun beslemesinde kısa olmadığını ölç; yoksa sağlam göstergeyi de yakarsın.',
  'scooter:5/vis': 'Patlama sesi geldiyse sadece görünen yanık MOSFET değil, aynı fazın eşi, gate dirençleri ve sürücü IC de etkilenmiştir.',
  'scooter:5/all': 'Sürücü IC çıkışlarını diyot kademesinde sağlam fazlarla karşılaştır. Bir fazın değeri farklıysa yeni MOSFET’ler de yanar.',
  'scooter:5/motor': 'Kart yandıysa motoru mutlaka kontrol et. Gövdeye kaçak yapan motor yeni kartı da yakar.',
  'scooter:6/load': 'Boşta gerilim normal çıkan batarya yükte çökebilir. Kalkış anında gerilimi izle: düşüş %10’dan fazlaysa sorun bataryada.',

  // ---- BMS ----
  'bms:0/cells': 'Balans kablosunu ölçerken probları kaydırma: komşu pinleri kısa devre etmek BMS’i ve balans kablosunu yakar.',
  'bms:2/weld': 'Gevşek punta yük altında ısınır. Sürüşten sonra paketi elle yokla: bir bölge diğerlerinden sıcaksa orayı kontrol et.',
};
