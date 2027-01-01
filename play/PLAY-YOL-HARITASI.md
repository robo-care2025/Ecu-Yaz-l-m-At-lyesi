# FaultTrace – Google Play yol haritası

## ✅ Hazır olanlar (bu klasörde)
- `magaza-metinleri.md` – ad, kısa/tam açıklama, kategori, veri güvenliği, içerik derecelendirmesi cevapları
- `tanitim-gorseli-1024x500.png` – mağaza tanıtım görseli (feature graphic)
- `uygulama-simgesi-512.png` – mağaza simgesi
- `ekran-goruntuleri/` – 6 telefon ekran görüntüsü (1080×1920)
- Gizlilik politikası: https://robo-care2025.github.io/Ecu-Yaz-l-m-At-lyesi/faulttrace/gizlilik.html
- Play paketi (AAB): GitHub her derlemede `FaultTrace-Play.aab` üretir (PLAY_UPLOAD_PASSWORD tanımlıysa)
- Paket adı: `com.faulttrace.app` (Play'e ilk yüklemeden sonra **değiştirilemez**)

## 1. GitHub'a yükleme şifresini gir (bir kez)
1. https://github.com/robo-care2025/Ecu-Yaz-l-m-At-lyesi/settings/secrets/actions/new
2. Name: `PLAY_UPLOAD_PASSWORD`
3. Secret: size verilen `PLAY_UPLOAD_PASSWORD.txt` dosyasındaki metin
4. **Add secret**. Şifreyi ayrıca güvenli bir yere (şifre yöneticisi / kâğıt) yazın.

## 2. Google Play geliştirici hesabı
- https://play.google.com/console → tek seferlik **25 $**
- Hesap türü: **Kişisel** (şirketiniz varsa Kuruluş – D-U-N-S numarası gerekir)
- Kimlik doğrulama + telefon doğrulama (birkaç gün sürebilir)
- ⚠️ Yeni **kişisel** hesaplarda üretime çıkmadan önce **kapalı test** zorunlu:
  en az **12 test kullanıcısı**, **14 gün** boyunca uygulamayı yüklü tutmalı.

## 3. Uygulamayı oluştur
- Play Console → **Uygulama oluştur** → ad: FaultTrace: PCB Arıza Tespit · Dil: Türkçe · Uygulama · Ücretsiz
- **Uygulama içeriği** bölümü: gizlilik politikası adresi, reklam yok, içerik derecelendirmesi, hedef kitle 18+,
  veri güvenliği → `magaza-metinleri.md` içindeki cevaplar
- **Ana mağaza girişi**: metinleri ve görselleri bu klasörden yükle

## 4. Kapalı test
- **Test → Kapalı test → Yeni sürüm** → `FaultTrace-Play.aab` yükle
- "Play Uygulama İmzalama" önerisini **kabul et** (Google imza anahtarını saklar; biz yalnızca yükleme anahtarıyla imzalarız)
- Test kullanıcıları: 12+ kişinin Gmail adresi (tamirci arkadaşlar, müşteriler) → davet bağlantısını gönder
- 14 gün sonra **Üretime erişim başvurusu**

## 5. Üretimden önce yapılacak (sırada)
- **Gerçek ödeme (Google Play Billing):** şu an Pro "test modu"nda (ödemesiz açılıyor). Üretimden önce
  Play'de `faulttrace_pro` adlı tek seferlik ürün tanımlanacak ve uygulama gerçek satın almaya bağlanacak.
- Test dönemi düğmesi (✎ Eksik bildir) üretim sürümünde kapatılacak.
