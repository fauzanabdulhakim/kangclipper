# Gaming Layout KangClipper

## Status
Fitur `Gaming Layout` adalah fitur lanjutan lokal. Fitur ini tidak masuk MVP awal karena menambah kompleksitas crop multi-region, preview layout, dan render multi-layer.

## Tujuan
Gaming Layout membantu content creator gaming membuat klip dengan komposisi gameplay dan facecam streamer dalam satu output video. User dapat memilih area gameplay dan area facecam, lalu menentukan susunan output seperti gameplay di atas dan facecam di bawah, atau sebaliknya.

## Masalah Yang Diselesaikan
Video gaming sering berisi gameplay dan webcam streamer dalam satu frame. Saat video diubah menjadi format sosial seperti `9:16`, crop tunggal bisa membuat gameplay atau facecam terpotong. Gaming Layout memberi kontrol manual agar dua area penting tetap terlihat.

## Target User
- Streamer gaming.
- Content creator gaming.
- Editor klip gaming pendek.
- Creator yang ingin mengubah video landscape stream menjadi konten short-form.

## Scope Fitur
Fitur mencakup:
- Pilih area gameplay secara manual.
- Pilih area facecam secara manual.
- Preview area gameplay dan facecam.
- Pilih layout output.
- Preview komposisi final sebelum export.
- Render output dengan FFmpeg WASM di browser pengguna.

## Non-Scope Awal
Fitur tidak mencakup:
- Auto-detect gameplay.
- Auto-detect facecam.
- Face tracking otomatis.
- Crop yang berubah sepanjang waktu dengan keyframe.
- Scene detection otomatis.
- Template animasi kompleks.
- Multi-source input dari file berbeda.

## Layout Yang Didukung Awal
### Gameplay Atas, Facecam Bawah
```text
+------------------+
|     Gameplay     |
|                  |
+------------------+
|     Facecam      |
+------------------+
```

Cocok untuk output `9:16` ketika gameplay menjadi konten utama dan facecam tetap terlihat di bawah.

### Facecam Atas, Gameplay Bawah
```text
+------------------+
|     Facecam      |
+------------------+
|     Gameplay     |
|                  |
+------------------+
```

Cocok untuk klip reaksi streamer ketika ekspresi streamer lebih penting di awal frame.

### Gameplay Full, Facecam Overlay
```text
+------------------+
|                  |
|     Gameplay     |
|          +-----+ |
|          |Face | |
|          +-----+ |
+------------------+
```

Layout ini bisa masuk fase berikutnya setelah layout atas-bawah stabil.

## Rekomendasi Prioritas Layout
| Prioritas | Layout | Status |
| --- | --- | --- |
| P0 | Gameplay atas, facecam bawah | Layout awal |
| P0 | Facecam atas, gameplay bawah | Layout awal |
| P1 | Gameplay full, facecam overlay | Setelah layout awal stabil |
| P2 | Side-by-side kiri/kanan | Opsional |
| P3 | Custom freeform layout | Tidak disarankan untuk awal |

## Flow User
```text
User membuka video
  -> User pilih mode Gaming Layout
  -> User pilih output ratio, misalnya 9:16
  -> User menentukan area gameplay
  -> User menentukan area facecam
  -> Sistem menampilkan preview masing-masing area
  -> User memilih layout: gameplay atas atau facecam atas
  -> Sistem menampilkan preview komposisi final
  -> User klik proses
  -> Sistem render output multi-region
  -> User download hasil
```

## Data Model Usulan
```ts
type GamingRegionType = "gameplay" | "facecam";

type GamingRegion = {
  type: GamingRegionType;
  crop: CropRect;
};

type GamingLayoutType =
  | "gameplay-top-facecam-bottom"
  | "facecam-top-gameplay-bottom"
  | "gameplay-full-facecam-overlay";

type GamingLayoutSettings = {
  enabled: boolean;
  outputAspectRatio: OutputAspectRatio;
  gameplayRegion: GamingRegion;
  facecamRegion: GamingRegion;
  layoutType: GamingLayoutType;
};
```

## Modul Sistem
| Modul | Tanggung Jawab |
| --- | --- |
| Gaming Layout Mode | Mengaktifkan alur gameplay + facecam. |
| Region Selector | Mengatur crop area gameplay dan facecam. |
| Layout Preview | Menampilkan preview komposisi final. |
| Layout Validation | Memastikan region valid dan tidak keluar dari batas video. |
| Multi-Layer Renderer | Render gameplay dan facecam sesuai layout. |

## Aturan Region
- Gameplay region dan facecam region dipilih manual oleh user.
- Region tidak boleh keluar dari batas video sumber.
- Region gameplay dan facecam boleh overlap jika memang sumber video seperti itu, tetapi UI harus memberi peringatan jika overlap besar.
- Setiap region punya preview sendiri.
- Jika output ratio berubah, layout preview dihitung ulang.

## Aturan Layout Atas-Bawah
- Output awal direkomendasikan `9:16`.
- Layout dibagi menjadi dua slot vertikal.
- Proporsi default awal:
  - Gameplay: 70% tinggi output.
  - Facecam: 30% tinggi output.
- Proporsi bisa dibuat tetap pada fase awal agar tidak menjadi editor kompleks.
- Resize proporsi manual masuk fitur lanjutan lokal.

## Preview UI
Preview harus menampilkan:
- Area gameplay yang dipilih.
- Area facecam yang dipilih.
- Komposisi final.
- Label jelas: `Gameplay` dan `Facecam`.
- Warning jika facecam terlalu kecil atau region invalid.

## Rendering Teknis
Dengan FFmpeg, konsep render bisa memakai:
- `crop` untuk mengambil gameplay region.
- `crop` untuk mengambil facecam region.
- `scale` untuk menyesuaikan slot output.
- `pad` jika butuh menjaga aspect ratio.
- `vstack` untuk layout atas-bawah.
- `overlay` untuk layout facecam kecil di atas gameplay.

Contoh konsep filter untuk atas-bawah:
```text
[0:v]crop=gameplay_w:gameplay_h:gameplay_x:gameplay_y,scale=output_w:gameplay_slot_h[gameplay];
[0:v]crop=facecam_w:facecam_h:facecam_x:facecam_y,scale=output_w:facecam_slot_h[facecam];
[gameplay][facecam]vstack=inputs=2[out]
```

Catatan:
- Filter final harus disesuaikan dengan ukuran video sumber, output ratio, dan slot layout.
- Browser-only FFmpeg WASM mungkin lambat untuk multi-layer render.
- Jika performa tidak cukup, fitur harus dibatasi pada durasi/resolusi lebih kecil. Backend processing tidak digunakan.

## Error Handling
Pesan error yang dibutuhkan:
- `Area gameplay tidak valid. Pastikan area tetap berada di dalam video.`
- `Area facecam tidak valid. Pastikan area tetap berada di dalam video.`
- `Pilih area gameplay dan facecam sebelum memproses layout gaming.`
- `Preview layout gagal dibuat. Coba pilih area yang lebih sederhana.`
- `Render gaming layout gagal. Coba video lebih kecil atau gunakan durasi klip lebih pendek.`

## Acceptance Criteria
- User bisa mengaktifkan mode Gaming Layout.
- User bisa memilih area gameplay.
- User bisa memilih area facecam.
- Sistem menampilkan preview area gameplay dan facecam.
- User bisa memilih layout gameplay atas atau facecam atas.
- Sistem menampilkan preview komposisi final.
- Sistem menolak region yang keluar dari batas video.
- Sistem dapat export hasil untuk durasi pendek pada video valid.

## Risiko
- Processing browser semakin berat karena crop dua area dan render multi-layer.
- UI crop dua region lebih kompleks daripada crop tunggal.
- User mungkin berharap auto-detect facecam, tetapi versi awal manual.
- Layout gaming bisa terlalu berat untuk video panjang/resolusi tinggi, sehingga perlu batas input lokal.

## Rekomendasi Implementasi Bertahap
1. Tambahkan dokumentasi dan desain flow.
2. Implementasi manual region selector untuk gameplay dan facecam.
3. Implementasi preview komposisi final tanpa export.
4. Implementasi export untuk layout gameplay atas dan facecam bawah.
5. Tambahkan layout facecam atas dan gameplay bawah.
6. Evaluasi performa FFmpeg WASM.
7. Tetapkan batas durasi/resolusi jika performa browser tidak cukup.

## Keputusan Produk
- Fitur ini lanjutan lokal dan tetap tanpa backend.
- Versi awal manual, bukan auto-detect.
- Layout awal hanya atas-bawah.
- Overlay/freeform ditunda sampai layout awal stabil.
