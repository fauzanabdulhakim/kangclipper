import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useProcessingStore } from "./processing-store";
import { useSettingsStore } from "./settings-store";

function createMemoryStorage(initialEntries: Record<string, string> = {}) {
  const data = new Map<string, string>(Object.entries(initialEntries));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
    clear: () => {
      data.clear();
    },
  };
}

describe("useSettingsStore.hydrateFromStorage (DEC-012)", () => {
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;
  const originalLocalStorage = globalThis.localStorage;

  beforeEach(() => {
    useSettingsStore.setState({
      outputSettings: { aspectRatio: "9:16", backgroundMode: "none", qualityPreset: "standard" },
      themeMode: "light",
      language: "id",
      isHydrated: false,
    });
  });

  afterEach(() => {
    Object.defineProperty(globalThis, "window", { value: originalWindow, configurable: true, writable: true });
    Object.defineProperty(globalThis, "document", { value: originalDocument, configurable: true, writable: true });
    Object.defineProperty(globalThis, "localStorage", { value: originalLocalStorage, configurable: true, writable: true });
  });

  function mountBrowserBoundary(storedSettingsJson: string, search = "") {
    const storage = createMemoryStorage({ "kangclipper-settings": storedSettingsJson });
    Object.defineProperty(globalThis, "window", {
      value: { location: { search } },
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, "document", {
      value: { documentElement: { dataset: {}, lang: "id" } },
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, "localStorage", {
      value: storage,
      configurable: true,
      writable: true,
    });
  }

  it("menormalisasi backgroundMode blur menjadi none ketika aspectRatio 9:16 dari localStorage", () => {
    mountBrowserBoundary(
      JSON.stringify({
        outputSettings: {
          aspectRatio: "9:16",
          backgroundMode: "blur",
          qualityPreset: "standard",
        },
      }),
    );

    useSettingsStore.getState().hydrateFromStorage();

    expect(useSettingsStore.getState().outputSettings).toEqual({
      aspectRatio: "9:16",
      backgroundMode: "none",
      qualityPreset: "standard",
    });
  });

  it("mempertahankan backgroundMode blur ketika aspectRatio 1:1 yang mendukung blur", () => {
    mountBrowserBoundary(
      JSON.stringify({
        outputSettings: {
          aspectRatio: "1:1",
          backgroundMode: "blur",
          qualityPreset: "light",
        },
      }),
    );

    useSettingsStore.getState().hydrateFromStorage();

    expect(useSettingsStore.getState().outputSettings).toEqual({
      aspectRatio: "1:1",
      backgroundMode: "blur",
      qualityPreset: "light",
    });
  });
});

describe("lifecycle cleanup blob URL pada store (aman remount)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    useSettingsStore.setState({
      watermark: { enabled: false, opacity: 0.75, size: 0.18, position: "bottom-right" },
      watermarkObjectUrl: undefined,
    });
    useProcessingStore.setState({ batchClips: [] });
  });

  it("clearWatermarkObjectUrl mencabut blob URL dan mengosongkan state watermark tanpa menyisakan revoked URL", () => {
    const createSpy = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:watermark-1");
    const revokeSpy = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    const logoFile = new File(["png"], "logo.png", { type: "image/png" });

    useSettingsStore.getState().setWatermark({
      enabled: true,
      opacity: 0.8,
      size: 0.2,
      position: "top-right",
      file: logoFile,
      fileName: "logo.png",
    });

    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(useSettingsStore.getState().watermarkObjectUrl).toBe("blob:watermark-1");

    useSettingsStore.getState().clearWatermarkObjectUrl();

    expect(revokeSpy).toHaveBeenCalledWith("blob:watermark-1");
    expect(useSettingsStore.getState().watermarkObjectUrl).toBeUndefined();
    expect(useSettingsStore.getState().watermark.file).toBeUndefined();
  });

  it("clearBatchClipResults mencabut blob URL batch dan mereset item result di store", () => {
    const revokeSpy = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    useProcessingStore.setState({
      batchClips: [
        {
          id: "b1",
          range: { startSeconds: 0, endSeconds: 2 },
          status: "done",
          result: {
            fileName: "clip-batch-2.mp4",
            mimeType: "video/mp4",
            blob: new Blob(["mp4"], { type: "video/mp4" }),
            objectUrl: "blob:batch-1",
          },
        },
      ],
    });

    useProcessingStore.getState().clearBatchClipResults();

    expect(revokeSpy).toHaveBeenCalledWith("blob:batch-1");
    expect(useProcessingStore.getState().batchClips[0].result).toBeUndefined();
    expect(useProcessingStore.getState().batchClips[0].status).toBe("idle");
  });
});
