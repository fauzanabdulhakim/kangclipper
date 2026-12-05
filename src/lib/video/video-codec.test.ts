import { describe, expect, it } from "vitest";
import { detectUnsupportedVideoCodec } from "./video-codec";

describe("video-codec", () => {
  it("mendeteksi codec AV1 dari marker av01", async () => {
    const file = new File(["ftypiso4....av01"], "obs-av1.mp4", { type: "video/mp4" });

    await expect(detectUnsupportedVideoCodec(file)).resolves.toEqual(
      expect.objectContaining({ marker: "av01" }),
    );
  });

  it("menerima file tanpa marker codec tidak didukung", async () => {
    const file = new File(["ftypisom....avc1"], "h264.mp4", { type: "video/mp4" });

    await expect(detectUnsupportedVideoCodec(file)).resolves.toBeUndefined();
  });
});
