# User Flow KangClipper

## Ringkasan
Dokumen ini menjelaskan flow pengguna KangClipper dari membuka aplikasi sampai mengunduh hasil klip. Flow mengikuti scope deploy-only dan browser-only, tanpa login, tanpa backend, tanpa database, tanpa cloud storage, dan tanpa dukungan YouTube/TikTok downloader.

## Flow Utama: Upload File Lokal
```text
Buka KangClipper
  -> Pilih Upload File
  -> Pilih file video lokal
  -> Sistem validasi file
  -> Sistem tampilkan preview video
  -> User isi start time dan end time
  -> Sistem validasi rentang waktu
  -> User pilih aspect ratio output
  -> Sistem tampilkan area crop sesuai aspect ratio
  -> User atur bagian video yang ingin di-crop
  -> Sistem tampilkan preview crop
  -> User pilih background mode jika tersedia
  -> Sistem validasi output settings dan area crop
  -> User klik Proses Klip
  -> Sistem memuat FFmpeg WASM
  -> Sistem memotong dan render output video di browser
  -> Sistem membuat hasil klip
  -> User klik Download
```

## Flow Utama: Direct Video URL
```text
Buka KangClipper
  -> Pilih Direct URL
  -> Masukkan URL video
  -> Sistem validasi format URL
  -> Sistem mencoba memuat video di browser
  -> Jika berhasil, sistem tampilkan preview video
  -> User isi start time dan end time
  -> Sistem validasi rentang waktu
  -> User pilih aspect ratio output
  -> Sistem tampilkan area crop sesuai aspect ratio
  -> User atur bagian video yang ingin di-crop
  -> Sistem tampilkan preview crop
  -> User pilih background mode jika tersedia
  -> Sistem validasi output settings dan area crop
  -> User klik Proses Klip
  -> Sistem memuat FFmpeg WASM
  -> Sistem memotong dan render output video di browser
  -> Sistem membuat hasil klip
  -> User klik Download
```

## Flow YouTube/TikTok
```text
Buka KangClipper
  -> Pilih Direct URL
  -> Masukkan URL YouTube/TikTok
  -> Sistem mendeteksi platform tidak didukung
  -> Sistem tampilkan pesan bahwa YouTube/TikTok tidak didukung
  -> User diarahkan memakai file lokal atau direct video URL
```

Pesan usulan:
`YouTube/TikTok belum didukung pada MVP. Gunakan file lokal atau direct video URL seperti .mp4/.webm yang bisa diakses browser.`

## Flow Input Invalid
### File Bukan Video
```text
User pilih file
  -> Sistem cek tipe file
  -> File bukan video
  -> Sistem tampilkan error
  -> User pilih file lain
```

### URL Invalid
```text
User isi URL
  -> Sistem cek format URL
  -> URL invalid
  -> Sistem tampilkan error
  -> User perbaiki URL
```

### URL Tidak Bisa Dimuat
```text
User isi direct URL
  -> Sistem mencoba preview
  -> Browser gagal memuat video
  -> Sistem tampilkan error CORS/akses/format
  -> User coba URL lain atau upload file lokal
```

## Flow Rentang Waktu Invalid
```text
Video siap
  -> User isi start time dan end time
  -> Start time >= end time
  -> Sistem tampilkan error
  -> Tombol Proses Klip disabled
```

## Flow Output Settings
```text
Video siap
  -> User pilih aspect ratio 16:9, 1:1, 3:4, 4:3, atau 9:16
  -> Jika ratio 1:1, 3:4, atau 4:3, user dapat memilih tanpa background atau background blur
  -> Jika background blur dipilih, sistem menyiapkan render 2 layer
  -> Layer 1: video yang sama sebagai background full frame blur
  -> Layer 2: video utama sebagai konten di tengah frame
```

## Flow Crop Framing
```text
Video siap
  -> User pilih aspect ratio output
  -> Sistem membuat crop rectangle sesuai aspect ratio tersebut
  -> Sistem menampilkan overlay crop di preview video
  -> User menggeser area crop ke bagian video yang diinginkan
  -> Sistem memperbarui preview crop
  -> Sistem memastikan crop tetap berada di dalam batas video
```

## Flow Crop Invalid
```text
Video siap
  -> User mengatur area crop
  -> Crop rectangle keluar dari batas video atau tidak sesuai aspect ratio
  -> Sistem menampilkan error crop tidak valid
  -> Tombol Proses Klip disabled sampai crop valid
```

## Flow Output Settings Invalid
```text
Video siap
  -> User memilih background blur untuk ratio yang tidak mendukung
  -> Sistem mengembalikan background mode ke tanpa background atau menampilkan error
  -> Tombol Proses Klip hanya aktif jika kombinasi output valid
```

```text
Video siap
  -> User isi end time lebih besar dari durasi video
  -> Sistem tampilkan error
  -> Tombol Proses Klip disabled
```

## Flow Processing Gagal
```text
User klik Proses Klip
  -> Sistem memuat FFmpeg WASM
  -> FFmpeg gagal dimuat atau proses gagal
  -> Sistem tampilkan error
  -> User bisa coba file lebih kecil, format lain, atau refresh halaman
```

## Flow Reset/Mulai Lagi
```text
Klip berhasil dibuat
  -> User download hasil
  -> User ingin memotong video lain
  -> User pilih input baru
  -> Sistem membersihkan object URL lama
  -> Flow dimulai ulang dari input video
```

## State Machine MVP
```text
EMPTY
  -> INPUT_LOADING
  -> VIDEO_READY
  -> RANGE_READY
  -> CROP_READY
  -> OUTPUT_READY
  -> PROCESSING
  -> RESULT_READY

ERROR dapat terjadi dari:
  - INPUT_LOADING
  - VIDEO_READY
  - RANGE_READY
  - PROCESSING

RESET dapat kembali ke:
  - EMPTY
```

## State Detail
### EMPTY
Kondisi:
- Belum ada video.

Aksi tersedia:
- Upload file lokal.
- Masukkan direct URL.

### INPUT_LOADING
Kondisi:
- Sistem sedang membaca file atau memuat metadata video.

Aksi tersedia:
- Tunggu.
- Ganti input jika UI mendukung.

### VIDEO_READY
Kondisi:
- Video berhasil dipreview.
- Durasi tersedia.

Aksi tersedia:
- Isi start time.
- Isi end time.

### RANGE_READY
Kondisi:
- Rentang waktu valid.

Aksi tersedia:
- Pilih aspect ratio output.
- Atur area crop.

### CROP_READY
Kondisi:
- Aspect ratio output valid.
- Area crop valid dan berada di dalam batas video.
- Preview crop tersedia.

Aksi tersedia:
- Pilih background mode jika tersedia.

### OUTPUT_READY
Kondisi:
- Rentang waktu valid.
- Aspect ratio output valid.
- Area crop valid.
- Background mode valid.

Aksi tersedia:
- Proses klip.

### PROCESSING
Kondisi:
- FFmpeg WASM loading atau trimming berjalan.

Aksi tersedia:
- Tunggu.
- Jangan tutup tab.

### RESULT_READY
Kondisi:
- Klip berhasil dibuat.

Aksi tersedia:
- Download hasil.
- Mulai lagi dengan input baru.

### ERROR
Kondisi:
- Terjadi kegagalan input, validasi, preview, atau processing.

Aksi tersedia:
- Perbaiki input.
- Coba file/URL lain.
- Refresh halaman jika FFmpeg gagal dimuat.

## Acceptance Flow Minimal
Flow dianggap siap MVP jika:
- Upload lokal berhasil sampai download.
- Direct URL yang valid berhasil sampai preview minimal.
- Rentang invalid tidak bisa diproses.
- Output ratio dapat dipilih.
- Area crop bisa diatur sesuai aspect ratio output.
- Preview crop tersedia sebelum proses.
- Background blur tersedia untuk `1:1`, `3:4`, dan `4:3`.
- YouTube/TikTok diberi pesan tidak didukung.
- Processing gagal tidak membuat UI stuck.
