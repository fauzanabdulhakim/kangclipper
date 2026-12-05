export function createProcessingErrorMessage(error: unknown) {
  if (!(error instanceof Error)) {
    return "Pemrosesan gagal. Coba video lebih kecil atau format lain.";
  }

  if (error.message.includes("FFmpeg gagal")) {
    return "FFmpeg gagal memproses video. Coba range lebih pendek, file lebih kecil, atau format MP4/WebM.";
  }

  if (error.message.includes("drawtext") || error.message.includes("fontconfig")) {
    return "Subtitle manual tidak didukung oleh FFmpeg WASM di browser ini. Nonaktifkan subtitle lalu coba export ulang.";
  }

  if (
    error.message.includes("SharedArrayBuffer") ||
    error.message.includes("cross-origin") ||
    error.message.includes("crossOriginIsolated") ||
    error.message.includes("gagal dimuat")
  ) {
    return "FFmpeg WASM membutuhkan browser modern dan mode keamanan yang sesuai. Coba refresh halaman atau gunakan Chrome, Edge, atau Firefox versi terbaru.";
  }

  if (error.message.includes("memory") || error.message.includes("out of bounds")) {
    return "Memori browser tidak cukup untuk memproses video ini. Coba video lebih kecil atau durasi klip lebih pendek.";
  }

  return error.message;
}
