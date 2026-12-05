# Portal Pesanan Karyawan — Warung Mas Diky

Website manajemen pesanan masuk untuk karyawan **Warung Mas Diky**.

## Fitur Utama

1. **Pesanan Masuk (Konfirmasi Pesanan)**
   - Menerima pesanan dari aplikasi lain (GoFood, GrabFood, ShopeeFood, WhatsApp, atau aplikasi lain melalui API `POST /api/orders`).
   - Karyawan dapat mengklik **Konfirmasi Pesanan** untuk memindahkan pesanan ke tahap pembuatan.
2. **Menyiapkan Pesanan (Sedang Dibuat)**
   - Menampilkan informasi pesanan yang sementara dibuat / dimasak di dapur beserta catatan menu dan petugas yang memproses.
3. **Pesanan Siap Diambil (Selesai Dibuat)**
   - Menandai pesanan telah selesai dibuat dan menunggu diambil oleh kurir atau pemesan.
4. **Pesanan Dibatalkan (Kolom Alasan)**
   - Jika pemesan membatalkan pesanan (atau kendala lain), karyawan dapat membatalkan pesanan dan **wajib mengisi kolom alasan pembatalan** (tersedia pilihan alasan cepat dan kolom ketik manual).
5. **Simulasi Pesanan Masuk & Sinkronisasi Multi-Perangkat**
   - Tombol **Simulasi Pesanan Masuk** untuk menguji alur secara langsung.
   - Data tersimpan di `orders.json` dan disinkronkan otomatis setiap beberapa detik ke seluruh perangkat karyawan yang membuka website.

## Cara Menjalankan

1. Buka terminal di folder project ini (`c:\Users\MCP\Documents\Fadel\ARUM\website`).
2. Jalankan perintah:
   ```bash
   node server.js
   ```
3. Buka browser dan kunjungi:
   ```
   http://localhost:3000
   ```
