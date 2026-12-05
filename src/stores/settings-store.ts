import { create } from "zustand";
import { supportsBackgroundMode } from "@/lib/video/video-validation";
import type {
  ClipRange,
  ExportQualityPreset,
  LanguageCode,
  ManualSubtitleSettings,
  OutputAspectRatio,
  OutputSettings,
  WatermarkSettings,
} from "@/types/video";

type ThemeMode = "light" | "dark";

const validThemeModes = new Set<ThemeMode>(["light", "dark"]);
const validLanguages = new Set<LanguageCode>(["id", "en"]);
const validAspectRatios = new Set<OutputAspectRatio>(["16:9", "3:4", "9:16", "1:1", "4:3"]);
const validBackgroundModes = new Set<OutputSettings["backgroundMode"]>(["none", "blur"]);
const validQualityPresets = new Set<ExportQualityPreset>(["standard", "light"]);

const defaultOutputSettings: OutputSettings = {
  aspectRatio: "9:16",
  backgroundMode: "none",
  qualityPreset: "standard",
};

function sanitizeStoredOutputSettings(raw: unknown): OutputSettings {
  if (!raw || typeof raw !== "object") {
    return defaultOutputSettings;
  }

  const candidate = raw as Partial<OutputSettings>;
  const aspectRatio = candidate.aspectRatio && validAspectRatios.has(candidate.aspectRatio)
    ? candidate.aspectRatio
    : defaultOutputSettings.aspectRatio;
  const rawBackgroundMode = candidate.backgroundMode && validBackgroundModes.has(candidate.backgroundMode)
    ? candidate.backgroundMode
    : defaultOutputSettings.backgroundMode;
  const backgroundMode = supportsBackgroundMode(aspectRatio, rawBackgroundMode)
    ? rawBackgroundMode
    : "none";

  return {
    aspectRatio,
    backgroundMode,
    qualityPreset: candidate.qualityPreset && validQualityPresets.has(candidate.qualityPreset)
      ? candidate.qualityPreset
      : defaultOutputSettings.qualityPreset,
  };
}

type SettingsState = {
  range: ClipRange;
  outputSettings: OutputSettings;
  subtitle: ManualSubtitleSettings;
  watermark: WatermarkSettings;
  watermarkObjectUrl: string | undefined;
  themeMode: ThemeMode;
  language: LanguageCode;
  isSourceDialogOpen: boolean;
  isSourceDialogDirectMode: boolean;
  isHydrated: boolean;
};

type SettingsActions = {
  setRange: (range: ClipRange) => void;
  setOutputSettings: (settings: OutputSettings) => void;
  setSubtitle: (subtitle: ManualSubtitleSettings) => void;
  setWatermark: (watermark: WatermarkSettings) => void;
  clearWatermarkObjectUrl: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  setLanguage: (language: LanguageCode) => void;
  setIsSourceDialogOpen: (open: boolean) => void;
  setIsSourceDialogDirectMode: (direct: boolean) => void;
  updateAspectRatio: (aspectRatio: OutputAspectRatio) => void;
  updateQualityPreset: (qualityPreset: ExportQualityPreset) => void;
  toggleLanguage: () => void;
  toggleTheme: () => void;
  hydrateFromStorage: () => void;
};

function persistSettings(state: Pick<SettingsState, "themeMode" | "language" | "outputSettings">) {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(
      "kangclipper-settings",
      JSON.stringify({
        themeMode: state.themeMode,
        language: state.language,
        outputSettings: state.outputSettings,
      }),
    );
  } catch {
    // localStorage mungkin penuh atau disabled
  }
}

export const useSettingsStore = create<SettingsState & SettingsActions>()((set, get) => ({
  range: { startSeconds: 0, endSeconds: 5 },
  outputSettings: defaultOutputSettings,
  subtitle: { enabled: false, text: "", position: "bottom", size: "medium" },
  watermark: { enabled: false, opacity: 0.75, size: 0.18, position: "bottom-right" },
  watermarkObjectUrl: undefined,
  themeMode: "light",
  language: "id",
  isSourceDialogOpen: false,
  isSourceDialogDirectMode: false,
  isHydrated: false,

  hydrateFromStorage: () => {
    if (typeof window === "undefined" || get().isHydrated) return;

    // Dukung parameter ?lang=en atau ?lang=id agar alternates.languages di metadata berfungsi nyata
    const urlLang = new URLSearchParams(window.location.search).get("lang");
    const queryLanguage: LanguageCode | undefined =
      urlLang && validLanguages.has(urlLang as LanguageCode) ? (urlLang as LanguageCode) : undefined;

    try {
      const stored = localStorage.getItem("kangclipper-settings");
      if (!stored) {
        const nextLanguage = queryLanguage ?? "id";
        document.documentElement.lang = nextLanguage;
        set({ language: nextLanguage, isHydrated: true });
        return;
      }

      const parsed = JSON.parse(stored) as Record<string, unknown>;
      const nextTheme: ThemeMode = typeof parsed.themeMode === "string" && validThemeModes.has(parsed.themeMode as ThemeMode)
        ? (parsed.themeMode as ThemeMode)
        : "light";
      const storedLanguage: LanguageCode = typeof parsed.language === "string" && validLanguages.has(parsed.language as LanguageCode)
        ? (parsed.language as LanguageCode)
        : "id";
      const nextLanguage = queryLanguage ?? storedLanguage;

      document.documentElement.dataset.theme = nextTheme;
      document.documentElement.lang = nextLanguage;

      set({
        themeMode: nextTheme,
        language: nextLanguage,
        outputSettings: sanitizeStoredOutputSettings(parsed.outputSettings),
        isHydrated: true,
      });
    } catch {
      const nextLanguage = queryLanguage ?? "id";
      document.documentElement.lang = nextLanguage;
      set({ language: nextLanguage, isHydrated: true });
    }
  },

  setRange: (range) => set({ range }),

  setOutputSettings: (settings) => {
    set({ outputSettings: settings });
    persistSettings({ ...get(), outputSettings: settings });
  },

  setSubtitle: (subtitle) => set({ subtitle }),

  setWatermark: (watermark) => {
    const previousFile = get().watermark.file;
    let nextObjectUrl = get().watermarkObjectUrl;

    // Kelola Object URL watermark di luar render agar bebas kebocoran memori
    if (watermark.file !== previousFile) {
      if (nextObjectUrl) {
        URL.revokeObjectURL(nextObjectUrl);
      }
      nextObjectUrl = watermark.file ? URL.createObjectURL(watermark.file) : undefined;
    }

    set({ watermark, watermarkObjectUrl: nextObjectUrl });
  },

  clearWatermarkObjectUrl: () => {
    const { watermarkObjectUrl, watermark } = get();
    if (watermarkObjectUrl) {
      URL.revokeObjectURL(watermarkObjectUrl);
    }
    set({
      watermarkObjectUrl: undefined,
      watermark: { ...watermark, file: undefined, fileName: undefined },
    });
  },

  setThemeMode: (mode) => {
    set({ themeMode: mode });
    document.documentElement.dataset.theme = mode;
    persistSettings({ ...get(), themeMode: mode });
  },

  setLanguage: (language) => {
    set({ language });
    persistSettings({ ...get(), language });
  },

  setIsSourceDialogOpen: (open) => set({ isSourceDialogOpen: open }),
  setIsSourceDialogDirectMode: (direct) => set({ isSourceDialogDirectMode: direct }),

  updateAspectRatio: (aspectRatio) => {
    const { outputSettings } = get();
    const next = { ...outputSettings, aspectRatio, backgroundMode: "none" as const };
    set({ outputSettings: next });
    persistSettings({ ...get(), outputSettings: next });
  },

  updateQualityPreset: (qualityPreset) => {
    const { outputSettings } = get();
    const next = { ...outputSettings, qualityPreset };
    set({ outputSettings: next });
    persistSettings({ ...get(), outputSettings: next });
  },

  toggleLanguage: () => {
    const { language } = get();
    const next = language === "id" ? "en" : "id";
    set({ language: next });
    persistSettings({ ...get(), language: next });
  },

  toggleTheme: () => {
    const { themeMode } = get();
    const next = themeMode === "light" ? "dark" : "light";
    set({ themeMode: next });
    document.documentElement.dataset.theme = next;
    persistSettings({ ...get(), themeMode: next });
  },
}));
