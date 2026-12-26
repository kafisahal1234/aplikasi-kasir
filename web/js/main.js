import { buatApp } from './app.js';
import { adapterLokal } from './store.js';
import { rupiah, angka } from './logic.js';

const akar = document.getElementById('app');
const app = buatApp(adapterLokal(localStorage));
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
  const isi = e.target.closest('[data-isi]');
  if (isi) { const u = document.getElementById('uang'); u.value = isi.dataset.isi; u.dispatchEvent(new Event('input', { bubbles: true })); return; }
  if (e.target.closest('[data-unduh]')) {
    const isi = JSON.stringify(app.data());
    const nama = `cadangan-catatlaris-${new Date().toISOString().slice(0, 10)}.json`;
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
  if (app.ui.layar !== 'jual' || e.target.matches('input') || e.ctrlKey || e.metaKey) return;
  if (Date.now() - terakhir > 100) kode = '';
  terakhir = Date.now();
  if (e.key === 'Enter' && kode.length > 2) { e.preventDefault(); const q = kode; kode = ''; jalankan('scan', { q }); }
  else if (e.key.length === 1) kode += e.key;
});

gambar();
if ('serviceWorker' in navigator && !window.Capacitor) navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.storage?.persist?.();
