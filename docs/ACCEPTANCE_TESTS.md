# Acceptance Tests KangClipper

## Tujuan
Dokumen ini berisi skenario acceptance test untuk memastikan KangClipper MVP sesuai PRD, TRD, SRD, Design, dan User Flow.

## Aturan Test
- Test memakai Bahasa Indonesia untuk nama skenario dan catatan.
- Test fokus MVP saja.
- Jangan menguji fitur lanjutan sebagai requirement MVP.
- YouTube/TikTok diuji sebagai input tidak didukung, bukan fitur clipping.
- Jika test otomatis belum tersedia, jalankan verifikasi manual dan catat hasilnya di verification plan.

## Matrix Skenario MVP
| ID | Skenario | Prioritas | Jenis |
| --- | --- | --- | --- |
| AT-001 | Upload file video lokal valid | P0 | Manual/Automated |
| AT-002 | File non-video ditolak | P0 | Manual/Automated |
| AT-003 | Preview video muncul | P0 | Manual |
| AT-004 | Rentang waktu valid diterima | P0 | Manual/Automated |
| AT-005 | Rentang waktu invalid ditolak | P0 | Manual/Automated |
| AT-006 | Proses clipping berhasil | P0 | Manual |
| AT-007 | Download hasil klip tersedia | P0 | Manual |
| AT-008 | FFmpeg loading state muncul | P1 | Manual |
| AT-009 | Direct video URL valid dapat dimuat | P1 | Manual |
| AT-010 | Direct video URL invalid ditolak | P1 | Manual/Automated |
| AT-011 | YouTube/TikTok tidak didukung | P0 | Manual/Automated |
| AT-012 | Error processing tidak membuat UI stuck | P1 | Manual |
| AT-013 | UI responsif mobile | P1 | Manual |
| AT-014 | Object URL lama dibersihkan | P2 | Manual/Code Review |
| AT-015 | Pilih aspect ratio output | P1 | Manual/Automated |
| AT-016 | Background blur tersedia untuk ratio tertentu | P1 | Manual/Automated |
| AT-017 | Background blur menghasilkan 2 layer | P1 | Manual |
| AT-018 | Crop framing mengikuti aspect ratio | P1 | Manual/Automated |
| AT-019 | Preview crop tampil sebelum export | P1 | Manual |
| AT-020 | Crop invalid ditolak | P1 | Manual/Automated |

## Detail Test

### AT-001 Upload File Video Lokal Valid
Precondition:
- User membuka halaman KangClipper.
- Ada file video valid, misalnya MP4 kecil.

Steps:
1. Klik input upload file.
2. Pilih file video valid.

Expected Result:
- File diterima.
- Preview video dimuat.
- Durasi video tampil jika tersedia.
- Tidak ada error.

### AT-002 File Non-Video Ditolak
Precondition:
- User membuka halaman KangClipper.
- Ada file non-video, misalnya `.txt` atau `.jpg`.

Steps:
1. Klik input upload file.
2. Pilih file non-video.

Expected Result:
- File ditolak.
- Pesan error Bahasa Indonesia muncul.
- Preview video tidak tampil.
- Tombol proses disabled.

### AT-003 Preview Video Muncul
Precondition:
- File video valid sudah dipilih.

Steps:
1. Tunggu metadata video dimuat.
2. Tekan play di video player.

Expected Result:
- Video player tampil.
- Video dapat diputar oleh browser.
- Durasi tersedia atau UI tetap aman jika durasi belum tersedia.

### AT-004 Rentang Waktu Valid Diterima
Precondition:
- Video valid sudah siap.
- Durasi video lebih dari 10 detik.

Steps:
1. Isi start time `1`.
2. Isi end time `5`.

Expected Result:
- Tidak ada error rentang.
- Tombol proses aktif.

### AT-005 Rentang Waktu Invalid Ditolak
Precondition:
- Video valid sudah siap.

Steps:
1. Isi start time `5`.
2. Isi end time `1`.

Expected Result:
- Muncul error rentang waktu tidak valid.
- Tombol proses disabled.

Variasi:
- Start time sama dengan end time.
- Start time negatif.
- End time melewati durasi video.

### AT-006 Proses Clipping Berhasil
Precondition:
- Video valid sudah siap.
- Rentang waktu valid sudah dipilih.

Steps:
1. Klik tombol proses klip.
2. Tunggu proses selesai.

Expected Result:
- Status processing tampil.
- Proses selesai tanpa error.
- Result state tampil.

### AT-007 Download Hasil Klip Tersedia
Precondition:
- Proses clipping berhasil.

Steps:
1. Klik tombol download.

Expected Result:
- Browser mengunduh file hasil klip.
- Nama file hasil mudah dikenali.
- File hasil dapat dibuka oleh video player yang kompatibel.

### AT-008 FFmpeg Loading State Muncul
Precondition:
- FFmpeg WASM belum dimuat.
- Video valid dan rentang valid tersedia.

Steps:
1. Klik tombol proses klip.

Expected Result:
- UI menampilkan status `Menyiapkan pemrosesan video...` atau sejenis.
- Tombol proses disabled selama loading.

### AT-009 Direct Video URL Valid Dapat Dimuat
Precondition:
- Ada direct video URL `.mp4` atau `.webm` yang mengizinkan akses browser.

Steps:
1. Pilih mode Direct URL.
2. Masukkan URL valid.
3. Submit atau tunggu preview.

Expected Result:
- URL diterima.
- Preview video tampil.
- User dapat memilih rentang waktu.

### AT-010 Direct Video URL Invalid Ditolak
Precondition:
- User membuka halaman KangClipper.

Steps:
1. Pilih mode Direct URL.
2. Masukkan teks bukan URL, misalnya `abc`.

Expected Result:
- URL ditolak.
- Pesan error Bahasa Indonesia muncul.
- Preview tidak tampil.

### AT-011 YouTube/TikTok Tidak Didukung
Precondition:
- User membuka halaman KangClipper.

Steps:
1. Pilih mode Direct URL.
2. Masukkan URL YouTube atau TikTok.

Expected Result:
- Sistem tidak memproses URL sebagai video.
- Sistem menampilkan pesan bahwa YouTube/TikTok tidak didukung.
- User diarahkan memakai file lokal atau direct video URL.

### AT-012 Error Processing Tidak Membuat UI Stuck
Precondition:
- Ada cara memicu proses gagal, misalnya file tidak kompatibel atau mock error saat development.

Steps:
1. Jalankan proses clipping.
2. Picu error processing.

Expected Result:
- UI keluar dari state processing.
- Error tampil.
- User dapat mengganti input atau mencoba lagi.

### AT-013 UI Responsif Mobile
Precondition:
- Aplikasi dibuka di viewport mobile.

Steps:
1. Buka halaman utama.
2. Upload video atau masukkan URL.
3. Isi start/end time.
4. Cek tombol dan pesan error.

Expected Result:
- Layout satu kolom.
- Video tidak keluar viewport.
- Input dan tombol mudah ditap.
- Error terbaca jelas.

### AT-014 Object URL Lama Dibersihkan
Precondition:
- User sudah membuat result klip.

Steps:
1. Pilih video baru atau reset input.
2. Review kode atau gunakan browser devtools saat development.

Expected Result:
- Object URL lama di-revoke saat tidak dipakai.
- Tidak ada akumulasi Object URL yang jelas terlihat.

### AT-015 Pilih Aspect Ratio Output
Precondition:
- Video valid sudah siap.

Steps:
1. Pilih aspect ratio `16:9`.
2. Pilih aspect ratio `1:1`.
3. Pilih aspect ratio `3:4`.
4. Pilih aspect ratio `4:3`.
5. Pilih aspect ratio `9:16`.

Expected Result:
- Semua opsi aspect ratio tersedia.
- Opsi yang dipilih tersimpan sebagai output setting aktif.
- Tombol proses aktif jika rentang waktu valid.

### AT-016 Background Blur Tersedia Untuk Ratio Tertentu
Precondition:
- Video valid sudah siap.

Steps:
1. Pilih aspect ratio `1:1`.
2. Pastikan opsi tanpa background dan background blur tersedia.
3. Ulangi untuk `3:4` dan `4:3`.
4. Pilih `16:9` dan `9:16`.

Expected Result:
- `1:1`, `3:4`, dan `4:3` menampilkan opsi tanpa background dan background blur.
- `16:9` dan `9:16` tidak menampilkan opsi background blur atau otomatis memakai tanpa background.
- Kombinasi invalid tidak bisa diproses.

### AT-017 Background Blur Menghasilkan 2 Layer
Precondition:
- Video valid sudah siap.
- Aspect ratio `1:1`, `3:4`, atau `4:3` dipilih.
- Background blur dipilih.

Steps:
1. Jalankan proses clipping.
2. Tunggu hasil selesai.
3. Buka file hasil.

Expected Result:
- Hasil video memiliki background blur dari video yang sama.
- Konten utama tampil sebagai layer di atas background.
- Frame output sesuai aspect ratio yang dipilih.

### AT-018 Crop Framing Mengikuti Aspect Ratio
Precondition:
- Video valid sudah siap.

Steps:
1. Pilih aspect ratio `1:1`.
2. Lihat area crop.
3. Ubah aspect ratio ke `9:16`.
4. Lihat area crop.

Expected Result:
- Area crop selalu mengikuti aspect ratio yang aktif.
- Saat aspect ratio berubah, area crop dihitung ulang dan tetap berada di dalam video.
- Tombol proses hanya aktif jika crop valid.

### AT-019 Preview Crop Tampil Sebelum Export
Precondition:
- Video valid sudah siap.
- Aspect ratio output dipilih.

Steps:
1. Atur posisi area crop.
2. Lihat preview crop.

Expected Result:
- Preview crop menunjukkan bagian video yang akan masuk output final.
- Area di luar crop terlihat berbeda, misalnya overlay gelap/transparan.
- User dapat memahami framing final sebelum proses export.

### AT-020 Crop Invalid Ditolak
Precondition:
- Video valid sudah siap.
- Ada cara memicu crop invalid saat development atau test unit.

Steps:
1. Buat crop rectangle keluar dari batas video atau tidak sesuai aspect ratio.

Expected Result:
- Sistem menolak crop invalid.
- Error Bahasa Indonesia muncul.
- Tombol proses disabled sampai crop valid.

## Test Data Minimal
- File MP4 kecil, durasi 10-30 detik.
- File WebM kecil, durasi 10-30 detik.
- File non-video, misalnya TXT/JPG.
- Direct video URL valid yang mengizinkan CORS.
- URL invalid.
- URL YouTube.
- URL TikTok.
- Video landscape untuk test output portrait/square.
- Video portrait untuk test output landscape/square.
- Video dengan objek utama di pinggir frame untuk test crop framing.

## Exit Criteria MVP
- Semua P0 lulus.
- P1 punya hasil lulus atau catatan risiko jelas.
- Tidak ada blocker pada alur upload lokal -> preview -> pilih range -> proses -> download.
- Output ratio `16:9`, `1:1`, `3:4`, `4:3`, dan `9:16` dapat dipilih dan diproses.
- Crop framing dapat diatur dan dipreview sebelum export.
- Background blur untuk `1:1`, `3:4`, dan `4:3` lulus minimal pada satu file video valid.
- YouTube/TikTok jelas ditolak sebagai fitur tidak didukung.

## Acceptance Tests Lanjutan Lokal: Gaming Layout
Skenario berikut bukan requirement MVP. Jalankan setelah fitur Gaming Layout lokal dikonfirmasi.

| ID | Skenario | Prioritas | Jenis |
| --- | --- | --- | --- |
| GL-001 | Aktifkan Gaming Layout | P0 | Manual |
| GL-002 | Pilih area gameplay | P0 | Manual/Automated |
| GL-003 | Pilih area facecam | P0 | Manual/Automated |
| GL-004 | Preview gameplay dan facecam tampil | P0 | Manual |
| GL-005 | Layout gameplay atas facecam bawah | P0 | Manual |
| GL-006 | Layout facecam atas gameplay bawah | P0 | Manual |
| GL-007 | Region invalid ditolak | P0 | Manual/Automated |
| GL-008 | Export Gaming Layout durasi pendek | P1 | Manual |

### GL-001 Aktifkan Gaming Layout
Precondition:
- Video valid sudah siap.

Steps:
1. User memilih mode Gaming Layout.

Expected Result:
- UI menampilkan selector area gameplay dan facecam.
- UI menampilkan pilihan layout gaming.
- Sistem menjelaskan bahwa mode ini manual, bukan auto-detect.

### GL-002 Pilih Area Gameplay
Precondition:
- Gaming Layout aktif.

Steps:
1. User mengatur region gameplay.

Expected Result:
- Region gameplay terlihat jelas.
- Region tidak keluar dari batas video.
- Label `Gameplay` tampil.

### GL-003 Pilih Area Facecam
Precondition:
- Gaming Layout aktif.

Steps:
1. User mengatur region facecam.

Expected Result:
- Region facecam terlihat jelas.
- Region tidak keluar dari batas video.
- Label `Facecam` tampil.

### GL-004 Preview Gameplay Dan Facecam Tampil
Precondition:
- Region gameplay dan facecam valid.

Steps:
1. Lihat preview region.

Expected Result:
- Preview gameplay tampil.
- Preview facecam tampil.
- User bisa memahami area yang akan dipakai sebelum export.

### GL-005 Layout Gameplay Atas Facecam Bawah
Precondition:
- Region gameplay dan facecam valid.

Steps:
1. Pilih layout gameplay atas dan facecam bawah.

Expected Result:
- Preview final menampilkan gameplay di atas.
- Preview final menampilkan facecam di bawah.

### GL-006 Layout Facecam Atas Gameplay Bawah
Precondition:
- Region gameplay dan facecam valid.

Steps:
1. Pilih layout facecam atas dan gameplay bawah.

Expected Result:
- Preview final menampilkan facecam di atas.
- Preview final menampilkan gameplay di bawah.

### GL-007 Region Invalid Ditolak
Precondition:
- Gaming Layout aktif.

Steps:
1. Buat region gameplay atau facecam keluar dari batas video.

Expected Result:
- Sistem menolak region invalid.
- Error Bahasa Indonesia muncul.
- Tombol proses disabled sampai region valid.

### GL-008 Export Gaming Layout Durasi Pendek
Precondition:
- Region gameplay dan facecam valid.
- Layout dipilih.
- Durasi klip pendek.

Steps:
1. Klik proses.
2. Tunggu hasil.
3. Download file hasil.

Expected Result:
- Export berhasil untuk durasi pendek.
- Hasil mengikuti layout yang dipilih.
- Gameplay dan facecam tampil pada output final.
