import { buatApp } from './app.js';
import { adapterLokal } from './store.js';
import { konfigurasi, sambungkan } from './awan.js';
import { rupiah, angka } from './logic.js';

const akar = document.getElementById('app');
let app = null, awan = null;
let layarLalu = '';

function gambar() {
  const t = app.tema();
  const s = document.documentElement.style;
  s.setProperty('--a', t.a); s.setProperty('--b', t.b); s.setProperty('--p', t.p);
  document.querySelector('meta[name=theme-color]').content = t.a;
  const gulir = akar.querySelector('main')?.scrollTop ?? 0;
  const baru = layarLalu !== app.ui.layar;
  akar.innerHTML = app.html();
  akar.classList.toggle('masuk', baru);
  if (!baru) { const m = akar.querySelector('main'); if (m) m.scrollTop = gulir; }
  layarLalu = app.ui.layar;
}
function jalankan(nama, arg) {
  try { app.aksi(nama, arg); } catch (e) { console.error(e); alert('Gagal menyimpan. Penyimpanan HP mungkin penuh.'); }
  gambar();
  if (app.ui.layar === 'jual' && matchMedia('(pointer: fine)').matches) document.getElementById('scan')?.focus();
}

akar.addEventListener('click', (e) => {
  if (e.target.closest('[data-masuk]')) { awan.masukGoogle().catch((x) => { if (x.code !== 'auth/popup-closed-by-user') alert(navigator.onLine ? 'Belum bisa masuk. Coba lagi, atau buka lewat Safari atau Chrome.' : 'Masuk pertama kali perlu sinyal.'); }); return; }
  if (e.target.closest('[data-keluar]')) { if (confirm(navigator.onLine ? 'Keluar dari akun ini?' : 'Tanpa sinyal: catatan yang belum terkirim menunggu sampai Anda masuk lagi. Keluar?')) awan.keluarAkun(); return; }
  if (!app) return;
  const isi = e.target.closest('[data-isi]');
  if (isi) { const u = document.getElementById('uang'); u.value = isi.dataset.isi; u.dispatchEvent(new Event('input', { bubbles: true })); return; }
  if (e.target.closest('[data-unduh]')) {
    const isi = JSON.stringify(app.data());
    const nama = `cadangan-kasirpay-${new Date().toISOString().slice(0, 10)}.json`;
    const P = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
    if (P) { // APK: tulis berkas lalu buka menu Bagikan
      P.Filesystem.writeFile({ path: nama, data: isi, directory: 'CACHE', encoding: 'utf8' })
        .then(({ uri }) => P.Share.share({ title: nama, files: [uri] }))
        .catch(() => alert('Cadangan belum berhasil dibagikan.'));
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([isi], { type: 'application/json' }));
    a.download = nama;
    a.click(); URL.revokeObjectURL(a.href); return;
  }
  const el = e.target.closest('[data-a]');
  if (el && !el.disabled) jalankan(el.dataset.a, { ...el.dataset });
});
akar.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const arg = Object.fromEntries(new FormData(f));
  jalankan(e.submitter?.value === 'bon' ? 'bon' : f.dataset.f, arg);
});
akar.addEventListener('input', (e) => {
  if (e.target.id === 'uang') document.getElementById('kembalian').textContent = rupiah(Math.max(0, angka(e.target.value) - Number(e.target.dataset.total)));
});
akar.addEventListener('change', async (e) => {
  if (!e.target.matches('[data-pulih]') || !e.target.files[0]) return;
  if (!confirm('Data di HP ini akan diganti dengan isi berkas. Lanjut?')) return;
  jalankan('pulihkan', { teks: await e.target.files[0].text() });
});

// Alat scan bertindak seperti keyboard: kalau tidak sedang mengetik, tangkap di layar Jual.
let kode = '', terakhir = 0;
document.addEventListener('keydown', (e) => {
  if (app?.ui.layar !== 'jual' || e.target.matches('input') || e.ctrlKey || e.metaKey) return;
  if (Date.now() - terakhir > 100) kode = '';
  terakhir = Date.now();
  if (e.key === 'Enter' && kode.length > 2) { e.preventDefault(); const q = kode; kode = ''; jalankan('scan', { q }); }
  else if (e.key.length === 1) kode += e.key;
});

const pesanLayar = (isi) => { akar.innerHTML = `<section class="pembuka"><h1>KasirPay</h1>${isi}</section>`; };
async function mulai() {
  const config = await konfigurasi();
  if (!config) { app = buatApp(adapterLokal(localStorage)); gambar(); return; } // tanpa Firebase: simpan di HP
  pesanLayar('<p>Memuat...</p>');
  try {
    awan = await sambungkan(config, {
      masuk(adapter, u) {
        awan.pindahkanLokal(adapter);
        app = buatApp(adapter, { akun: { nama: u.displayName ?? '', email: u.email ?? '' } });
        layarLalu = ''; gambar();
      },
      keluar() { app = null; pesanLayar('<p>Jualan tercatat, untung kelihatan, bon tidak terlupa.</p><button type="button" class="utama putih" data-masuk>Masuk dengan Google</button>'); },
      // jangan gambar ulang saat orang sedang mengetik
      ubah() { if (app) { app.segarkan(); if (!akar.querySelector('input:focus')) gambar(); } },
      galat(e) { console.error(e); alert('Data belum bisa disinkronkan. Periksa aturan Firestore atau sinyal.'); },
    });
  } catch (e) {
    console.error(e);
    pesanLayar('<p>Belum bisa memuat. Sambungkan internet sekali, lalu buka lagi.</p>');
  }
}
mulai();
if ('serviceWorker' in navigator && !window.Capacitor) navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.storage?.persist?.();
