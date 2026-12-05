# PRD KangClipper

## Ringkasan Produk
KangClipper adalah aplikasi web untuk membantu content creator memotong video menjadi klip pendek secara cepat dari browser, lalu mengunduh hasilnya.

## Latar Belakang Masalah
Content creator sering perlu membuat potongan video pendek dari materi panjang untuk kebutuhan publikasi, eksperimen konten, atau arsip. Workflow umum biasanya butuh software editing berat, proses manual berulang, dan waktu setup yang tidak cocok untuk kebutuhan clipping cepat.

KangClipper fokus pada alur minimal: masukkan video, pilih bagian yang ingin dipotong, tentukan format output, proses di browser lokal pengguna, lalu download klip.

## Target User
- Content creator individu yang butuh membuat klip pendek dengan cepat.
- Creator pemula yang tidak ingin memakai editor video kompleks untuk potongan sederhana.
- Creator yang bekerja dengan file lokal atau direct video URL yang bisa diakses browser.

## Tujuan Produk
- Mempermudah proses potong video sederhana tanpa aplikasi desktop.
- Menyediakan MVP browser-only agar pengguna bisa mencoba clipping tanpa login.
- Menghasilkan file klip yang bisa langsung diunduh.
- Menjaga scope tetap deploy-only dan browser-local tanpa server aplikasi.

## Scope MVP
MVP mencakup:
- Input video dari upload file lokal.
- Input video dari direct video URL yang dapat diakses browser.
- Preview video sebelum clipping.
- Pemilihan waktu mulai dan waktu selesai klip.
- Pemilihan aspect ratio output: `16:9`, `1:1`, `3:4`, `4:3`, dan `9:16`.
- Pemilihan area crop video sesuai aspect ratio output yang dipilih.
- Preview area crop sebelum proses export.
- Opsi background untuk output `1:1`, `3:4`, dan `4:3`: tanpa background atau background blur.
- Background blur memakai video yang sama sebagai layer background full frame blur, dengan video utama sebagai layer konten di atasnya.
- Pemrosesan clipping di browser memakai FFmpeg WASM.
- Download hasil klip.
- Validasi dasar untuk input video, durasi, dan rentang waktu clipping.
- Error message jelas ketika file, URL, durasi, atau proses clipping gagal.

## Out Of Scope MVP
MVP tidak mencakup:
- Login dan manajemen akun.
- Penyimpanan cloud.
- Riwayat klip lintas sesi.
- Database.
- Backend processing.
- Server-side processing.
- Queue/worker server.
- Storage server sementara.
- Download atau clipping langsung dari YouTube/TikTok.
- Auto highlight detection.
- Subtitle otomatis.
- Template sosial media.
- Editor layout multi-layer bebas di luar preset background blur.
- Editor crop tingkat lanjut seperti keyframe crop, tracking otomatis, atau crop berbeda per segmen.
- Batch processing.
- Kolaborasi tim.
- Pembayaran/subscription.

## Catatan YouTube/TikTok
YouTube/TikTok tidak didukung karena tidak cocok dengan keputusan deploy-only dan browser-local. Platform tersebut biasanya memakai streaming adaptif, proteksi akses, CORS, dan aturan ToS. KangClipper tidak membuat downloader platform. User dapat memakai file lokal yang sudah dimiliki sesuai hak dan aturan platform.

## User Stories
- Sebagai content creator, saya ingin upload video lokal agar bisa memilih bagian yang ingin saya potong.
- Sebagai content creator, saya ingin memasukkan direct video URL agar bisa memotong video tanpa download manual terlebih dahulu jika URL mendukung akses browser.
- Sebagai content creator, saya ingin melihat preview video agar bisa menentukan titik mulai dan akhir dengan lebih akurat.
- Sebagai content creator, saya ingin menentukan start time dan end time agar hasil klip sesuai kebutuhan.
- Sebagai content creator, saya ingin memilih aspect ratio output agar klip cocok untuk berbagai platform.
- Sebagai content creator, saya ingin menentukan bagian video yang di-crop sesuai aspect ratio agar fokus visual tetap tepat.
- Sebagai content creator, saya ingin melihat preview area crop agar bisa mengecek framing sebelum export.
- Sebagai content creator, saya ingin memakai background blur pada output tertentu agar video tetap penuh frame tanpa memotong konten utama.
- Sebagai content creator, saya ingin mengunduh hasil klip agar bisa menggunakannya di platform lain.
- Sebagai content creator, saya ingin melihat pesan error yang jelas agar tahu apa yang harus diperbaiki ketika proses gagal.

## Acceptance Criteria MVP
- User dapat memilih file video lokal dari perangkat.
- User dapat memasukkan direct video URL yang valid dan dapat diakses browser.
- Aplikasi menampilkan preview video dari input yang valid.
- User dapat mengisi atau memilih start time dan end time.
- Sistem menolak rentang waktu tidak valid, misalnya start time lebih besar atau sama dengan end time.
- User dapat memilih output `16:9`, `1:1`, `3:4`, `4:3`, atau `9:16`.
- User dapat menentukan area crop yang mengikuti aspect ratio output yang dipilih.
- Aplikasi menampilkan preview crop sebelum proses export.
- Untuk output `1:1`, `3:4`, dan `4:3`, user dapat memilih tanpa background atau background blur.
- Jika background blur dipilih, hasil video memakai 2 layer: layer background dari video yang sama dalam ukuran full frame blur dan layer konten utama di atasnya.
- Sistem menolak video yang tidak dapat dimuat browser.
- Sistem memproses clipping di browser memakai FFmpeg WASM.
- User dapat mengunduh file klip hasil proses.
- Aplikasi menampilkan status loading/progress saat memproses video.
- Aplikasi menampilkan error ketika FFmpeg WASM gagal memuat, input tidak valid, atau browser kekurangan resource.
- Aplikasi tidak meminta login untuk alur MVP.

## Prioritas Fitur
| Prioritas | Fitur | Status MVP |
| --- | --- | --- |
| P0 | Upload file lokal | Masuk MVP |
| P0 | Preview video | Masuk MVP |
| P0 | Pilih start/end time | Masuk MVP |
| P0 | Potong video dengan FFmpeg WASM | Masuk MVP |
| P0 | Download hasil klip | Masuk MVP |
| P1 | Pilih aspect ratio output | Masuk MVP |
| P1 | Pilih area crop sesuai aspect ratio | Masuk MVP |
| P1 | Preview crop | Masuk MVP |
| P1 | Background blur untuk `1:1`, `3:4`, `4:3` | Masuk MVP |
| P1 | Direct video URL | Masuk MVP dengan batasan CORS/direct file |
| P1 | Error handling jelas | Masuk MVP |
| P2 | Preset export lokal | Kandidat lanjutan browser-only |
| P2 | Batch clipping terbatas lokal | Kandidat lanjutan browser-only |
| P3 | YouTube/TikTok | Tidak didukung |

## Success Metrics
- User dapat menyelesaikan alur upload, potong, download tanpa login.
- Minimal 90% skenario file lokal valid berhasil diproses pada browser modern yang didukung.
- Waktu setup user untuk mulai clipping kurang dari 1 menit.
- Error untuk URL tidak didukung dapat dipahami user tanpa bantuan teknis.
- User dapat menghasilkan klip dengan aspect ratio output yang dipilih.
- User dapat melihat dan menyesuaikan framing crop sebelum export.
- Tidak ada fitur non-MVP yang masuk tanpa konfirmasi.

## Risiko Produk
- User mungkin berharap YouTube/TikTok langsung didukung, tetapi MVP tidak mencakup itu.
- Processing browser bisa lambat pada perangkat low-end atau video besar.
- Direct URL bisa gagal karena CORS atau server sumber tidak mengizinkan akses dari browser.
- FFmpeg WASM dapat membuat ukuran bundle dan waktu load lebih besar.
- Rendering background blur 2 layer dapat memperberat processing browser.
- Interaksi crop preview perlu tetap sederhana agar tidak berubah menjadi editor video kompleks.

## Asumsi
- User memakai browser modern.
- Video input memakai format umum seperti MP4/WebM yang bisa dibaca browser dan FFmpeg WASM.
- MVP lebih mementingkan validasi alur core daripada performa video besar.

## Non-Goals
- KangClipper bukan editor video penuh.
- KangClipper MVP bukan downloader platform sosial.
- KangClipper MVP bukan sistem manajemen aset video.
- KangClipper tidak memakai server aplikasi, backend processing, database, auth, cloud storage, queue, atau worker server.
- KangClipper tidak menyimpan data user di server.
