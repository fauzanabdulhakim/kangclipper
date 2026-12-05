# Decisions KangClipper

## Tujuan
Dokumen ini mencatat keputusan produk dan teknis agar scope KangClipper tetap konsisten saat dibangun dari nol.

## Format Keputusan
Setiap keputusan berisi:
- Status.
- Konteks.
- Keputusan.
- Dampak.

## DEC-001: MVP Browser-Only
Status: Diterima.

### Konteks
KangClipper ingin mulai dari MVP minimal untuk memotong video tanpa backend, database, login, atau penyimpanan cloud.

### Keputusan
Processing video MVP dilakukan di browser.

### Dampak
- User tidak perlu login.
- File video tidak dikirim ke server.
- Implementasi awal lebih sederhana.
- Performa bergantung pada perangkat user.
- File besar bisa lambat atau gagal diproses.

## DEC-002: Stack Next.js + TypeScript Deploy-Only
Status: Diterima.

### Konteks
Project membutuhkan web app modern yang mudah dikembangkan, bisa dideploy sebagai aplikasi web, dan tetap berjalan tanpa backend aplikasi.

### Keputusan
Gunakan Next.js + TypeScript untuk web app deploy-only. Semua fitur produk harus tetap berjalan di browser pengguna.

### Dampak
- Struktur project jelas.
- Type safety lebih baik.
- Tidak boleh menambah backend, server-side processing, database, auth, atau cloud storage.
- Harus mengikuti TRD dan tidak mengganti stack tanpa konfirmasi.

## DEC-003: FFmpeg WASM Untuk Clipping
Status: Diterima.

### Konteks
MVP butuh memotong video di browser dan menghasilkan file download.

### Keputusan
Gunakan FFmpeg WASM sebagai library pemrosesan video browser.

### Dampak
- Clipping dapat berjalan tanpa backend.
- Mendukung kontrol trimming lebih fleksibel dibanding API native sederhana.
- Bundle dan waktu load bisa lebih besar.
- Perlu loading/progress state yang jelas.

## DEC-004: Tidak Ada Login Atau Akun
Status: Diterima.

### Konteks
User mengonfirmasi project tidak menggunakan server, database, auth, atau akun.

### Keputusan
KangClipper tidak memakai login atau akun, baik MVP maupun roadmap lanjutan.

### Dampak
- User bisa mencoba aplikasi langsung.
- Tidak ada data lintas sesi.
- Riwayat klip berbasis akun/server dibatalkan dari roadmap.

## DEC-005: YouTube/TikTok Tidak Didukung
Status: Diterima.

### Konteks
User mengonfirmasi semua proses harus berjalan lokal di device/browser pengguna dan tidak memakai server/downloader.

### Keputusan
YouTube/TikTok downloader tidak didukung. KangClipper hanya mendukung file lokal dan direct video URL yang bisa diakses langsung oleh browser pengguna.

### Dampak
- Risiko CORS, streaming adaptif, proteksi platform, dan ToS dihindari.
- Tidak membuat downloader platform.
- Jika user ingin memakai konten platform, user harus menyediakan file lokal sendiri sesuai hak dan aturan platform.

## DEC-006: Tidak Ada Backend/Database/Server Processing
Status: Diterima.

### Konteks
User mengonfirmasi project hanya deploy web app. Semua proses harus berjalan pada device/browser pengguna.

### Keputusan
Tidak membuat backend, database, auth, cloud storage, queue, worker server, server-side processing, atau server storage pada seluruh scope KangClipper.

### Dampak
- Implementasi tetap deploy-only.
- Tidak ada biaya server processing aplikasi.
- Tidak ada penyimpanan riwayat.
- Fitur cloud, akun, queue processing, dan backend processing dibatalkan dari roadmap.
- Video besar harus dibatasi atau dioptimasi di browser, bukan dikirim ke server.

## DEC-007: Documentation-First Sebelum Coding
Status: Diterima.

### Konteks
Project dimulai dari nol dan user ingin PRD, TRD, SRD, rules, implementation plan, dan verification plan sebelum coding.

### Keputusan
Setiap implementasi harus diawali implementation plan dan diakhiri verification plan.

### Dampak
- Scope lebih terkontrol.
- Perubahan file dan alasan terdokumentasi.
- Risiko fitur tambahan tanpa konfirmasi lebih kecil.

## DEC-008: Bahasa Indonesia Sebagai Default
Status: Diterima.

### Konteks
User meminta Bahasa Indonesia untuk komunikasi dan dokumentasi.

### Keputusan
Semua komunikasi, dokumentasi, komentar kode, dan pesan user-facing memakai Bahasa Indonesia.

### Dampak
- Konsistensi bahasa project terjaga.
- Contributor harus menjaga konsistensi Bahasa Indonesia pada dokumentasi, komentar kode, dan pesan UI.

## DEC-009: UI MVP Satu Halaman
Status: Diterima.

### Konteks
Alur utama KangClipper sederhana dan tidak membutuhkan navigasi kompleks pada MVP.

### Keputusan
UI MVP menggunakan satu halaman utama.

### Dampak
- User fokus pada alur clipping.
- State management cukup lokal.
- Routing kompleks tidak dibutuhkan pada MVP.

## DEC-010: Direct URL Terbatas
Status: Diterima.

### Konteks
Browser hanya bisa memuat URL video jika server sumber mengizinkan akses.

### Keputusan
Direct URL MVP hanya untuk file video langsung yang bisa diakses browser.

### Dampak
- URL `.mp4`/`.webm` yang mengizinkan CORS bisa dicoba.
- Banyak URL publik bisa gagal karena CORS atau bukan file video langsung.
- Error message harus menjelaskan batasan ini.

## DEC-011: Output Ratio Masuk MVP
Status: Diterima.

### Konteks
Content creator perlu menyesuaikan hasil klip ke format frame umum untuk berbagai platform.

### Keputusan
MVP mendukung output aspect ratio `16:9`, `1:1`, `3:4`, `4:3`, dan `9:16`.

### Dampak
- UI perlu kontrol output settings.
- FFmpeg command perlu mendukung render frame sesuai ratio.
- Acceptance test perlu mencakup semua ratio.

## DEC-012: Background Blur Terbatas Pada Ratio Tertentu
Status: Diterima.

### Konteks
Untuk beberapa format non-wide, user membutuhkan background blur agar konten utama tetap terlihat tanpa frame kosong.

### Keputusan
Background blur tersedia untuk `1:1`, `3:4`, dan `4:3`. Mode ini memakai video yang sama sebagai 2 layer: layer background full frame blur dan layer konten utama di atasnya.

### Dampak
- `16:9` dan `9:16` tidak memakai opsi background blur pada MVP.
- Processing browser lebih berat saat background blur aktif.
- UI harus menjelaskan mode tanpa background dan background blur.
- Validasi harus menolak kombinasi background blur pada ratio yang tidak didukung.

## DEC-013: Crop Framing Sesuai Aspect Ratio
Status: Diterima.

### Konteks
User perlu menentukan bagian video yang masuk output final, terutama saat output ratio berbeda dari video sumber.

### Keputusan
MVP mendukung crop framing sesuai aspect ratio output aktif dan menampilkan preview crop sebelum export.

### Dampak
- UI perlu crop preview dengan overlay area crop.
- Crop rectangle harus divalidasi agar tetap di dalam batas video dan sesuai aspect ratio output.
- Saat aspect ratio berubah, crop default dihitung ulang ke tengah.
- MVP tidak mendukung keyframe crop, tracking otomatis, atau crop berbeda per segmen.

## DEC-014: Gaming Layout Sebagai Post-MVP
Status: Diterima.

### Konteks
Konten gaming sering punya dua area penting dalam satu video, yaitu gameplay dan facecam streamer. Fitur ini berguna untuk mengubah video stream landscape menjadi format short-form tanpa menghilangkan facecam atau gameplay.

### Keputusan
Gaming Layout ditetapkan sebagai fitur post-MVP. Versi awal bersifat manual: user memilih area gameplay, area facecam, dan layout atas-bawah. Auto-detect gameplay/facecam tidak masuk versi awal.

### Dampak
- MVP tetap fokus pada clipping, ratio, crop, background blur, dan download.
- Dokumentasi Gaming Layout tersedia di `docs/GAMING_LAYOUT.md`.
- Fitur ini membutuhkan preview multi-region dan render multi-layer.
- Jika FFmpeg WASM terlalu lambat, fitur ini harus dibatasi, dioptimasi, atau ditolak untuk input terlalu berat. Tidak memakai backend processing.

## DEC-016: Deploy-Only Dan Local Processing Permanen
Status: Diterima.

### Konteks
User mengonfirmasi bahwa KangClipper tidak akan menggunakan server aplikasi. Web app hanya dideploy, lalu semua proses berjalan memakai device/browser pengguna masing-masing.

### Keputusan
KangClipper bersifat deploy-only dan local-processing. Semua fitur baru harus bisa berjalan di browser tanpa backend, database, auth, cloud storage, queue, worker server, atau server-side processing.

### Dampak
- Roadmap backend, akun, database, billing, dan server processing dibatalkan.
- Fitur lanjutan harus dibatasi pada kemampuan browser pengguna.
- Direct URL tetap bergantung CORS dan akses browser.
- Batas file/durasi/performa menjadi bagian penting produk.

## DEC-015: Visual Style Illustrative Creator Studio
Status: Diterima.

### Konteks
KangClipper berfokus pada video, creator workflow, dan potensi konten gaming. Desain perlu terasa seperti editor kreatif yang ramah untuk creator pemula, bukan dashboard admin generik atau tool editing yang terlalu teknis.

### Keputusan
Gunakan gaya visual `Illustrative Creator Studio`: canvas terang hangat, ilustrasi custom, panel editor ringan, video stage gelap, aksen mango-teal, dan detail crop/timeline yang tetap presisi.

### Dampak
- `docs/DESIGN.md` menjadi acuan visual utama.
- Palette utama memakai background hangat `#FFF7ED`, surface putih `#FFFFFF`, video stage gelap `#111827`, aksen mango `#FFB703`, dan teal `#14B8A6`.
- UI harus tetap aksesibel, tidak terlalu childish, dan ilustrasi tidak boleh mengganggu fokus preview video.
