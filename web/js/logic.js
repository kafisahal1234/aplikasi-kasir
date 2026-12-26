// Hitungan murni (tanpa DOM, tanpa penyimpanan). Semua uang dalam rupiah bulat.
export const HARI = 86400000;
export const MASA_GRATIS = 30; // hari
export const PAKET = [
  { id: 'basic', nama: 'Basic', harga: 199000, ket: '1 bos, tanpa staf, tanpa scan' },
  { id: 'premium', nama: 'Premium', harga: 299000, ket: '1 bos, 2 staf, bisa scan' },
  { id: 'platinum', nama: 'Platinum', harga: 399000, ket: '1 bos, 5 staf, bisa scan' },
  { id: 'diamond', nama: 'Diamond', harga: 499000, ket: 'Staf tanpa batas, bisa scan' },
];
export const DISKON = { 1: 0, 2: 10, 3: 20, 5: 30 };
export const hargaPaket = (harga, tahun) => Math.round(harga * tahun * (100 - DISKON[tahun]) / 100);
export const rupiah = (n) => (n < 0 ? '-Rp' : 'Rp') + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const angka = (s) => { const d = String(s ?? '').replace(/[^\d]/g, ''); return d ? Number(d) : 0; };
export const awalHari = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
export const sisaGratis = (mulai, kini) => Math.max(0, MASA_GRATIS - Math.round((awalHari(kini) - awalHari(mulai)) / HARI));
export const totalKeranjang = (k) => k.reduce((s, i) => s + i.jual * i.qty, 0);
export const modalKeranjang = (k) => k.reduce((s, i) => s + i.beli * i.qty, 0);
export const sisaBon = (t) => t.total - (t.bayar || []).reduce((s, b) => s + b.jumlah, 0);

// Uang bon baru dihitung masuk (dan labanya) saat benar-benar dibayar.
export function ringkas(data, dari, sampai) {
  const dalam = (w) => w >= dari && w < sampai;
  let masuk = 0, margin = 0, transaksi = 0;
  for (const t of data.transaksi) {
    const modal = modalKeranjang(t.barang);
    if (dalam(t.waktu)) transaksi++;
    for (const b of t.bayar || []) {
      if (!dalam(b.waktu)) continue;
      masuk += b.jumlah;
      margin += t.total ? (t.total - modal) * b.jumlah / t.total : 0;
    }
  }
  const biaya = data.biaya.filter((b) => dalam(b.waktu)).reduce((s, b) => s + b.jumlah, 0);
  return { masuk, transaksi, biaya, laba: Math.round(margin - biaya) };
}
export const uangDiLuar = (data) => data.transaksi.reduce((s, t) => s + Math.max(0, sisaBon(t)), 0);
export const menipis = (data) => data.barang.filter((b) => b.stok <= b.minimum);
