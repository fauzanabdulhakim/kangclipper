import { describe, expect, it } from "vitest";
import {
  sanitizeFileExtension,
  supportsBackgroundMode,
  validateClipRange,
  validateDirectVideoUrl,
  validateVideoFile,
  validateWatermarkFile,
} from "./video-validation";

describe("video-validation", () => {
  it("mendukung background blur hanya untuk ratio tertentu", () => {
    expect(supportsBackgroundMode("1:1", "blur")).toBe(true);
    expect(supportsBackgroundMode("3:4", "blur")).toBe(true);
    expect(supportsBackgroundMode("4:3", "blur")).toBe(true);
    expect(supportsBackgroundMode("16:9", "blur")).toBe(false);
    expect(supportsBackgroundMode("9:16", "blur")).toBe(false);
    expect(supportsBackgroundMode("9:16", "none")).toBe(true);
  });

  it("memvalidasi range klip valid", () => {
    expect(validateClipRange({ startSeconds: 0, endSeconds: 5 }, 10)).toEqual({
      valid: true,
      message: null,
    });
  });

  it("menolak range invalid", () => {
    expect(validateClipRange({ startSeconds: 5, endSeconds: 5 }, 10).valid).toBe(false);
    expect(validateClipRange({ startSeconds: -1, endSeconds: 5 }, 10).valid).toBe(false);
    expect(validateClipRange({ startSeconds: 0, endSeconds: 11 }, 10).valid).toBe(false);
    expect(validateClipRange({ startSeconds: 0, endSeconds: 121 }, 200).message).toContain("120 detik");
  });

  it("menolak URL invalid dan platform tidak didukung", () => {
    expect(validateDirectVideoUrl("abc")).toContain("URL tidak valid");
    expect(validateDirectVideoUrl("C:\\videos\\sample.mp4")).toContain("File lokal");
    expect(validateDirectVideoUrl("file:///C:/videos/sample.mp4")).toContain("File lokal");
    expect(validateDirectVideoUrl("ftp://example.com/video.mp4")).toContain("http atau https");
    expect(validateDirectVideoUrl("https://youtube.com/watch?v=test")).toContain("YouTube/TikTok");
    expect(validateDirectVideoUrl("https://vm.tiktok.com/test")).toContain("YouTube/TikTok");
  });

  it("menerima direct video URL umum", () => {
    expect(validateDirectVideoUrl("https://example.com/video.mp4")).toBeNull();
  });

  it("memvalidasi file video termasuk file kosong dan fallback ekstensi", () => {
    const emptyVideo = new File([], "kosong.mp4", { type: "video/mp4" });
    const validVideo = new File(["abc"], "clip.mp4", { type: "video/mp4" });
    const emptyMimeVideo = new File(["abc"], "clip.webm", { type: "" });
    const textFile = new File(["hello"], "notes.txt", { type: "text/plain" });

    expect(validateVideoFile(null)).toContain("Pilih file video");
    expect(validateVideoFile(emptyVideo)).toContain("kosong");
    expect(validateVideoFile(validVideo)).toBeNull();
    expect(validateVideoFile(emptyMimeVideo)).toBeNull();
    expect(validateVideoFile(textFile)).toContain("tidak dikenali sebagai video");
  });

  it("menolak watermark SVG dan menerima gambar raster valid", () => {
    const svgFile = new File(["<svg></svg>"], "logo.svg", { type: "image/svg+xml" });
    const emptyPng = new File([], "empty.png", { type: "image/png" });
    const validPng = new File(["pngdata"], "logo.png", { type: "image/png" });

    expect(validateWatermarkFile(svgFile)).toContain("SVG tidak didukung");
    expect(validateWatermarkFile(emptyPng)).toContain("kosong");
    expect(validateWatermarkFile(validPng)).toBeNull();
  });

  it("mensanitasi ekstensi file FFmpeg terhadap karakter berbahaya", () => {
    expect(sanitizeFileExtension("video.mp4", "video")).toBe("mp4");
    expect(sanitizeFileExtension("video.WEBM", "video")).toBe("webm");
    expect(sanitizeFileExtension("video.mp4/../evil", "video")).toBe("mp4");
    expect(sanitizeFileExtension("tanpa-ekstensi", "video")).toBe("mp4");
    expect(sanitizeFileExtension("logo.webp", "image")).toBe("webp");
    expect(sanitizeFileExtension("logo.svg", "image")).toBe("png");
  });
});
