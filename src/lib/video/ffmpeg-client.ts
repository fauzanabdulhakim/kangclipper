import type { FFmpeg } from "@ffmpeg/ffmpeg";

const ffmpegCoreBaseUrl = "/ffmpeg";
const ffmpegLoadTimeoutMs = 45000;

let ffmpegPromise: Promise<FFmpeg> | null = null;
let activeFfmpegInstance: FFmpeg | null = null;
let activeProgressCallback: ((progress: number) => void) | undefined;
let isProgressListenerRegistered = false;

export async function getFfmpeg(onProgress?: (progress: number) => void) {
  ensureFfmpegBrowserSupport();

  if (!ffmpegPromise) {
    // Reset promise jika gagal dimuat agar pengguna bisa mencoba ulang tanpa refresh halaman
    ffmpegPromise = loadFfmpeg(onProgress).catch((error) => {
      ffmpegPromise = null;
      activeFfmpegInstance = null;
      throw error;
    });
  }

  const ffmpeg = await ffmpegPromise;

  if (onProgress) {
    activeProgressCallback = onProgress;
  }

  if (!isProgressListenerRegistered) {
    ffmpeg.on("progress", ({ progress }) => {
      activeProgressCallback?.(Math.max(0, Math.min(1, progress)));
    });
    isProgressListenerRegistered = true;
  }

  return ffmpeg;
}

export function getActiveFfmpeg() {
  return activeFfmpegInstance;
}

export function terminateFfmpeg() {
  if (activeFfmpegInstance) {
    try {
      activeFfmpegInstance.terminate();
    } catch {
      // Abaikan error jika worker sudah berhenti sebelumnya
    }
    activeFfmpegInstance = null;
  }
  ffmpegPromise = null;
  isProgressListenerRegistered = false;
  activeProgressCallback = undefined;
}

async function loadFfmpeg(onProgress?: (progress: number) => void) {
  // Dynamic import agar wrapper @ffmpeg/ffmpeg tidak masuk ke initial JS bundle
  const { FFmpeg } = await import("@ffmpeg/ffmpeg");
  const ffmpeg = new FFmpeg();
  activeFfmpegInstance = ffmpeg;
  activeProgressCallback = onProgress;
  activeProgressCallback?.(0.02);

  await withTimeout(
    ffmpeg.load({
      coreURL: `${ffmpegCoreBaseUrl}/ffmpeg-core.js`,
      wasmURL: `${ffmpegCoreBaseUrl}/ffmpeg-core.wasm`,
    }),
    ffmpegLoadTimeoutMs,
    "FFmpeg WASM gagal dimuat. Coba refresh halaman atau gunakan Chrome, Edge, atau Firefox versi terbaru.",
  );
  activeProgressCallback?.(0.05);

  return ffmpeg;
}

function ensureFfmpegBrowserSupport() {
  // @ffmpeg/core yang terpasang adalah build single-thread sehingga tidak memerlukan SharedArrayBuffer/COOP-COEP
  if (typeof WebAssembly === "undefined" || typeof Worker === "undefined") {
    throw new Error(
      "Browser ini belum mendukung WebAssembly atau Web Worker untuk FFmpeg WASM. Gunakan Chrome, Edge, atau Firefox versi terbaru.",
    );
  }
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timeoutId = window.setTimeout(() => reject(new Error(message)), timeoutMs);

    promise
      .then(resolve)
      .catch(reject)
      .finally(() => window.clearTimeout(timeoutId));
  });
}
