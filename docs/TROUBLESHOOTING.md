# Troubleshooting KangClipper MVP

## Tujuan
Dokumen ini membantu mendiagnosis masalah umum KangClipper browser-only. Semua proses video berjalan di browser pengguna, tanpa backend, database, auth, proxy, cloud storage, queue, worker server, atau server-side processing.

## Ringkasan Batas MVP
- Tidak ada batas ukuran file tetap; kemampuan proses mengikuti CPU/RAM/browser device pengguna.
- Durasi klip maksimal 120 detik.
- Format yang disarankan: MP4 atau WebM.
- Direct URL hanya didukung jika browser bisa memuat file video langsung.
- YouTube/TikTok tidak didukung.
- Video besar atau perangkat dengan memori rendah bisa gagal saat export.

## Direct URL Gagal Dimuat

### Gejala
- Muncul pesan bahwa direct URL tidak bisa diakses browser.
- Preview URL gagal.
- Server mengembalikan status error.
- URL tidak dianggap sebagai file video.

### Penyebab Umum
- Server sumber memblokir CORS.
- URL bukan file video langsung.
- URL mengarah ke halaman HTML, bukan `.mp4` atau `.webm`.
- Server butuh cookie, login, token, atau header khusus.
- Content-Type bukan `video/*`.

### Solusi
- Gunakan file lokal jika direct URL ditolak CORS.
- Pakai URL langsung ke file video, contoh `https://example.com/video.mp4`.
- Coba sumber video lain yang mengizinkan akses browser.
- Jangan gunakan URL YouTube/TikTok untuk MVP.

## YouTube Atau TikTok Tidak Didukung

### Gejala
Muncul pesan: `YouTube/TikTok belum didukung pada MVP. Gunakan file lokal atau direct video URL seperti .mp4/.webm.`

### Alasan
- KangClipper bersifat deploy-only dan browser-only.
- YouTube/TikTok biasanya memakai proteksi, streaming adaptif, CORS, dan aturan ToS khusus.
- Downloader platform tidak masuk scope.

### Solusi
- Upload file lokal yang user miliki.
- Gunakan direct URL resmi/authorized jika memang berupa file video langsung.
- KangClipper tidak membuat downloader YouTube/TikTok.

## File Terlalu Besar

### Gejala
Browser terasa lambat, tab freeze, atau export gagal saat memproses video besar.

### Batas
- Tidak ada batas ukuran file tetap di aplikasi.
- File besar tetap bisa membuat browser lambat, freeze, atau gagal karena resource device.

### Alasan
FFmpeg WASM memakai CPU dan memori browser. File besar bisa membuat tab lambat, freeze, atau gagal karena memori.

### Solusi
- Kompres video lebih dulu di aplikasi lain.
- Potong video sumber menjadi bagian lebih kecil.
- Gunakan file dengan durasi lebih pendek.
- Gunakan video lebih kecil karena KangClipper tidak memakai server-side processing.

## Durasi Klip Terlalu Panjang

### Gejala
Muncul pesan: `Durasi klip maksimal 120 detik agar pemrosesan browser tetap stabil.`

### Batas
- Durasi klip maksimal 120 detik.
- End time tidak boleh melewati durasi video.
- End time harus lebih besar dari start time.

### Solusi
- Pilih rentang klip lebih pendek.
- Buat beberapa klip terpisah.
- Gunakan start/end time setelah metadata video tampil.

## Metadata Video Gagal Dibaca

### Gejala
- Durasi tidak tampil.
- Range klip tetap disabled.
- Crop tidak aktif.
- Muncul pesan video gagal dimuat oleh browser.

### Penyebab Umum
- Format video tidak didukung browser.
- File rusak atau metadata tidak lengkap.
- Codec tidak kompatibel.
- Direct URL tidak mengirim header/content yang benar.

### Solusi
- Coba MP4 dengan codec H.264/AAC.
- Coba WebM jika browser mendukung.
- Re-encode video di aplikasi lain.
- Gunakan file lokal daripada direct URL.

## FFmpeg WASM Gagal Dimuat

### Gejala
- Status berhenti di loading FFmpeg.
- Muncul pesan browser/FFmpeg tidak mendukung.
- Export tidak berjalan.

### Penyebab Umum
- Browser tidak kompatibel.
- Asset WASM gagal dimuat.
- Pembatasan environment browser.
- Cache browser bermasalah.

### Solusi
- Gunakan browser modern seperti Chrome, Edge, atau Firefox terbaru.
- Reload halaman.
- Coba tab incognito/private.
- Bersihkan cache jika error berulang.
- Pastikan koneksi tidak memblokir asset WASM.

## Error Memori Browser

### Gejala
- Muncul pesan memori browser tidak cukup.
- Tab menjadi lambat atau freeze.
- Export berhenti tanpa hasil.

### Penyebab Umum
- Video terlalu besar.
- Klip terlalu panjang.
- Output ratio besar.
- Background blur menambah beban render.
- Banyak tab/aplikasi berat terbuka.

### Solusi
- Tutup tab atau aplikasi berat lain.
- Gunakan file lebih kecil.
- Gunakan durasi klip lebih pendek.
- Matikan background blur jika tidak wajib.
- Coba browser lain.

## Background Blur Lambat

### Alasan
Background blur memakai dua layer video: background blur dan foreground crop. Walau sudah dioptimasi dengan layer blur setengah resolusi, proses tetap lebih berat dibanding tanpa background.

### Solusi
- Gunakan `Tanpa background` jika export terlalu lambat.
- Pilih klip lebih pendek.
- Gunakan file sumber lebih kecil.
- Hindari background blur untuk perangkat dengan memori rendah.

## Crop Tidak Sesuai Harapan

### Gejala
- Area crop terasa tidak pas.
- Tombol crop tidak aktif.
- Reset crop tidak bekerja sebelum video dimuat.

### Penyebab Umum
- Metadata video belum tersedia.
- Ratio output baru dipilih sehingga crop dihitung ulang.
- Crop selalu mengikuti aspect ratio output aktif.

### Solusi
- Tunggu durasi dan ukuran video tampil.
- Pilih output ratio dulu.
- Geser crop di preview atau pakai tombol Atas/Kiri/Kanan/Bawah.
- Gunakan `Reset crop ke tengah` untuk kembali ke posisi default.

## Export Berhasil Tapi Hasil Tidak Sesuai

### Checklist
- Pastikan start/end time sudah benar.
- Pastikan output ratio sudah dipilih sebelum export.
- Pastikan crop sudah diposisikan sebelum export.
- Pastikan background mode sesuai kebutuhan.

### Catatan
Kontrol utama dikunci saat export berjalan. Jika ingin mengubah pengaturan, tunggu proses selesai lalu export ulang.

## Kapan Butuh Fase Lanjutan Lokal
- Video besar: kompres, potong lebih kecil, atau tunggu optimasi browser-only lanjutan.
- Batch clipping: hanya mungkin sebagai batch terbatas di browser pengguna.
- Subtitle: hanya subtitle manual/lokal yang sesuai scope.
- Gaming layout gameplay + facecam: hanya untuk durasi pendek dan tetap browser-only.

## Yang Tidak Akan Didukung
- Backend processing.
- Queue/worker server.
- Storage sementara server.
- Progress backend.
- Akun/login/database.
- Cloud storage.
- Downloader YouTube/TikTok.

## Checklist Cepat
1. Gunakan file lokal MP4/WebM.
2. Gunakan ukuran file yang realistis untuk CPU/RAM/browser device pengguna.
3. Pilih klip maksimal 120 detik.
4. Tunggu metadata video tampil.
5. Pilih ratio dan crop sebelum export.
6. Matikan background blur jika browser lambat.
7. Coba browser modern lain jika FFmpeg gagal.
