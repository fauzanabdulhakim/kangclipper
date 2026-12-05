import { describe, expect, it } from "vitest";
import {
  createOutputFileName,
  createVideoFilter,
  escapeDrawtextText,
  getOutputDimensions,
  normalizeBackgroundMode,
  normalizeSubtitleText,
} from "./output-rendering";

describe("output-rendering", () => {
  it("mengembalikan dimensi output sesuai aspect ratio", () => {
    expect(getOutputDimensions("16:9")).toEqual({ width: 1280, height: 720 });
    expect(getOutputDimensions("1:1")).toEqual({ width: 1080, height: 1080 });
    expect(getOutputDimensions("3:4")).toEqual({ width: 1080, height: 1440 });
    expect(getOutputDimensions("4:3")).toEqual({ width: 1440, height: 1080 });
    expect(getOutputDimensions("9:16")).toEqual({ width: 1080, height: 1920 });
  });

  it("menormalisasi background blur untuk ratio yang tidak didukung", () => {
    expect(normalizeBackgroundMode("9:16", "blur")).toBe("none");
    expect(normalizeBackgroundMode("1:1", "blur")).toBe("blur");
  });

  it("membuat filter output dengan crop rect", () => {
    const filter = createVideoFilter(
      { aspectRatio: "16:9", backgroundMode: "none", qualityPreset: "standard" },
      { x: 1, y: 2, width: 319, height: 179 },
    );

    expect(filter).toContain("crop=318:178:2:2");
    expect(filter).toContain("scale=1280:720");
    expect(filter).toContain("setsar=1[v]");
  });

  it("membuat filter background blur 2 layer", () => {
    const filter = createVideoFilter(
      { aspectRatio: "1:1", backgroundMode: "blur", qualityPreset: "standard" },
      { x: 0, y: 0, width: 100, height: 100 },
    );

    expect(filter).toContain("scale=1080:1920:force_original_aspect_ratio=increase");
    expect(filter).toContain("crop=1080:1920,boxblur=18:2,setsar=1[bg]");
    expect(filter).toContain("scale=1080:1080:force_original_aspect_ratio=increase,crop=1080:1080,setsar=1[fg]");
    expect(filter).toContain("[fg]");
    expect(filter).toContain("overlay=(W-w)/2:(H-h)/2");
  });

  it("membuat nama output aman", () => {
    expect(createOutputFileName("My Video!.mp4", "9:16")).toBe("My-Video--9x16-standard.mp4");
  });

  it("membuat nama output dengan range dan kualitas", () => {
    expect(
      createOutputFileName("My Video!.mp4", "9:16", { startSeconds: 1.5, endSeconds: 10 }, "light"),
    ).toBe("My-Video--9x16-1-5s-10s-light.mp4");
  });

  it("mengembalikan dimensi ringan untuk preset ringan", () => {
    expect(getOutputDimensions("9:16", "light")).toEqual({ width: 720, height: 1280 });
  });

  it("menambahkan subtitle drawtext di akhir filter", () => {
    const filter = createVideoFilter(
      { aspectRatio: "16:9", backgroundMode: "none", qualityPreset: "standard" },
      undefined,
      { enabled: true, text: "Halo KangClipper", position: "bottom", size: "medium" },
    );

    expect(filter).toContain("drawtext=");
    expect(filter).toContain("text='Halo KangClipper'");
    expect(filter).toMatch(/drawtext=.*\[v\]$/);
  });

  it("menempatkan subtitle setelah overlay background blur", () => {
    const filter = createVideoFilter(
      { aspectRatio: "1:1", backgroundMode: "blur", qualityPreset: "standard" },
      { x: 0, y: 0, width: 100, height: 100 },
      { enabled: true, text: "Halo", position: "top", size: "small" },
    );

    expect(filter).toMatch(/overlay=.*setsar=1,drawtext=.*\[v\]$/);
  });

  it("menormalisasi teks subtitle maksimal 2 baris dan 160 karakter", () => {
    const text = `${"a".repeat(120)}\n${"b".repeat(120)}\n${"c".repeat(120)}`;

    expect(normalizeSubtitleText(text)).toHaveLength(160);
    expect(normalizeSubtitleText("a\nb\nc")).toBe("a\nb");
  });

  it("escape karakter drawtext yang berisiko", () => {
    expect(escapeDrawtextText("Halo: '100%', [ok];\nnext")).toBe(
      "Halo\\: \\'100\\%\\'\\, \\[ok\\]\\;\\nnext",
    );
  });

  it("membuat filter Gaming Layout vertical stack", () => {
    const filter = createVideoFilter(
      { aspectRatio: "9:16", backgroundMode: "none", qualityPreset: "standard" },
      undefined,
      undefined,
      {
        enabled: true,
        activeRegion: "gameplay",
        layoutOrder: "gameplay-top",
        gameplayRegion: { x: 0, y: 0, width: 320, height: 180 },
        facecamRegion: { x: 192, y: 108, width: 128, height: 72 },
      },
    );

    expect(filter).toContain("split=2[gameSrc][faceSrc]");
    expect(filter).toContain("scale=1080:1344");
    expect(filter).toContain("scale=1080:576");
    expect(filter).toContain("vstack=inputs=2,setsar=1[v]");
  });

  it("membuat filter Gaming Layout ringan dengan subtitle di akhir", () => {
    const filter = createVideoFilter(
      { aspectRatio: "9:16", backgroundMode: "none", qualityPreset: "light" },
      undefined,
      { enabled: true, text: "Halo", position: "bottom", size: "medium" },
      {
        enabled: true,
        activeRegion: "facecam",
        layoutOrder: "gameplay-top",
        gameplayRegion: { x: 0, y: 0, width: 320, height: 180 },
        facecamRegion: { x: 192, y: 108, width: 128, height: 72 },
      },
    );

    expect(filter).toContain("scale=720:896");
    expect(filter).toContain("scale=720:384");
    expect(filter).toMatch(/vstack=.*setsar=1,drawtext=.*\[v\]$/);
  });

  it("membuat filter Gaming Layout facecam atas", () => {
    const filter = createVideoFilter(
      { aspectRatio: "9:16", backgroundMode: "none", qualityPreset: "standard" },
      undefined,
      undefined,
      {
        enabled: true,
        activeRegion: "facecam",
        layoutOrder: "facecam-top",
        gameplayRegion: { x: 0, y: 0, width: 320, height: 180 },
        facecamRegion: { x: 192, y: 108, width: 128, height: 72 },
      },
    );

    expect(filter).toContain("[face][game]vstack=inputs=2");
    expect(filter).toContain("[faceSrc]crop=128:72:192:108,scale=1080:576");
    expect(filter).toContain("[gameSrc]crop=320:180:0:0,scale=1080:1344");
  });

  it("membuat filter Gaming Layout PiP overlay", () => {
    const filter = createVideoFilter(
      { aspectRatio: "9:16", backgroundMode: "none", qualityPreset: "light" },
      undefined,
      undefined,
      {
        enabled: true,
        activeRegion: "facecam",
        layoutOrder: "pip-overlay",
        gameplayRegion: { x: 0, y: 0, width: 320, height: 180 },
        facecamRegion: { x: 192, y: 108, width: 128, height: 72 },
      },
    );

    expect(filter).toContain("scale=720:1280");
    expect(filter).toContain("overlay=W-w-48:H-h-48");
    expect(filter).toContain("setsar=1[v]");
  });
});
