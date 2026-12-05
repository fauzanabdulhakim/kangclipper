import fs from "node:fs";
import path from "node:path";

const sourceDir = path.join(process.cwd(), "node_modules", "@ffmpeg", "core", "dist", "umd");
const targetDir = path.join(process.cwd(), "public", "ffmpeg");
const requiredFiles = ["ffmpeg-core.js", "ffmpeg-core.wasm"];

// Salin aset FFmpeg WASM single-thread dari node_modules agar biner 32 MB tidak perlu disimpan di git
function syncFfmpegCore() {
  if (!fs.existsSync(sourceDir)) {
    throw new Error(`Direktori sumber @ffmpeg/core tidak ditemukan: ${sourceDir}`);
  }

  fs.mkdirSync(targetDir, { recursive: true });

  for (const fileName of requiredFiles) {
    const src = path.join(sourceDir, fileName);
    const dest = path.join(targetDir, fileName);

    if (!fs.existsSync(src)) {
      throw new Error(`File wajib @ffmpeg/core tidak ditemukan: ${src}`);
    }

    const shouldCopy =
      !fs.existsSync(dest) ||
      fs.statSync(src).size !== fs.statSync(dest).size;

    if (shouldCopy) {
      fs.copyFileSync(src, dest);
      console.log(`[sync-ffmpeg] Menyalin ${fileName} -> public/ffmpeg/${fileName}`);
    }
  }
}

syncFfmpegCore();
