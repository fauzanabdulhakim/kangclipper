# TRD KangClipper

## Ringkasan Teknis
KangClipper adalah aplikasi web deploy-only dan browser-only untuk clipping video sederhana. Aplikasi memakai Next.js + TypeScript di frontend dan FFmpeg WASM untuk proses trimming di browser pengguna. Tidak ada backend aplikasi, database, login, cloud storage, queue, worker server, atau server-side processing.

## Stack Teknologi
| Area | Teknologi | Status |
| --- | --- | --- |
| Framework | Next.js | Wajib diikuti |
| Bahasa | TypeScript | Wajib diikuti |
| UI | React pada Next.js | Wajib diikuti |
| Video processing | FFmpeg WASM | Wajib diikuti |
| Runtime processing | Browser/client-side | Wajib diikuti permanen |
| Backend | Tidak ada | Out of scope permanen |
| Database | Tidak ada | Out of scope permanen |
| Auth | Tidak ada | Out of scope permanen |
| Hosting | Static/Next-compatible hosting | Deploy-only |

## Library Utama
- `next`: framework aplikasi web.
- `react` dan `react-dom`: UI.
- `typescript`: type safety.
- FFmpeg WASM package yang dipilih saat implementasi, misalnya paket resmi `@ffmpeg/ffmpeg` dan dependency terkait.

Library tidak boleh diganti atau ditambah untuk fitur besar tanpa konfirmasi.

## Prinsip Teknis MVP
- Minimal viable dulu, jangan langsung kompleks.
- Browser-only untuk semua proses clipping.
- Tidak membuat backend, database, auth, cloud storage, queue, worker server, atau server-side processing.
- Tidak mendukung YouTube/TikTok downloader.
- Direct video URL hanya didukung jika URL mengarah ke file video langsung dan mengizinkan akses browser.
- Semua komunikasi, dokumen, dan komentar kode memakai Bahasa Indonesia.

## Arsitektur Frontend
Aplikasi disusun sebagai client-heavy web app:
- Page utama menampilkan input video, preview, kontrol rentang waktu, tombol proses, dan tombol download.
- Page utama juga menampilkan kontrol output ratio dan opsi background sesuai ratio.
- Page utama menampilkan kontrol crop framing dan preview crop berdasarkan aspect ratio output.
- State clipping disimpan di memori browser.
- FFmpeg WASM dimuat hanya ketika dibutuhkan untuk mengurangi beban awal.
- File hasil clipping dibuat sebagai Blob/Object URL untuk download.

## Struktur Folder Usulan
Struktur final mengikuti keputusan saat setup project. Usulan minimal:

```text
src/
  app/
    page.tsx
  components/
    video-input.tsx
    video-preview.tsx
    clip-controls.tsx
    output-settings.tsx
    crop-preview.tsx
    crop-controls.tsx
    clip-result.tsx
  lib/
    video/
      ffmpeg-client.ts
      clip-video.ts
      output-rendering.ts
      crop-framing.ts
      video-validation.ts
  types/
    video.ts
```

Jika project memakai App Router, gunakan `src/app`. Jika project diputuskan tanpa `src`, struktur boleh disesuaikan, tetapi harus tetap konsisten.

## State Management
MVP cukup memakai state lokal React karena:
- Tidak ada akun.
- Tidak ada data lintas halaman kompleks.
- Tidak ada sinkronisasi server.
- Alur utama tunggal.

State global hanya boleh ditambahkan jika ada kebutuhan nyata dan dikonfirmasi.

## Data Model Minimal
```ts
type VideoSourceType = "local-file" | "direct-url";

type VideoInput = {
  type: VideoSourceType;
  name?: string;
  url: string;
  file?: File;
};

type ClipRange = {
  startSeconds: number;
  endSeconds: number;
};

type OutputAspectRatio = "16:9" | "1:1" | "3:4" | "4:3" | "9:16";

type BackgroundMode = "none" | "blur";

type OutputSettings = {
  aspectRatio: OutputAspectRatio;
  backgroundMode: BackgroundMode;
};

type CropRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type ClipResult = {
  fileName: string;
  blob: Blob;
  objectUrl: string;
};
```

## Processing Video
Alur processing:
1. User memilih file lokal atau direct URL.
2. Browser membuat preview URL.
3. User menentukan start dan end time.
4. User memilih aspect ratio output.
5. User menentukan area crop yang mengikuti aspect ratio output.
6. User melihat preview crop.
7. User memilih background mode jika ratio mendukung opsi tersebut.
8. Validasi input, rentang waktu, output settings, dan crop rectangle.
9. FFmpeg WASM dimuat jika belum tersedia.
10. Video ditulis ke virtual filesystem FFmpeg.
11. FFmpeg menjalankan trim, crop, dan render output sesuai aspect ratio.
12. Jika background blur aktif, FFmpeg membuat 2 layer: background dari video yang sama dalam frame penuh blur dan konten utama hasil crop di atasnya.
13. Output dibaca sebagai data binary.
14. Browser membuat Blob dan Object URL.
15. User download hasil klip.

## Output Settings
Aspect ratio output yang didukung MVP:
- `16:9`.
- `1:1`.
- `3:4`.
- `4:3`.
- `9:16`.

Background mode:
- `none`: video utama disesuaikan ke output tanpa background blur.
- `blur`: hanya tersedia untuk `1:1`, `3:4`, dan `4:3`.

Aturan background blur:
- Layer 1 adalah video yang sama, di-scale untuk memenuhi frame output, lalu diberi blur.
- Layer 2 adalah area crop video utama, di-scale agar konten utama tetap terlihat dan ditempatkan di tengah frame.
- `16:9` dan `9:16` tidak menampilkan pilihan background blur pada MVP kecuali dikonfirmasi ulang.

## Crop Framing
Crop framing memungkinkan user memilih bagian video yang masuk output final.

Aturan crop:
- Crop rectangle harus selalu mengikuti aspect ratio output aktif.
- Crop rectangle tidak boleh keluar dari batas video sumber.
- Saat aspect ratio berubah, crop rectangle dihitung ulang ke posisi tengah secara default.
- Preview crop harus memperlihatkan area yang akan masuk output final.
- Untuk mode background blur, crop hanya berlaku pada layer konten utama. Layer background tetap memakai video yang sama dalam frame penuh blur.
- MVP tidak mendukung keyframe crop, tracking objek otomatis, atau crop berbeda untuk bagian video berbeda.

## Batasan Input
- File lokal harus bertipe video yang didukung browser dan FFmpeg WASM.
- Direct URL harus mengarah ke file video langsung.
- Direct URL harus bisa diakses browser tanpa auth dan tanpa blokir CORS.
- YouTube/TikTok tidak termasuk direct URL MVP.

## Error Handling
Aplikasi harus menangani:
- File kosong atau bukan video.
- URL invalid.
- URL gagal dimuat.
- Browser tidak mendukung format video.
- Start/end time tidak valid.
- Output aspect ratio tidak valid.
- Background blur dipilih untuk ratio yang tidak mendukung.
- Crop rectangle keluar dari batas video.
- Crop rectangle tidak sesuai aspect ratio output.
- Durasi klip terlalu pendek.
- FFmpeg WASM gagal dimuat.
- Proses clipping gagal.
- Browser kehabisan memori atau tab menjadi tidak responsif.

Pesan error harus jelas dan memakai Bahasa Indonesia.

## Performance Requirements
- FFmpeg WASM dimuat lazy-load bila memungkinkan.
- Tampilkan status loading saat FFmpeg dimuat.
- Tampilkan status processing saat clipping berjalan.
- Batasi atau beri peringatan untuk file besar agar user memahami risiko performa.
- Beri peringatan bahwa background blur dapat membuat proses lebih lama.
- Bebaskan Object URL yang tidak dipakai untuk mengurangi kebocoran memori.

## Security Requirements
- Jangan upload file video ke server pada MVP.
- Jangan simpan file user di storage eksternal pada MVP.
- Jangan eksekusi input URL sebagai kode.
- Validasi URL dan tampilkan risiko saat URL tidak bisa diakses.
- Hindari logging data sensitif atau nama file jika tidak diperlukan.

## Testing Strategy
Minimal testing:
- Unit test untuk validasi rentang waktu clipping.
- Unit test untuk validasi input URL/file jika struktur test tersedia.
- Manual test untuk upload file lokal.
- Manual test untuk direct video URL yang mendukung CORS.
- Manual test untuk error URL YouTube/TikTok agar ditolak atau dijelaskan sebagai tidak didukung.
- Manual test untuk download hasil klip.
- Manual test untuk output `16:9`, `1:1`, `3:4`, `4:3`, dan `9:16`.
- Manual test untuk crop preview sesuai aspect ratio output.
- Unit test untuk validasi crop rectangle jika struktur test tersedia.
- Manual test untuk background blur pada `1:1`, `3:4`, dan `4:3`.
- Unit test untuk validasi kombinasi aspect ratio dan background mode jika struktur test tersedia.

Tool test final mengikuti setup project. Jangan tambah testing library tanpa konfirmasi jika belum ada.

## Deployment Strategy
KangClipper dideploy sebagai web app tanpa backend aplikasi. Hosting harus dapat menyajikan asset Next.js dan FFmpeg WASM. Jika hosting membutuhkan konfigurasi header/static asset agar FFmpeg WASM berjalan, konfigurasi tersebut hanya untuk penyajian file statis, bukan backend processing.

## Non-Goals Teknis MVP
- Tidak ada API backend.
- Tidak ada database.
- Tidak ada auth.
- Tidak ada worker server untuk video.
- Tidak ada integrasi YouTube/TikTok.
- Tidak ada cloud storage.
- Tidak ada queue processing.
- Tidak ada server-side clipping.
- Tidak ada storage sementara server.

## Aturan Perubahan Teknis
- Ikuti stack di TRD.
- Jangan ganti Next.js, TypeScript, atau FFmpeg WASM tanpa konfirmasi.
- Jangan tambah library besar tanpa konfirmasi.
- Jika tidak yakin, tanya dulu.
- Buat implementation plan sebelum menulis kode.
- Buat verification plan setelah eksekusi.
