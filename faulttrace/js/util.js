// Yardımcı fonksiyonlar (saf, test edilebilir)

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Türkçe karakter ve büyük/küçük harf duyarsız arama anahtarı */
export function norm(s) {
  return String(s ?? '').toLocaleLowerCase('tr')
    .replace(/[ıi̇]/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');
}

/** Türkiye telefon numarasını wa.me formatına çevirir: 0532 123 45 67 -> 905321234567 */
export function normalizePhone(p) {
  let d = String(p ?? '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = '9' + d;
  else if (d.length === 10 && d.startsWith('5')) d = '90' + d;
  return d.length >= 11 ? d : '';
}

export function waLink(phone, text) {
  const n = normalizePhone(phone);
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}

export const STATUSES = [
  { id: 'bekliyor', label: 'Bekliyor' },
  { id: 'tamirde', label: 'Tamirde' },
  { id: 'hazir', label: 'Hazır' },
  { id: 'teslim', label: 'Teslim edildi' },
];

export function readyMessage(job, shop = {}) {
  const fee = job.price ? ` Ücret: ${formatTL(job.price)}.` : '';
  const sig = shop.name ? `\n${shop.name}${shop.phone ? ' · ' + shop.phone : ''}` : '';
  return `Merhaba ${job.customer || ''}, ${job.device || 'cihazınız'} için onarım tamamlandı ve teslime hazır.${fee} Servis no: #${job.no}.${sig}`.replace(/\s+,/g, ',');
}

export function formatTL(n) {
  const v = Number(n) || 0;
  return v.toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' ₺';
}

/** CSV üretir (Excel uyumlu, ; ayraçlı, BOM ile) */
export function toCSV(rows, cols) {
  const cell = (v) => {
    const s = String(v ?? '');
    return /[;"\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const head = cols.map((c) => cell(c.label)).join(';');
  const body = rows.map((r) => cols.map((c) => cell(r[c.key])).join(';'));
  return '﻿' + [head, ...body].join('\r\n');
}

/** Servis istatistikleri */
export function jobStats(jobs, now = new Date()) {
  const ym = now.toISOString().slice(0, 7);
  return {
    open: jobs.filter((j) => j.status === 'bekliyor' || j.status === 'tamirde').length,
    ready: jobs.filter((j) => j.status === 'hazir').length,
    monthRevenue: jobs.filter((j) => j.status === 'teslim' && (j.deliveredAt || j.date || '').slice(0, 7) === ym)
      .reduce((a, j) => a + (Number(j.price) || 0), 0),
  };
}

export function highlight(text, q) {
  const t = esc(text);
  if (!q) return t;
  const nt = norm(text), nq = norm(q);
  const i = nt.indexOf(nq);
  if (i < 0 || nt.length !== String(text).length) return t;
  const raw = String(text);
  return esc(raw.slice(0, i)) + '<mark>' + esc(raw.slice(i, i + q.length)) + '</mark>' + esc(raw.slice(i + q.length));
}
