// Penyimpanan. Sekarang di perangkat (localStorage). Untuk Firebase nanti,
// cukup buat adapter lain dengan bentuk yang sama: { baca(), tulis(data) }.
export const kosong = () => ({ versi: 1, usaha: null, barang: [], transaksi: [], biaya: [], tutupKas: [] });

export function adapterLokal(storage, kunci = 'catatlaris-v1') {
  return {
    baca() {
      const raw = storage.getItem(kunci);
      if (!raw) return kosong();
      try { return { ...kosong(), ...JSON.parse(raw) }; } catch {
        storage.setItem(kunci + '-rusak-' + Date.now(), raw); // jangan buang data yang tidak terbaca
        return kosong();
      }
    },
    tulis(data) { storage.setItem(kunci, JSON.stringify(data)); },
  };
}

export const idBaru = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export function cekCadangan(obj) {
  return !!obj && obj.versi === 1 && !!obj.usaha && ['barang', 'transaksi', 'biaya', 'tutupKas'].every((k) => Array.isArray(obj[k]));
}
