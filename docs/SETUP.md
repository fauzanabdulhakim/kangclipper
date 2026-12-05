# Setup KangClipper

## Tujuan
Dokumen ini menjelaskan rencana setup project KangClipper dari nol. Dokumen ini belum menjalankan setup kode. Eksekusi setup harus mengikuti implementation plan terlebih dahulu.

## Stack Setup
- Framework: Next.js.
- Bahasa: TypeScript.
- UI runtime: React.
- Video processing: FFmpeg WASM.
- Processing: browser-only.
- Backend: tidak ada.
- Database: tidak ada.
- Auth: tidak ada.
- Processing: lokal di browser pengguna.

## Prasyarat
- Node.js versi LTS.
- Package manager yang disepakati sebelum setup, misalnya npm, pnpm, atau yarn.
- Browser modern untuk development dan test.

Package manager belum dikunci. Jangan membuat setup final sebelum package manager dikonfirmasi atau mengikuti default yang ada di project jika sudah tersedia.

## Command Setup Usulan
Jika project benar-benar kosong dan package manager memakai npm:

```bash
npx create-next-app@latest . --typescript --eslint --app --src-dir --import-alias "@/*"
```

Catatan:
- Command ini hanya usulan.
- Jangan jalankan tanpa implementation plan.
- Jangan overwrite file existing tanpa membaca dan memahami isinya.

## Dependency FFmpeg WASM
Dependency final dikonfirmasi saat implementasi. Kandidat:

```bash
npm install @ffmpeg/ffmpeg @ffmpeg/util
```

Catatan:
- Jangan install dependency sebelum ada implementation plan.
- Jangan ganti library video processing tanpa konfirmasi.

## Struktur Folder Target
Jika memakai `src/` dan App Router:

```text
src/
  app/
    page.tsx
    layout.tsx
    globals.css
  components/
    video-input.tsx
    video-preview.tsx
    clip-controls.tsx
    output-settings.tsx
    crop-preview.tsx
    crop-controls.tsx
    processing-status.tsx
    clip-result.tsx
  lib/
    video/
      ffmpeg-client.ts
      clip-video.ts
      output-rendering.ts
      crop-framing.ts
      video-validation.ts
      video-url.ts
  types/
    video.ts
```

## Script Yang Diharapkan
Script final mengikuti hasil setup Next.js. Target minimal:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  }
}
```

Jika versi Next.js terbaru memakai command lint berbeda, ikuti dokumentasi Next.js saat implementasi.

## Environment Variables
KangClipper tidak membutuhkan environment variables karena:
- Tidak ada backend.
- Tidak ada database.
- Tidak ada auth.
- Tidak ada API key.
- Tidak ada server aplikasi.

Jangan membuat `.env` untuk backend/API karena scope project deploy-only tanpa server aplikasi.

## Konfigurasi FFmpeg WASM
Hal yang perlu dicek saat implementasi:
- Cara load core FFmpeg WASM sesuai package version.
- Kompatibilitas dengan Next.js bundling.
- Kebutuhan header untuk WASM jika deploy.
- Lazy-load agar initial page tidak berat.
- Error handling jika asset WASM gagal dimuat.

## Setup Testing
Testing library belum dikunci. Minimal sebelum menambah testing library:
- Cek apakah project sudah punya test setup.
- Jika belum ada, minta konfirmasi sebelum menambah dependency test.
- Untuk perilaku penting, prioritaskan test validasi murni yang mudah diuji.

Target test awal:
- Validasi URL.
- Validasi file.
- Validasi rentang waktu clipping.
- Validasi aspect ratio output dan background mode.
- Validasi crop rectangle sesuai aspect ratio dan batas video.

## Setup Styling
Styling belum dikunci. Pilihan tergantung hasil `create-next-app` dan keputusan user.

Opsi minimal:
- CSS Modules atau global CSS sederhana.
- Tailwind hanya jika dikonfirmasi atau dipilih saat setup.

Jangan tambah UI library tanpa konfirmasi.

## Setup Deployment Deploy-Only
Hosting belum dikunci. Kandidat umum:
- Vercel untuk Next.js.
- Netlify jika konfigurasi Next.js dan WASM siap.
- Static export hanya jika fitur dan FFmpeg WASM kompatibel.

Deploy tidak dilakukan tanpa permintaan eksplisit. Deploy hanya menyajikan web app dan asset statis; tidak membuat backend, database, auth, queue, worker server, atau storage server.

## Langkah Setup Dari Nol
1. Buat implementation plan setup.
2. Konfirmasi package manager jika belum jelas.
3. Jalankan setup Next.js + TypeScript sesuai keputusan.
4. Verifikasi struktur file awal.
5. Install FFmpeg WASM hanya setelah disepakati.
6. Jalankan dev server.
7. Jalankan build/lint jika tersedia.
8. Buat verification plan setelah setup.

## Checklist Setup
- [ ] Implementation plan dibuat.
- [ ] Package manager dikonfirmasi.
- [ ] Next.js + TypeScript dibuat.
- [ ] App Router tersedia jika dipilih.
- [ ] Struktur folder dasar sesuai TRD.
- [ ] FFmpeg WASM dependency dikonfirmasi sebelum install.
- [ ] Tidak ada backend/database/auth/cloud storage/queue/worker server dibuat.
- [ ] Tidak ada `.env` dibuat tanpa kebutuhan.
- [ ] Verification plan dibuat setelah setup.

## Risiko Setup
- `create-next-app` dapat membuat pilihan default berbeda tergantung versi.
- FFmpeg WASM bisa butuh konfigurasi khusus untuk bundling/deploy.
- Package manager campur dapat membuat lockfile tidak konsisten.
- Menjalankan setup di folder tidak kosong bisa overwrite file jika tidak hati-hati.
