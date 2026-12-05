# Riset & Audit Teknis KangClipper: Tipografi/UI-UX dan Kelayakan Fitur Copy-Paste Unduh Video Otomatis

- **Tanggal Riset:** 2026-12-05
- **Repositori Target:** `kangclipper`
- **Cakupan:**
  1. Audit UI/UX aktual, keselarasan tema visual, dan evaluasi/rekomendasi font untuk KangClipper.
  2. Audit arsitektur aktual dan analisis kelayakan teknis, UX, serta kepatuhan hukum/ToS untuk fitur *"Salin & Tempel (Copy-Paste) -> Video Otomatis Terunduh & Bisa Diproses"*.
- **Metodologi:** Verifikasi langsung terhadap **sumber primer** (kode sumber repo, artefak build `out/`, definisi paket `node_modules/next`, spesifikasi resmi W3C/WHATWG/MDN, repositori resmi font foundry, dokumentasi resmi Next.js/Netlify/Cloudflare/Vercel/`yt-dlp`, dan Terms of Service resmi platform).

---

## Ringkasan Eksekutif

1. **Topik 1 — UI/UX & Font:**
   - Tema visual aktual KangClipper adalah **`Illustrative Creator Studio`** (hangat, membulat, ilustratif 2.5D ringan, bayangan neo-brutalist halus, mode terang & gelap dengan kontras kuat).
   - Konfigurasi font saat ini (`Handjet` + `Plus Jakarta Sans` + generik OS `monospace`) memiliki **empat masalah objektif**:
     1. `Handjet` adalah *element-based pixel/dot-grid font* dengan metrik sempit (`size-adjust: 74.33%`) yang bertabrakan dengan estetika membulat modern dan menurunkan keterbacaan pada `h2` kecil (`1.2rem`–`1.45rem`).
     2. `Plus_Jakarta_Sans` di [`src/app/layout.tsx`](../../src/app/layout.tsx#L15-L20) dimuat dengan array `weight: ["500", "600", "700", "800"]` (melewatkan bobot `400` dan menghasilkan 16 aturan `@font-face` berulang), sementara [`src/app/globals.css`](../../src/app/globals.css) meminta `font-weight: 900` pada **18 deklarasi** meskipun rentang resmi Plus Jakarta Sans hanya `200–800`.
     3. Sebanyak **8 selektor** memakai `font-family: monospace` generik OS (menampilkan *Courier New* yang usang di Windows), dan `font-family: inherit` pada `.stage-action-button` ikut mewarisi `monospace`.
     4. Tidak ada `font-variant-numeric: tabular-nums` di seluruh CSS sehingga angka dinamis (slider opacity/ukuran watermark, timecode, persentase) rentan bergetar horizontal (*jitter*).
   - **Rekomendasi Utama:** **`Bricolage Grotesque`** (Display/Heading, variable `opsz`/`wdth`/`wght`) + **`Plus Jakarta Sans`** (UI/Body, mode variable penuh `200–800` tanpa properti `weight`) + **`JetBrains Mono`** (Monospace timecode/angka teknis/`<kbd>`, variable `100–800`) — semuanya SIL OFL 1.1, tersedia native di `next/font/google`, dan di-self-host otomatis pada static export.

2. **Topik 2 — Copy-Paste -> Video Otomatis Terunduh & Bisa Diproses:**
   - **Kesimpulan tegas:**
     - **BISA (100% browser-only, sesuai arsitektur saat ini)** untuk **Direct Video URL** (`.mp4`, `.webm`, `.mov`, dll. dari server/CDN milik pengguna atau yang mengirim header CORS `Access-Control-Allow-Origin`) dan **paste file video langsung dari clipboard OS** melalui global `window` `paste` event + fallback tombol *Tempel URL*.
     - **TIDAK BISA secara browser-only** untuk **URL platform pihak ketiga (YouTube, TikTok, Instagram, X, dll.)** karena batasan keamanan browser (WHATWG Fetch/CORS), struktur halaman HTML + stream adaptif DASH/HLS terpisah, serta enkripsi/signature/PO Token.
     - **BISA secara teknis dengan server-side extractor (`yt-dlp` + FFmpeg di VPS/Docker)**, **TETAPI** (a) **bertentangan langsung dengan keputusan arsitektur permanen** `DEC-005`, `DEC-006`, dan `DEC-016` ([`docs/DECISIONS.md`](../../docs/DECISIONS.md#L73-L102)), (b) tidak mungkin dijalankan pada hosting static Netlify saat ini maupun serverless/edge standar karena batas payload/timeout/binary, (c) menghadapi hambatan operasional berat (`Sign in to confirm you're not a bot`, PO Token, pemblokiran IP datacenter, biaya bandwidth), dan (d) **melanggar Terms of Service resmi** YouTube, TikTok, Instagram/Meta, dan X apabila disediakan sebagai layanan pengunduh publik.

---

# TOPIK 1: Audit UI/UX & Kecocokan Font dengan Tema Tampilan Web KangClipper

## 1.1 Inventarisasi Stack Styling & Kondisi Aktual UI/UX

Berdasarkan inspeksi langsung terhadap kode sumber proyek:

- **Framework & Styling:** KangClipper berjalan di **Next.js `16.5.0`** (App Router, `output: "export"`, Turbopack), **React `19.2.7`**, **TypeScript `6.0.3`**, dan **Zustand `5.0.5`** ([`package.json`](../../package.json#L17-L25), [`next.config.ts`](../../next.config.ts#L3-L4)). Proyek ini **tidak menggunakan Tailwind CSS** ataupun library komponen UI eksternal; seluruh token desain, tema, layout responsif, dan komponen ditulis dengan CSS murni dalam satu berkas [`src/app/globals.css`](../../src/app/globals.css#L1-L1833) (1.833 baris).
- **Arah Visual Resmi (`Illustrative Creator Studio`):** Ditetapkan di [`docs/DESIGN.md`](../../docs/DESIGN.md#L221-L267) dan [`docs/DECISIONS.md` (`DEC-015`)](../../docs/DECISIONS.md#L232-L244) sebagai antarmuka kreatif yang ramah bagi *content creator* — hangat, membulat (*rounded*), bergaya ilustrasi flat/soft 2.5D, dengan panggung video gelap sebagai pusat perhatian.
- **Identitas Maskot/Logo:** [`public/logo.svg`](../../public/logo.svg#L1-L17) menampilkan ilustrasi vektor geometris membulat (*Mascot - Kang Video Pocket*) ber-stroke gelap `#172033` (`stroke-width="4"`, `stroke-linejoin="round"`) dengan warna isi `#FFB703` (Mango), `#14B8A6` (Teal), `#7C3AED` (Violet), dan `#FFFFFF`.

### Palet Warna & Token Desain Aktual

Diambil langsung dari [`src/app/globals.css`](../../src/app/globals.css#L1-L34):

| Token CSS | Light Mode (Default) | Dark Mode (`[data-theme="dark"]`) | Peran Visual Aktual |
| :--- | :--- | :--- | :--- |
| `--background` | `#fff7ed` (Warm Canvas) | `#0f172a` (Deep Slate) | Latar halaman utama |
| `--surface` | `#ffffff` (Paper Panel) | `#182235` | Kartu panel kontrol, tombol sekunder, input |
| `--surface-soft` | `#ffefd6` (Cream Card) | `#25314a` | Kartu ilustrasi hero, opsi rasio, `<kbd>` |
| `--stage` | `#111827` (Ink Stage) | `#020617` | Kanvas gelap pemutar & preview video |
| `--border` | `#f6c99b` (Apricot Line) | `#41506d` | Garis tepi panel, tombol, input |
| `--text` | `#172033` (Ink Navy) | `#f8fafc` | Teks utama, heading, angka aktif |
| `--on-accent` | `#111827` | `#111827` | Teks kontras tinggi di atas tombol Mango/Teal |
| `--muted` | `#525c70` | `#b6c2d6` | Paragraf deskripsi, label, metadata |
| `--mango` | `#ffb703` | `#fbbf24` | CTA utama (`Proses klip`, `Download`), tombol Play, `+` batch, handle crop |
| `--teal` / `--teal-text` | `#14b8a6` / `#0f766e` | `#2dd4bf` / `#5eead4` | Status aktif, outline crop, progress bar, focus ring |
| `--violet` | `#7c3aed` | `#a78bfa` | Region `Facecam` pada Gaming Layout |
| `--error` / `--success` | `#c81e32` / `#34d399` | `#fda4af` / `#6ee7b7` | Pesan validasi/error dan status sukses |
| `--raised-shadow` | `6px 8px 0 rgba(23, 32, 51, 0.14)` | `6px 8px 0 rgba(2, 6, 23, 0.42)` | Bayangan solid offset (gaya *soft neo-brutalist*) |

### Elemen & Karakteristik UI Aktual

- **Estetika kartu & jendela:** Radius sudut besar (`border-radius: 32px` pada `.hero-card`, `36px` pada `.illustration-card`, `28px` pada `.video-stage`/`.control-panel`, `999px` pill pada tombol aksi utama) dilengkapi dekorasi 3 titik jendela `.macos-dots` ([`src/app/globals.css`](../../src/app/globals.css#L155-L167), [`L433-L510`](../../src/app/globals.css#L433-L510)).
- **Hero & Ilustrasi:** Judul `h1` besar (`clamp(2.6rem, 8vw, 5.4rem)`), paragraf pengantar, kartu ilustrasi crop/timeline statis dengan `.floating-badge` (`9:16` dan `Crop Preview`), tombol ganti bahasa (`ID`/`EN`), serta toggle tema terang/gelap ([`src/app/page.tsx`](../../src/app/page.tsx#L492-L529)).
- **Editor 2 Kolom (Desktop) / 1 Kolom (Mobile `<=880px`):**
  - **Kolom Kiri (`.preview-column`):** `VideoPreview` ([`src/components/video-preview.tsx`](../../src/components/video-preview.tsx#L242-L355)) berisi `.stage-header` (nama file + tombol `Ganti video` & `Reset`), `.stage-canvas` 16:9 dengan overlay crop & handle drag/resize, serta `.video-controller` (tombol Play/Pause, timecode `00:00`, slider scrubber, durasi total). Di bawahnya muncul `GamingCompositionPreview` saat mode Gaming aktif ([`src/components/gaming-layout-controls.tsx`](../../src/components/gaming-layout-controls.tsx#L57-L108)).
  - **Kolom Kanan (`.control-panel`, muncul saat video dimuat):** `ClipControls` ([`src/components/clip-controls.tsx`](../../src/components/clip-controls.tsx#L125-L215)) dengan `TimeSegmentInput` (`MM:SS`), `.time-total`, `WatermarkSettingsControl` (toggle, upload, slider opacity & ukuran dalam `%`, grid 7 posisi; [`src/components/watermark-settings.tsx`](../../src/components/watermark-settings.tsx#L58-L130)), `OutputSettingsControl` (grid rasio `16:9`, `3:4`, `9:16`, `1:1`, `4:3`, `Gaming`, opsi background blur, preset `Standar`/`Ringan`; [`src/components/output-settings.tsx`](../../src/components/output-settings.tsx#L68-L166)), dan `ProcessingStatus` (persentase `%`, progress bar, tombol batal/download; [`src/components/processing-status.tsx`](../../src/components/processing-status.tsx#L31-L69)).
- **Modal & Umpan Balik:** `SourceDialog` ([`src/components/source-dialog.tsx`](../../src/components/source-dialog.tsx#L37-L82)), `KeyboardHintsModal` dengan elemen `<kbd>` ([`src/components/keyboard-hints-modal.tsx`](../../src/components/keyboard-hints-modal.tsx#L18-L49)), dan `ToastProvider`.

---

## 1.2 Audit Font Saat Ini (Temuan Berbasis Kode & Build Aktual)

Saat ini [`src/app/layout.tsx`](../../src/app/layout.tsx#L2-L20) memuat dua keluarga font melalui `next/font/google`:

```tsx
const handjet = Handjet({
  subsets: ["latin"],
  variable: "--font-handjet",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});
```

Pemetaan di [`src/app/globals.css`](../../src/app/globals.css#L115-L128):
- `body` memakai `var(--font-sans), system-ui, ...` (`Plus Jakarta Sans`).
- `h1, h2, .floating-badge, .site-footer strong` memakai `var(--font-handjet), var(--font-sans), sans-serif` (`Handjet`).
- Sebanyak **8 selektor** memakai `font-family: monospace` generik OS.

Hasil audit menyeluruh terhadap konfigurasi tersebut menemukan **lima isu teknis & desain utama**:

### 1. Ketidaksesuaian Estetika & Keterbacaan `Handjet` pada Elemen Editor Kecil
- **Fakta Primer:** Menurut repositori resmi Rosetta Type ([`github.com/rosettatype/handjet`](https://github.com/rosettatype/handjet)) dan metadata paket Next.js (`node_modules/next/dist/compiled/@next/font/dist/google/font-data.json`), **Handjet** adalah *element-based (modular/pixel) variable font* karya David Březina (lisensi SIL OFL v1.1) dengan sumbu `wght` (`100–900`), `ELGR` (*Element Grid* `1–2`), dan `ELSH` (*Element Shape* `0–16`, default `2`). Setiap glif dibangun dari elemen piksel/titik modular.
- **Bukti Build Aktual:** Pada CSS hasil build `out/_next/static/chunks/278gnzuqaodet.css`, Next.js menghasilkan metrik `Handjet Fallback` dengan **`size-adjust: 74.33%`** — membuktikan proporsi x-height/lebar Handjet jauh lebih sempit (~25,7% lebih ringkas) dibandingkan font sans-serif standar.
- **Dampak UI/UX:**
  - Di **Hero (`h1`, `clamp(2.6rem, 8vw, 5.4rem)`)**, karakter pixel Handjet masih mencuri perhatian, tetapi nuansanya cenderung **retro arcade / 8-bit**, agak berseberangan dengan kartu membulat `border-radius: 32px–36px`, `macos-dots`, warna krim/aprikot lembut, dan ilustrasi vektor melengkung pada [`public/logo.svg`](../../public/logo.svg).
  - Di **heading kecil editor (`h2` `1.2rem`–`1.45rem`)** — seperti `.control-group h2` ([`globals.css:723-726`](../../src/app/globals.css#L723-L726)), `.watermark-settings h2` ([`globals.css:962-965`](../../src/app/globals.css#L962-L965)), `.settings-pane h2` ([`globals.css:1128-1131`](../../src/app/globals.css#L1128-L1131)), `.keyboard-hints-content h2` ([`globals.css:1557-1560`](../../src/app/globals.css#L1557-L1560)), dan `.site-footer strong` ([`globals.css:1411-1414`](../../src/app/globals.css#L1411-L1414)) — konstruksi grid/piksel Handjet plus metrik `74.33%` membuat judul panel tampak kecil, terfragmentasi pada layar 1x DPI, dan kalah tegas dibanding teks tombol `Plus Jakarta Sans` di bawahnya.

### 2. Ketidakcocokan Bobot (`font-weight: 400` dan `900`) pada `Plus Jakarta Sans`
- **Fakta Primer:** Menurut repositori resmi Tokotype ([`github.com/tokotype/PlusJakartaSans`](https://github.com/tokotype/PlusJakartaSans)) dan `font-data.json` Next.js, **Plus Jakarta Sans** adalah variable font (`wght` **`200–800`**), berlisensi SIL OFL v1.1, dan **tidak memiliki bobot `900` (Black)**.
- **Bug Konfigurasi Aktual:**
  1. [`src/app/layout.tsx:17`](../../src/app/layout.tsx#L15-L20) secara eksplisit mengoper `weight: ["500", "600", "700", "800"]`. Akibatnya, hasil build (`out/_next/static/chunks/278gnzuqaodet.css`) mencetak **16 blok `@font-face` terpisah** (4 bobot × 4 subset) yang tetap menunjuk ke file variable `d8aeca813a9ab546-s.p.18rizl4rsrl42.woff2` (`27.272 bytes`), namun **tidak mendeklarasikan bobot `400`**. Paragraf normal (`p`, `small`, deskripsi) akhirnya dipaksa naik ke bobot `500` (Medium).
  2. Di [`src/app/globals.css`](../../src/app/globals.css), deklarasi **`font-weight: 900` dipakai di 18 baris** (`L407`, `L591`, `L641`, `L701`, `L884`, `L899`, `L913`, `L947`, `L1024`, `L1067`, `L1082`, `L1100`, `L1195`, `L1262`, `L1378`, `L1452`, `L1543`, `L1589`). Mayoritas elemen tersebut (tombol ekspor, grid rasio, tombol dialog, label watermark, tombol batch, overlay gaming) memakai `--font-sans` (`Plus Jakarta Sans` maks `800`). Tanpa `font-synthesis: none` ([MDN `font-synthesis`](https://developer.mozilla.org/en-US/docs/Web/CSS/font-synthesis)), browser dapat menerapkan *faux bold* (penebalan buatan) atau memetakan inkonsisten antar mesin render.

### 3. Pemakaian Generik `font-family: monospace` & Kebocoran ke Tombol Aksi
- Sebanyak **8 selektor** di [`src/app/globals.css`](../../src/app/globals.css) masih memakai generik OS `font-family: monospace`:
  - `.stage-header` ([`L451`](../../src/app/globals.css#L451)) — **masalah turunan:** `.stage-action-button` di dalamnya memakai `font-family: inherit` ([`L478`](../../src/app/globals.css#L478)), sehingga tombol `Ganti video` dan `Reset` ikut terender memakai font `monospace` OS!
  - `.stage-meta strong` ([`L664`](../../src/app/globals.css#L664))
  - `.time-range-row .time-segment-input input` ([`L883`](../../src/app/globals.css#L883)) dan `.time-segment-input span` ([`L898`](../../src/app/globals.css#L898))
  - `.time-total strong` ([`L952`](../../src/app/globals.css#L952))
  - `.video-controller` ([`L1066`](../../src/app/globals.css#L1066)) — termasuk tombol `Play`/`Pause` di baris `1081` (`font: inherit`)
  - `.progress-summary strong` ([`L1232`](../../src/app/globals.css#L1232))
  - `.keyboard-hint-row kbd` ([`L1587`](../../src/app/globals.css#L1587))
- Di Windows, generik `monospace` secara default jatuh ke **Courier New** (slab-serif tipis era 1990-an) yang sangat kontras dan merusak kesan studio kreatif modern.

### 4. Ketiadaan `font-variant-numeric: tabular-nums`
- Pencarian di seluruh `src/` mengonfirmasi **0 kemunculan** `tabular-nums` atau `font-variant-numeric`.
- Menurut spesifikasi [W3C CSS Fonts Module / MDN `font-variant-numeric`](https://developer.mozilla.org/en-US/docs/Web/CSS/font-variant-numeric), `tabular-nums` mengaktifkan fitur OpenType `tnum` agar setiap digit (`0`–`9`) memiliki lebar seragam.
- **Dampak langsung di KangClipper:**
  - Label slider `Opacity: 75%` dan `Ukuran: 18%` di [`src/components/watermark-settings.tsx`](../../src/components/watermark-settings.tsx#L89-L102) dirender dalam `Plus Jakarta Sans` (yang sebenarnya **sudah memiliki fitur OpenType `tnum`** menurut [`tokotype/PlusJakartaSans`](https://github.com/tokotype/PlusJakartaSans)), tetapi tidak diaktifkan sehingga teks angka bergeser horizontal saat slider digeser.
  - Timecode `.video-controller` (`00:00`), input `MM:SS`, `.time-total strong`, dan `.progress-summary strong` sebaiknya menggabungkan font monospace modern **dan** `font-variant-numeric: tabular-nums` agar stabil pada setiap frame pemutaran (`onTimeUpdate`).

### 5. Performa Aset Font & Redundansi CSP
- **Beban aktual (terverifikasi dari `out/_next/static/media/`):**
  - Preloaded `latin` subset **Handjet**: `7.636 bytes` (`~7,5 KB`, `d070028db7721da9-s.p.22ydqvhh64lzz.woff2`).
  - Preloaded `latin` subset **Plus Jakarta Sans**: `27.272 bytes` (`~26,6 KB`, `d8aeca813a9ab546-s.p.18rizl4rsrl42.woff2`).
  - Total payload font awal yang diunduh browser pengguna hanya **`34,1 KB`** (sangat ringan, 100% *self-hosted* pada build time oleh `next/font/google`, tanpa request ke server Google; lihat [Next.js Font Optimization Docs](https://nextjs.org/docs/app/getting-started/fonts)).
- **Redundansi CSP:** [`public/_headers`](../../public/_headers#L7) masih menyertakan `https://fonts.gstatic.com` di `font-src` dan `https://fonts.googleapis.com` di `style-src`, padahal `next/font/google` dengan `output: "export"` mengemas seluruh `.woff2` ke `out/_next/static/media/` tanpa pernah menghubungi origin eksternal tersebut.

---

## 1.3 Perbandingan & Rekomendasi Font Selaras Tema `Illustrative Creator Studio`

Seluruh spesifikasi teknis di bawah diverifikasi langsung dari repositori GitHub resmi masing-masing foundry serta `node_modules/next/dist/compiled/@next/font/dist/google/font-data.json` milik Next.js `16.5.0`.

### Matriks Kandidat Font Display / Heading

| Kandidat Font | Foundry & Sumber Primer | Lisensi | Variable Axes (`next/font/google`) | OpenType & Karakter | Keselarasan Tema `Illustrative Creator Studio` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`Bricolage Grotesque`** *(Rekomendasi Utama)* | Mathieu Triay / Atelier Anchor ([`github.com/ateliertriay/bricolage`](https://github.com/ateliertriay/bricolage)) | SIL OFL 1.1 | `opsz` (12–96), `wdth` (75–100), `wght` (200–800) | Mendukung `tnum`, *ink traps* adaptif via `opsz`, `latin` + `latin-ext` | **Sangat tinggi.** Ekspresif, hangat, berkarakter *quirky-creative* (terinspirasi Antique Olive & grotesque klasik) untuk hero `h1`, sekaligus tetap tajam & sangat terbaca di `h2` kecil (`1.2rem`) berkat sumbu `opsz`. |
| **`Fredoka`** *(Alternatif Playful-Rounded)* | Milena Brandão / Ben Nathan ([`github.com/hafontia/Fredoka-font`](https://github.com/hafontia/Fredoka-font)) | SIL OFL 1.1 | `wdth` (75–125), `wght` (300–700) | `latin` + `latin-ext` | **Tinggi untuk nuansa ramah/bulat.** Sangat cocok dengan `border-radius: 32px` dan maskot [`logo.svg`](../../public/logo.svg), namun bobot maks `700` dan terkesan lebih *playful/soft* (perlu jaga agar tidak terlalu kekanak-kanakan sesuai larangan [`docs/DESIGN.md:246`](../../docs/DESIGN.md#L246)). |
| **`Space Grotesk`** *(Alternatif Tech-Creator)* | Florian Karsten ([`github.com/floriankarsten/space-grotesk`](https://github.com/floriankarsten/space-grotesk)) | SIL OFL 1.1 | `wght` (300–700) | Mendukung `tnum`, `onum`, *stylistic sets*, `latin` + `latin-ext` | **Tinggi untuk nuansa editor/gaming.** Geometris tegas dengan sentuhan teknis, serasi dengan Gaming Layout dan tombol rasio, tetapi kurang "hangat/ilustratif" dibanding `Bricolage Grotesque`. |
| **`Handjet`** *(Kondisi Saat Ini)* | David Březina / Rosetta Type ([`github.com/rosettatype/handjet`](https://github.com/rosettatype/handjet)) | SIL OFL 1.1 | `ELGR` (1–2), `ELSH` (0–16), `wght` (100–900) | Pixel/element modular, `size-adjust: 74.33%` | **Rendah–Sedang.** Unik sebagai aksen hero/badge retro, tetapi kurang terbaca di `h2` kecil panel kontrol dan kontras gaya dengan UI rounded soft 2.5D. |

### Matriks Kandidat Font UI / Body

| Kandidat Font | Foundry & Sumber Primer | Lisensi | Variable Axes (`next/font/google`) | OpenType `tnum` | Evaluasi |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`Plus Jakarta Sans`** *(Pertahankan, ubah ke Variable Mode)* | Gumpita Rahayu / Tokotype ([`github.com/tokotype/PlusJakartaSans`](https://github.com/tokotype/PlusJakartaSans)) | SIL OFL 1.1 | `wght` (200–800), normal + italic | **Ya (`tnum` / `.tf`)** + *stylistic sets* | **Terbaik.** Geometris ramah, sangat tajam di UI kontrol & tombol, mendukung Bahasa Indonesia/Inggris sempurna, bahkan karya foundry Indonesia (relevan dengan identitas lokal KangClipper). Cukup hapus `weight` statis agar mode variable `200–800` aktif dan normalisasi `font-weight: 900 -> 800`. |

### Matriks Kandidat Font Monospace (Timecode, Durasi, Progress `%`, `<kbd>`)

| Kandidat Font | Foundry & Sumber Primer | Lisensi | Variable / Weight (`next/font/google`) | Keunggulan untuk Editor Video |
| :--- | :--- | :--- | :--- | :--- |
| **`JetBrains Mono`** *(Rekomendasi Utama)* | JetBrains ([`github.com/JetBrains/JetBrainsMono`](https://github.com/JetBrains/JetBrainsMono)) | SIL OFL 1.1 | **Variable `wght` (100–800)** | x-height besar, bentuk `0` (dotted/slashed) jelas dibedakan dari `O`, titik dua `:` sejajar rapi pada timecode `MM:SS`, sangat modern & terbaca di ukuran `0.85rem–1.05rem`, 1 file variable saja. |
| **`Geist Mono`** *(Alternatif Ultra-Clean)* | Vercel ([`github.com/vercel/geist-font`](https://github.com/vercel/geist-font)) | SIL OFL 1.1 | **Variable `wght` (100–900)** | Mendukung bobot hingga `900`, sangat presisi untuk angka teknis dan `<kbd>`, bergaya *neo-grotesque* modern. |
| **`IBM Plex Mono`** *(Alternatif Editorial-Studio)* | IBM ([`github.com/IBM/plex`](https://github.com/IBM/plex)) | SIL OFL 1.1 | Statis (`100`–`700`, non-variable di Google Fonts) | Berkarakter hangat & humanis, namun tidak tersedia sebagai variable font di `next/font/google` sehingga butuh beberapa file statis (`500`, `700`). |

### Paket Rekomendasi Final

- **Paket A — Utama (Paling Selaras dengan `Illustrative Creator Studio`):**
  - **Display/Heading (`h1`, `h2`, `.floating-badge`, `.site-footer strong`):** `Bricolage Grotesque` (variable)
  - **UI/Body:** `Plus Jakarta Sans` (variable, tanpa array `weight`)
  - **Monospace/Timecode (`.time-segment-input`, `.time-total strong`, `.video-controller` timecode, `.progress-summary strong`, `.keyboard-hint-row kbd`, `.stage-filename`):** `JetBrains Mono` (variable)
- **Paket B — Minimal Churn (Jika Identitas Pixel `Handjet` Ingin Dipertahankan):**
  - Batasi `Handjet` **hanya** untuk `h1`, `.floating-badge`, dan brand wordmark (`.site-footer strong`) pada ukuran `>= 1.5rem`, pindahkan seluruh `h2` panel kontrol editor (`1.2rem–1.45rem`) ke `Plus Jakarta Sans` (`700/800`), dan tetap tambahkan `JetBrains Mono` + `tabular-nums`.

### Pola Integrasi Resmi untuk Stack KangClipper (Next.js `16.5.0` Static Export)

Mengacu pada [Next.js `next/font/google` Documentation](https://nextjs.org/docs/app/getting-started/fonts) dan [Static Exports Guide](https://nextjs.org/docs/app/guides/static-exports):

1. **Konfigurasi `src/app/layout.tsx` (seluruhnya variable font, tanpa properti `weight` agar 1 file `.woff2` per subset `latin`):**
   ```tsx
   import { Bricolage_Grotesque, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";

   const bricolageGrotesque = Bricolage_Grotesque({
     subsets: ["latin"],
     variable: "--font-display",
     display: "swap",
   });

   const plusJakartaSans = Plus_Jakarta_Sans({
     subsets: ["latin"],
     variable: "--font-sans",
     display: "swap",
   });

   const jetbrainsMono = JetBrains_Mono({
     subsets: ["latin"],
     variable: "--font-mono",
     display: "swap",
   });
   ```
   Lalu pasang ketiga variabel pada `<body>`:
   `className={`${plusJakartaSans.variable} ${bricolageGrotesque.variable} ${jetbrainsMono.variable}`}`.

2. **Pembaruan Token & Tipografi di `src/app/globals.css`:**
   - Tambahkan `font-synthesis: none;` pada `body` untuk mencegah *faux bold/italic* lintas browser.
   - Ganti semua `font-weight: 900` pada elemen `--font-sans` menjadi `700` atau `800` (batas valid Plus Jakarta Sans & Bricolage Grotesque).
   - Ganti 8 deklarasi `font-family: monospace` dengan `font-family: var(--font-mono), ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-variant-numeric: tabular-nums;`.
   - Pisahkan `font-family` tombol `.stage-action-button` ([`globals.css:478`](../../src/app/globals.css#L478)) dan tombol `.video-controller button` ([`globals.css:1081`](../../src/app/globals.css#L1081)) agar memakai `var(--font-sans)` (bukan mewarisi `monospace`).
   - Tambahkan `font-variant-numeric: tabular-nums;` pada `.watermark-opacity span`, `.ratio-grid button`, `.time-segment-input`, `.time-total strong`, `.video-controller`, dan `.progress-summary strong`.
3. **Pembersihan CSP [`public/_headers`](../../public/_headers#L7):** Hapus `https://fonts.gstatic.com` dan `https://fonts.googleapis.com` karena `next/font/google` sudah men-self-host seluruh `.woff2` saat `next build` (perlu akses internet hanya pada saat build/CI, bukan saat runtime pengguna).

---

# TOPIK 2: Audit & Analisis Kelayakan Fitur "Salin & Tempel (Copy-Paste) -> Video Otomatis Terunduh & Bisa Diproses"

## 2.1 Audit Arsitektur Aktual KangClipper

Berdasarkan pemeriksaan kode sumber dan dokumen keputusan proyek:

| Dimensi | Kondisi Aktual Terverifikasi | Bukti Sumber Primer di Repo |
| :--- | :--- | :--- |
| **Arsitektur & Deployment** | **100% Frontend-only / Static Export** (`output: "export"`), dipublikasikan dari folder `out` ke **Netlify** tanpa Netlify Functions (`available_functions: []`). | [`next.config.ts:3-4`](../../next.config.ts#L3-L4), [`netlify.toml:1-3`](../../netlify.toml#L1-L3), [`docs/DEPLOY_NETLIFY.md:11-18,44`](../../docs/DEPLOY_NETLIFY.md#L11-L18) |
| **Server Lokal (`server.js`)** | Hanya server dev lokal (`npm run dev` -> `node server.js`, bind `localhost:3000`); tidak ada API route, database, storage, ataupun worker server. | [`server.js:1-43`](../../server.js#L1-L43), [`package.json:8`](../../package.json#L8) |
| **Mesin Pemrosesan Video** | `@ffmpeg/ffmpeg` `0.12.15` + `@ffmpeg/core` `0.12.10` (**build single-thread** di `public/ffmpeg/ffmpeg-core.{js,wasm}` ~32 MB, di-sync oleh `scripts/sync-ffmpeg.mjs`). Sengaja **tidak** memasang COOP/COEP global agar video Direct URL cross-origin tidak diblokir COEP. | [`src/lib/video/ffmpeg-client.ts:57-85`](../../src/lib/video/ffmpeg-client.ts#L57-L85), [`scripts/sync-ffmpeg.mjs:4-8`](../../scripts/sync-ffmpeg.mjs#L4-L8), [`server.js:24`](../../server.js#L24) |
| **Alur Input Video Saat Ini** | (1) Upload file lokal via `<input type="file">` / `DropZone` drag-and-drop ([`src/components/drop-zone.tsx`](../../src/components/drop-zone.tsx)); (2) Direct URL via modal `SourceDialog` ([`src/components/source-dialog.tsx:64-77`](../../src/components/source-dialog.tsx#L64-L77)). | [`src/app/page.tsx:217-315`](../../src/app/page.tsx#L217-L315) |
| **Cara Direct URL Diunduh** | Saat submit Direct URL, video hanya dipreview via `<video crossOrigin="anonymous" src={url}>` ([`src/components/video-preview.tsx:288`](../../src/components/video-preview.tsx#L288)). Pengunduhan penuh ke memori browser baru dilakukan saat tombol *Proses klip* diklik melalui `fetchDirectVideoFile()` menggunakan `fetch(url, { mode: "cors" })`, timeout `60.000 ms`, batas `500 MB`, dan syarat `content-type: video/*`. | [`src/lib/video/video-url.ts:1-68`](../../src/lib/video/video-url.ts#L1-L68), [`src/stores/processing-store.ts:168,239`](../../src/stores/processing-store.ts#L168) |
| **Penolakan Platform Pihak Ketiga** | `validateDirectVideoUrl()` secara eksplisit menolak host `youtube.com`, `youtu.be`, `tiktok.com`, dan `vm.tiktok.com`. Platform lain (Instagram, X, Facebook) belum ada di daftar penolakan tetapi tetap gagal karena mengembalikan `text/html` atau diblokir CORS. | [`src/lib/video/video-validation.ts:9-14,113-124`](../../src/lib/video/video-validation.ts#L9-L14) |
| **Dukungan Clipboard / Paste** | **Belum ada** satu pun listener `paste` ataupun pemanggilan `navigator.clipboard` di seluruh `src/`. | Pencarian `clipboard\|paste` pada `src/**` (0 hasil) |

> **Catatan Konflik Keputusan Arsitektur:**
> *Menambahkan backend pengunduh video platform pihak ketiga **bertentangan langsung** dengan keputusan permanen di [`docs/DECISIONS.md`](../../docs/DECISIONS.md) — yakni **`DEC-001`** (MVP Browser-Only), **`DEC-002`** (Next.js Deploy-Only), **`DEC-005`** (YouTube/TikTok Tidak Didukung), **`DEC-006`** (Tidak Ada Backend/Database/Server Processing), dan **`DEC-016`** (Deploy-Only & Local Processing Permanen) — serta [`docs/TRD.md:4,29-32,224-233`](../../docs/TRD.md#L27-L33). Membuka opsi tersebut memerlukan revisi eksplisit (ADR baru) yang mencabut keputusan-keputusan tersebut.*

---

## 2.2 Analisis Aspek UX Copy-Paste di Browser (Sumber Primer W3C & MDN)

Mengacu pada spesifikasi [W3C Clipboard API and Events](https://w3c.github.io/clipboard-apis/) serta [MDN `Element: paste` event](https://developer.mozilla.org/en-US/docs/Web/API/Element/paste_event) dan [MDN `Clipboard.readText()`](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/readText):

| Aspek | Global `window` `paste` Event (`event.clipboardData`) | Async API `navigator.clipboard.readText()` |
| :--- | :--- | :--- |
| **Pemicu** | Aksi tempel langsung oleh pengguna (`Ctrl+V` / `Cmd+V`, menu klik kanan *Paste*, menu Edit browser). | Dipanggil secara programatik dari JavaScript (mis. handler `onClick` tombol *"Tempel URL"*). |
| **Izin Browser (*Permission Prompt*)** | **Tidak perlu prompt izin.** Tindakan paste eksplisit pengguna menjadi bukti niat langsung (*user-initiated gesture*). | **Wajib izin eksplisit (`clipboard-read`)** dan/atau *paste confirmation bubble* (khususnya Safari/Firefox). Di Chrome, menolak ~3 kali menyebabkan penolakan otomatis. |
| **Syarat Keamanan & Aktivasi** | Bekerja lintas browser modern, sinkron saat event terjadi. Tidak perlu fokus ke `<input>` jika dipasang pada `window`/`document`. | Wajib **Secure Context** (HTTPS atau `localhost`), tab aktif/fokus, **transient user activation** (harus di dalam klik/keypress pengguna — tidak bisa dipanggil otomatis saat *page load*), dan dapat dibatasi header `Permissions-Policy: clipboard-read`. |
| **Data yang Dapat Dibaca** | Teks (`clipboardData.getData("text/plain")`) **sekaligus file biner** (`clipboardData.files` / `clipboardData.items`, misalnya file `.mp4` yang disalin dari File Explorer/Finder!). | Hanya teks (`readText()`); untuk biner perlu `clipboard.read()` yang hanya mendukung tipe MIME terbatas (umumnya gambar/teks/HTML, bukan `video/mp4`). |
| **Kompatibilitas Lintas Browser** | Sangat konsisten di Chrome, Edge, Firefox, Safari desktop. (Di mobile, keyboard virtual tidak memiliki `Ctrl+V` global sehingga tetap butuh input/tombol). | Didukung luas, tetapi perilaku prompt izin sangat berbeda antara Chromium (permission dialog persisten), Safari (tombol popup *Paste* setiap kali), dan Firefox (popup *Paste* kontekstual). |

### Desain Alur UX Copy-Paste Paling Mulus untuk KangClipper

1. **Desktop (Zero-Click, Zero-Prompt):** Pasang `window.addEventListener("paste", handler)` di level editor (dengan guard fokus yang sama seperti [`src/hooks/use-keyboard-shortcuts.ts:15-34`](../../src/hooks/use-keyboard-shortcuts.ts#L15-L34) agar tidak membajak paste saat pengguna sedang mengetik di `<input>`, `<textarea>`, atau saat dialog terbuka — kecuali `SourceDialog` sendiri).
   - Jika `event.clipboardData.files` berisi file video -> langsung teruskan ke `handleFileSelect(file)`!
   - Jika `event.clipboardData.getData("text/plain")` berupa URL valid (`http://` atau `https://`) -> langsung panggil `event.preventDefault()`, validasi URL, dan muat/unduh otomatis ke preview tanpa pengguna perlu membuka modal `SourceDialog`.
   - Tambahkan petunjuk singkat di empty state stage (`"Upload, tarik file, atau tekan Ctrl+V untuk tempel link video"`) dan di `KeyboardHintsModal`.
2. **Mobile & Pengguna Mouse (1-Click Button):** Sediakan tombol **"Tempel URL"** (*Paste URL*) di empty state / `SourceDialog` yang memanggil `navigator.clipboard.readText()` di dalam handler `onClick` (memenuhi *transient user activation*). Jika browser menolak izin atau `navigator.clipboard` tidak tersedia, tampilkan fallback langsung berupa fokus otomatis ke kotak `<input type="url">` agar pengguna bisa *long-press -> Paste*.

---

## 2.3 Analisis Teknis Pengunduhan Video Otomatis

### Kasus A: Direct Video URL (`.mp4`, `.webm`, `.mov`, URL Media Milik Pengguna / CDN)

Mengacu pada [WHATWG Fetch Standard — CORS Protocol](https://fetch.spec.whatwg.org/#http-cors-protocol) dan [MDN CORS Settings Attributes & Tainted Canvas](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin):

1. **Direct URL dengan Header CORS (`Access-Control-Allow-Origin: *` atau `https://kangclipper.my.id`):**
   - **Sepenuhnya BISA otomatis diunduh dan diproses 100% di browser.**
   - Saat pengguna menekan `Ctrl+V`, KangClipper bisa langsung memvalidasi URL, melakukan `HEAD` atau langsung `fetch(url, { mode: "cors" })` dengan pembacaan `response.body.getReader()` (streaming progress unduhan real-time, bukan sekadar menunggu `response.blob()` tanpa progress seperti di [`src/lib/video/video-url.ts:43`](../../src/lib/video/video-url.ts#L43)), mengonversi hasilnya ke `File` + `URL.createObjectURL(blob)`, dan memuatnya ke `<video>` sekaligus siap diproses FFmpeg WASM tanpa unduh ganda!
   - Keuntungan tambahan: karena `<video>` memutar `blob:` lokal hasil unduhan tersebut, pemutaran/scrubbing menjadi instan dan pengambilan thumbnail `<canvas>` ([`processing-store.ts:353-382`](../../src/stores/processing-store.ts#L353-L382)) dijamin tidak terkena *tainted canvas*.
2. **Direct URL Tanpa Header CORS:**
   - Elemen `<video src="...">` **tanpa** atribut `crossOrigin` memang masih bisa *memutar* video secara visual di browser, tetapi **tidak bisa diekstrak byte-nya** oleh JavaScript/FFmpeg WASM maupun dibaca pikselnya lewat `canvas.toBlob()` (melempar `SecurityError` karena *tainted canvas*).
   - `fetch(url, { mode: "cors" })` akan digagalkan oleh browser dengan `TypeError` (network error) saat *CORS check* gagal.
   - `fetch(url, { mode: "no-cors" })` menghasilkan **opaque response** (`type: "opaque"`, status `0`, headers kosong, body `null` menurut WHATWG Fetch Standard) sehingga byte video tetap tidak dapat diakses untuk ditulis ke virtual filesystem FFmpeg WASM (`ffmpeg.writeFile`).
   - **Implikasi:** Tanpa server proxy, Direct URL non-CORS **tidak dapat diproses** oleh browser-only FFmpeg WASM — pesan error harus memberi tahu pengguna secara jelas (seperti yang sudah diterapkan di [`src/lib/video/video-url.ts:19-21`](../../src/lib/video/video-url.ts#L19-L21)).

### Kasus B: URL Platform Video Pihak Ketiga (YouTube, TikTok, Instagram, X, dll.)

#### Mengapa Pendekatan Browser-Only Pasti Gagal
1. **Bukan URL File Media:** URL seperti `https://www.youtube.com/watch?v=...` atau `https://www.tiktok.com/@.../video/...` mengembalikan dokumen `text/html` (halaman web aplikasi), bukan stream `.mp4`.
2. **Blokir CORS Menyeluruh:** Origin platform tersebut tidak mengirim `Access-Control-Allow-Origin` ke situs pihak ketiga, sehingga `fetch()` dari browser diblokir mutlak oleh *Same-Origin Policy* / WHATWG Fetch CORS protocol.
3. **Obfuskasi & Enkripsi URL Stream:** Platform seperti YouTube mengacak parameter URL media melalui skrip sisi klien (*signature cipher*, `n-challenge` / *encrypted JavaScript* `EJS`), mengikat URL media ke alamat IP dan token sesi tertentu, serta menerapkan **PO Token (Proof of Origin)** ([`yt-dlp/yt-dlp` Wiki: PO-Token-Guide](https://github.com/yt-dlp/yt-dlp/wiki/PO-Token-Guide)).
4. **Adaptive Bitrate Streaming (DASH / HLS):** Resolusi 1080p ke atas di YouTube dan banyak platform lain dikirim sebagai track **video-only** dan **audio-only** terpisah dalam manifest DASH (`.mpd`) atau HLS (`.m3u8`), yang harus diunduh per segmen lalu digabung (*muxing*) oleh FFmpeg sebelum menjadi berkas `.mp4` utuh.

#### Mekanisme Server-Side Extractor & Tantangan Operasional Nyata

Jika ekstraksi dipindahkan ke backend (misalnya menggunakan [`yt-dlp/yt-dlp`](https://github.com/yt-dlp/yt-dlp) + `ffmpeg`), arsitektur dan hambatannya menurut dokumentasi resmi adalah:

1. **Pipeline Teknis Server-Side:**
   - Client mengirim URL -> API backend memvalidasi URL & rate-limit -> worker menjalankan `yt-dlp` (+ JS runtime seperti Node/Deno/Bun untuk memecahkan `EJS`/`n-challenge` + PO Token provider) untuk mengekstrak metadata/stream -> mengunduh dan me-mux track DASH/HLS via `ffmpeg` ke penyimpanan sementara (disk lokal atau object storage dengan TTL auto-delete) atau men-stream hasil ke browser melalui endpoint HTTPS dengan header CORS `Access-Control-Allow-Origin` milik KangClipper.
2. **Keterbatasan Runtime Serverless/Edge vs VPS/Container (Sumber Primer Resmi):**

| Target Runtime | Batasan Teknis Resmi (Sumber Primer) | Kelayakan untuk Ekstraktor Video (`yt-dlp` + FFmpeg) |
| :--- | :--- | :--- |
| **Netlify Static + Functions** *(Stack KangClipper saat ini)* | Payload buffered maks **6 MB** (response streaming maks **20 MB**), timeout sinkron maks **60 detik**; Background Function maks **256 KB** payload & **tidak mendukung streaming** ([Netlify Functions Limits](https://docs.netlify.com/functions/overview/)). | **Tidak layak.** Video berdurasi beberapa menit mudah melampaui 20 MB; tidak cocok untuk binary `yt-dlp` + `ffmpeg` + disk sementara. |
| **Cloudflare Workers** | Berjalan di **V8 isolates** tanpa OS/filesystem/subprocess (`child_process` / `subprocess` tidak ada), tidak bisa menjalankan binary native Python/`yt-dlp`/`ffmpeg`, batas RAM **128 MB** per isolate ([Cloudflare Workers Limits](https://developers.cloudflare.com/workers/platform/limits/)). | **Tidak bisa** di Worker biasa (hanya bisa sebagai proxy/router menuju layanan container seperti Cloudflare Containers/VPS). |
| **Vercel Functions** | Batas request body **4.5 MB** (beta 20 MiB), timeout `maxDuration` tergantung paket, ephemeral filesystem terbatas, streaming tidak mengatasi kebutuhan binary `yt-dlp` + `ffmpeg` berdurasi panjang ([Vercel Functions Limits](https://vercel.com/docs/functions/limitations)). | **Sangat terbatas / tidak disarankan** untuk ekstraksi & muxing video skala nyata. |
| **VPS / Docker Container Khusus** *(mis. Fly.io, Railway, DigitalOcean, VPS lokal)* | Akses penuh OS Linux, Python + `yt-dlp` + `ffmpeg` + Node/Deno runtime, disk sementara SSD, streaming HTTP tak dibatasi 20 MB, bisa kontrol antrean/concurrency. | **Satu-satunya runtime yang layak secara teknis** untuk ekstraksi server-side. |

3. **Tantangan Operasional & Maintenance dari Dokumentasi Resmi `yt-dlp`:**
   - **Blokir IP Datacenter & Bot Check:** YouTube secara agresif mengembalikan galat **`"Sign in to confirm you're not a bot"`** untuk hampir semua rentang IP cloud/VPS (AWS, GCP, DigitalOcean, Hetzner, dll.) ([`yt-dlp/yt-dlp` Wiki / FAQ](https://github.com/yt-dlp/yt-dlp/wiki/FAQ)).
   - **Ketergantungan PO Token & Cookies:** Melewati blokir tersebut sering memerlukan **PO Token** (ekstensi/provider eksternal untuk membuktikan keaslian klien) atau **cookies akun pengguna sungguhan** ([`yt-dlp` PO-Token-Guide](https://github.com/yt-dlp/yt-dlp/wiki/PO-Token-Guide)). Menggunakan cookies satu akun bersama di server publik sangat berisiko menyebabkan **penangguhan/ban akun permanen**.
   - **Pemeliharaan Berkelanjutan (Cat-and-Mouse):** Platform mengubah struktur API/signature/anti-bot secara berkala sehingga `yt-dlp` harus terus diperbarui; kegagalan mendadak di produksi hampir pasti terjadi.
   - **Biaya Egress & Risiko Penyalahgunaan (SSRF/Abuse):** Mengunduh dan meneruskan video HD (50–500 MB per klip) untuk pengguna publik tanpa login akan cepat membakar kuota bandwidth server, memicu risiko **SSRF** (*Server-Side Request Forgery*) jika validasi IP privat/metadata cloud tidak ketat, serta rentan disalahgunakan oleh bot eksternal.

---

## 2.4 Analisis Kepatuhan & Terms of Service (Sumber Primer Resmi Platform)

Pemeriksaan langsung terhadap klausul resmi empat platform video utama:

| Platform | Sumber Primer | Ringkasan Klausul Relevan |
| :--- | :--- | :--- |
| **YouTube** | [YouTube Terms of Service — *Permissions and Restrictions*](https://www.youtube.com/static?template=terms) | Melarang pengguna untuk *(1)* **mengunduh, menyalin, atau mengakses** konten kecuali secara eksplisit diizinkan oleh layanan (tombol *Download* resmi YouTube), dengan izin tertulis, atau diizinkan hukum; *(2)* **mengakali (*circumvent*)** atau menonaktifkan fitur keamanan/pembatasan penyalinan konten; dan *(3)* mengakses layanan melalui **cara otomatis (*automated means* seperti robot/scraper)** tanpa izin tertulis. |
| **TikTok** | [TikTok Terms of Service](https://www.tiktok.com/legal/page/row/terms-of-service/en) | Melarang penggunaan **skrip otomatis (*automated scripts*)**, perangkat lunak, atau sistem untuk mengumpulkan informasi, mengakali langkah keamanan, atau berinteraksi dengan platform tanpa otorisasi eksplisit. |
| **Instagram (Meta)** | [Instagram Terms of Use](https://help.instagram.com/581066165581870) | Melarang akses atau pengumpulan informasi/media menggunakan **cara otomatis (*automated means*)** tanpa izin tertulis; akses terprogram resmi hanya melalui Meta Graph API sesuai kebijakan pengembang. |
| **X (Twitter)** | [X Terms of Service](https://x.com/en/tos) | Secara tegas menyatakan bahwa *"crawling or scraping the Services in any form, for any purpose without our prior written consent is expressly prohibited"*, disertai ketentuan sanksi/ganti rugi (*liquidated damages*) untuk ekstraksi otomatis masif. |

### Implikasi Praktis: Produk Web Publik vs Pemakaian Lokal / Self-Hosted

- **Untuk Produk Web Publik (`https://kangclipper.my.id` di Netlify):**
  - Menyediakan fitur *"tempel link YouTube/TikTok/IG/X -> otomatis terunduh oleh server KangClipper"* menempatkan operator situs pada risiko pelanggaran kontrak ToS platform, tuntutan *cease-and-desist* / pemblokiran domain/hosting (penyedia cloud & registrar umumnya memiliki *Acceptable Use Policy* terhadap pelanggaran hak cipta/DMCA), serta eksposur biaya server & penyalahgunaan tanpa login.
  - Oleh karena itu, keputusan [`DEC-005`](../../docs/DECISIONS.md#L73-L86) sudah sangat tepat secara hukum maupun bisnis untuk versi publik.
- **Untuk Pemakaian Lokal / Self-Hosted Pribadi (misalnya kreator memotong video miliknya sendiri di `localhost`):**
  - Pengguna yang mengunduh konten miliknya sendiri (atau konten berlisensi terbuka/memiliki hak izin) melalui perangkat lokalnya sendiri menggunakan IP residensial dan tool lokal (seperti `yt-dlp` lokal atau ekstensi pendamping opsional) tidak membebani infrastruktur publik KangClipper dan tetap menjaga arsitektur situs publik 100% static/browser-only.

---

## 2.5 Kesimpulan Tegas & Rekomendasi Arsitektur Bertahap

### Kesimpulan Tegas: Bisa atau Tidak?

| Skenario Copy-Paste | Status Kelayakan | Penjelasan Singkat |
| :--- | :---: | :--- |
| **1. Copy-Paste File Video Lokal** (`Ctrl+V` file dari Explorer/Finder) | **BISA PENUH (Browser-Only)** | Via global `paste` event (`event.clipboardData.files`), nol backend, nol prompt izin, langsung masuk preview & FFmpeg WASM. |
| **2. Copy-Paste Direct Video URL dengan CORS** (`.mp4`/`.webm` milik pengguna, S3/R2/CDN ber-CORS) | **BISA PENUH (Browser-Only)** | Via global `paste` event + tombol *Tempel URL* (`navigator.clipboard.readText()`), otomatis validasi, unduh streaming dengan progress bar ke memori browser, lalu siap dipotong FFmpeg WASM. |
| **3. Copy-Paste Direct Video URL Tanpa CORS** | **TIDAK BISA (Browser-Only)** | Diblokir oleh WHATWG Fetch CORS protocol; butuh server proxy yang berisiko SSRF & biaya bandwidth. |
| **4. Copy-Paste URL YouTube / TikTok / IG / X di Web Publik** | **TIDAK BISA (Browser-Only) & TIDAK DIREKOMENDASIKAN (Publik)** | Gagal di browser (HTML/CORS/DASH/HLS/PO Token); butuh backend VPS/Docker (`yt-dlp` + FFmpeg) yang melanggar `DEC-005`/`DEC-006`/`DEC-016`, rentan bot-block, mahal bandwidth, dan melanggar ToS platform. |
| **5. Copy-Paste URL Platform via Companion Lokal / Self-Hosted** | **BISA (Dengan Syarat Lokal/Self-Hosted)** | Hanya realistis sebagai alat pendamping lokal (`localhost` bridge/CLI) yang dijalankan sendiri oleh pengguna di mesinnya (IP residensial, nol beban server publik, tanggung jawab kepatuhan di pengguna). |

### Rekomendasi Arsitektur Bertahap untuk KangClipper

#### Tahap 1 — Langsung Terapkan Sekarang (100% Browser-Only, Patuh `DEC-001` s.d. `DEC-016`)
- **Global Paste Handler (`useClipboardPaste`):** Tangkap `window` `paste` event untuk:
  - File video (`clipboardData.files`) -> langsung panggil `handleFileSelect()`.
  - Teks URL (`clipboardData.getData("text/plain")`) -> validasi otomatis; jika Direct Video URL valid, langsung mulai **auto-download streaming dengan progress bar** (`fetch` + `ReadableStream` reader) menjadi `File` lokal di memori sehingga preview, thumbnail `<canvas>`, dan export FFmpeg WASM berjalan mulus tanpa unduh ulang.
- **Tombol "Tempel URL" (`navigator.clipboard.readText()`):** Tambahkan di empty state stage dan `SourceDialog` untuk pengguna mobile/mouse, lengkap dengan fallback fokus ke input URL jika izin ditolak.
- **Perluasan Deteksi Host Platform di [`src/lib/video/video-validation.ts`](../../src/lib/video/video-validation.ts#L9-L14):** Tambahkan deteksi ramah untuk `instagram.com`, `x.com`, `twitter.com`, `facebook.com`, `fb.watch`, dan `twitch.tv` agar pesan error langsung memberi tahu pengguna secara spesifik alih-alih gagal misterius sebagai error CORS/non-video.

#### Tahap 2 — Peningkatan UX Sumber Video Sah (Tetap Browser-Only, Nol Pelanggaran ToS)
- Integrasikan dukungan input yang sah dan ramah kreator tanpa scraping:
  - **File System Access / Share Target PWA** (di [`public/site.webmanifest`](../../public/site.webmanifest)) agar pengguna mobile bisa "Share" file video lokal langsung ke KangClipper.
  - Panduan 1 klik bagi kreator untuk memakai **Direct URL** dari penyimpanan miliknya sendiri (Cloudflare R2 / S3 / Google Cloud Storage ber-CORS) atau ekspor arsip video miliknya sendiri (mis. YouTube Studio Download untuk video milik kreator sendiri).

#### Tahap 3 — Opsi Opsional Lanjutan: Companion Bridge Lokal *atau* Layanan Backend Terpisah (Hanya Jika Keputusan Produk Berubah)
- **Opsi 3A (Disarankan jika fitur URL platform benar-benar diinginkan tanpa merusak web publik):** Buat paket **KangClipper Local Companion** (skrip/binary lokal opsional di `localhost:<port>` yang dijalankan pengguna sendiri di PC, mengikat hanya `127.0.0.1`, dengan token pairing eksplisit, menjalankan `yt-dlp` lokal milik pengguna lalu mengirim stream ke UI KangClipper). Web publik di Netlify tetap 100% static/deploy-only tanpa melanggar `DEC-006`/`DEC-016` dan bebas dari blokir IP datacenter.
- **Opsi 3B (Jika ingin backend publik penuh — wajib mencabut `DEC-005`, `DEC-006`, `DEC-016` via ADR baru):** Pisahkan layanan ekstraktor di **VPS/Docker container khusus** (bukan Netlify Functions/Cloudflare Workers), lengkapi dengan autentikasi/rate-limit, proteksi SSRF (blokir IP privat/link-local), penyimpanan sementara TTL pendek, monitoring `yt-dlp`/PO Token, serta kajian hukum ToS/DMCA sebelum publikasi umum.

---

## Daftar Sumber Primer

### Kode Sumber & Dokumentasi Internal KangClipper
- [`package.json`](../../package.json), [`next.config.ts`](../../next.config.ts), [`netlify.toml`](../../netlify.toml), [`server.js`](../../server.js)
- [`src/app/layout.tsx`](../../src/app/layout.tsx), [`src/app/globals.css`](../../src/app/globals.css), [`src/app/page.tsx`](../../src/app/page.tsx)
- [`src/components/video-preview.tsx`](../../src/components/video-preview.tsx), [`src/components/clip-controls.tsx`](../../src/components/clip-controls.tsx), [`src/components/source-dialog.tsx`](../../src/components/source-dialog.tsx), [`src/components/watermark-settings.tsx`](../../src/components/watermark-settings.tsx), [`src/components/output-settings.tsx`](../../src/components/output-settings.tsx), [`src/components/processing-status.tsx`](../../src/components/processing-status.tsx), [`src/components/gaming-layout-controls.tsx`](../../src/components/gaming-layout-controls.tsx), [`src/components/keyboard-hints-modal.tsx`](../../src/components/keyboard-hints-modal.tsx)
- [`src/hooks/use-keyboard-shortcuts.ts`](../../src/hooks/use-keyboard-shortcuts.ts), [`src/lib/video/video-url.ts`](../../src/lib/video/video-url.ts), [`src/lib/video/video-validation.ts`](../../src/lib/video/video-validation.ts), [`src/lib/video/ffmpeg-client.ts`](../../src/lib/video/ffmpeg-client.ts), [`src/lib/video/clip-video.ts`](../../src/lib/video/clip-video.ts), [`src/stores/processing-store.ts`](../../src/stores/processing-store.ts)
- [`public/_headers`](../../public/_headers), [`public/logo.svg`](../../public/logo.svg), [`scripts/sync-ffmpeg.mjs`](../../scripts/sync-ffmpeg.mjs)
- [`docs/DESIGN.md`](../../docs/DESIGN.md), [`docs/DECISIONS.md`](../../docs/DECISIONS.md), [`docs/TRD.md`](../../docs/TRD.md), [`docs/DEPLOY_NETLIFY.md`](../../docs/DEPLOY_NETLIFY.md), [`docs/ROADMAP.md`](../../docs/ROADMAP.md)
- Artefak lokal: `node_modules/next/dist/compiled/@next/font/dist/google/font-data.json`, `out/_next/static/media/*.woff2`, `out/_next/static/chunks/278gnzuqaodet.css`

### Spesifikasi, Foundry, Framework & Terms of Service Resmi
- Rosetta Type — Handjet Repository: <https://github.com/rosettatype/handjet>
- Tokotype — Plus Jakarta Sans Repository: <https://github.com/tokotype/PlusJakartaSans>
- Atelier Anchor / Mathieu Triay — Bricolage Grotesque Repository: <https://github.com/ateliertriay/bricolage>
- Hafontia — Fredoka Repository: <https://github.com/hafontia/Fredoka-font>
- Florian Karsten — Space Grotesk Repository: <https://github.com/floriankarsten/space-grotesk>
- JetBrains — JetBrains Mono Repository: <https://github.com/JetBrains/JetBrainsMono>
- Vercel — Geist Font Repository: <https://github.com/vercel/geist-font>
- IBM — IBM Plex Repository: <https://github.com/IBM/plex>
- Next.js Official Docs — Font Optimization & Static Exports: <https://nextjs.org/docs/app/getting-started/fonts> & <https://nextjs.org/docs/app/guides/static-exports>
- MDN Web Docs — `font-variant-numeric` & `font-synthesis`: <https://developer.mozilla.org/en-US/docs/Web/CSS/font-variant-numeric> & <https://developer.mozilla.org/en-US/docs/Web/CSS/font-synthesis>
- W3C Clipboard API and Events Specification: <https://w3c.github.io/clipboard-apis/>
- MDN Web Docs — `Element: paste` event & `Clipboard.readText()`: <https://developer.mozilla.org/en-US/docs/Web/API/Element/paste_event> & <https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/readText>
- WHATWG Fetch Standard (CORS Protocol & Opaque Responses): <https://fetch.spec.whatwg.org/#http-cors-protocol>
- MDN Web Docs — HTML `crossorigin` Attribute & CORS-enabled Canvas: <https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin>
- `yt-dlp` Official Repository, FAQ & PO-Token-Guide: <https://github.com/yt-dlp/yt-dlp>, <https://github.com/yt-dlp/yt-dlp/wiki/FAQ>, <https://github.com/yt-dlp/yt-dlp/wiki/PO-Token-Guide>
- Netlify Functions Limits: <https://docs.netlify.com/functions/overview/>
- Cloudflare Workers Platform Limits: <https://developers.cloudflare.com/workers/platform/limits/>
- Vercel Functions Limitations: <https://vercel.com/docs/functions/limitations>
- YouTube Terms of Service: <https://www.youtube.com/static?template=terms>
- TikTok Terms of Service: <https://www.tiktok.com/legal/page/row/terms-of-service/en>
- Instagram (Meta) Terms of Use: <https://help.instagram.com/581066165581870>
- X Terms of Service: <https://x.com/en/tos>
