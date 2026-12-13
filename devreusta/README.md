# DevreUsta – Elektronik Tamir ve Arıza Teşhis Uygulaması

Telefona kurulabilen (PWA), **internetsiz çalışan** elektronik tamir rehberi.

## Özellikler
| Bölüm | Ücretsiz | Pro |
|---|---|---|
| 12 hesaplama (Ohm, renk kodu, SMD, kondansatör kodu, LED, bölücü, 555, RC, LC, regülatör ısısı…) | ✅ | ✅ |
| Temel elektronik, komponent test rehberi (14 parça), sözlük (57 terim), quiz | ✅ | ✅ |
| Cihaza göre arıza teşhis (SMPS, LED TV) | ✅ | ✅ |
| Kombi, klima, buzdolabı, çamaşır, amfi, ATX, **Oto ECU** | 🔒 | ✅ |
| 11 adımlı teşhis rehberi | 🔒 | ✅ |
| Sanal Arıza Avı (sanal multimetre oyunu) | Seviye 1-2 | 5 seviye |
| Servis Defteri (müşteri kaydı, WhatsApp "cihazınız hazır", fiş yazdırma) | 5 kayıt | Sınırsız + Excel |
| Global arama, yedek al / geri yükle | ✅ | ✅ |

## Çalıştırma
```bash
npm run serve        # http://localhost:8080
npm test             # birim testleri (hesaplama, veri, oyun, yardımcılar)
npm run e2e          # tarayıcıda uçtan uca test (Playwright)
```

## Yapı
- `js/calc.js` – hesaplama motoru
- `js/game.js` – Sanal Arıza Avı motoru
- `js/data/` – cihaz arızaları, sözlük, quiz, dersler (içerik eklemek için buraya)
- `js/app.js` – ekranlar ve yönlendirme
- `sw.js` – çevrimdışı önbellek

## Satışa hazırlık
- `js/app.js` içindeki `BILLING_DEMO = true` iken Pro test modunda açılır. Play Store için uygulama
  **Capacitor** veya **TWA (Bubblewrap)** ile paketlenip Google Play Billing bağlanmalıdır.
