import { create } from "zustand";
import type {
  CropRect,
  GamingLayoutSettings,
  VideoDimensions,
} from "@/types/video";
import {
  getCenteredCropRect,
  getDefaultGamingLayoutSettings,
  moveCropRect,
  resizeAspectCropRectFromCorner,
  resizeCropRect,
  resizeCropRectFromHandle,
} from "@/lib/video/crop-framing";
import type { OutputAspectRatio, ResizeHandle } from "@/types/video";

type VideoSourceState = {
  videoFile: File | null;
  directUrl: string;
  isDirectUrlPreview: boolean;
  objectUrl: string | undefined;
  durationSeconds: number | undefined;
  videoDimensions: VideoDimensions | undefined;
  crop: CropRect | undefined;
  gamingLayout: GamingLayoutSettings | undefined;
  inputError: string | undefined;
  ffmpegStatus: "idle" | "loading" | "ready" | "error";
  ffmpegStatusRef: "idle" | "loading" | "ready" | "error";
};

type VideoSourceActions = {
  setVideoFile: (file: File | null) => void;
  setDirectUrl: (url: string) => void;
  setIsDirectUrlPreview: (value: boolean) => void;
  setObjectUrl: (url: string | undefined) => void;
  setDurationSeconds: (seconds: number | undefined) => void;
  setVideoDimensions: (dimensions: VideoDimensions | undefined) => void;
  setCrop: (crop: CropRect | undefined) => void;
  setGamingLayout: (layout: GamingLayoutSettings | undefined) => void;
  setInputError: (error: string | undefined) => void;
  setFfmpegStatus: (status: "idle" | "loading" | "ready" | "error") => void;
  initCropForDimensions: (dimensions: VideoDimensions, aspectRatio: OutputAspectRatio) => void;
  initGamingForDimensions: (dimensions: VideoDimensions) => void;
  moveCrop: (deltaX: number, deltaY: number) => void;
  resizeCropFromCornerHandle: (handle: ResizeHandle, deltaX: number, deltaY: number, aspectRatio: OutputAspectRatio) => void;
  moveGamingRegion: (deltaX: number, deltaY: number) => void;
  resizeGamingRegion: (scale: number) => void;
  resizeGamingRegionFromHandle: (handle: ResizeHandle, deltaX: number, deltaY: number) => void;
  selectGamingRegion: (region: GamingLayoutSettings["activeRegion"]) => void;
  resetVideoSource: () => void;
};

const initialVideoSourceState: VideoSourceState = {
  videoFile: null,
  directUrl: "",
  isDirectUrlPreview: false,
  objectUrl: undefined,
  durationSeconds: undefined,
  videoDimensions: undefined,
  crop: undefined,
  gamingLayout: undefined,
  inputError: undefined,
  ffmpegStatus: "idle",
  ffmpegStatusRef: "idle",
};

export const useVideoStore = create<VideoSourceState & VideoSourceActions>()((set, get) => ({
  ...initialVideoSourceState,

  setVideoFile: (file) => set({ videoFile: file }),
  setDirectUrl: (url) => set({ directUrl: url }),
  setIsDirectUrlPreview: (value) => set({ isDirectUrlPreview: value }),
  setObjectUrl: (url) => set({ objectUrl: url }),
  setDurationSeconds: (seconds) => set({ durationSeconds: seconds }),
  setVideoDimensions: (dimensions) => set({ videoDimensions: dimensions }),
  setCrop: (crop) => set({ crop }),
  setGamingLayout: (layout) => set({ gamingLayout: layout }),
  setInputError: (error) => set({ inputError: error }),
  setFfmpegStatus: (status) => set({ ffmpegStatus: status, ffmpegStatusRef: status }),

  initCropForDimensions: (dimensions, aspectRatio) => {
    set({ crop: getCenteredCropRect(dimensions.width, dimensions.height, aspectRatio) });
  },

  initGamingForDimensions: (dimensions) => {
    set({ gamingLayout: getDefaultGamingLayoutSettings(dimensions) });
  },

  moveCrop: (deltaX, deltaY) => {
    const { crop, videoDimensions } = get();
    if (!crop || !videoDimensions) return;
    set({ crop: moveCropRect(crop, deltaX, deltaY, videoDimensions) });
  },

  resizeCropFromCornerHandle: (handle, deltaX, deltaY, aspectRatio) => {
    const { crop, videoDimensions } = get();
    if (!crop || !videoDimensions) return;
    if (handle !== "nw" && handle !== "ne" && handle !== "sw" && handle !== "se") return;
    set({ crop: resizeAspectCropRectFromCorner(crop, handle, deltaX, deltaY, videoDimensions, aspectRatio) });
  },

  moveGamingRegion: (deltaX, deltaY) => {
    const { gamingLayout, videoDimensions } = get();
    if (!gamingLayout || !videoDimensions) return;
    const activeKey = gamingLayout.activeRegion === "gameplay" ? "gameplayRegion" : "facecamRegion";
    set({
      gamingLayout: {
        ...gamingLayout,
        [activeKey]: moveCropRect(gamingLayout[activeKey], deltaX, deltaY, videoDimensions),
      },
    });
  },

  resizeGamingRegion: (scale) => {
    const { gamingLayout, videoDimensions } = get();
    if (!gamingLayout || !videoDimensions) return;
    const activeKey = gamingLayout.activeRegion === "gameplay" ? "gameplayRegion" : "facecamRegion";
    set({
      gamingLayout: {
        ...gamingLayout,
        [activeKey]: resizeCropRect(gamingLayout[activeKey], scale, videoDimensions),
      },
    });
  },

  resizeGamingRegionFromHandle: (handle, deltaX, deltaY) => {
    const { gamingLayout, videoDimensions } = get();
    if (!gamingLayout || !videoDimensions) return;
    const activeKey = gamingLayout.activeRegion === "gameplay" ? "gameplayRegion" : "facecamRegion";
    set({
      gamingLayout: {
        ...gamingLayout,
        [activeKey]: resizeCropRectFromHandle(gamingLayout[activeKey], handle, deltaX, deltaY, videoDimensions),
      },
    });
  },

  selectGamingRegion: (region) => {
    const { gamingLayout } = get();
    if (!gamingLayout) return;
    set({ gamingLayout: { ...gamingLayout, activeRegion: region } });
  },

  resetVideoSource: () => {
    const { objectUrl, isDirectUrlPreview, ffmpegStatus, ffmpegStatusRef } = get();
    if (objectUrl && !isDirectUrlPreview && objectUrl.startsWith("blob:")) {
      URL.revokeObjectURL(objectUrl);
    }
    // Pertahankan status FFmpeg agar tidak perlu preload ulang setelah reset video
    set({ ...initialVideoSourceState, ffmpegStatus, ffmpegStatusRef });
  },
}));
