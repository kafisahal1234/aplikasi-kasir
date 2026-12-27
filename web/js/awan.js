// Firebase: login Google + Firestore dengan simpanan offline.
// Konfigurasi diambil dari Firebase Hosting (/__/firebase/init.json), jadi tidak ditulis di kode.
import { kosong, adapterLokal } from './store.js';
import { KOLEKSI, potret, perubahan } from './sinkron.js';
import { SDK } from './versi.js';

// firebase-config.json dipakai di GitHub Pages; init.json dipakai di Firebase Hosting.
// Konfigurasi web Firebase memang boleh terlihat publik; yang menjaga data adalah firestore.rules.
export async function konfigurasi() {
  for (const url of ['firebase-config.json', '/__/firebase/init.json']) {
    try {
      const r = await fetch(url);
      const c = r.ok ? await r.json() : null;
      if (c?.apiKey && c?.projectId) return c;
    } catch { /* coba berikutnya */ }
  }
  return null;
}

export async function sambungkan(config, { masuk, keluar, ubah, galat }) {
  const [{ initializeApp }, A, F] = await Promise.all(['app', 'auth', 'firestore'].map((m) => import(`${SDK}/firebase-${m}.js`)));
  const fb = initializeApp(config);
  const auth = A.getAuth(fb);
  const db = F.initializeFirestore(fb, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  let lepas = [];

  function bukaData(uid) {
    const akar = F.doc(db, 'toko', uid);
    const data = kosong();
    let lama = potret(data), siap = 0, sudah = false;
    const kirim = (janji) => janji.catch((e) => galat(e)); // tanpa sinyal, janji baru selesai saat online
    const adapter = {
      awan: true,
      baca: () => data,
      tulis(baru) {
        if (baru !== data) { Object.assign(data, baru); }
        const ops = perubahan(lama, data);
        lama = potret(data);
        for (let i = 0; i < ops.length; i += 400) {
          const b = F.writeBatch(db);
          for (const o of ops.slice(i, i + 400)) {
            if (o.jenis === 'usaha') { b.set(akar, o.isi); continue; }
            const ref = F.doc(db, 'toko', uid, o.kol, o.id);
            if (o.jenis === 'buat') b.set(ref, o.isi);
            else if (o.jenis === 'hapus') b.delete(ref);
            else {
              const isi = { ...o.isi };
              if (o.tambahStok) isi.stok = F.increment(o.tambahStok);
              if (o.tambahBayar) isi.bayar = F.arrayUnion(...o.tambahBayar);
              b.set(ref, isi, { merge: true });
            }
          }
          kirim(b.commit());
        }
      },
    };
    const terima = () => {
      lama = potret(data);
      if (siap < 5) return;
      if (!sudah) { sudah = true; masuk(adapter, auth.currentUser); } else ubah();
    };
    const pasang = (ref, isi, tunggu = false) => {
      let pertama = true;
      lepas.push(F.onSnapshot(ref, { includeMetadataChanges: true }, (s) => {
        // Simpanan kosong di HP baru belum berarti datanya tidak ada: tunggu jawaban server.
        if (pertama && tunggu && s.metadata.fromCache && !s.exists() && navigator.onLine) return;
        isi(s);
        if (pertama) { pertama = false; siap++; }
        terima();
      }, galat));
    };
    pasang(akar, (s) => { data.usaha = s.exists() ? s.data() : null; }, true);
    for (const k of KOLEKSI) pasang(F.collection(db, 'toko', uid, k), (s) => { data[k] = s.docs.map((d) => d.data()).sort((a, b) => (a.waktu ?? 0) - (b.waktu ?? 0) || String(a.id).localeCompare(String(b.id))); });
  }

  A.onAuthStateChanged(auth, (u) => {
    lepas.forEach((f) => f()); lepas = [];
    if (u) bukaData(u.uid); else keluar();
  });

  return {
    masukGoogle: () => A.signInWithPopup(auth, new A.GoogleAuthProvider()),
    keluarAkun: () => A.signOut(auth),
    // Data yang sudah ada di HP (mode tanpa akun) dipindahkan sekali ke akun yang masih kosong.
    pindahkanLokal(adapter) {
      const lokal = adapterLokal(localStorage).baca();
      if (adapter.baca().usaha || !lokal.usaha || localStorage.getItem('kasirpay-dipindah')) return false;
      adapter.tulis(lokal);
      localStorage.setItem('kasirpay-dipindah', '1');
      return true;
    },
  };
}
