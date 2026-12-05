import type {
  ClipRange,
  ClipResult,
  CropRect,
  GamingLayoutSettings,
  ManualSubtitleSettings,
  OutputSettings,
  WatermarkSettings,
} from "@/types/video";
import { getActiveFfmpeg, getFfmpeg } from "./ffmpeg-client";
import { createOutputFileName, createVideoFilter, normalizeBackgroundMode } from "./output-rendering";
import { sanitizeFileExtension } from "./video-validation";

export type ClipVideoParams = {
  file: File;
  range: ClipRange;
  settings: OutputSettings;
  crop?: CropRect;
  gamingLayout?: GamingLayoutSettings;
  subtitle?: ManualSubtitleSettings;
  watermark?: WatermarkSettings;
  outputNameSuffix?: string;
  onProgress?: (progress: number) => void;
};

export async function clipVideo({
  file,
  range,
  settings,
  crop,
  gamingLayout,
  subtitle,
  watermark,
  outputNameSuffix,
  onProgress,
}: ClipVideoParams): Promise<ClipResult> {
  // Dynamic import agar @ffmpeg/util tidak masuk ke initial JS bundle
  const [{ fetchFile }, ffmpeg] = await Promise.all([
    import("@ffmpeg/util"),
    getFfmpeg(onProgress),
  ]);
  onProgress?.(0.05);

  const inputName = `input-${Date.now()}-${Math.random().toString(36).slice(2)}.${sanitizeFileExtension(file.name, "video")}`;
  const baseOutputName = createOutputFileName(
    file.name,
    normalizeBackgroundMode(settings.aspectRatio, settings.backgroundMode) === "blur"
      ? "9:16"
      : settings.aspectRatio,
    range,
    settings.qualityPreset,
  );
  const outputName = outputNameSuffix
    ? baseOutputName.replace(/\.mp4$/, `-${outputNameSuffix}.mp4`)
    : baseOutputName;
  const watermarkInputName = watermark?.enabled && watermark?.file
    ? `watermark-${Date.now()}-${Math.random().toString(36).slice(2)}.${sanitizeFileExtension(watermark.file.name, "image")}`
    : undefined;
  const videoFilter = createVideoFilter(settings, crop, subtitle, gamingLayout, watermark);
  const inputFiles = watermarkInputName ? [inputName, watermarkInputName] : [inputName];
  const outputFiles = [outputName];

  try {
    await ffmpeg.writeFile(inputName, await fetchFile(file));
    onProgress?.(0.12);

    if (watermark?.enabled && watermark?.file && watermarkInputName) {
      await ffmpeg.writeFile(watermarkInputName, await fetchFile(watermark.file));
      onProgress?.(0.15);
    }

    const duration = Math.max(0.1, range.endSeconds - range.startSeconds);
    const exitCode = await ffmpeg.exec(
      createFfmpegArgs({
        duration,
        inputName,
        outputName,
        watermarkInputName,
        range,
        settings,
        videoFilter,
        withAudio: true,
      }),
    );
    onProgress?.(0.9);

    if (exitCode !== 0) {
      await deleteFileIfExists(ffmpeg, outputName);
      onProgress?.(0.18);

      const fallbackExitCode = await ffmpeg.exec(
        createFfmpegArgs({
          duration,
          inputName,
          outputName,
          watermarkInputName,
          range,
          settings,
          videoFilter,
          withAudio: false,
        }),
      );
      onProgress?.(0.9);

      if (fallbackExitCode !== 0) {
        if (subtitle?.enabled) {
          throw new Error("drawtext subtitle gagal diproses oleh FFmpeg WASM.");
        }

        throw new Error("FFmpeg gagal memproses video.");
      }
    }

    const data = await ffmpeg.readFile(outputName);
    onProgress?.(0.98);

    const blobPart = typeof data === "string" ? data : new Uint8Array(data).buffer;
    const blob = new Blob([blobPart], { type: "video/mp4" });

    return {
      fileName: outputName,
      mimeType: "video/mp4",
      blob,
      objectUrl: URL.createObjectURL(blob),
    };
  } finally {
    await Promise.all([...inputFiles, ...outputFiles].map((name) => deleteFileIfExists(ffmpeg, name)));
  }
}

type CreateFfmpegArgsParams = {
  inputName: string;
  outputName: string;
  watermarkInputName?: string;
  range: ClipRange;
  duration: number;
  settings: OutputSettings;
  videoFilter: string;
  withAudio: boolean;
};

function createFfmpegArgs({
  inputName,
  outputName,
  watermarkInputName,
  range,
  duration,
  settings,
  videoFilter,
  withAudio,
}: CreateFfmpegArgsParams) {
  const qualityProfile = {
    standard: { preset: "veryfast", crf: "23" },
    light: { preset: "ultrafast", crf: "30" },
  }[settings.qualityPreset];

  const args = [
    "-ss",
    range.startSeconds.toString(),
    "-t",
    duration.toString(),
    "-i",
    inputName,
  ];

  if (watermarkInputName) {
    args.push("-i", watermarkInputName);
  }

  args.push(
    "-filter_complex",
    videoFilter,
    "-map",
    "[v]",
    "-c:v",
    "libx264",
    "-preset",
    qualityProfile.preset,
    "-crf",
    qualityProfile.crf,
    "-pix_fmt",
    "yuv420p",
  );

  if (withAudio) {
    args.push("-map", "0:a?", "-c:a", "aac", "-shortest");
  } else {
    args.push("-an");
  }

  args.push(outputName);

  return args;
}

async function deleteFileIfExists(
  expectedInstance: Awaited<ReturnType<typeof getFfmpeg>>,
  fileName: string,
) {
  // Jangan panggil getFfmpeg() ulang jika worker sudah diterminasi saat pembatalan
  const activeFfmpeg = getActiveFfmpeg();
  if (!activeFfmpeg || activeFfmpeg !== expectedInstance) {
    return;
  }

  try {
    await activeFfmpeg.deleteFile(fileName);
  } catch {
    // File gagal sebelumnya bisa saja belum dibuat oleh FFmpeg.
  }
}
