import test from 'node:test';
import assert from 'node:assert/strict';
import { potret, perubahan } from '../web/js/sinkron.js';
import { kosong } from '../web/js/store.js';

const awal = () => ({ ...kosong(), usaha: { nama: 'Toko Uji' }, barang: [{ id: 'a', nama: 'Minyak', stok: 10 }], transaksi: [{ id: 't', total: 100, bayar: [{ waktu: 1, jumlah: 40 }] }] });

test('tanpa perubahan tidak ada tulisan', () => {
  const d = awal();
  assert.deepEqual(perubahan(potret(d), d), []);
});

test('stok dikirim sebagai selisih, bayar bon sebagai tambahan', () => {
  const d = awal(), lama = potret(d);
  d.barang[0].stok = 7;
  d.transaksi[0].bayar.push({ waktu: 2, jumlah: 60 });
  const ops = perubahan(lama, d);
  assert.equal(ops.find((o) => o.kol === 'barang').tambahStok, -3);
  assert.ok(!('stok' in ops.find((o) => o.kol === 'barang').isi));
  assert.deepEqual(ops.find((o) => o.kol === 'transaksi').tambahBayar, [{ waktu: 2, jumlah: 60 }]);
});

test('data baru dibuat, data hilang dihapus', () => {
  const d = awal(), lama = potret(d);
  d.biaya.push({ id: 'b', jumlah: 5 });
  d.barang = [];
  const ops = perubahan(lama, d);
  assert.ok(ops.some((o) => o.jenis === 'buat' && o.kol === 'biaya'));
  assert.ok(ops.some((o) => o.jenis === 'hapus' && o.id === 'a'));
});
