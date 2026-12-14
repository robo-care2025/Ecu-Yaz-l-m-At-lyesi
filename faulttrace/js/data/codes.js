// E-scooter hata kodları (Xiaomi / Segway-Ninebot ailesinde yaygın kullanılan kodlar)
// Kaynak: üretici kullanım kılavuzlarında yayımlanan tablolar. Kodlar modele / yazılım sürümüne göre değişebilir.
// go: ilgili adım adım tespit (cihaz:arızaIndeksi)

export const SCOOTER_CODES = [
  { c: 10, t: 'Gösterge ile kontrol kartı arasında haberleşme hatası', go: 'scooter:4' },
  { c: 11, t: 'Motor A faz akımı anormal', go: 'scooter:5' },
  { c: 12, t: 'Motor B faz akımı anormal', go: 'scooter:5' },
  { c: 13, t: 'Motor C faz akımı anormal', go: 'scooter:5' },
  { c: 14, t: 'Gaz kolu sıfır konumunda değil / anormal', go: 'scooter:3' },
  { c: 15, t: 'Fren kolu sıfır konumunda değil / anormal', go: 'scooter:3' },
  { c: 18, t: 'Motor hall sensörü anormal', go: 'scooter:1' },
  { c: 21, t: 'Batarya (BMS) haberleşme hatası', go: 'bms:0' },
  { c: 22, t: 'BMS şifre / eşleşme hatası', go: 'bms:0' },
  { c: 23, t: 'BMS seri numarası varsayılan / hatalı', go: 'bms:0' },
  { c: 24, t: 'Besleme / batarya gerilimi ölçümü anormal', go: 'scooter:0' },
  { c: 28, t: 'Kontrol kartı üst MOSFET (high-side) arızası', go: 'scooter:5' },
  { c: 29, t: 'Kontrol kartı alt MOSFET (low-side) arızası', go: 'scooter:5' },
  { c: 31, t: 'Kontrol kartı yazılım hatası', go: 'genel:0' },
  { c: 35, t: 'Kontrol kartı seri numarası / eşleşme hatası', go: 'genel:0' },
  { c: 39, t: 'Batarya sıcaklık sensörü anormal', go: 'bms:0' },
  { c: 40, t: 'Kontrol kartı aşırı sıcaklık', go: 'scooter:6' },
];
