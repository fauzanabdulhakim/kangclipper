import { describe, expect, it } from "vitest";
import {
  clampCropRect,
  getCenteredCropRect,
  getDefaultGamingLayoutSettings,
  isValidCropRect,
  moveCropRect,
  resizeAspectCropRectFromCorner,
  resizeCropRect,
  resizeCropRectFromHandle,
} from "./crop-framing";

describe("crop-framing", () => {
  it("membuat crop tengah 9:16 dari video 16:9", () => {
    expect(getCenteredCropRect(320, 180, "9:16")).toEqual({
      x: 109,
      y: 0,
      width: 101,
      height: 180,
    });
  });

  it("membuat crop penuh jika ratio sama dengan sumber", () => {
    expect(getCenteredCropRect(320, 180, "16:9")).toEqual({
      x: 0,
      y: 0,
      width: 320,
      height: 180,
    });
  });

  it("membatasi crop agar tetap di dalam batas video", () => {
    expect(
      clampCropRect(
        { x: -20, y: 999, width: 100, height: 80 },
        { width: 320, height: 180 },
      ),
    ).toEqual({
      x: 0,
      y: 100,
      width: 100,
      height: 80,
    });
  });

  it("menggeser crop dan tetap clamp di batas video", () => {
    expect(
      moveCropRect(
        { x: 100, y: 20, width: 120, height: 90 },
        999,
        -999,
        { width: 320, height: 180 },
      ),
    ).toEqual({
      x: 200,
      y: 0,
      width: 120,
      height: 90,
    });
  });

  it("memvalidasi crop rect", () => {
    expect(isValidCropRect({ x: 0, y: 0, width: 320, height: 180 }, { width: 320, height: 180 })).toBe(true);
    expect(isValidCropRect({ x: 10, y: 0, width: 320, height: 180 }, { width: 320, height: 180 })).toBe(false);
  });

  it("membuat default region gaming yang valid", () => {
    const settings = getDefaultGamingLayoutSettings({ width: 320, height: 180 });

    expect(settings.enabled).toBe(false);
    expect(settings.layoutOrder).toBe("gameplay-top");
    expect(settings.gameplayRegion).toEqual({ x: 0, y: 0, width: 320, height: 180 });
    expect(settings.facecamRegion).toEqual({ x: 208, y: 117, width: 112, height: 63 });
    expect(isValidCropRect(settings.gameplayRegion, { width: 320, height: 180 })).toBe(true);
    expect(isValidCropRect(settings.facecamRegion, { width: 320, height: 180 })).toBe(true);
  });

  it("resize crop dari tengah dan tetap clamp di batas video", () => {
    expect(
      resizeCropRect(
        { x: 100, y: 50, width: 100, height: 60 },
        1.2,
        { width: 320, height: 180 },
      ),
    ).toEqual({ x: 90, y: 44, width: 120, height: 72 });

    expect(
      resizeCropRect(
        { x: 0, y: 0, width: 300, height: 170 },
        2,
        { width: 320, height: 180 },
      ),
    ).toEqual({ x: 0, y: 0, width: 320, height: 180 });
  });

  it("resize crop dari handle pojok dan sisi", () => {
    expect(
      resizeCropRectFromHandle(
        { x: 100, y: 50, width: 100, height: 60 },
        "nw",
        -10,
        -8,
        { width: 320, height: 180 },
      ),
    ).toEqual({ x: 90, y: 42, width: 110, height: 68 });

    expect(
      resizeCropRectFromHandle(
        { x: 100, y: 50, width: 100, height: 60 },
        "e",
        20,
        999,
        { width: 320, height: 180 },
      ),
    ).toEqual({ x: 100, y: 50, width: 120, height: 60 });
  });

  it("resize crop utama dari pojok dan menjaga rasio output", () => {
    expect(
      resizeAspectCropRectFromCorner(
        { x: 100, y: 50, width: 80, height: 80 },
        "se",
        20,
        4,
        { width: 320, height: 180 },
        "1:1",
      ),
    ).toEqual({ x: 100, y: 50, width: 100, height: 100 });

    expect(
      resizeAspectCropRectFromCorner(
        { x: 100, y: 50, width: 80, height: 80 },
        "nw",
        -20,
        -20,
        { width: 320, height: 180 },
        "1:1",
      ),
    ).toEqual({ x: 80, y: 30, width: 100, height: 100 });

    expect(
      resizeAspectCropRectFromCorner(
        { x: 109, y: 0, width: 101, height: 180 },
        "se",
        999,
        999,
        { width: 320, height: 180 },
        "9:16",
      ),
    ).toEqual({ x: 109, y: 0, width: 101, height: 180 });
  });
});
