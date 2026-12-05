# SRD KangClipper

## Ringkasan Sistem
KangClipper adalah sistem single-user, deploy-only, browser-only, tanpa backend. Semua proses input, preview, clipping, dan download berjalan di browser pengguna. Sistem tidak menyimpan file atau metadata video ke server.

## Arsitektur Sistem
```text
User
  -> Browser
    -> Next.js UI
      -> Video Input Module
      -> Video Preview Module
      -> Clip Control Module
      -> Output Settings Module
      -> Crop Framing Module
      -> Validation Module
      -> FFmpeg WASM Processing Module
      -> Download Module
```

## Modul Utama
| Modul | Tanggung Jawab |
| --- | --- |
| Video Input Module | Menerima file lokal atau direct video URL dari user. |
| Video Preview Module | Menampilkan preview video dan durasi. |
| Clip Control Module | Mengatur start time dan end time. |
| Output Settings Module | Mengatur aspect ratio output dan background mode. |
| Crop Framing Module | Mengatur area crop dan preview crop sesuai aspect ratio output. |
| Validation Module | Memvalidasi input, URL, format, durasi, rentang clipping, output settings, dan crop rectangle. |
| FFmpeg WASM Processing Module | Memuat FFmpeg WASM, memproses trim video, crop, dan render output ratio/background di browser. |
| Download Module | Membuat Blob/Object URL dan menyediakan download hasil klip. |
| Error State Module | Menampilkan pesan error dan status proses dalam Bahasa Indonesia. |

## Flow Utama User
1. User membuka aplikasi KangClipper.
2. User memilih input video lokal atau memasukkan direct video URL.
3. Sistem memvalidasi input awal.
4. Sistem menampilkan preview video jika input valid.
5. User menentukan start time dan end time.
6. User memilih aspect ratio output.
7. User menentukan area crop sesuai aspect ratio output.
8. Sistem menampilkan preview crop.
9. User memilih background mode jika tersedia.
10. Sistem memvalidasi rentang clipping, output settings, dan crop rectangle.
11. User menekan tombol proses.
12. Sistem memuat FFmpeg WASM jika belum siap.
13. Sistem menjalankan proses clipping, crop, dan render output di browser.
14. Sistem menghasilkan file klip.
15. User mengunduh file hasil klip.

## Flow Error
- Jika file bukan video, sistem menampilkan error bahwa file tidak didukung.
- Jika URL bukan direct video URL atau gagal dimuat, sistem menampilkan error bahwa URL tidak bisa diproses di browser.
- Jika user memasukkan YouTube/TikTok, sistem menjelaskan bahwa platform tersebut belum didukung pada MVP.
- Jika start time lebih besar atau sama dengan end time, sistem menampilkan error rentang waktu tidak valid.
- Jika background blur dipilih untuk aspect ratio yang tidak mendukung, sistem menampilkan error output setting tidak valid.
- Jika crop rectangle keluar dari batas video atau tidak sesuai aspect ratio, sistem menampilkan error crop tidak valid.
- Jika FFmpeg WASM gagal dimuat, sistem menampilkan error pemrosesan video tidak tersedia.
- Jika clipping gagal, sistem menampilkan error proses gagal dan meminta user mencoba file lebih kecil atau format lain.

## Data Model Sistem
Data disimpan di memori browser selama sesi aktif.

```ts
type VideoSourceType = "local-file" | "direct-url";

type VideoInput = {
  type: VideoSourceType;
  name?: string;
  url: string;
  file?: File;
  durationSeconds?: number;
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

type ProcessingState = {
  isFfmpegReady: boolean;
  isProcessing: boolean;
  progress?: number;
  errorMessage?: string;
};

type ClipResult = {
  fileName: string;
  mimeType: string;
  blob: Blob;
  objectUrl: string;
};
```

## Contract Internal Antar Modul
### Video Input -> Preview
Input:
- `VideoInput`

Output:
- preview URL siap pakai.
- durasi video jika tersedia.
- error jika video tidak bisa dimuat.

### Clip Control -> Validation
Input:
- `ClipRange`
- durasi video.

Output:
- valid/invalid.
- pesan error jika invalid.

### Validation -> Processing
Input:
- `VideoInput`
- `ClipRange`
- `OutputSettings`
- `CropRect`

Output:
- request clipping valid.

### Output Settings -> Validation
Input:
- aspect ratio output.
- background mode.

Output:
- valid/invalid.
- pesan error jika kombinasi output tidak didukung.

### Crop Framing -> Validation
Input:
- crop rectangle.
- ukuran video sumber.
- aspect ratio output.

Output:
- valid/invalid.
- pesan error jika crop keluar batas video atau tidak sesuai aspect ratio.

### Crop Framing -> Preview
Input:
- video preview.
- crop rectangle.
- aspect ratio output.

Output:
- preview area crop yang akan masuk output final.

### Processing -> Download
Input:
- hasil binary clipping.

Output:
- `ClipResult` berisi Blob dan Object URL.

## Kebutuhan Fungsional
- Sistem harus menerima file video lokal.
- Sistem harus menerima direct video URL yang bisa diakses browser.
- Sistem harus menampilkan preview video.
- Sistem harus memungkinkan user menentukan start time dan end time.
- Sistem harus memungkinkan user memilih aspect ratio output `16:9`, `1:1`, `3:4`, `4:3`, atau `9:16`.
- Sistem harus memungkinkan user menentukan area crop sesuai aspect ratio output.
- Sistem harus menampilkan preview crop sebelum export.
- Sistem harus memungkinkan user memilih tanpa background atau background blur untuk `1:1`, `3:4`, dan `4:3`.
- Sistem harus memvalidasi rentang clipping.
- Sistem harus memvalidasi kombinasi aspect ratio dan background mode.
- Sistem harus memvalidasi crop rectangle agar tidak keluar batas video dan sesuai aspect ratio output.
- Sistem harus memproses clipping memakai FFmpeg WASM.
- Sistem harus membuat output 2 layer saat background blur aktif: layer background blur dan layer konten utama.
- Sistem harus menyediakan download hasil klip.
- Sistem harus menampilkan status loading dan processing.
- Sistem harus menampilkan error dalam Bahasa Indonesia.

## Kebutuhan Non-Fungsional
### Usability
- Alur utama harus bisa dipahami tanpa dokumentasi teknis.
- Pesan error harus menyebut penyebab dan tindakan yang bisa dicoba.
- UI harus responsif untuk desktop dan mobile.

### Performance
- Sistem harus menghindari load FFmpeg WASM sebelum dibutuhkan jika memungkinkan.
- Sistem harus memberi feedback saat proses lama.
- Sistem harus memberi peringatan untuk file besar jika batas ukuran ditetapkan saat implementasi.
- Sistem harus memberi peringatan bahwa background blur dapat memperlama proses.
- Preview crop harus tetap ringan dan tidak memproses video final sebelum user menekan tombol proses.

### Reliability
- Sistem harus tetap aman saat input gagal.
- Sistem harus membersihkan Object URL lama saat input/result berubah.
- Sistem harus menangani proses gagal tanpa membuat UI stuck.

### Security
- Sistem tidak mengirim video user ke server.
- Sistem tidak menyimpan video user setelah sesi browser selesai.
- Sistem tidak menjalankan script dari input URL.

## Batasan Sistem
- Sistem bergantung pada kemampuan browser dan perangkat user.
- File besar dapat menyebabkan proses lambat atau gagal.
- Background blur 2 layer dapat memperbesar beban processing browser.
- Crop preview perlu sinkron dengan aspect ratio agar user tidak salah framing.
- Direct URL bergantung pada CORS dan akses server sumber.
- YouTube/TikTok tidak didukung pada MVP.

## Observability Minimal
Karena KangClipper browser-only:
- Gunakan state error yang jelas di UI.
- Logging browser hanya untuk debugging lokal saat development.
- Jangan kirim telemetry tanpa konfirmasi.

## Recovery
- Jika proses gagal, user dapat mengganti file/URL atau memperpendek durasi klip.
- Jika FFmpeg WASM gagal dimuat, user dapat refresh halaman atau mencoba browser lain.
- Jika URL gagal, user dapat memakai file lokal sebagai fallback.

## Risiko Sistem
- FFmpeg WASM bisa berat untuk device low-end.
- Hosting perlu mendukung loading asset WASM dengan benar.
- URL eksternal bisa berubah, diblokir, atau tidak mengizinkan CORS.
- Pengguna mungkin salah mengira URL platform sosial adalah direct video URL.

## Kriteria Sistem Siap MVP
- Alur upload lokal sampai download berhasil.
- Output ratio `16:9`, `1:1`, `3:4`, `4:3`, dan `9:16` dapat dipilih.
- Area crop dapat dipilih dan dipreview sesuai aspect ratio output.
- Background blur tersedia untuk `1:1`, `3:4`, dan `4:3`.
- Alur direct URL berhasil untuk URL yang didukung browser.
- YouTube/TikTok ditampilkan sebagai tidak didukung atau diarahkan ke pesan jelas.
- Tidak ada backend, database, auth, cloud storage, queue, worker server, atau server-side processing.
- Dokumen PRD, TRD, SRD, sprint, rules, dan template plan tersedia.
