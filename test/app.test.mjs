import test from 'node:test';
import assert from 'node:assert/strict';
import { buatApp, JENIS } from '../web/js/app.js';
import { adapterLokal } from '../web/js/store.js';
import { hargaPaket, HARI } from '../web/js/logic.js';

const memori = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
function siap() {
  let t = new Date(2026, 11, 26, 9).getTime();
  const s = memori();
  const app = buatApp(adapterLokal(s), { kini: () => t });
  app.aksi('ke', { layar: 'pilih' }); app.aksi('jenis', { id: 'sembako' });
  app.aksi('daftar', { usaha: 'Toko Uji', pemilik: 'Uji' });
  app.aksi('simpanBarang', { id: '', nama: 'Minyak 1 liter', barcode: '8991', beli: '15.000', jual: '19.000', stok: '10', minimum: '4' });
  return { app, s, maju: (h) => { t += h * HARI; } };
}

test('jual tunai: stok berkurang, kembalian dan laba benar, data tersimpan', () => {
  const { app, s } = siap();
  app.aksi('ke', { layar: 'jual' }); app.aksi('scan', { q: '8991' }); app.aksi('scan', { q: '8991' });
  app.aksi('bayar', { uang: '50.000' });
  assert.equal(app.ui.hasil.nilai, 12000);
  assert.equal(app.data().barang[0].stok, 8);
  app.aksi('ke', { layar: 'beranda' });
  assert.match(app.html(), /Rp38\.000/);
  assert.match(app.html(), /Rp8\.000/);
  assert.equal(adapterLokal(s).baca().transaksi.length, 1);
});

test('uang kurang ditolak, keranjang tetap ada; stok tidak bisa minus', () => {
  const { app } = siap();
  const id = app.data().barang[0].id;
  for (let i = 0; i < 12; i++) app.aksi('plus', { id });
  assert.equal(app.ui.keranjang[0].qty, 10);
  app.aksi('bayar', { uang: '1000' });
  assert.equal(app.data().transaksi.length, 0);
  assert.equal(app.ui.keranjang.length, 1);
});

test('bon: uang dan laba baru masuk saat dibayar', () => {
  const { app, maju } = siap();
  app.aksi('scan', { q: 'minyak' });
  app.aksi('bon', { nama: 'Bu Contoh', uang: '' });
  app.aksi('ke', { layar: 'rekap' });
  assert.doesNotMatch(app.html(), /Rp19\.000/);
  maju(1);
  app.aksi('bayarBon', { id: app.data().transaksi[0].id, uang: '999999' });
  app.aksi('ke', { layar: 'beranda' });
  assert.match(app.html(), /Rp19\.000/);
  assert.match(app.html(), /Rp4\.000/);
});

test('tutup kas menghitung selisih', () => {
  const { app } = siap();
  app.aksi('scan', { q: '8991' }); app.aksi('bayar', { uang: '19000' });
  app.aksi('biaya', { ket: 'Plastik', jumlah: '2000' });
  app.aksi('tutupKas', { modal: '100.000', hitung: '116.000' });
  assert.equal(app.ui.hasil.nilai, -1000);
});

test('setelah 30 hari jualan terkunci, data tetap bisa dilihat', () => {
  const { app, maju } = siap();
  maju(29); app.aksi('ke', { layar: 'jual' }); assert.equal(app.ui.layar, 'jual');
  maju(1); app.aksi('ke', { layar: 'jual' }); assert.equal(app.ui.layar, 'paket');
  app.aksi('ke', { layar: 'rekap' }); assert.equal(app.ui.layar, 'rekap');
});

test('harga paket sesuai diskon', () => {
  assert.equal(hargaPaket(199000, 1), 199000);
  assert.equal(hargaPaket(199000, 2), 358200);
  assert.equal(hargaPaket(299000, 3), 717600);
  assert.equal(hargaPaket(499000, 5), 1746500);
});

test('semua layar dan jenis usaha tergambar, teks pengguna diamankan', () => {
  const { app } = siap();
  app.aksi('simpanBarang', { id: '', nama: '<img src=x onerror=alert(1)>', jual: '1000', stok: '1' });
  app.aksi('scan', { q: '8991' });
  for (const layar of ['mulai', 'pilih', 'daftar', 'beranda', 'jual', 'bayar', 'barang', 'bon', 'rekap', 'kas', 'paket', 'akun']) {
    app.aksi('ke', { layar }); app.aksi('bantuan');
    const h = app.html();
    assert.ok(!h.includes('<img src=x'), layar);
    assert.ok(!h.includes('undefined'), layar);
  }
  app.aksi('edit', { id: '' });
  assert.ok(Object.keys(JENIS).length === 7);
});

test('cadangan salah ditolak', () => {
  const { app } = siap();
  app.aksi('pulihkan', { teks: '{"versi":1}' });
  assert.equal(app.data().usaha.nama, 'Toko Uji');
});
