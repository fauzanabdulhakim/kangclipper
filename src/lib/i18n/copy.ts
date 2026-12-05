import type { LanguageCode } from "@/types/video";

export function getAppCopy(language: LanguageCode) {
  if (language === "en") {
    return {
      title: "Cut videos fast, clean, and ready as clips.",
      description:
        "KangClipper is a browser-only editor for trimming videos, choosing aspect ratios, adjusting crops, and downloading results without login.",
      directUrl: "Direct URL",
      fileLocal: "Local file",
      outputTitle: "Output format",
      previewUrl: "Preview URL",
      sourceTitle: "Choose video source",
      close: "Close",
      closeSourceAria: "Close video source options",
      directUrlLabel: "Direct video URL",
      keyboardHintsTitle: "Keyboard Shortcuts",
      keyboardHintsDesc: "We've prepared keyboard shortcuts so you can work faster:",
      keyboardHintsRows: [
        { key: "Space", desc: "Play / Pause" },
        { key: "← →", desc: "Seek ±1 second" },
        { key: "Shift + ← →", desc: "Seek ±5 seconds" },
        { key: "I", desc: "Set In Point (start)" },
        { key: "O", desc: "Set Out Point (end)" },
        { key: "Esc", desc: "Close dialog" },
      ],
      gotIt: "Got it",
      footerDesc:
        "Browser-only video editor for trimming, cropping, watermarking, background blur, and batch clipping without login.",
      footerCredit: "Built for video creators.",
      toastVideoLoaded: "Video loaded successfully.",
      toastVideoError: "Failed to load video in browser.",
      videoLoadErrorInline: "Failed to load video in browser. Try another format.",
      toastSessionReset: "Editor session reset.",
      dropOverlay: "Drop video here",
      toggleDarkModeAria: "Toggle dark mode",
      seoFeaturesEyebrow: "Studio Capabilities",
      seoFeaturesTitle: "Everything you need to cut clips in the browser",
      seoFeatures: [
        {
          title: "Fast Trim & Batch Clipping",
          desc: "Pick exact MM:SS start and end points or queue multiple clip segments in a single session.",
        },
        {
          title: "Interactive Multi-Ratio Crop",
          desc: "Drag and resize your framing directly on the preview canvas for 16:9, 9:16, 1:1, 3:4, and 4:3 exports.",
        },
        {
          title: "Gaming Layout (Gameplay + Facecam)",
          desc: "Select gameplay and facecam regions independently to compose vertical gaming clips cleanly.",
        },
        {
          title: "2-Layer Background Blur",
          desc: "Keep full horizontal framing on 1:1, 3:4, and 4:3 outputs with an automatic blurred video backdrop.",
        },
        {
          title: "Custom Image Watermark",
          desc: "Overlay PNG, JPG, or WebP logos with adjustable opacity, size, and seven placement anchors.",
        },
        {
          title: "100% Local Privacy, No Login",
          desc: "Powered by in-browser FFmpeg WebAssembly so your source files never leave your device.",
        },
      ],
      seoHowToEyebrow: "Workflow",
      seoHowToTitle: "How to cut a video in 3 steps",
      seoSteps: [
        {
          step: "01",
          title: "Load your video",
          desc: "Upload a local file via drag-and-drop or paste a CORS-enabled direct video URL.",
        },
        {
          step: "02",
          title: "Set clip range & framing",
          desc: "Choose start/end times, pick an output aspect ratio, adjust the crop frame, or add a watermark.",
        },
        {
          step: "03",
          title: "Process & download",
          desc: "Render locally in your browser with FFmpeg WASM and download the MP4 clip immediately.",
        },
      ],
      seoFaqEyebrow: "FAQ",
      seoFaqTitle: "Frequently asked questions",
      seoFaqs: [
        {
          q: "Is KangClipper free and usable without an account?",
          a: "Yes. KangClipper is free to use directly in your browser without registration, login, or subscriptions.",
        },
        {
          q: "Are my video files uploaded to a server?",
          a: "No. All trimming, cropping, and encoding run locally on your device using FFmpeg WebAssembly, so your files stay private.",
        },
        {
          q: "Which aspect ratios and background blur options are supported?",
          a: "KangClipper supports 16:9, 9:16, 1:1, 3:4, 4:3, and Gaming Layout. Background blur is available for 1:1, 3:4, and 4:3 outputs.",
        },
        {
          q: "Can I paste YouTube or TikTok links?",
          a: "No. KangClipper is a browser-only editor, not a third-party platform downloader. Use your own local video files or CORS-enabled direct video URLs.",
        },
        {
          q: "Which video format works best?",
          a: "Standard MP4 (H.264 video with AAC audio) delivers the fastest and most reliable results in browser memory.",
        },
      ],
    };
  }

  return {
    title: "Potong video cepat, rapi, dan siap jadi klip.",
    description:
      "KangClipper disiapkan sebagai editor browser-only untuk trim video, pilih aspect ratio, atur crop, dan download hasil tanpa login.",
    directUrl: "Direct URL",
    fileLocal: "File lokal",
    outputTitle: "Format hasil",
    previewUrl: "Preview URL",
    sourceTitle: "Pilih sumber video",
    close: "Tutup",
    closeSourceAria: "Tutup pilihan sumber video",
    directUrlLabel: "Direct video URL",
    keyboardHintsTitle: "Pintasan Keyboard",
    keyboardHintsDesc: "Kami sudah siapkan pintasan keyboard supaya kamu lebih cepat:",
    keyboardHintsRows: [
      { key: "Space", desc: "Play / Pause" },
      { key: "← →", desc: "Seek ±1 detik" },
      { key: "Shift + ← →", desc: "Seek ±5 detik" },
      { key: "I", desc: "Set In Point (start)" },
      { key: "O", desc: "Set Out Point (end)" },
      { key: "Esc", desc: "Tutup dialog" },
    ],
    gotIt: "Mengerti",
    footerDesc:
      "Editor video browser-only untuk memotong, crop, watermark, background blur, dan batch clipping tanpa login.",
    footerCredit: "Dibuat untuk kreator video.",
    toastVideoLoaded: "Video berhasil dimuat.",
    toastVideoError: "Video gagal dimuat oleh browser.",
    videoLoadErrorInline: "Video gagal dimuat oleh browser. Coba format lain.",
    toastSessionReset: "Sesi editor berhasil direset.",
    dropOverlay: "Lepaskan video di sini",
    toggleDarkModeAria: "Aktifkan mode gelap",
    seoFeaturesEyebrow: "Fitur Studio",
    seoFeaturesTitle: "Semua alat potong video langsung di browser",
    seoFeatures: [
      {
        title: "Potong Presisi & Batch Clipping",
        desc: "Tentukan menit dan detik (MM:SS) dengan akurat atau tambahkan beberapa segmen klip sekaligus dalam satu sesi.",
      },
      {
        title: "Crop Interaktif Multi-Rasio",
        desc: "Geser dan ubah ukuran area crop langsung di layar pratinjau untuk output 16:9, 9:16, 1:1, 3:4, dan 4:3.",
      },
      {
        title: "Format Gaming (Gameplay + Facecam)",
        desc: "Atur kotak gameplay dan facecam secara terpisah untuk membuat klip vertikal gaming dengan rapi.",
      },
      {
        title: "Background Blur 2 Layer",
        desc: "Jaga bingkai konten tetap penuh pada rasio 1:1, 3:4, dan 4:3 dengan latar belakang blur otomatis dari video utama.",
      },
      {
        title: "Watermark Gambar Kustom",
        desc: "Pasang logo PNG, JPG, atau WebP lengkap dengan pengatur opasitas, ukuran, dan 7 pilihan posisi.",
      },
      {
        title: "100% Lokal di Browser Tanpa Login",
        desc: "Seluruh proses render memakai FFmpeg WebAssembly langsung di perangkat Anda sehingga video tidak pernah diunggah ke server.",
      },
    ],
    seoHowToEyebrow: "Alur Kerja",
    seoHowToTitle: "Cara potong video online dalam 3 langkah",
    seoSteps: [
      {
        step: "01",
        title: "Masukkan video",
        desc: "Pilih file video lokal, tarik langsung ke area panggung, atau gunakan Direct Video URL yang mendukung CORS.",
      },
      {
        step: "02",
        title: "Atur durasi dan crop",
        desc: "Tentukan titik mulai dan selesai, pilih rasio aspek, sesuaikan area crop, background blur, atau watermark.",
      },
      {
        step: "03",
        title: "Proses dan unduh",
        desc: "Klik proses untuk merender klip secara lokal di browser dan langsung unduh file MP4 hasilnya.",
      },
    ],
    seoFaqEyebrow: "Tanya Jawab",
    seoFaqTitle: "Pertanyaan yang sering diajukan",
    seoFaqs: [
      {
        q: "Apakah KangClipper gratis dan bisa dipakai tanpa login?",
        a: "Ya. KangClipper dapat digunakan langsung di browser secara gratis tanpa perlu daftar akun, login, atau langganan.",
      },
      {
        q: "Apakah video saya diunggah ke server saat dipotong?",
        a: "Tidak. Semua proses pemotongan, crop, watermark, dan encoding berjalan 100% lokal di perangkat Anda memakai FFmpeg WebAssembly sehingga privasi video tetap terjaga.",
      },
      {
        q: "Rasio aspek dan background blur apa saja yang didukung?",
        a: "KangClipper mendukung rasio 16:9, 9:16, 1:1, 3:4, 4:3, serta mode Gaming Layout. Fitur background blur 2 layer tersedia untuk rasio 1:1, 3:4, dan 4:3.",
      },
      {
        q: "Apakah KangClipper bisa memotong video langsung dari link YouTube atau TikTok?",
        a: "Tidak. KangClipper adalah editor video browser-only dan bukan layanan downloader platform pihak ketiga. Gunakan file video lokal milik Anda atau Direct Video URL ber-CORS.",
      },
      {
        q: "Format video apa yang paling disarankan?",
        a: "Format MP4 dengan codec H.264 dan audio AAC adalah yang paling cepat, ringan, dan stabil saat diproses di memori browser.",
      },
    ],
  };
}
