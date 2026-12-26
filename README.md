# Catat Laris (versi awal, toko sembako)

Aplikasi kasir web (bisa dipasang di HP) dengan APK lewat Capacitor. Nama masih sementara.

## Yang sudah ada
Pilih jenis usaha, daftar, beranda, jual (alat scan tipe keyboard), bayar, bon, barang dan stok, rekap, biaya, tutup kas, paket, cadangan data.

## Belum ada
Akun Google dan sinkron antar HP, peran staf, pembayaran paket, scan kamera, cetak struk, perintah suara, menu khusus laundry/makanan/jasa acara.

Data hanya tersimpan di perangkat. Kunci masa gratis hanya di perangkat, jadi bisa diakali; kunci sungguhan butuh server.

## Menjalankan
- `npm test`
- `npm run web`, lalu buka http://localhost:8080

## APK
GitHub → Actions → APK → unduh `catat-laris-apk`. Ini APK uji (debug): pemasangan versi baru mungkin perlu hapus yang lama dulu, jadi unduh cadangan sebelum memperbarui. APK Play Store perlu kunci tanda tangan tetap.

## Firebase (nanti)
1. Buat proyek di console.firebase.google.com.
2. Authentication: aktifkan Google. Firestore: buat database (mode produksi).
3. Daftarkan aplikasi Web, lalu kirim `firebaseConfig`-nya.
4. Aturan akses per toko ditulis bersama kodenya. Penyimpanan cukup diganti di `web/js/store.js`.
