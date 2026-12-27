// Ubah perbedaan data menjadi daftar tulisan ke Firestore (tanpa bergantung pada SDK, supaya bisa diuji).
export const KOLEKSI = ['barang', 'transaksi', 'biaya', 'tutupKas'];
export const idDok = (kol, x) => String(kol === 'tutupKas' ? x.waktu : x.id);

export function potret(data) {
  const p = { usaha: JSON.stringify(data.usaha) };
  for (const k of KOLEKSI) p[k] = new Map(data[k].map((x) => [idDok(k, x), JSON.stringify(x)]));
  return p;
}

// stok dikirim sebagai selisih dan pembayaran bon sebagai tambahan, supaya dua HP yang
// sedang tanpa sinyal tidak saling menimpa angkanya.
export function perubahan(lama, data) {
  const ops = [];
  if (data.usaha && lama.usaha !== JSON.stringify(data.usaha)) ops.push({ jenis: 'usaha', isi: data.usaha });
  for (const k of KOLEKSI) {
    const ada = new Set();
    for (const x of data[k]) {
      const id = idDok(k, x); ada.add(id);
      const dulu = lama[k].get(id);
      if (dulu === JSON.stringify(x)) continue;
      if (!dulu) { ops.push({ jenis: 'buat', kol: k, id, isi: x }); continue; }
      const a = JSON.parse(dulu), isi = {};
      for (const f of Object.keys(x)) if (JSON.stringify(x[f]) !== JSON.stringify(a[f])) isi[f] = x[f];
      const op = { jenis: 'ubah', kol: k, id, isi };
      if (k === 'barang' && 'stok' in isi) { op.tambahStok = x.stok - a.stok; delete isi.stok; }
      if (k === 'transaksi' && isi.bayar && x.bayar.length > a.bayar.length && JSON.stringify(x.bayar.slice(0, a.bayar.length)) === JSON.stringify(a.bayar)) {
        op.tambahBayar = x.bayar.slice(a.bayar.length); delete isi.bayar;
      }
      ops.push(op);
    }
    for (const id of lama[k].keys()) if (!ada.has(id)) ops.push({ jenis: 'hapus', kol: k, id });
  }
  return ops;
}
