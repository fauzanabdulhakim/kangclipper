import { create } from "zustand";
import type {
  BatchClipItem,
  ClipRange,
  ClipResult,
  ThumbnailResult,
} from "@/types/video";
import { clipVideo } from "@/lib/video/clip-video";
import { terminateFfmpeg } from "@/lib/video/ffmpeg-client";
import { createProcessingErrorMessage } from "@/lib/video/processing-error";
import { detectUnsupportedVideoCodec } from "@/lib/video/video-codec";
import { fetchDirectVideoFile } from "@/lib/video/video-url";
import { useVideoStore } from "@/stores/video-store";

type ProcessingState = {
  isProcessing: boolean;
  progress: number;
  processingMessage: string | undefined;
  processingError: string | undefined;
  hasStartedProcessing: boolean;
  processingRunId: number;
  clipResult: ClipResult | undefined;
  thumbnail: ThumbnailResult | undefined;
  thumbnailError: string | undefined;
  batchClips: BatchClipItem[];
};

type ProcessingActions = {
  setProgress: (progress: number) => void;
  setProcessingMessage: (message: string | undefined) => void;
  setProcessingError: (error: string | undefined) => void;
  setClipResult: (result: ClipResult | undefined) => void;
  setThumbnail: (thumbnail: ThumbnailResult | undefined) => void;
  setThumbnailError: (error: string | undefined) => void;
  setBatchClips: (clips: BatchClipItem[] | ((prev: BatchClipItem[]) => BatchClipItem[])) => void;
  clearClipResult: () => void;
  clearThumbnail: () => void;
  clearBatchClipResults: () => void;
  resetProcessing: () => void;
  cancelProcessing: () => void;
  handleProcessClip: (params: ProcessClipParams) => Promise<void>;
  handleProcessBatch: (params: ProcessClipParams) => Promise<void>;
  handleCaptureThumbnail: (video: HTMLVideoElement | null, sourceName?: string) => void;
};

export type ProcessClipParams = {
  videoFile: File | null;
  directUrl: string;
  isDirectUrlPreview: boolean;
  crop: import("@/types/video").CropRect | undefined;
  gamingLayout: import("@/types/video").GamingLayoutSettings | undefined;
  range: ClipRange;
  outputSettings: import("@/types/video").OutputSettings;
  subtitle: import("@/types/video").ManualSubtitleSettings;
  watermark: import("@/types/video").WatermarkSettings;
  ffmpegStatus: "idle" | "loading" | "ready" | "error";
};

function revokeClipResult(result?: ClipResult) {
  if (result?.objectUrl) URL.revokeObjectURL(result.objectUrl);
}

export const useProcessingStore = create<ProcessingState & ProcessingActions>()((set, get) => ({
  isProcessing: false,
  progress: 0,
  processingMessage: undefined,
  processingError: undefined,
  hasStartedProcessing: false,
  processingRunId: 0,
  clipResult: undefined,
  thumbnail: undefined,
  thumbnailError: undefined,
  batchClips: [],

  setProgress: (progress) => set({ progress }),
  setProcessingMessage: (message) => set({ processingMessage: message }),
  setProcessingError: (error) => set({ processingError: error }),
  setClipResult: (result) => set({ clipResult: result }),
  setThumbnail: (thumbnail) => set({ thumbnail }),
  setThumbnailError: (error) => set({ thumbnailError: error }),
  setBatchClips: (clips) => {
    if (typeof clips === "function") {
      set((state) => ({ batchClips: clips(state.batchClips) }));
    } else {
      set({ batchClips: clips });
    }
  },

  clearClipResult: () => {
    const { clipResult } = get();
    revokeClipResult(clipResult);
    set({ clipResult: undefined });
  },

  clearThumbnail: () => {
    const { thumbnail } = get();
    if (thumbnail?.objectUrl) URL.revokeObjectURL(thumbnail.objectUrl);
    set({ thumbnail: undefined, thumbnailError: undefined });
  },

  clearBatchClipResults: () => {
    const { batchClips } = get();
    batchClips.forEach((item) => revokeClipResult(item.result));
    set({
      batchClips: batchClips.map((item) => ({
        ...item,
        status: "idle" as const,
        errorMessage: undefined,
        result: undefined,
      })),
    });
  },

  resetProcessing: () => {
    const { clipResult, thumbnail, batchClips } = get();
    revokeClipResult(clipResult);
    if (thumbnail?.objectUrl) URL.revokeObjectURL(thumbnail.objectUrl);
    batchClips.forEach((item) => revokeClipResult(item.result));
    set((state) => ({
      isProcessing: false,
      progress: 0,
      processingMessage: undefined,
      processingError: undefined,
      hasStartedProcessing: false,
      processingRunId: state.processingRunId + 1,
      clipResult: undefined,
      thumbnail: undefined,
      thumbnailError: undefined,
      batchClips: [],
    }));
  },

  cancelProcessing: () => {
    if (!get().isProcessing) return;
    terminateFfmpeg();
    useVideoStore.getState().setFfmpegStatus("idle");
    set((state) => ({
      isProcessing: false,
      progress: 0,
      processingMessage: undefined,
      processingError: "Pemrosesan dibatalkan oleh pengguna.",
      processingRunId: state.processingRunId + 1,
    }));
  },

  handleProcessClip: async (params) => {
    const { clearClipResult } = get();

    if (!params.videoFile && !params.isDirectUrlPreview) {
      set({ processingError: "Pilih video lokal atau direct URL valid terlebih dahulu sebelum memproses klip." });
      return;
    }

    const nextRunId = get().processingRunId + 1;
    set({
      isProcessing: true,
      hasStartedProcessing: true,
      processingRunId: nextRunId,
      progress: 0,
      processingError: undefined,
      processingMessage: params.ffmpegStatus === "ready"
        ? "FFmpeg WASM siap. Memulai export..."
        : "Menyiapkan FFmpeg WASM di browser...",
    });
    clearClipResult();

    try {
      const sourceFile = params.videoFile ?? (await fetchDirectVideoFile(params.directUrl.trim()));
      if (get().processingRunId !== nextRunId) return;

      const unsupportedCodec = await detectUnsupportedVideoCodec(sourceFile);
      if (get().processingRunId !== nextRunId) return;

      if (unsupportedCodec) throw new Error(unsupportedCodec.message);

      if (!params.videoFile) {
        set({ processingMessage: "Direct URL berhasil diambil. Menyiapkan FFmpeg WASM..." });
      }

      const result = await clipVideo({
        file: sourceFile,
        crop: params.crop,
        gamingLayout: params.gamingLayout,
        range: params.range,
        settings: params.outputSettings,
        subtitle: params.subtitle,
        watermark: params.watermark,
        onProgress: (nextProgress) => {
          if (get().processingRunId !== nextRunId) return;
          set((state) => ({
            progress: Math.max(state.progress, nextProgress),
            processingMessage: "Memotong dan merender output video...",
          }));
        },
      });

      if (get().processingRunId !== nextRunId) {
        revokeClipResult(result);
        return;
      }

      set({ clipResult: result, processingMessage: "Klip berhasil dibuat.", progress: 1 });
    } catch (error) {
      if (get().processingRunId !== nextRunId) return;
      set({ processingError: createProcessingErrorMessage(error), processingMessage: undefined });
    } finally {
      if (get().processingRunId === nextRunId) {
        set({ isProcessing: false });
      }
    }
  },

  handleProcessBatch: async (params) => {
    const { batchClips, clearClipResult, clearBatchClipResults } = get();

    if (!params.videoFile && !params.isDirectUrlPreview) {
      set({ processingError: "Pilih video lokal atau direct URL valid terlebih dahulu sebelum memproses batch." });
      return;
    }

    if (batchClips.length === 0) {
      set({ processingError: "Tambahkan minimal satu range ke batch." });
      return;
    }

    const nextRunId = get().processingRunId + 1;
    set({
      isProcessing: true,
      hasStartedProcessing: true,
      processingRunId: nextRunId,
      progress: 0,
      processingError: undefined,
      processingMessage: "Memulai batch clipping di browser...",
    });
    clearClipResult();
    clearBatchClipResults();

    try {
      const sourceFile = params.videoFile ?? (await fetchDirectVideoFile(params.directUrl.trim()));
      if (get().processingRunId !== nextRunId) return;

      const unsupportedCodec = await detectUnsupportedVideoCodec(sourceFile);
      if (get().processingRunId !== nextRunId) return;

      if (unsupportedCodec) throw new Error(unsupportedCodec.message);

      const processItems: BatchClipItem[] = [
        { id: "primary", range: params.range, status: "processing" },
        ...batchClips,
      ];

      let succeededCount = 0;
      let failedCount = 0;

      for (const [index, item] of processItems.entries()) {
        if (get().processingRunId !== nextRunId) return;

        if (item.id !== "primary") {
          set((state) => ({
            batchClips: state.batchClips.map((current) =>
              current.id === item.id
                ? { ...current, status: "processing" as const, errorMessage: undefined }
                : current,
            ),
          }));
        }

        try {
          const result = await clipVideo({
            file: sourceFile,
            crop: params.crop,
            gamingLayout: params.gamingLayout,
            range: item.range,
            settings: params.outputSettings,
            subtitle: params.subtitle,
            watermark: params.watermark,
            outputNameSuffix: item.id === "primary" ? undefined : `batch-${index + 1}`,
            onProgress: (nextProgress) => {
              if (get().processingRunId !== nextRunId) return;
              set((state) => ({
                progress: Math.max(state.progress, (index + nextProgress) / processItems.length),
                processingMessage: `Memproses batch ${index + 1}/${processItems.length}...`,
              }));
            },
          });

          if (get().processingRunId !== nextRunId) {
            revokeClipResult(result);
            return;
          }

          succeededCount += 1;
          if (item.id === "primary") {
            set({ clipResult: result });
          } else {
            set((state) => ({
              batchClips: state.batchClips.map((current) =>
                current.id === item.id ? { ...current, status: "done" as const, result } : current,
              ),
            }));
          }
        } catch (error) {
          if (get().processingRunId !== nextRunId) return;
          failedCount += 1;
          const errorMessage = createProcessingErrorMessage(error);
          if (item.id === "primary") {
            set({ processingError: errorMessage });
          } else {
            set((state) => ({
              batchClips: state.batchClips.map((current) =>
                current.id === item.id
                  ? { ...current, status: "error" as const, errorMessage }
                  : current,
              ),
            }));
          }
        }
      }

      if (get().processingRunId !== nextRunId) return;

      if (succeededCount === 0) {
        set({
          progress: 0,
          processingMessage: undefined,
          processingError: get().processingError ?? "Semua klip batch gagal diproses. Coba range lebih pendek atau format lain.",
        });
      } else if (failedCount > 0) {
        set({
          progress: 1,
          processingMessage: `Batch selesai sebagian (${succeededCount}/${processItems.length} berhasil).`,
          processingError: get().processingError ?? `${failedCount} klip gagal diproses.`,
        });
      } else {
        set({ progress: 1, processingMessage: "Batch clipping selesai." });
      }
    } catch (error) {
      if (get().processingRunId !== nextRunId) return;
      set({ processingError: createProcessingErrorMessage(error), processingMessage: undefined });
    } finally {
      if (get().processingRunId === nextRunId) {
        set({ isProcessing: false });
      }
    }
  },

  handleCaptureThumbnail: (video, sourceName) => {
    if (!video || !video.videoWidth || !video.videoHeight) {
      set({ thumbnailError: "Video belum siap untuk membuat thumbnail." });
      return;
    }

    try {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas browser tidak tersedia.");

      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (!blob) {
          set({ thumbnailError: "Thumbnail gagal dibuat. Coba pause video di frame lain." });
          return;
        }

        const { clearThumbnail } = get();
        clearThumbnail();
        const safeName = (sourceName ?? "direct-video.mp4").replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9-_]+/g, "-");
        set({
          thumbnail: {
            fileName: `${safeName || "kangclipper"}-thumbnail.png`,
            objectUrl: URL.createObjectURL(blob),
          },
        });
      }, "image/png");
    } catch {
      set({
        thumbnailError: "Thumbnail gagal dibuat. Untuk Direct URL, server sumber harus mengizinkan akses canvas/CORS.",
      });
    }
  },
}));
