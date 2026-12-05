# Design KangClipper

## Tujuan Desain
Desain KangClipper MVP harus membantu content creator memotong video dengan cepat tanpa merasa seperti memakai editor video kompleks. UI harus fokus pada satu alur utama: input video, preview, pilih rentang waktu, pilih output, atur crop, proses, download.

## Prinsip UI/UX
- Satu halaman utama untuk seluruh alur MVP.
- Minimal viable, tanpa panel kompleks.
- Informasi teknis hanya muncul saat dibutuhkan.
- Status proses harus jelas: belum ada video, video siap, memproses, berhasil, gagal.
- Error harus memakai Bahasa Indonesia dan menyebut tindakan yang bisa dicoba.
- Responsif untuk desktop dan mobile.
- Tidak memakai istilah teknis berlebihan untuk user non-teknis.

## Persona Desain
Target utama: content creator yang ingin membuat klip pendek tanpa membuka editor video penuh.

Kebutuhan persona:
- Cepat mulai.
- Mudah menentukan bagian video.
- Tahu apakah input berhasil.
- Tahu proses sedang berjalan.
- Bisa download hasil tanpa langkah tambahan.

## Struktur Halaman MVP
```text
Header
  - Nama produk: KangClipper
  - Deskripsi singkat

Main
  - Section Input Video
    - Tab/pilihan: Upload File / Direct URL
    - Dropzone/file picker
    - Input URL
    - Catatan batasan URL

  - Section Preview
    - Video player
    - Metadata video sederhana: nama, durasi, format jika tersedia

  - Section Clip Controls
    - Input start time
    - Input end time
    - Validasi rentang

  - Section Output Settings
    - Pilihan aspect ratio: 16:9, 1:1, 3:4, 4:3, 9:16
    - Opsi background untuk 1:1, 3:4, 4:3
    - Preview/penjelasan mode tanpa background dan background blur

  - Section Crop Framing
    - Preview area crop sesuai aspect ratio
    - Kontrol geser/atur area crop
    - Reset crop ke tengah
    - Tombol proses klip

  - Section Processing State
    - Status loading FFmpeg
    - Status processing
    - Progress jika tersedia

  - Section Result
    - Ringkasan hasil
    - Tombol download
    - Tombol reset/mulai lagi jika dibutuhkan

Footer
  - Catatan MVP: YouTube/TikTok belum didukung
```

## Layout Desktop
- Gunakan layout dua kolom setelah video tersedia.
- Kolom kiri: preview video.
- Kolom kanan: input, clip controls, output settings, crop controls, result.
- Pada kondisi awal, input video bisa berada di tengah halaman agar fokus.
- Tombol utama harus mudah terlihat.

## Layout Mobile
- Gunakan layout satu kolom.
- Urutan wajib:
  1. Input video.
  2. Preview video.
  3. Clip controls.
  4. Output settings.
  5. Crop framing.
  6. Processing/result.
- Tombol utama full-width.
- Input waktu harus cukup besar untuk tap.
- Hindari timeline kompleks pada MVP mobile.

## Komponen UI MVP
### Header
Isi:
- Nama `KangClipper`.
- Tagline singkat: `Potong video cepat langsung dari browser.`

### Video Input
State:
- Empty: belum ada video.
- Local file selected.
- Direct URL entered.
- Invalid input.

Konten:
- Upload file lokal.
- Input direct video URL.
- Pesan batasan: `Direct URL harus berupa file video yang bisa diakses browser. YouTube/TikTok belum didukung pada MVP.`

### Video Preview
State:
- Hidden saat belum ada input valid.
- Loading metadata.
- Ready.
- Error.

Konten:
- Video player native browser.
- Durasi video.
- Nama file atau URL.

### Clip Controls
Input:
- Start time.
- End time.

Format MVP:
- Detik sebagai angka lebih sederhana untuk implementasi awal.
- Format `mm:ss` boleh dipertimbangkan setelah input detik stabil.

Validasi:
- Start time minimal 0.
- End time harus lebih besar dari start time.
- End time tidak boleh melewati durasi video.

### Output Settings
Input:
- Aspect ratio output: `16:9`, `1:1`, `3:4`, `4:3`, `9:16`.
- Background mode: tanpa background atau background blur.

Aturan tampilan:
- Aspect ratio ditampilkan sebagai segmented control atau radio card.
- Background mode hanya tampil untuk `1:1`, `3:4`, dan `4:3`.
- Untuk `16:9` dan `9:16`, tampilkan info singkat bahwa background blur tidak tersedia pada MVP.

Deskripsi mode:
- Tanpa background: video utama disesuaikan ke frame output tanpa layer blur.
- Background blur: video yang sama digunakan sebagai layer background full frame blur, lalu video utama ditampilkan di tengah sebagai layer konten.

Validasi:
- Background blur hanya valid untuk `1:1`, `3:4`, dan `4:3`.
- Jika user mengganti ratio ke `16:9` atau `9:16`, background mode otomatis kembali ke tanpa background.

### Crop Framing
Tujuan:
- User bisa memilih bagian video yang masuk ke output final.
- Area crop selalu mengikuti aspect ratio output aktif.
- User bisa melihat preview crop sebelum export.

Konten:
- Preview video dengan overlay crop.
- Area luar crop diberi overlay gelap/transparan.
- Area crop menunjukkan bagian yang akan masuk output final.
- Kontrol reset crop ke tengah.

Interaksi MVP:
- User dapat menggeser posisi crop.
- Ukuran crop boleh otomatis berdasarkan aspect ratio dan ukuran video sumber.
- Resize crop manual boleh ditunda jika membuat UI terlalu kompleks.

Aturan tampilan:
- Saat aspect ratio berubah, crop area otomatis kembali ke tengah.
- Crop area tidak boleh keluar dari batas video.
- Preview crop harus menyesuaikan orientasi video sumber.
- Untuk background blur, preview harus menjelaskan bahwa crop hanya memengaruhi layer konten utama, bukan layer background blur.

### Processing State
State:
- FFmpeg sedang dimuat.
- Video sedang diproses.
- Proses berhasil.
- Proses gagal.

Konten:
- Spinner/progress sederhana.
- Teks status.
- Tombol proses disabled saat processing.

### Result
Konten:
- Nama file hasil.
- Tombol download.
- Pesan sukses.

## Empty State
Teks usulan:
- Judul: `Mulai dari video pertama kamu.`
- Deskripsi: `Upload file video atau gunakan direct video URL yang didukung browser.`

## Loading State
Teks usulan:
- `Memuat video...`
- `Menyiapkan pemrosesan video...`
- `Memotong klip di browser... Jangan tutup tab ini.`

## Error State
Contoh pesan:
- `File tidak dikenali sebagai video. Pilih file MP4 atau WebM.`
- `URL tidak bisa dimuat oleh browser. Gunakan direct video URL yang mengizinkan akses browser.`
- `YouTube/TikTok belum didukung pada MVP. Gunakan file lokal atau direct video URL.`
- `Rentang waktu tidak valid. Pastikan waktu mulai lebih kecil dari waktu selesai.`
- `Background blur hanya tersedia untuk output 1:1, 3:4, dan 4:3.`
- `Area crop tidak valid. Pastikan area crop tetap berada di dalam video.`
- `Pemrosesan gagal. Coba video lebih kecil atau format lain.`

## Success State
Teks usulan:
- `Klip berhasil dibuat.`
- `Download hasil klip kamu.`

## Visual Direction
Desain harus modern, bersih, dan fokus. Jangan membuat UI seperti dashboard admin generik.

Rekomendasi gaya utama: `Illustrative Creator Studio`.

Alasan:
- KangClipper berfokus pada video, clipping, gaming content, dan creator workflow.
- Style illustrative membuat produk terasa ramah, berbeda, dan mudah diingat.
- Ilustrasi bisa menjelaskan konsep crop, ratio, background blur, dan gaming layout tanpa teks panjang.
- UI tetap bisa memakai video preview besar tanpa terasa terlalu teknis.
- Cocok untuk content creator pemula yang tidak ingin melihat tool editing yang menyeramkan.

Karakter visual:
- Canvas terang hangat dengan aksen gelap untuk area video.
- Ilustrasi flat/soft 2.5D bertema klip, crop frame, timeline, dan creator setup.
- Bentuk rounded, playful, tetapi tetap rapi.
- Panel editor ringan dengan shadow lembut.
- Preview video besar sebagai pusat perhatian.
- Crop overlay presisi dengan handle jelas.
- Micro-illustration untuk empty state, URL error, export success, dan Gaming Layout lokal lanjutan.

Yang harus dihindari:
- Purple gradient generik.
- Dashboard SaaS putih standar.
- Ilustrasi stok generik tanpa hubungan dengan video editing.
- UI terlalu kekanak-kanakan.
- Warna pastel terlalu pucat sehingga kontrol editor tidak kontras.
- Ilustrasi terlalu besar sampai mengalahkan video preview.

## Rekomendasi Warna
Palette utama `Illustrative Creator Studio`:

| Token | Warna | Hex | Penggunaan |
| --- | --- | --- | --- |
| Background utama | Warm Canvas | `#FFF7ED` | Body/page background |
| Surface utama | Paper Panel | `#FFFFFF` | Panel utama |
| Surface sekunder | Cream Card | `#FFEFD6` | Card, empty state, info block |
| Surface gelap | Ink Stage | `#111827` | Area preview video/editor stage |
| Border halus | Apricot Line | `#F6C99B` | Border panel/input |
| Teks utama | Ink Navy | `#172033` | Heading, teks penting |
| Teks sekunder | Slate Story | `#667085` | Deskripsi, metadata |
| Aksen utama | Mango Pop | `#FFB703` | Tombol utama, active state |
| Aksen sekunder | Studio Cyan | `#14B8A6` | Progress, crop outline, link |
| Aksen gaming | Arcade Violet | `#7C3AED` | Gaming Layout lokal lanjutan, badge |
| Warning | Amber Signal | `#F59E0B` | Warning performa/CORS |
| Error | Render Red | `#FF4D5E` | Error state |
| Success | Export Green | `#34D399` | Success/download ready |

Gradient aksen:
```css
linear-gradient(135deg, #FFB703 0%, #14B8A6 100%)
```

Background atmosfer:
```css
radial-gradient(circle at 18% 12%, rgba(255, 183, 3, 0.20), transparent 28%),
radial-gradient(circle at 85% 16%, rgba(20, 184, 166, 0.16), transparent 26%),
linear-gradient(180deg, #FFF7ED 0%, #FFFFFF 62%, #F0FDFA 100%)
```

## Rekomendasi Tipografi
Gunakan pasangan font variable yang ramah, ekspresif, modern, dan presisi untuk kontrol editing.

Konfigurasi aktif (`next/font/google`, self-hosted saat build):
- Display/heading (`--font-display`): `Bricolage Grotesque` (variable `opsz` 12–96, `wdth` 75–100, `wght` 200–800) untuk `h1`, `h2`, `.floating-badge`, dan brand wordmark.
- Body/UI (`--font-sans`): `Plus Jakarta Sans` (variable `wght` 200–800) untuk paragraf, label, tombol, dan kontrol editor.
- Numeric/timecode (`--font-mono`): `JetBrains Mono` (variable `wght` 100–800) untuk timecode, durasi, input `MM:SS`, persentase progress, nama file panggung, dan `<kbd>`.

Prioritas:
- Timecode, durasi, persentase slider, dan progress wajib memakai `font-variant-numeric: tabular-nums` agar angka tidak bergetar horizontal.
- Aktifkan `font-synthesis: none` dan jaga rentang `font-weight` tidak melampaui `800` agar tidak memicu *faux bold*.
- Tombol aksi UI (seperti `Play`/`Pause`, `Ganti video`, `Reset`) wajib memakai `--font-sans`, bukan mewarisi font monospace.
- Body text harus punya line-height lega (`1.7`) agar tetap nyaman dibaca.

## Sistem Ilustrasi
Gunakan ilustrasi custom ringan, bukan ilustrasi stok umum.

Tema ilustrasi:
- Frame video dengan crop handles.
- Karakter creator sedang memegang clip/timeline.
- Layer blur sebagai tumpukan kartu video.
- Gaming layout: monitor gameplay dan facecam bubble.
- Export success: file video dengan sparkle kecil.

Gaya ilustrasi:
- Flat + soft 2.5D.
- Stroke gelap `#172033` tebal sedang.
- Fill warna hangat: mango, cream, teal, violet.
- Shadow lembut, bukan neumorphism berat.
- Bentuk rounded dan sedikit playful.

Penggunaan ilustrasi:
- Empty state upload.
- Error direct URL/YouTube-TikTok.
- Success export.
- Edukasi background blur 2 layer.
- Edukasi Gaming Layout lokal lanjutan.

## Rekomendasi Komponen Visual
### Video Stage
- Preview video tetap memakai stage gelap `#111827` agar konten video kontras.
- Stage video boleh berada di atas canvas terang.
- Tambahkan border `1px` warna `#F6C99B` pada panel luar.
- Tambahkan shadow lembut agar stage terasa seperti kartu editor.
- Crop overlay memakai outline `#14B8A6` dan handle `#FFB703`.

### Controls Panel
- Gunakan panel kanan seperti inspector editor, tetapi dengan surface terang dan aksen ilustratif.
- Group control: Input, Range, Output, Crop, Export.
- Active segmented control memakai background mango-teal gradient.
- Disabled state harus jelas, bukan hanya opacity rendah.

### Timeline/Range
- Gunakan track tipis horizontal.
- Start/end marker memakai aksen teal/mango.
- Tampilkan timecode dalam monospace.

### Processing State
- Gunakan progress bar tebal sedang dengan gradient mango-teal.
- Teks status tetap tenang, tidak memakai animasi berlebihan.
- Saat FFmpeg loading, tampilkan pesan bahwa proses berjalan di browser.

### Gaming Layout Lokal Lanjutan
- Gunakan label region jelas: `Gameplay` dan `Facecam`.
- Gameplay outline teal.
- Facecam outline violet atau mango.
- Preview layout final memakai split frame bersih.
- Tambahkan ilustrasi kecil monitor + facecam bubble untuk menjelaskan mode, bukan efek streamer berlebihan.

## Motion Guidelines
- Gunakan transisi cepat `120ms-180ms` untuk hover/focus.
- Gunakan fade/slide ringan saat section baru aktif.
- Ilustrasi boleh masuk dengan stagger ringan saat empty state muncul.
- Hindari animasi berat saat video processing.
- Jangan animasikan crop overlay secara berlebihan karena bisa mengganggu presisi.

Arah visual MVP:
- Area video menjadi fokus visual utama.
- Pilihan aspect ratio harus jelas karena memengaruhi hasil output final.
- Preview crop harus mudah dipahami karena menentukan framing final.
- Gunakan kontras tinggi untuk tombol utama.
- Gunakan spacing lega agar kontrol video mudah dipakai.
- Hindari animasi berat.

## Accessibility
- Semua input harus punya label.
- Tombol punya teks jelas.
- Error harus terbaca screen reader jika memungkinkan.
- Fokus keyboard harus terlihat.
- Warna error/success tidak boleh jadi satu-satunya indikator.
- Video player native tetap menyediakan kontrol bawaan browser.

## Responsiveness Checklist
- [ ] Layout desktop dua kolom tidak pecah.
- [ ] Layout mobile satu kolom terbaca.
- [ ] Tombol utama mudah ditap.
- [ ] Input waktu nyaman dipakai di layar kecil.
- [ ] Pilihan aspect ratio nyaman dipakai di layar kecil.
- [ ] Area crop bisa dilihat dan diatur di layar kecil.
- [ ] Video preview tidak melebar keluar viewport.
- [ ] Pesan error tidak terpotong.

## Non-Scope Desain MVP
- Timeline drag-and-drop kompleks.
- Multi-track editor.
- Kontrol manual posisi/scale layer.
- Keyframe crop atau tracking otomatis.
- Theme switcher.
- Dashboard akun.
- Riwayat klip berbasis akun/server.
- Template sosial media.
- Brand kit.
