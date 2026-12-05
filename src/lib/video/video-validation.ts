import type { BackgroundMode, ClipRange, OutputAspectRatio } from "@/types/video";

export const maxClipDurationSeconds = 120;
export const maxWatermarkBytes = 15 * 1024 * 1024;

const ratiosWithBlur: OutputAspectRatio[] = ["1:1", "3:4", "4:3"];
const allowedVideoExtensions = new Set(["mp4", "webm", "mov", "mkv", "avi", "m4v", "ogv"]);
const allowedImageExtensions = new Set(["png", "jpg", "jpeg", "webp", "gif", "bmp", "avif"]);
const unsupportedVideoHosts = [
  "youtube.com",
  "youtu.be",
  "tiktok.com",
  "vm.tiktok.com",
];

export function supportsBackgroundMode(
  aspectRatio: OutputAspectRatio,
  backgroundMode: BackgroundMode,
) {
  if (backgroundMode === "none") {
    return true;
  }

  return ratiosWithBlur.includes(aspectRatio);
}

export function sanitizeFileExtension(fileName: string, kind: "video" | "image") {
  const parts = fileName.trim().toLowerCase().split(".");
  const rawExtension = parts.length > 1 ? parts.pop() ?? "" : "";
  const cleanExtension = rawExtension.replace(/[^a-z0-9]/g, "");
  const allowed = kind === "video" ? allowedVideoExtensions : allowedImageExtensions;

  if (allowed.has(cleanExtension)) {
    return cleanExtension;
  }

  return kind === "video" ? "mp4" : "png";
}

export function validateVideoFile(file: File | null) {
  if (!file) {
    return "Pilih file video terlebih dahulu.";
  }

  if (file.size <= 0) {
    return "File video kosong atau tidak dapat dibaca. Pilih file lain.";
  }

  const hasVideoMime = file.type.toLowerCase().startsWith("video/");
  const rawExt = file.name.includes(".") ? file.name.split(".").pop()?.toLowerCase() ?? "" : "";
  const hasAllowedExtensionWhenEmptyMime = !file.type && allowedVideoExtensions.has(rawExt);

  if (!hasVideoMime && !hasAllowedExtensionWhenEmptyMime) {
    return "File tidak dikenali sebagai video. Pilih file MP4 atau WebM.";
  }

  return null;
}

export function validateWatermarkFile(file: File | null) {
  if (!file) {
    return "Pilih gambar watermark terlebih dahulu.";
  }

  if (file.size <= 0) {
    return "File gambar watermark kosong. Pilih file lain.";
  }

  if (file.size > maxWatermarkBytes) {
    return "Ukuran gambar watermark maksimal 15 MB.";
  }

  const mime = file.type.toLowerCase();
  const rawExt = file.name.includes(".") ? file.name.split(".").pop()?.toLowerCase() ?? "" : "";

  if (mime === "image/svg+xml" || rawExt === "svg") {
    return "Format SVG tidak didukung untuk watermark video. Gunakan PNG, JPG, WebP, GIF, BMP, atau AVIF.";
  }

  const isSupportedRasterMime = mime.startsWith("image/") && mime !== "image/svg+xml";
  const hasSupportedExtensionWhenEmptyMime = !mime && allowedImageExtensions.has(rawExt);

  if (!isSupportedRasterMime && !hasSupportedExtensionWhenEmptyMime) {
    return "File watermark harus berupa gambar raster (PNG, JPG, WebP, GIF, BMP, atau AVIF).";
  }

  return null;
}

export function validateDirectVideoUrl(value: string) {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return "Masukkan direct video URL terlebih dahulu.";
  }

  if (/^[a-zA-Z]:[\\/]/.test(trimmedValue) || trimmedValue.startsWith("file:")) {
    return "Path file lokal tidak bisa dipakai sebagai Direct URL. Gunakan tab File lokal lalu pilih file dari perangkat.";
  }

  let url: URL;

  try {
    url = new URL(trimmedValue);
  } catch {
    return "URL tidak valid. Gunakan URL lengkap seperti https://example.com/video.mp4.";
  }

  if (!/^https?:$/.test(url.protocol)) {
    return "URL harus memakai protokol http atau https.";
  }

  if (isUnsupportedVideoPlatform(url)) {
    return "YouTube/TikTok belum didukung pada MVP. Gunakan file lokal atau direct video URL seperti .mp4/.webm.";
  }

  return null;
}

export function isUnsupportedVideoPlatform(url: URL) {
  const hostname = url.hostname.replace(/^www\./, "").toLowerCase();

  return unsupportedVideoHosts.some((host) => hostname === host || hostname.endsWith(`.${host}`));
}

export function validateClipRange(range: ClipRange, durationSeconds?: number) {
  if (!Number.isFinite(range.startSeconds) || !Number.isFinite(range.endSeconds)) {
    return {
      valid: false,
      message: "Waktu mulai dan selesai harus berupa angka.",
    };
  }

  if (range.startSeconds < 0) {
    return {
      valid: false,
      message: "Waktu mulai minimal 0 detik.",
    };
  }

  if (range.endSeconds <= range.startSeconds) {
    return {
      valid: false,
      message: "Waktu selesai harus lebih besar dari waktu mulai.",
    };
  }

  if (range.endSeconds - range.startSeconds > maxClipDurationSeconds) {
    return {
      valid: false,
      message: "Durasi klip maksimal 120 detik agar pemrosesan browser tetap stabil.",
    };
  }

  if (
    typeof durationSeconds === "number" &&
    Number.isFinite(durationSeconds) &&
    range.endSeconds > durationSeconds
  ) {
    return {
      valid: false,
      message: "Waktu selesai tidak boleh melewati durasi video.",
    };
  }

  return {
    valid: true,
    message: null,
  };
}
