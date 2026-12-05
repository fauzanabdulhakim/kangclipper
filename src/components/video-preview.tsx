import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent, SyntheticEvent } from "react";
import type {
  CropRect,
  GamingLayoutSettings,
  GamingRegionRole,
  LanguageCode,
  ResizeHandle,
  VideoDimensions,
  WatermarkSettings,
} from "@/types/video";

export type VideoPreviewProps = {
  objectUrl?: string;
  fileName?: string;
  durationSeconds?: number;
  crop?: CropRect;
  dimensions?: VideoDimensions;
  gamingLayout?: GamingLayoutSettings;
  watermark?: WatermarkSettings;
  watermarkUrl?: string;
  language?: LanguageCode;
  isProcessing?: boolean;
  isDirectUrlPreview?: boolean;
  onVideoElement?: (element: HTMLVideoElement | null) => void;
  onCropMove?: (deltaX: number, deltaY: number) => void;
  onCropResizeFromHandle?: (handle: ResizeHandle, deltaX: number, deltaY: number) => void;
  onGamingRegionMove?: (deltaX: number, deltaY: number) => void;
  onGamingRegionResize?: (scale: number) => void;
  onGamingRegionResizeFromHandle?: (handle: ResizeHandle, deltaX: number, deltaY: number) => void;
  onGamingRegionSelect?: (region: GamingRegionRole) => void;
  onLoadedMetadata: (durationSeconds: number, dimensions: VideoDimensions) => void;
  onError: () => void;
  onEmptyPreviewClick?: () => void;
  onChangeVideoClick?: () => void;
  onResetVideoClick?: () => void;
};

export function VideoPreview({
  objectUrl,
  fileName,
  durationSeconds,
  crop,
  dimensions,
  gamingLayout,
  watermark,
  watermarkUrl,
  language = "id",
  isProcessing = false,
  isDirectUrlPreview = false,
  onVideoElement,
  onCropMove,
  onCropResizeFromHandle,
  onGamingRegionMove,
  onGamingRegionResize,
  onGamingRegionResizeFromHandle,
  onGamingRegionSelect,
  onLoadedMetadata,
  onError,
  onEmptyPreviewClick,
  onChangeVideoClick,
  onResetVideoClick,
}: VideoPreviewProps) {
  const activeCropDragRef = useRef(false);
  const activeDragRegionRef = useRef<GamingRegionRole | null>(null);
  const activeCropResizeHandleRef = useRef<ResizeHandle | null>(null);
  const activeResizeRegionRef = useRef<GamingRegionRole | null>(null);
  const activeResizeHandleRef = useRef<ResizeHandle | null>(null);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const internalVideoRef = useRef<HTMLVideoElement | null>(null);
  const onVideoElementRef = useRef(onVideoElement);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  const labels = getVideoPreviewLabels(language);

  useEffect(() => {
    onVideoElementRef.current = onVideoElement;
  }, [onVideoElement]);

  function handleLoadedMetadata(event: SyntheticEvent<HTMLVideoElement>) {
    setCurrentTime(event.currentTarget.currentTime);
    onLoadedMetadata(event.currentTarget.duration, {
      width: event.currentTarget.videoWidth,
      height: event.currentTarget.videoHeight,
    });
  }

  function togglePlayback() {
    const video = internalVideoRef.current;

    if (!video) {
      return;
    }

    if (video.paused) {
      void video.play();
      return;
    }

    video.pause();
  }

  function handleSeek(value: string) {
    const nextTime = Number(value);

    if (!Number.isFinite(nextTime)) {
      return;
    }

    if (internalVideoRef.current) {
      internalVideoRef.current.currentTime = nextTime;
    }
    setCurrentTime(nextTime);
  }

  const setVideoElement = useCallback((element: HTMLVideoElement | null) => {
    internalVideoRef.current = element;
    onVideoElementRef.current?.(element);
  }, []);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dimensions || !lastPointerRef.current) {
      return;
    }

    // Gunakan selisih clientX/clientY agar drag bekerja konsisten di mouse dan layar sentuh mobile
    const deltaClientX = event.clientX - lastPointerRef.current.x;
    const deltaClientY = event.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: event.clientX, y: event.clientY };

    if (deltaClientX === 0 && deltaClientY === 0) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }

    const scaleX = dimensions.width / rect.width;
    const scaleY = dimensions.height / rect.height;

    if (activeResizeRegionRef.current && activeResizeHandleRef.current && onGamingRegionResizeFromHandle) {
      onGamingRegionResizeFromHandle(
        activeResizeHandleRef.current,
        deltaClientX * scaleX,
        deltaClientY * scaleY,
      );
      return;
    }

    if (activeResizeRegionRef.current && onGamingRegionResize) {
      const scale = 1 + (deltaClientX + deltaClientY) / 180;
      onGamingRegionResize(Math.max(0.85, Math.min(1.15, scale)));
      return;
    }

    if (activeDragRegionRef.current && onGamingRegionMove) {
      onGamingRegionMove(deltaClientX * scaleX, deltaClientY * scaleY);
      return;
    }

    if (activeCropResizeHandleRef.current && onCropResizeFromHandle) {
      onCropResizeFromHandle(
        activeCropResizeHandleRef.current,
        deltaClientX * scaleX,
        deltaClientY * scaleY,
      );
      return;
    }

    if (activeCropDragRef.current && !gamingLayout?.enabled && onCropMove) {
      onCropMove(deltaClientX * scaleX, deltaClientY * scaleY);
    }
  }

  function handlePointerUp() {
    activeCropDragRef.current = false;
    activeDragRegionRef.current = null;
    activeCropResizeHandleRef.current = null;
    activeResizeRegionRef.current = null;
    activeResizeHandleRef.current = null;
    lastPointerRef.current = null;
  }

  function handleCropPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (gamingLayout?.enabled || !onCropMove) {
      return;
    }
    event.stopPropagation();
    activeCropDragRef.current = true;
    lastPointerRef.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handleCropResizePointerDown(event: PointerEvent<HTMLSpanElement>, handle: ResizeHandle) {
    event.stopPropagation();
    activeCropResizeHandleRef.current = handle;
    lastPointerRef.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handleGamingPointerDown(event: PointerEvent<HTMLDivElement>, region: GamingRegionRole) {
    event.stopPropagation();
    activeDragRegionRef.current = region;
    lastPointerRef.current = { x: event.clientX, y: event.clientY };
    onGamingRegionSelect?.(region);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handleGamingResizePointerDown(
    event: PointerEvent<HTMLSpanElement>,
    region: GamingRegionRole,
    handle: ResizeHandle,
  ) {
    event.stopPropagation();
    activeResizeRegionRef.current = region;
    activeResizeHandleRef.current = handle;
    lastPointerRef.current = { x: event.clientX, y: event.clientY };
    onGamingRegionSelect?.(region);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  const cropStyle = crop && dimensions
    ? {
        left: `${(crop.x / dimensions.width) * 100}%`,
        top: `${(crop.y / dimensions.height) * 100}%`,
        width: `${(crop.width / dimensions.width) * 100}%`,
        height: `${(crop.height / dimensions.height) * 100}%`,
      }
    : undefined;
  const gameplayStyle = gamingLayout?.enabled && dimensions
    ? getOverlayStyle(gamingLayout.gameplayRegion, dimensions)
    : undefined;
  const facecamStyle = gamingLayout?.enabled && dimensions
    ? getOverlayStyle(gamingLayout.facecamRegion, dimensions)
    : undefined;
  const videoShellStyle = dimensions
    ? getVideoShellStyle(dimensions)
    : undefined;

  return (
    <div className="video-stage">
      <div className="stage-header">
        <span className="macos-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="stage-filename">{fileName ?? labels.previewVideo}</span>
        {objectUrl ? (
          <div className="stage-header-actions">
            {onChangeVideoClick ? (
              <button
                className="stage-action-button"
                disabled={isProcessing}
                type="button"
                onClick={onChangeVideoClick}
              >
                {labels.changeVideo}
              </button>
            ) : null}
            {onResetVideoClick ? (
              <button
                className="stage-action-button"
                disabled={isProcessing}
                type="button"
                onClick={onResetVideoClick}
              >
                {labels.resetVideo}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="stage-canvas">
        {objectUrl ? (
          <div
            className="video-preview-shell"
            style={videoShellStyle}
            onLostPointerCapture={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
          >
            <video
              className="video-preview"
              crossOrigin={isDirectUrlPreview ? "anonymous" : undefined}
              ref={setVideoElement}
              onError={onError}
              onLoadedMetadata={handleLoadedMetadata}
              onPause={() => setIsPaused(true)}
              onPlay={() => setIsPaused(false)}
              onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
              src={objectUrl}
            />
            {cropStyle && !gamingLayout?.enabled ? (
              <div className="crop-overlay" style={cropStyle} onPointerDown={handleCropPointerDown}>
                <WatermarkPreview value={watermark} objectUrl={watermarkUrl} />
                {cropResizeHandles.map((handle) => (
                  <span
                    aria-label={`Resize crop ${handle}`}
                    className={`crop-resize-handle resize-${handle}`}
                    key={handle}
                    onPointerDown={(event) => handleCropResizePointerDown(event, handle)}
                  />
                ))}
              </div>
            ) : null}
            {gameplayStyle ? (
              <div
                className="gaming-region-overlay gameplay-region"
                style={gameplayStyle}
                onPointerDown={(event) => handleGamingPointerDown(event, "gameplay")}
              >
                {labels.gameplay}
                <GamingResizeHandles region="gameplay" onPointerDown={handleGamingResizePointerDown} />
              </div>
            ) : null}
            {facecamStyle ? (
              <div
                className="gaming-region-overlay facecam-region"
                style={facecamStyle}
                onPointerDown={(event) => handleGamingPointerDown(event, "facecam")}
              >
                {labels.facecam}
                <GamingResizeHandles region="facecam" onPointerDown={handleGamingResizePointerDown} />
              </div>
            ) : null}
          </div>
        ) : (
          <button className="stage-illustration empty-preview-button" type="button" onClick={onEmptyPreviewClick}>
            {labels.uploadVideo}
          </button>
        )}
      </div>
      {objectUrl && typeof durationSeconds === "number" ? (
        <div className="video-controller" aria-label="Kontrol preview video">
          <button aria-label={isPaused ? labels.play : labels.pause} type="button" onClick={togglePlayback}>
            {isPaused ? "▶" : labels.pause}
          </button>
          <span>{formatSeconds(currentTime)}</span>
          <input
            aria-label={labels.seek}
            max={durationSeconds}
            min="0"
            step="0.1"
            type="range"
            value={Math.min(currentTime, durationSeconds)}
            onChange={(event) => handleSeek(event.target.value)}
          />
          <span>{formatSeconds(durationSeconds)}</span>
        </div>
      ) : null}
    </div>
  );
}

function getVideoPreviewLabels(language: LanguageCode) {
  return language === "id"
    ? {
        changeVideo: "Ganti video",
        facecam: "Facecam",
        gameplay: "Gameplay",
        pause: "Pause",
        play: "Play",
        previewVideo: "Preview Video",
        resetVideo: "Reset",
        seek: "Geser waktu preview video",
        uploadVideo: "Upload video untuk mulai",
      }
    : {
        changeVideo: "Change video",
        facecam: "Facecam",
        gameplay: "Gameplay",
        pause: "Pause",
        play: "Play",
        previewVideo: "Video Preview",
        resetVideo: "Reset",
        seek: "Seek preview video time",
        uploadVideo: "Upload video to start",
      };
}

const resizeHandles: ResizeHandle[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
const cropResizeHandles: ResizeHandle[] = ["nw", "ne", "sw", "se"];

function GamingResizeHandles({
  region,
  onPointerDown,
}: {
  region: GamingRegionRole;
  onPointerDown: (
    event: PointerEvent<HTMLSpanElement>,
    region: GamingRegionRole,
    handle: ResizeHandle,
  ) => void;
}) {
  return resizeHandles.map((handle) => (
    <span
      aria-label={`Resize ${region} ${handle}`}
      className={`gaming-resize-handle resize-${handle}`}
      key={handle}
      onPointerDown={(event) => onPointerDown(event, region, handle)}
    />
  ));
}

function getOverlayStyle(crop: CropRect, dimensions: VideoDimensions) {
  return {
    left: `${(crop.x / dimensions.width) * 100}%`,
    top: `${(crop.y / dimensions.height) * 100}%`,
    width: `${(crop.width / dimensions.width) * 100}%`,
    height: `${(crop.height / dimensions.height) * 100}%`,
  };
}

function getVideoShellStyle(dimensions: VideoDimensions) {
  const videoAspectRatio = dimensions.width / dimensions.height;
  const canvasAspectRatio = 16 / 9;
  const safeScale = 0.96;

  return {
    aspectRatio: `${dimensions.width} / ${dimensions.height}`,
    width: `${Math.min(100, (videoAspectRatio / canvasAspectRatio) * 100) * safeScale}%`,
  };
}

export function formatSeconds(value: number) {
  if (!Number.isFinite(value)) {
    return "00:00";
  }

  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60);

  return `${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;
}

export function WatermarkPreview({
  objectUrl,
  value,
}: {
  objectUrl?: string;
  value?: WatermarkSettings;
}) {
  if (!objectUrl || !value?.enabled || !value?.file) {
    return null;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt="Preview watermark"
      className={`watermark-preview watermark-${value.position}`}
      src={objectUrl}
      style={{ opacity: value.opacity, width: `${value.size * 100}%` }}
    />
  );
}
