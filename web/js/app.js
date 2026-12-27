import { PAKET, DISKON, HARI, hargaPaket, rupiah, angka, awalHari, sisaGratis, totalKeranjang, sisaBon, ringkas, uangDiLuar, menipis } from './logic.js';
import { idBaru, cekCadangan } from './store.js';
import { ikon } from './icons.js';

export const JENIS = {
  pasar: { nama: 'Pedagang pasar', ikon: 'basket', a: '#1F7A4D', b: '#0F4A2E', p: '#196A42' },
  sembako: { nama: 'Toko sembako', ikon: 'shop', a: '#2B3A67', b: '#18223F', p: '#3B4FB8' },
  perabot: { nama: 'Toko perabotan', ikon: 'pot', a: '#8A5A2B', b: '#54340F', p: '#855019' },
  makan: { nama: 'Makanan dan minuman', ikon: 'food', a: '#C2461E', b: '#8A2A0E', p: '#B23E19' },
  laundry: { nama: 'Laundry', ikon: 'wash', a: '#0A77B5', b: '#06486F', p: '#0A6DA6' },
  acara: { nama: 'Jasa acara', ikon: 'cal', a: '#80377D', b: '#4C1B4A', p: '#80377D' },
  lain: { nama: 'Lainnya', ikon: 'box', a: '#4B5A70', b: '#26313F', p: '#46556B' },
};

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const BANTUAN = {
  beranda: ['Beranda', ['Angka besar adalah uang yang benar-benar masuk hari ini.', 'Uang di luar adalah bon yang belum dibayar.', 'Ketuk gambar menu untuk membukanya.']],
  jual: ['Cara mencatat jualan', ['Tembak barcode dengan alat scan, atau ketik nama barang lalu Enter.', 'Tombol + dan − mengubah jumlah.', 'Tekan Bayar kalau sudah lengkap.']],
  bayar: ['Cara menerima bayaran', ['Isi uang dari pembeli, kembalian langsung dihitung.', 'Pembeli berutang? Isi namanya lalu Catat sebagai bon.']],
  barang: ['Daftar barang', ['Tambah barang dengan harga beli, harga jual, dan stok.', 'Tanda Menipis artinya waktunya belanja lagi.', 'Di kolom barcode, tembak barang dengan alat scan.']],
  bon: ['Buku bon', ['Semua pembeli yang belum lunas ada di sini.', 'Isi jumlah yang dibayar, boleh sebagian.']],
  rekap: ['Rekap', ['Laba = untung barang yang uangnya sudah diterima, dikurangi biaya.', 'Catat biaya seperti bensin atau plastik supaya laba sesuai.']],
  kas: ['Tutup kas', ['Hitung uang di laci, lalu isi jumlahnya.', 'Aplikasi mencocokkan dengan catatan hari ini.']],
  akun: ['Akun dan data', ['Kalau masuk dengan Google, data tersimpan di akun Anda dan bisa dibuka di HP lain.', 'Tanpa sinyal tetap bisa mencatat.', 'Unduh cadangan sesekali.']],
};

export function buatApp(adapter, { kini = () => Date.now(), akun = null } = {}) {
  let data = adapter.baca();
  const ui = { layar: data.usaha ? 'beranda' : 'mulai', jenis: 'sembako', keranjang: [], bantuan: false, pesan: '', edit: null, tahun: 1, hasil: null, cari: '' };
  const simpan = () => adapter.tulis(data);
  const terkunci = () => data.usaha && sisaGratis(data.usaha.mulai, kini()) === 0;
  const tema = () => JENIS[data.usaha?.jenis ?? ui.jenis];
  const hariIni = () => { const d = awalHari(kini()); return ringkas(data, d, d + HARI); };
  const cariBarang = (q) => {
    const s = q.trim().toLowerCase();
    if (!s) return null;
    const cocok = data.barang.filter((b) => b.nama.toLowerCase().includes(s));
    return data.barang.find((b) => b.barcode && b.barcode.toLowerCase() === s)
      ?? data.barang.find((b) => b.nama.toLowerCase() === s)
      ?? (cocok.length === 1 ? cocok[0] : null);
  };
  function tambah(id, n = 1) {
    const b = data.barang.find((x) => x.id === id);
    if (!b) return;
    const ada = ui.keranjang.find((x) => x.id === id);
    const qty = (ada?.qty ?? 0) + n;
    if (qty > b.stok) { ui.pesan = `Stok ${b.nama} tinggal ${b.stok}.`; return; }
    if (qty <= 0) ui.keranjang = ui.keranjang.filter((x) => x.id !== id);
    else if (ada) ada.qty = qty;
    else ui.keranjang.push({ id, nama: b.nama, beli: b.beli, jual: b.jual, qty });
  }
  function catat(dibayar, nama) {
    const total = totalKeranjang(ui.keranjang);
    const t = { id: idBaru(), waktu: kini(), barang: ui.keranjang, total, nama, bayar: dibayar ? [{ waktu: kini(), jumlah: dibayar }] : [] };
    data.transaksi.push(t);
    for (const i of ui.keranjang) { const b = data.barang.find((x) => x.id === i.id); if (b) b.stok -= i.qty; }
    ui.keranjang = [];
    simpan();
  }

  const aksi = {
    ke: ({ layar }) => {
      if (terkunci() && ['jual', 'bayar'].includes(layar)) { ui.layar = 'paket'; ui.pesan = 'Masa gratis sudah habis.'; return; }
      ui.layar = layar; ui.edit = null; ui.cari = '';
    },
    jenis: ({ id }) => { if (JENIS[id]) ui.jenis = id; },
    daftar: ({ usaha, pemilik }) => {
      if (!usaha?.trim()) { ui.pesan = 'Isi nama usaha dulu.'; return; }
      data.usaha = { jenis: ui.jenis, nama: usaha.trim(), pemilik: (pemilik ?? '').trim(), mulai: kini() };
      simpan(); ui.layar = 'beranda';
    },
    bantuan: () => { ui.bantuan = !ui.bantuan; },
    scan: ({ q }) => {
      const b = cariBarang(q ?? '');
      if (b) { tambah(b.id); ui.cari = ''; } else { ui.cari = q ?? ''; ui.pesan = 'Pilih barang dari daftar, atau tambah dulu di menu Barang.'; }
    },
    plus: ({ id }) => tambah(id, 1),
    minus: ({ id }) => tambah(id, -1),
    bayar: ({ uang }) => {
      const total = totalKeranjang(ui.keranjang);
      const n = angka(uang);
      if (!total) return;
      if (n < total) { ui.pesan = 'Uangnya kurang. Untuk utang, pakai Catat sebagai bon.'; return; }
      catat(total, '');
      ui.hasil = { judul: 'Tersimpan', ket: 'Kembalian', nilai: n - total }; ui.layar = 'berhasil';
    },
    bon: ({ uang, nama }) => {
      const total = totalKeranjang(ui.keranjang);
      const dp = angka(uang);
      if (!total) return;
      if (!nama?.trim()) { ui.pesan = 'Isi nama pembeli untuk bon.'; return; }
      if (dp >= total) { ui.pesan = 'Uangnya cukup, tekan Simpan saja.'; return; }
      catat(dp, nama.trim());
      ui.hasil = { judul: 'Bon tercatat', ket: 'Sisa bon', nilai: total - dp }; ui.layar = 'berhasil';
    },
    bayarBon: ({ id, uang }) => {
      const t = data.transaksi.find((x) => x.id === id);
      const n = Math.min(angka(uang), t ? sisaBon(t) : 0);
      if (n <= 0) { ui.pesan = 'Isi jumlah yang dibayar.'; return; }
      t.bayar.push({ waktu: kini(), jumlah: n }); simpan(); ui.pesan = `Diterima ${rupiah(n)}.`;
    },
    edit: ({ id }) => { ui.edit = id; },
    simpanBarang: ({ id, nama, barcode, beli, jual, stok, minimum }) => {
      if (!nama?.trim() || !angka(jual)) { ui.pesan = 'Nama dan harga jual wajib diisi.'; return; }
      const kode = (barcode ?? '').trim();
      if (kode && data.barang.some((b) => b.barcode === kode && b.id !== id)) { ui.pesan = 'Barcode itu sudah dipakai barang lain.'; return; }
      const isi = { nama: nama.trim(), barcode: kode, beli: angka(beli), jual: angka(jual), stok: angka(stok), minimum: angka(minimum) };
      const lama = data.barang.find((b) => b.id === id);
      if (lama) Object.assign(lama, isi); else data.barang.push({ id: idBaru(), ...isi });
      simpan(); ui.edit = null; ui.pesan = 'Barang tersimpan.';
    },
    biaya: ({ ket, jumlah }) => {
      if (!angka(jumlah)) { ui.pesan = 'Isi jumlah biaya.'; return; }
      data.biaya.push({ id: idBaru(), waktu: kini(), ket: (ket ?? '').trim() || 'Biaya', jumlah: angka(jumlah) });
      simpan(); ui.pesan = 'Biaya tercatat.';
    },
    tutupKas: ({ modal, hitung }) => {
      const h = hariIni();
      const harus = angka(modal) + h.masuk - h.biaya;
      const selisih = angka(hitung) - harus;
      data.tutupKas.push({ waktu: kini(), modal: angka(modal), hitung: angka(hitung), harus, selisih });
      simpan();
      ui.hasil = { judul: selisih === 0 ? 'Kas cocok' : selisih > 0 ? 'Uang lebih' : 'Uang kurang', ket: 'Selisih', nilai: selisih }; ui.layar = 'berhasil';
    },
    tahun: ({ n }) => { if (n in DISKON) ui.tahun = Number(n); },
    pulihkan: ({ teks }) => {
      let o; try { o = JSON.parse(teks); } catch { o = null; }
      if (!cekCadangan(o)) { ui.pesan = 'Berkas cadangan tidak dikenali.'; return; }
      Object.assign(data, o); simpan(); ui.keranjang = []; ui.pesan = 'Data dipulihkan.'; ui.layar = 'beranda';
    },
  };

  // ---------- tampilan ----------
  const tombol = (a, isi, kelas = 'utama', arg = '') => `<button type="button" class="${kelas}" data-a="${a}" ${arg}>${isi}</button>`;
  const kepala = (judul, sub, kembali) => `<header class="kepala">${kembali ? tombol('ke', ikon('back'), 'bulat', `data-layar="${kembali}" aria-label="Kembali"`) : ''}<div class="isi-kepala"><h1>${esc(judul)}</h1><p>${esc(sub)}</p></div>${BANTUAN[ui.layar] ? tombol('bantuan', '?', 'bulat tanya', 'aria-label="Penjelasan layar ini"') : ''}</header>`;
  const kolom = (nama, label, attr = '') => `<label class="kolom"><span>${label}</span><input name="${nama}" ${attr}></label>`;
  const uangKolom = (nama, label, attr = '') => kolom(nama, label, `inputmode="numeric" autocomplete="off" ${attr}`);
  const nav = () => {
    const item = (l, i, n) => `<button type="button" data-a="ke" data-layar="${l}" class="${ui.layar === l ? 'aktif' : ''}">${ikon(i)}<span>${n}</span></button>`;
    return `<nav>${item('beranda', 'home', 'Beranda')}${item('jual', 'cart', 'Jual')}<button type="button" class="tengah" data-a="ke" data-layar="jual">${ikon('scan')}<span>Scan</span></button>${item('barang', 'box', 'Barang')}${item('akun', 'user', 'Akun')}</nav>`;
  };
  const kosongkan = (teks) => `<p class="kosong">${teks}</p>`;

  const layar = {
    mulai: () => `<section class="pembuka"><div class="logo">${ikon('shop')}</div><h1>KasirPay</h1><p>Jualan tercatat, untung kelihatan, bon tidak terlupa.</p>${tombol('ke', 'Mulai', 'utama putih', 'data-layar="pilih"')}</section>`,
    pilih: () => `${kepala('Usaha Anda apa?', 'Langkah 1 dari 2', 'mulai')}<main>${Object.entries(JENIS).map(([id, j]) => `<button type="button" class="pilihan ${ui.jenis === id ? 'aktif' : ''}" aria-pressed="${ui.jenis === id}" data-a="jenis" data-id="${id}"><i style="background:${j.p}">${ikon(j.ikon)}</i><b>${j.nama}</b></button>`).join('')}${tombol('ke', 'Lanjut', 'utama', 'data-layar="daftar"')}</main>`,
    daftar: () => `${kepala('Daftar', 'Langkah 2 dari 2. Gratis 1 bulan.', 'pilih')}<main><form data-f="daftar" class="kartu">${kolom('usaha', 'Nama usaha', 'required maxlength="40"')}${kolom('pemilik', 'Nama Anda', `maxlength="40" value="${esc(akun?.nama ?? '')}"`)}<button class="utama">Simpan dan mulai</button></form><p class="kecil">${akun ? `Masuk sebagai ${esc(akun.email)}. Data tersimpan di akun ini.` : 'Data disimpan di HP ini saja.'}</p></main>`,
    beranda: () => {
      const h = hariIni(), tipis = menipis(data), sisa = sisaGratis(data.usaha.mulai, kini());
      const menu = [['jual', 'cart', 'Jual'], ['barang', 'box', 'Barang'], ['bon', 'book', 'Bon'], ['rekap', 'chart', 'Rekap'], ['kas', 'cash', 'Tutup kas'], ['paket', 'cal', 'Paket']];
      return `${kepala(data.usaha.nama, `${tema().nama} · ${new Date(kini()).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' })}`)}<main class="naik">
<div class="kartu ringkas"><small>Penjualan hari ini · ${h.transaksi} transaksi</small><strong>${rupiah(h.masuk)}</strong><div class="dua"><div><small>Laba</small><b class="hijau">${rupiah(h.laba)}</b></div><div><small>Uang di luar</small><b class="emas">${rupiah(uangDiLuar(data))}</b></div></div></div>
${!data.barang.length ? tombol('ke', '<b>Mulai di sini:</b> tambah barang pertama Anda ›', 'peringatan', 'data-layar="barang"') : tipis.length ? tombol('ke', `<b>Perlu diperhatikan:</b> ${esc(tipis[0].nama)} tinggal ${tipis[0].stok}${tipis.length > 1 ? `, dan ${tipis.length - 1} barang lain` : ''} ›`, 'peringatan', 'data-layar="barang"') : ''}
<div class="kartu"><h2>Menu Usaha</h2><div class="menu">${menu.map(([l, i, n]) => `<button type="button" data-a="ke" data-layar="${l}"><i class="w-${i}">${ikon(i)}</i>${n}</button>`).join('')}</div></div>
<p class="kecil">${sisa ? `Masa gratis tinggal ${sisa} hari.` : 'Masa gratis sudah habis.'}</p></main>${nav()}`;
    },
    jual: () => {
      const q = ui.cari.trim().toLowerCase();
      const daftar = data.barang.filter((b) => !q || b.nama.toLowerCase().includes(q));
      const total = totalKeranjang(ui.keranjang);
      return `${kepala('Jual', 'Tembak barcode atau ketik nama barang', 'beranda')}<main>
<form data-f="scan" class="cari">${ikon('scan')}<input name="q" id="scan" value="${esc(ui.cari)}" placeholder="Barcode atau nama barang" autocomplete="off" enterkeyhint="done"><button class="kecil-tombol">Tambah</button></form>
${daftar.length ? daftar.map((b) => { const n = ui.keranjang.find((x) => x.id === b.id)?.qty ?? 0; return `<div class="baris ${n ? 'dipilih' : ''}"><div><b>${esc(b.nama)}</b><small>${rupiah(b.jual)} · stok ${b.stok}</small></div>${tombol('minus', '−', 'angka', `data-id="${b.id}" aria-label="Kurangi ${esc(b.nama)}"`)}<span>${n}</span>${tombol('plus', '+', 'angka tambah', `data-id="${b.id}" aria-label="Tambah ${esc(b.nama)}"`)}</div>`; }).join('') : kosongkan(data.barang.length ? 'Tidak ada barang yang cocok.' : 'Belum ada barang. Tambah dulu di menu Barang.')}
</main><div class="total"><div><small>Total</small><strong>${rupiah(total)}</strong></div>${tombol('ke', 'Bayar', 'utama', `data-layar="bayar" ${total ? '' : 'disabled'}`)}</div>${nav()}`;
    },
    bayar: () => {
      const total = totalKeranjang(ui.keranjang);
      return `${kepala('Bayar', `${ui.keranjang.reduce((s, i) => s + i.qty, 0)} barang`, 'jual')}<main><div class="kartu tengah-teks"><small>Total belanja</small><strong>${rupiah(total)}</strong></div>
<form data-f="bayar" class="kartu">${uangKolom('uang', 'Uang dari pembeli', `data-total="${total}" id="uang"`)}<div class="pilih-uang">${[['Uang pas', total], ['50.000', 50000], ['100.000', 100000]].map(([n, v]) => `<button type="button" data-isi="${v}">${n}</button>`).join('')}</div><p class="kembali">Kembalian <b id="kembalian">${rupiah(0)}</b></p><button class="utama">Simpan</button>
${kolom('nama', 'Nama pembeli (kalau bon)', 'maxlength="40"')}<button class="garis" name="jenis" value="bon">Catat sebagai bon</button></form></main>`;
    },
    berhasil: () => `<section class="hasil"><div class="centang">${ikon('check')}</div><h1>${ui.hasil.judul}</h1><p>${ui.hasil.ket}</p><strong>${rupiah(ui.hasil.nilai)}</strong>${tombol('ke', 'Jual lagi', 'utama', 'data-layar="jual"')}${tombol('ke', 'Ke Beranda', 'garis', 'data-layar="beranda"')}</section>`,
    barang: () => {
      if (ui.edit !== null) {
        const b = data.barang.find((x) => x.id === ui.edit) ?? {};
        const v = (k) => `value="${esc(b[k] ?? '')}"`;
        return `${kepala(b.id ? 'Ubah barang' : 'Tambah barang', 'Isi lalu simpan', 'barang')}<main><form data-f="simpanBarang" class="kartu"><input type="hidden" name="id" value="${esc(b.id ?? '')}">${kolom('nama', 'Nama barang', `required ${v('nama')}`)}${kolom('barcode', 'Barcode (boleh kosong)', `autocomplete="off" ${v('barcode')}`)}${uangKolom('beli', 'Harga beli', v('beli'))}${uangKolom('jual', 'Harga jual', `required ${v('jual')}`)}${uangKolom('stok', 'Stok sekarang', v('stok'))}${uangKolom('minimum', 'Ingatkan kalau sisa', v('minimum'))}<button class="utama">Simpan</button></form></main>`;
      }
      return `${kepala('Barang', `${data.barang.length} barang`, 'beranda')}<main>${tombol('edit', '+ Tambah barang', 'utama', 'data-id=""')}${data.barang.length ? data.barang.map((b) => `<button type="button" class="baris" data-a="edit" data-id="${b.id}"><div><b>${esc(b.nama)}</b><small>${rupiah(b.jual)} · sisa ${b.stok}</small></div>${b.stok <= b.minimum ? '<em>Menipis</em>' : ''}</button>`).join('') : kosongkan('Belum ada barang.')}</main>${nav()}`;
    },
    bon: () => {
      const utang = data.transaksi.filter((t) => sisaBon(t) > 0);
      return `${kepala('Buku bon', `Uang di luar ${rupiah(uangDiLuar(data))}`, 'beranda')}<main>${utang.length ? utang.map((t) => `<form data-f="bayarBon" class="kartu"><input type="hidden" name="id" value="${t.id}"><div class="antara"><b>${esc(t.nama)}</b><b class="emas">${rupiah(sisaBon(t))}</b></div><small>${new Date(t.waktu).toLocaleDateString('id-ID')} · ${esc(t.barang.map((i) => `${i.qty} ${i.nama}`).join(', '))}</small>${uangKolom('uang', 'Dibayar')}<button class="utama">Terima</button></form>`).join('') : kosongkan('Tidak ada bon. Semua lunas.')}</main>${nav()}`;
    },
    rekap: () => {
      const d = awalHari(kini());
      return `${kepala('Rekap', 'Uang masuk, laba, dan biaya', 'beranda')}<main>${[['Hari ini', 0], ['7 hari', 6], ['30 hari', 29]].map(([n, m]) => { const r = ringkas(data, d - m * HARI, d + HARI); return `<div class="kartu"><h2>${n}</h2><div class="antara"><span>Uang masuk</span><b>${rupiah(r.masuk)}</b></div><div class="antara"><span>Biaya</span><b>${rupiah(r.biaya)}</b></div><div class="antara"><span>Laba</span><b class="hijau">${rupiah(r.laba)}</b></div></div>`; }).join('')}
<form data-f="biaya" class="kartu"><h2>Catat biaya</h2>${kolom('ket', 'Untuk apa', 'placeholder="Bensin, plastik"')}${uangKolom('jumlah', 'Jumlah')}<button class="utama">Simpan biaya</button></form></main>${nav()}`;
    },
    kas: () => { const h = hariIni(); return `${kepala('Tutup kas', 'Cocokkan uang di laci', 'beranda')}<main><div class="kartu"><div class="antara"><span>Uang masuk hari ini</span><b>${rupiah(h.masuk)}</b></div><div class="antara"><span>Biaya hari ini</span><b>${rupiah(h.biaya)}</b></div></div><form data-f="tutupKas" class="kartu">${uangKolom('modal', 'Uang modal di laci saat buka')}${uangKolom('hitung', 'Uang di laci sekarang', 'required')}<button class="utama">Cocokkan</button></form></main>${nav()}`; },
    paket: () => `${kepala('Pilih paket', terkunci() ? 'Masa gratis sudah habis' : 'Gratis dulu 1 bulan', 'beranda')}<main><span class="promo">Harga promo</span><div class="tahun">${Object.entries(DISKON).map(([n, d]) => `<button type="button" data-a="tahun" data-n="${n}" class="${ui.tahun === Number(n) ? 'aktif' : ''}"><b>${n} tahun</b><small>${d ? `hemat ${d}%` : 'biasa'}</small></button>`).join('')}</div>${PAKET.map((p) => `<div class="baris"><div><b>${p.nama}</b><small>${p.ket}</small></div><div class="kanan"><b>${rupiah(hargaPaket(p.harga, ui.tahun))}</b><small>${ui.tahun === 1 ? 'per tahun' : `untuk ${ui.tahun} tahun`}</small></div></div>`).join('')}<p class="kecil">Pembayaran paket belum bisa dilakukan di versi ini.</p></main>${nav()}`,
    akun: () => `${kepala('Akun', data.usaha.pemilik || data.usaha.nama, 'beranda')}<main>${akun ? `<div class="kartu"><h2>Akun Google</h2><p>${esc(akun.email)}</p><small>Tanpa sinyal tetap bisa mencatat. Data terkirim sendiri saat online.</small><button type="button" class="garis" data-keluar>Keluar</button></div>` : ''}<div class="kartu"><h2>Cadangan data</h2><p>${akun ? 'Simpan salinan data sesekali.' : 'Catatan tersimpan di HP ini saja. Unduh cadangan secara rutin.'}</p><button type="button" class="utama" data-unduh>Unduh cadangan</button><label class="garis berkas">Pulihkan dari berkas<input type="file" accept="application/json" data-pulih hidden></label></div>${tombol('ke', 'Lihat paket', 'garis', 'data-layar="paket"')}</main>${nav()}`,
  };

  return {
    ui,
    // data berubah dari HP lain: buang isi keranjang yang barangnya sudah tidak ada
    segarkan() { if (!data.usaha && ui.layar === 'beranda') ui.layar = 'mulai'; ui.keranjang = ui.keranjang.filter((k) => data.barang.some((b) => b.id === k.id)); },
    data: () => data,
    tema,
    aksi(nama, arg = {}) { ui.pesan = ''; if (nama !== 'bantuan') ui.bantuan = false; if (Object.hasOwn(aksi, nama)) aksi[nama](arg); },
    html() {
      const b = BANTUAN[ui.layar];
      return layar[ui.layar]()
        + (ui.pesan ? `<div class="pesan" role="status">${esc(ui.pesan)}</div>` : '')
        + (ui.bantuan && b ? `<div class="tirai"><div class="lembar" role="dialog" aria-label="${b[0]}"><h2>${b[0]}</h2><ol>${b[1].map((x) => `<li>${x}</li>`).join('')}</ol>${tombol('bantuan', 'Mengerti')}</div></div>` : '');
    },
  };
}
