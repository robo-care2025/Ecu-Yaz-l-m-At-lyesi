# FaultTrace – PCB Arıza Tespit Sistemi

Telefona kurulabilen (PWA), **internetsiz çalışan** elektronik kart arıza tespit uygulaması.

**Nasıl çalışır:** Kart → belirti → her adımda *ne ölçülecek, nerede, hangi modda, beklenen değer* → teknisyen ölçüm sonucunu seçer → arızalı parça, onarım yöntemi ve değişecek parçalar. Sonuç, ölçüm kaydıyla birlikte servis kaydına aktarılır.

## Kapsam
| Kart / cihaz | Belirti | Ücretsiz |
|---|---|---|
| **Genel Elektronik Kart (her tür)** – evrensel yöntem | 4 | ✅ |
| SMPS / Adaptör, LED TV | 8 | ✅ |
| **E-Scooter / E-Bisiklet kontrol kartı** (BLDC) | 7 | Pro |
| **Batarya BMS kartı** | 3 | Pro |
| **Hoverboard ana kartı** | 4 | Pro |
| **Drone / RC ESC** | 4 | Pro |
| **İnverter kaynak makinesi (IGBT)** | 4 | Pro |
| **Şarj cihazı** (telefon / laptop / e-bisiklet, USB-C PD) | 4 | Pro |
| **Telefon anakartı** (açılış akımı analizi) | 5 | Pro |
| Oto ECU, Kombi, Klima, Buzdolabı, Çamaşır/Bulaşık, Amfi, ATX | 18 | Pro |

- 17 kart / cihaz, 61 belirti, 90 kritik test noktası, 50 ölçüme dayalı karar ağacı (`js/data/trees.js`, `boards.js`, `boards2.js`), kalan belirtiler için kontrol listesi
- **Hata Kodu Çözücü:** Xiaomi / Segway-Ninebot ailesinde yaygın scooter kodları → ilgili tespit akışı (`js/data/codes.js`)
- **Çin onarım ekolü yöntemleri:** 对地阻值法 (toprağa direnç), 跑电流法 (akım enjeksiyonu), 对比法, 替换法, 假负载法, 刷程序, 开机电流 (telefon açılış akımı analizi)
- 12 hesaplama, komponent test rehberi, ölçüm simülatörü (eğitim), sözlük, bilgi testi
- Servis Defteri: müşteri kaydı, WhatsApp "cihazınız hazır", fiş yazdırma, Excel (CSV)

## Çalıştırma ve test
```bash
npm run serve        # http://localhost:8080
npm test             # birim testleri (hesaplama, veri, karar ağacı doğrulama, simülatör)
npm run e2e          # tarayıcıda uçtan uca test (Playwright)
```

## Yeni kart / arıza eklemek
1. `js/data/boards.js` → `BOARD_DEVICES` içine kartı ve belirtileri ekle.
2. Aynı dosyada `BOARD_TREES` içine `"kartId:belirtiSırası"` anahtarıyla ölçüm ağacını yaz.
3. `npm test` ağacın kopuk bağlantı / döngü / eksik bilgi içermediğini doğrular.

## Satışa hazırlık
`js/app.js` içindeki `BILLING_DEMO = true` iken Pro test modunda açılır. Play Store için **Capacitor** veya **TWA** ile paketlenip Google Play Billing bağlanmalıdır.

Hata kodları modele ve yazılım sürümüne göre değişebilir; üretici kılavuzuyla doğrulanmalıdır.

## Android (APK) ve Windows (EXE)

`native/` klasörü web uygulamasını paketler: Android için Capacitor, Windows için Electron.
Bu dala yapılan her gönderimde GitHub Actions (`.github/workflows/build-apps.yml`) ikisini derleyip
**Releases** sayfasına koyar. Her zaman en yeni dosyalar:

- Android: https://github.com/robo-care2025/Ecu-Yaz-l-m-At-lyesi/releases/latest/download/FaultTrace.apk
- Windows: https://github.com/robo-care2025/Ecu-Yaz-l-m-At-lyesi/releases/latest/download/FaultTrace-Kurulum.exe

APK sabit bir **test** anahtarıyla imzalanır (`native/signing/`), böylece yeni sürüm eskisinin üzerine kurulur ve veriler kalır.
Google Play için ayrı, gizli bir yükleme anahtarı kullanılacak.
