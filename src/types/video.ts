export type VideoSourceType = "local-file" | "direct-url";

export type LanguageCode = "id" | "en";

export type VideoInputMode = "local-file" | "direct-url";

export type OutputAspectRatio = "16:9" | "1:1" | "3:4" | "4:3" | "9:16";

export type BackgroundMode = "none" | "blur";

export type ExportQualityPreset = "standard" | "light";

export type VideoInput = {
  type: VideoSourceType;
  name?: string;
  url: string;
  file?: File;
  durationSeconds?: number;
};

export type ClipRange = {
  startSeconds: number;
  endSeconds: number;
};

export type OutputSettings = {
  aspectRatio: OutputAspectRatio;
  backgroundMode: BackgroundMode;
  qualityPreset: ExportQualityPreset;
};

export type CropRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type VideoDimensions = {
  width: number;
  height: number;
};

export type ClipResult = {
  fileName: string;
  mimeType: string;
  blob: Blob;
  objectUrl: string;
};

export type ThumbnailResult = {
  fileName: string;
  objectUrl: string;
};

export type BatchClipStatus = "idle" | "processing" | "done" | "error";

export type BatchClipItem = {
  id: string;
  range: ClipRange;
  status: BatchClipStatus;
  errorMessage?: string;
  result?: ClipResult;
};

export type ManualSubtitlePosition = "top" | "center" | "bottom";

export type ManualSubtitleSize = "small" | "medium" | "large";

export type ManualSubtitleSettings = {
  enabled: boolean;
  text: string;
  position: ManualSubtitlePosition;
  size: ManualSubtitleSize;
};

export type WatermarkPosition =
  | "top-left"
  | "middle-left"
  | "bottom-left"
  | "center"
  | "top-right"
  | "middle-right"
  | "bottom-right";

export type WatermarkSettings = {
  enabled: boolean;
  file?: File;
  fileName?: string;
  opacity: number;
  size: number;
  position: WatermarkPosition;
};

export type GamingRegionRole = "gameplay" | "facecam";

export type ResizeHandle = "n" | "s" | "e" | "w" | "nw" | "ne" | "sw" | "se";

export type GamingLayoutOrder = "gameplay-top" | "facecam-top" | "pip-overlay";

export type GamingLayoutSettings = {
  enabled: boolean;
  activeRegion: GamingRegionRole;
  layoutOrder: GamingLayoutOrder;
  gameplayRegion: CropRect;
  facecamRegion: CropRect;
};
