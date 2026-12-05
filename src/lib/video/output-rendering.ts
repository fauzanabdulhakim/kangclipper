import type {
  BackgroundMode,
  CropRect,
  ExportQualityPreset,
  GamingLayoutSettings,
  ManualSubtitleSettings,
  OutputAspectRatio,
  OutputSettings,
  WatermarkSettings,
} from "@/types/video";

export type OutputDimensions = {
  width: number;
  height: number;
};

const standardOutputDimensions: Record<OutputAspectRatio, OutputDimensions> = {
  "16:9": { width: 1280, height: 720 },
  "1:1": { width: 1080, height: 1080 },
  "3:4": { width: 1080, height: 1440 },
  "4:3": { width: 1440, height: 1080 },
  "9:16": { width: 1080, height: 1920 },
};

const lightOutputDimensions: Record<OutputAspectRatio, OutputDimensions> = {
  "16:9": { width: 854, height: 480 },
  "1:1": { width: 720, height: 720 },
  "3:4": { width: 720, height: 960 },
  "4:3": { width: 960, height: 720 },
  "9:16": { width: 720, height: 1280 },
};

export const exportQualityProfiles: Record<
  ExportQualityPreset,
  { label: string; ffmpegPreset: string; crf: number }
> = {
  standard: { label: "Standar", ffmpegPreset: "veryfast", crf: 23 },
  light: { label: "Ringan", ffmpegPreset: "ultrafast", crf: 30 },
};

const blurSupportedRatios: OutputAspectRatio[] = ["1:1", "3:4", "4:3"];

export function getOutputDimensions(
  aspectRatio: OutputAspectRatio,
  qualityPreset: ExportQualityPreset = "standard",
) {
  return qualityPreset === "light"
    ? lightOutputDimensions[aspectRatio]
    : standardOutputDimensions[aspectRatio];
}

export function normalizeBackgroundMode(
  aspectRatio: OutputAspectRatio,
  backgroundMode: BackgroundMode,
): BackgroundMode {
  if (backgroundMode === "blur" && !blurSupportedRatios.includes(aspectRatio)) {
    return "none";
  }

  return backgroundMode;
}

export function createVideoFilter(
  settings: OutputSettings,
  crop?: CropRect,
  subtitle?: ManualSubtitleSettings,
  gamingLayout?: GamingLayoutSettings,
  watermark?: WatermarkSettings,
) {
  const backgroundMode = normalizeBackgroundMode(
    settings.aspectRatio,
    settings.backgroundMode,
  );
  const dimensions = getOutputDimensions(
    backgroundMode === "blur" ? "9:16" : settings.aspectRatio,
    settings.qualityPreset,
  );
  const subtitleFilter = createSubtitleDrawtextFilter(subtitle, dimensions);

  if (gamingLayout?.enabled) {
    return applyWatermarkFilter(
      createGamingLayoutFilter(settings.qualityPreset, gamingLayout, subtitleFilter),
      getOutputDimensions("9:16", settings.qualityPreset),
      watermark,
    );
  }

  const cropFilter = crop
    ? `crop=${toEven(crop.width)}:${toEven(crop.height)}:${toEven(crop.x)}:${toEven(crop.y)}`
    : null;

  if (backgroundMode === "blur") {
    const foregroundDimensions = getOutputDimensions(settings.aspectRatio, settings.qualityPreset);
    const foregroundFilters = [
      cropFilter,
      `scale=${foregroundDimensions.width}:${foregroundDimensions.height}:force_original_aspect_ratio=increase`,
      `crop=${foregroundDimensions.width}:${foregroundDimensions.height}`,
      "setsar=1",
    ]
      .filter(Boolean)
      .join(",");

    return applyWatermarkFilter([
      `[0:v]scale=${dimensions.width}:${dimensions.height}:force_original_aspect_ratio=increase,crop=${dimensions.width}:${dimensions.height},boxblur=18:2,setsar=1[bg]`,
      `[0:v]${foregroundFilters}[fg]`,
      `[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1${subtitleFilter ? `,${subtitleFilter}` : ""}[v]`,
    ].join(";"), dimensions, watermark);
  }

  return applyWatermarkFilter([
    cropFilter,
    `scale=${dimensions.width}:${dimensions.height}:force_original_aspect_ratio=increase`,
    `crop=${dimensions.width}:${dimensions.height}`,
    "setsar=1",
    subtitleFilter,
    "[v]",
  ]
    .filter(Boolean)
    .join(",")
    .replace(",[v]", "[v]"), dimensions, watermark);
}

function applyWatermarkFilter(filter: string, dimensions: OutputDimensions, watermark?: WatermarkSettings) {
  if (!watermark?.enabled || !watermark?.file) {
    return filter;
  }

  const baseFilter = filter.replace(/\[v\]$/, "[basev]");
  const position = getWatermarkOverlayPosition(watermark.position);
  const opacity = Math.max(0.1, Math.min(1, watermark.opacity));
  const watermarkSize = Math.max(0.08, Math.min(0.4, watermark.size));
  const watermarkWidth = toEven(dimensions.width * watermarkSize);

  return [
    baseFilter,
    `[1:v]scale=${watermarkWidth}:-1:flags=lanczos,format=rgba,colorchannelmixer=aa=${opacity.toFixed(2)}[wm]`,
    `[basev][wm]overlay=${position.x}:${position.y}[v]`,
  ].join(";");
}

function getWatermarkOverlayPosition(position: WatermarkSettings["position"]) {
  const margin = "32";

  if (position === "top-left") return { x: margin, y: margin };
  if (position === "middle-left") return { x: margin, y: "(H-h)/2" };
  if (position === "bottom-left") return { x: margin, y: `H-h-${margin}` };
  if (position === "center") return { x: "(W-w)/2", y: "(H-h)/2" };
  if (position === "top-right") return { x: `W-w-${margin}`, y: margin };
  if (position === "middle-right") return { x: `W-w-${margin}`, y: "(H-h)/2" };

  return { x: `W-w-${margin}`, y: `H-h-${margin}` };
}

function createGamingLayoutFilter(
  qualityPreset: ExportQualityPreset,
  gamingLayout: GamingLayoutSettings,
  subtitleFilter: string | null,
) {
  const dimensions = getOutputDimensions("9:16", qualityPreset);
  const gameplayHeight = toEven(dimensions.height * 0.7);
  const facecamHeight = dimensions.height - gameplayHeight;
  const topSlotHeight = gamingLayout.layoutOrder === "gameplay-top" ? gameplayHeight : facecamHeight;
  const bottomSlotHeight = gamingLayout.layoutOrder === "gameplay-top" ? facecamHeight : gameplayHeight;
  const gameplay = toEvenCrop(gamingLayout.gameplayRegion);
  const facecam = toEvenCrop(gamingLayout.facecamRegion);
  const stackInputs = gamingLayout.layoutOrder === "gameplay-top" ? "[game][face]" : "[face][game]";

  if (gamingLayout.layoutOrder === "pip-overlay") {
    const pipWidth = toEven(dimensions.width * 0.36);
    const pipHeight = toEven(dimensions.height * 0.22);

    return [
      "[0:v]split=2[gameSrc][faceSrc]",
      `[gameSrc]crop=${gameplay.width}:${gameplay.height}:${gameplay.x}:${gameplay.y},scale=${dimensions.width}:${dimensions.height}:force_original_aspect_ratio=increase,crop=${dimensions.width}:${dimensions.height},setsar=1[game]`,
      `[faceSrc]crop=${facecam.width}:${facecam.height}:${facecam.x}:${facecam.y},scale=${pipWidth}:${pipHeight}:force_original_aspect_ratio=increase,crop=${pipWidth}:${pipHeight},setsar=1[face]`,
      `[game][face]overlay=W-w-48:H-h-48,setsar=1${subtitleFilter ? `,${subtitleFilter}` : ""}[v]`,
    ].join(";");
  }

  return [
    "[0:v]split=2[gameSrc][faceSrc]",
    `[gameSrc]crop=${gameplay.width}:${gameplay.height}:${gameplay.x}:${gameplay.y},scale=${dimensions.width}:${gamingLayout.layoutOrder === "gameplay-top" ? topSlotHeight : bottomSlotHeight}:force_original_aspect_ratio=increase,crop=${dimensions.width}:${gamingLayout.layoutOrder === "gameplay-top" ? topSlotHeight : bottomSlotHeight},setsar=1[game]`,
    `[faceSrc]crop=${facecam.width}:${facecam.height}:${facecam.x}:${facecam.y},scale=${dimensions.width}:${gamingLayout.layoutOrder === "gameplay-top" ? bottomSlotHeight : topSlotHeight}:force_original_aspect_ratio=increase,crop=${dimensions.width}:${gamingLayout.layoutOrder === "gameplay-top" ? bottomSlotHeight : topSlotHeight},setsar=1[face]`,
    `${stackInputs}vstack=inputs=2,setsar=1${subtitleFilter ? `,${subtitleFilter}` : ""}[v]`,
  ].join(";");
}

function toEvenCrop(crop: CropRect) {
  return {
    x: toEvenOffset(crop.x),
    y: toEvenOffset(crop.y),
    width: toEven(crop.width),
    height: toEven(crop.height),
  };
}

function toEvenOffset(value: number) {
  return Math.max(0, Math.floor(value / 2) * 2);
}

function toEven(value: number) {
  return Math.max(2, Math.floor(value / 2) * 2);
}

export function createOutputFileName(
  sourceName: string,
  aspectRatio: OutputAspectRatio,
  range?: { startSeconds: number; endSeconds: number },
  qualityPreset: ExportQualityPreset = "standard",
) {
  const safeName = sourceName.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9-_]+/g, "-");
  const rangeLabel = range
    ? `-${formatTimeForFileName(range.startSeconds)}s-${formatTimeForFileName(range.endSeconds)}s`
    : "";

  return `${safeName || "kangclipper"}-${aspectRatio.replace(":", "x")}${rangeLabel}-${qualityPreset}.mp4`;
}

function formatTimeForFileName(value: number) {
  return Number.isInteger(value) ? value.toString() : value.toFixed(1).replace(".", "-");
}

export function normalizeSubtitleText(text: string) {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .slice(0, 2)
    .join("\n")
    .slice(0, 160);
}

export function escapeDrawtextText(text: string) {
  return normalizeSubtitleText(text)
    .replace(/\\/g, "\\\\")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\\'")
    .replace(/%/g, "\\%")
    .replace(/,/g, "\\,")
    .replace(/\[/g, "\\[")
    .replace(/\]/g, "\\]")
    .replace(/;/g, "\\;")
    .replace(/\n/g, "\\n");
}

function createSubtitleDrawtextFilter(
  subtitle: ManualSubtitleSettings | undefined,
  dimensions: OutputDimensions,
) {
  if (!subtitle?.enabled || !normalizeSubtitleText(subtitle.text).trim()) {
    return null;
  }

  const fontSizeRatios = {
    small: 0.035,
    medium: 0.045,
    large: 0.06,
  };
  const yPositions = {
    top: "96",
    center: "(h-text_h)/2",
    bottom: "h-text_h-96",
  };
  const fontSize = Math.max(18, Math.round(dimensions.height * fontSizeRatios[subtitle.size]));

  return [
    `drawtext=text='${escapeDrawtextText(subtitle.text)}'`,
    "x=(w-text_w)/2",
    `y=${yPositions[subtitle.position]}`,
    `fontsize=${fontSize}`,
    "fontcolor=white",
    "borderw=4",
    "bordercolor=black",
  ].join(":");
}
