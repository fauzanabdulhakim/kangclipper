# Roadmap KangClipper

## Tujuan Roadmap
Roadmap ini memberi arah pengembangan KangClipper sebagai aplikasi web deploy-only dan browser-only. Roadmap bukan izin untuk langsung menambah fitur. Semua item lanjutan tetap harus berjalan di device/browser pengguna tanpa server aplikasi, backend processing, database, auth, cloud storage, queue, atau worker server.

## Keputusan Scope Permanen
- KangClipper hanya web app yang dideploy.
- Semua proses video berjalan lokal di browser/device pengguna.
- Tidak ada backend aplikasi.
- Tidak ada server-side video processing.
- Tidak ada database.
- Tidak ada auth/login.
- Tidak ada cloud storage.
- Tidak ada queue/worker server.
- Tidak ada downloader YouTube/TikTok.
- Direct URL hanya didukung jika browser pengguna bisa mengakses file video langsung.

## Fase 0: Dokumentasi Dan Fondasi
Status: Siap sebagai dokumen.

### Fokus
- PRD, TRD, SRD.
- Rules project.
- Sprint plan.
- Design dan user flow.
- Acceptance tests.
- Setup guide.
- Decisions.

### Output
- Dokumentasi cukup untuk mulai setup project dari nol dengan scope jelas.

## Fase 1: MVP Browser-Only
Status: Selesai sebagai MVP awal dan sudah diverifikasi otomatis.

### Fokus
- Next.js + TypeScript setup.
- UI satu halaman.
- Upload file lokal.
- Preview video.
- Start/end time.
- FFmpeg WASM trimming.
- Output ratio `16:9`, `1:1`, `3:4`, `4:3`, dan `9:16`.
- Crop framing dan preview crop sesuai output ratio.
- Background blur untuk `1:1`, `3:4`, dan `4:3`.
- Download hasil.
- Direct video URL terbatas.
- Error handling Bahasa Indonesia.

### Success Criteria
- User bisa upload file lokal, pilih rentang, proses, dan download klip.
- User bisa memilih output ratio dan background mode yang didukung.
- User bisa menentukan area crop dan melihat preview crop sebelum export.
- Direct URL yang valid bisa dipreview jika browser mengizinkan.
- YouTube/TikTok diberi pesan tidak didukung.
- Tidak ada backend, database, auth, cloud storage, atau server-side processing.

## Fase 2: Stabilitas MVP Lokal
Status: Selesai sebagai stabilitas awal MVP dan sudah diverifikasi otomatis.

### Fokus
- Perbaikan UX berdasarkan test manual dan otomatis.
- Batas ukuran/durasi video yang jelas.
- Optimasi loading FFmpeg WASM.
- Optimasi performa render background blur 2 layer.
- Perbaikan UX crop framing di mobile.
- Peningkatan error handling.
- Test otomatis untuk validasi input dan range.
- Dokumentasi troubleshooting.

### Yang Sudah Ditambahkan
- Ukuran file mengikuti kemampuan device pengguna.
- Batas durasi klip 120 detik.
- Batas direct URL.
- Error handling proses.
- Kontrol crop mobile.
- Indikator progress export.
- Penguncian kontrol saat export.
- Range berbasis metadata video.
- Panel troubleshooting MVP.
- Dokumentasi troubleshooting.
- Preload FFmpeg WASM.
- Optimasi background blur.

### Success Criteria
- Lebih sedikit kegagalan tanpa pesan jelas.
- Pengguna tahu batasan video sebelum proses.
- Alur utama lebih stabil di browser modern.

## Fase 3: Deploy Static/Web App
Status: Selesai untuk deploy awal Netlify static. GitHub push, static export, Netlify production deploy, dan dokumentasi deploy sudah dibuat.

### Fokus
- Menyiapkan deployment web app tanpa backend.
- Memastikan FFmpeg WASM asset bisa dimuat di hosting target.
- Memastikan header/static asset kompatibel dengan browser modern.
- Menjalankan build production.
- Menulis catatan deploy.

### Success Criteria
- Aplikasi bisa dibuka dari URL deploy.
- Upload, preview, crop, export, dan download tetap berjalan di browser pengguna.
- Tidak ada endpoint backend, database, auth, atau storage server yang dibuat.

## Fase 4: Optimasi Browser-Only Lanjutan
Status: Sebagian selesai untuk production browser-only.

### Kandidat Fitur
- Preset kualitas export browser-only. Status: selesai awal dengan preset `Standar` dan `Ringan`.
- Estimasi beban berdasarkan ukuran file, durasi, dan mode output. Status: selesai awal sebagai info non-blocking.
- Opsi export lebih ringan untuk perangkat low-end. Status: selesai awal dengan resolusi output lebih kecil dan CRF lebih tinggi.
- Pengaturan step crop kecil/besar. Status: selesai awal dengan opsi kecil, normal, dan besar.
- Manajemen Object URL dan cleanup yang lebih eksplisit. Status: selesai awal untuk cleanup file virtual FFmpeg dan progress listener.
- Benchmark manual browser modern. Status: selesai awal di Chromium lokal dengan file pengguna; butuh perluasan ke Edge/Firefox/mobile device nyata.

### Catatan
Semua optimasi harus tetap berjalan lokal di browser pengguna.

## Fase 5: Produktivitas Creator Lokal
Status: Sebagian kecil selesai untuk production browser-only; item besar tetap butuh konfirmasi.

### Kandidat Fitur
- Batch clipping terbatas di browser. Status: selesai awal dengan maksimal 5 range dari satu video, diproses berurutan.
- Template format sosial media yang hanya mengubah setting lokal. Status: selesai awal dengan template Shorts/Reels/TikTok, Feed Square, Landscape, dan Classic 4:3.
- Subtitle manual lokal. Status: selesai awal sebagai satu blok subtitle burned-in global per export.
- Preset durasi klip. Status: selesai awal dengan preset 15/30/60/120 detik.
- Export naming convention. Status: selesai awal dengan nama berisi sumber, ratio, range, dan kualitas.
- Thumbnail sederhana dari frame video lokal. Status: selesai awal dengan capture PNG dari frame video aktif.

### Non-Scope
- Auto highlight berbasis server.
- Subtitle otomatis berbasis server.
- Upload ke platform sosial.
- Cloud asset library.

## Fase 6: Gaming Layout Lokal
Status: Selesai awal untuk mode manual atas-bawah. Fitur lanjutan seperti auto-detect, resize region, PiP overlay, dan custom proporsi masih backlog.

### Fokus
- Mode khusus untuk konten gaming/streaming. Status: selesai awal.
- Pilih area gameplay manual. Status: selesai awal via tombol nudge.
- Pilih area facecam manual. Status: selesai awal via tombol nudge.
- Resize region manual. Status: selesai awal dengan tombol perbesar/perkecil region aktif.
- Drag multi-region di preview. Status: selesai awal dengan klik overlay gameplay/facecam untuk memilih region dan drag untuk menggeser.
- Drag resize handle. Status: selesai awal lewat delapan handle sisi/sudut region gameplay/facecam.
- Preview region gameplay dan facecam. Status: selesai awal sebagai overlay region.
- Layout gameplay atas, facecam bawah. Status: selesai awal dengan komposisi 70/30.
- Layout facecam atas, gameplay bawah. Status: selesai awal sebagai pilihan susunan.
- Layout facecam overlay/PiP. Status: selesai awal sebagai pilihan `Facecam overlay`.
- Preview komposisi final. Status: selesai awal dengan live crop per region berbasis elemen video CSS.
- Export multi-region untuk durasi pendek di browser. Status: selesai awal lewat FFmpeg `split/crop/scale/vstack/overlay` dan lulus E2E Chromium.

### Success Criteria
- User bisa memilih region gameplay dan facecam.
- User bisa memilih layout atas-bawah.
- Preview final sesuai layout yang dipilih.
- Export berhasil untuk video pendek pada browser modern tanpa backend.

### Risiko
- FFmpeg WASM makin berat karena crop dua region dan render multi-layer.
- Auto-detect facecam/gameplay tidak masuk scope lokal awal.
- Jika performa browser buruk, fitur harus dibatasi, bukan dipindah ke backend.

## Fitur Yang Dibatalkan Dari Roadmap
Fitur berikut dibatalkan karena bertentangan dengan keputusan deploy-only dan browser-local:
- Akun dan login.
- Database.
- Riwayat klip lintas sesi berbasis server.
- Backend processing.
- Queue/worker server.
- Storage sementara server.
- Progress backend.
- Cleanup file server.
- Subscription/billing/team workspace.
- Downloader YouTube/TikTok.

## Roadmap Prioritas
| Fase | Prioritas | Status |
| --- | --- | --- |
| Fase 0 | P0 | Dokumentasi siap |
| Fase 1 | P0 | MVP awal selesai |
| Fase 2 | P1 | Stabilitas awal selesai |
| Fase 3 | P1 | Deploy awal selesai |
| Fase 4 | P2 | Sebagian selesai production |
| Fase 5 | P3 | Sebagian kecil selesai production |
| Fase 6 | P3 | Gaming Layout lokal selesai awal |

## Guardrail Roadmap
- Roadmap bukan scope otomatis.
- KangClipper tetap deploy-only dan browser-only.
- Semua pemrosesan berjalan di device/browser pengguna.
- Jangan tambah server, backend, database, auth, cloud storage, queue, worker server, atau downloader platform.
- Jangan tambah fitur roadmap tanpa permintaan eksplisit.
- Jika ada ide baru, pastikan bisa berjalan lokal di browser.
- Semua perubahan harus mengikuti implementation plan dan verification plan.
