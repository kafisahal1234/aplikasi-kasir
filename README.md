# KasirPay (versi awal, toko sembako)

Aplikasi kasir web (bisa dipasang di HP) dengan APK lewat Capacitor. Nama masih sementara.

## Yang sudah ada
Pilih jenis usaha, daftar, beranda, jual (alat scan tipe keyboard), bayar, bon, barang dan stok, rekap, biaya, tutup kas, paket, cadangan data.

## Firebase
Di Firebase Hosting aplikasi memakai login Google dan Firestore (bisa offline). Tanpa Firebase, data disimpan di perangkat.
Yang perlu dinyalakan sekali di console:
1. Project settings: daftarkan aplikasi Web (supaya konfigurasi tersedia di /__/firebase/init.json).
2. Authentication: aktifkan Google.
3. Firestore Database: buat (mode production), lalu tempel isi `firestore.rules` di tab Rules.

## Belum ada
Peran staf, pembayaran paket, scan kamera, cetak struk, perintah suara, menu khusus laundry/makanan/jasa acara.
Kunci masa gratis belum dipaksa di server.

## Menjalankan
- `npm test`
- `npm run web`, lalu buka http://localhost:8080

## Pemasangan
Setiap push ke `main` menjalankan workflow Web (butuh secret `FIREBASE_SERVICE_ACCOUNT`). APK hanya dibuat manual lewat workflow APK.
