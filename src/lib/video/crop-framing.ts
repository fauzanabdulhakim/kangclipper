import type { CropRect, GamingLayoutSettings, OutputAspectRatio, ResizeHandle, VideoDimensions } from "@/types/video";

export function getCenteredCropRect(
  sourceWidth: number,
  sourceHeight: number,
  aspectRatio: OutputAspectRatio,
): CropRect {
  const [ratioWidth, ratioHeight] = aspectRatio.split(":").map(Number);
  const targetRatio = ratioWidth / ratioHeight;
  const sourceRatio = sourceWidth / sourceHeight;

  if (sourceRatio > targetRatio) {
    const width = sourceHeight * targetRatio;

    return roundCropRect({
      x: (sourceWidth - width) / 2,
      y: 0,
      width,
      height: sourceHeight,
    });
  }

  const height = sourceWidth / targetRatio;

  return roundCropRect({
    x: 0,
    y: (sourceHeight - height) / 2,
    width: sourceWidth,
    height,
  });
}

export function clampCropRect(crop: CropRect, dimensions: VideoDimensions): CropRect {
  const width = Math.min(crop.width, dimensions.width);
  const height = Math.min(crop.height, dimensions.height);
  const x = clamp(crop.x, 0, dimensions.width - width);
  const y = clamp(crop.y, 0, dimensions.height - height);

  return roundCropRect({ x, y, width, height });
}

export function moveCropRect(
  crop: CropRect,
  deltaX: number,
  deltaY: number,
  dimensions: VideoDimensions,
): CropRect {
  return clampCropRect(
    {
      ...crop,
      x: crop.x + deltaX,
      y: crop.y + deltaY,
    },
    dimensions,
  );
}

export function resizeCropRect(
  crop: CropRect,
  scale: number,
  dimensions: VideoDimensions,
): CropRect {
  const nextWidth = Math.max(2, Math.min(dimensions.width, crop.width * scale));
  const nextHeight = Math.max(2, Math.min(dimensions.height, crop.height * scale));
  const centerX = crop.x + crop.width / 2;
  const centerY = crop.y + crop.height / 2;

  return clampCropRect(
    {
      x: centerX - nextWidth / 2,
      y: centerY - nextHeight / 2,
      width: nextWidth,
      height: nextHeight,
    },
    dimensions,
  );
}

export function resizeCropRectFromHandle(
  crop: CropRect,
  handle: ResizeHandle,
  deltaX: number,
  deltaY: number,
  dimensions: VideoDimensions,
): CropRect {
  const nextCrop = { ...crop };

  if (handle.includes("w")) {
    nextCrop.x += deltaX;
    nextCrop.width -= deltaX;
  }

  if (handle.includes("e")) {
    nextCrop.width += deltaX;
  }

  if (handle.includes("n")) {
    nextCrop.y += deltaY;
    nextCrop.height -= deltaY;
  }

  if (handle.includes("s")) {
    nextCrop.height += deltaY;
  }

  nextCrop.width = Math.max(2, nextCrop.width);
  nextCrop.height = Math.max(2, nextCrop.height);

  return clampCropRect(nextCrop, dimensions);
}

export function resizeAspectCropRectFromCorner(
  crop: CropRect,
  handle: Extract<ResizeHandle, "nw" | "ne" | "sw" | "se">,
  deltaX: number,
  deltaY: number,
  dimensions: VideoDimensions,
  aspectRatio: OutputAspectRatio,
): CropRect {
  const ratio = getAspectRatioValue(aspectRatio);
  const horizontalDelta = handle.includes("e") ? deltaX : -deltaX;
  const verticalDelta = (handle.includes("s") ? deltaY : -deltaY) * ratio;
  const sizeDelta = Math.abs(horizontalDelta) > Math.abs(verticalDelta)
    ? horizontalDelta
    : verticalDelta;
  const anchorX = handle.includes("w") ? crop.x + crop.width : crop.x;
  const anchorY = handle.includes("n") ? crop.y + crop.height : crop.y;
  const maxWidthFromX = handle.includes("w") ? anchorX : dimensions.width - anchorX;
  const maxHeightFromY = handle.includes("n") ? anchorY : dimensions.height - anchorY;
  const maxWidth = Math.max(2, Math.min(maxWidthFromX, maxHeightFromY * ratio));
  const width = clamp(crop.width + sizeDelta, 2, maxWidth);
  const height = width / ratio;
  const x = handle.includes("w") ? anchorX - width : anchorX;
  const y = handle.includes("n") ? anchorY - height : anchorY;

  return clampCropRect({ x, y, width, height }, dimensions);
}

export function isValidCropRect(crop: CropRect, dimensions: VideoDimensions) {
  return (
    crop.width > 0 &&
    crop.height > 0 &&
    crop.x >= 0 &&
    crop.y >= 0 &&
    crop.x + crop.width <= dimensions.width &&
    crop.y + crop.height <= dimensions.height
  );
}

export function getDefaultGamingLayoutSettings(dimensions: VideoDimensions): GamingLayoutSettings {
  const facecamWidth = Math.max(2, Math.round(dimensions.width * 0.35));
  const facecamHeight = Math.max(2, Math.round(dimensions.height * 0.35));

  return {
    enabled: false,
    activeRegion: "gameplay",
    layoutOrder: "gameplay-top",
    gameplayRegion: clampCropRect(
      {
        x: 0,
        y: 0,
        width: dimensions.width,
        height: dimensions.height,
      },
      dimensions,
    ),
    facecamRegion: clampCropRect(
      {
        x: dimensions.width - facecamWidth,
        y: dimensions.height - facecamHeight,
        width: facecamWidth,
        height: facecamHeight,
      },
      dimensions,
    ),
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function getAspectRatioValue(aspectRatio: OutputAspectRatio) {
  const [width, height] = aspectRatio.split(":").map(Number);

  return width / height;
}

function roundCropRect(crop: CropRect): CropRect {
  return {
    x: Math.round(crop.x),
    y: Math.round(crop.y),
    width: Math.round(crop.width),
    height: Math.round(crop.height),
  };
}
