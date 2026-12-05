import { describe, expect, it } from "vitest";
import { createProcessingErrorMessage } from "./processing-error";

describe("processing-error", () => {
  it("memberi pesan aman untuk error FFmpeg", () => {
    expect(createProcessingErrorMessage(new Error("FFmpeg gagal memproses video."))).toContain(
      "range lebih pendek",
    );
  });

  it("memberi pesan aman untuk error memori browser", () => {
    expect(createProcessingErrorMessage(new Error("memory access out of bounds"))).toContain(
      "Memori browser tidak cukup",
    );
  });

  it("mempertahankan pesan produk yang sudah jelas", () => {
    expect(createProcessingErrorMessage(new Error("Direct URL menghasilkan file kosong."))).toBe(
      "Direct URL menghasilkan file kosong.",
    );
  });
});
