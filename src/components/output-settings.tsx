import type {
  BackgroundMode,
  ExportQualityPreset,
  LanguageCode,
  OutputAspectRatio,
  OutputSettings,
} from "@/types/video";
import { supportsBackgroundMode } from "@/lib/video/video-validation";

export type OutputSettingsProps = {
  value: OutputSettings;
  disabled?: boolean;
  embedded?: boolean;
  isGamingSelected?: boolean;
  language?: LanguageCode;
  showQualityPresets?: boolean;
  onChange: (value: OutputSettings) => void;
  onGamingSelect?: () => void;
};

const aspectRatios: OutputAspectRatio[] = ["16:9", "3:4", "9:16", "1:1", "4:3"];
const qualityPresets: Array<{ value: ExportQualityPreset; label: string; description: string }> = [
  {
    value: "standard",
    label: "Standar",
    description: "Kualitas lebih rapi untuk export normal.",
  },
  {
    value: "light",
    label: "Ringan",
    description: "Resolusi lebih kecil dan proses lebih ramah device low-end.",
  },
];

export function OutputSettingsControl({
  value,
  disabled = false,
  embedded = false,
  isGamingSelected = false,
  language = "id",
  showQualityPresets = true,
  onChange,
  onGamingSelect,
}: OutputSettingsProps) {
  function updateAspectRatio(aspectRatio: OutputAspectRatio) {
    const nextBackgroundMode = supportsBackgroundMode(aspectRatio, value.backgroundMode)
      ? value.backgroundMode
      : "none";

    onChange({ ...value, aspectRatio, backgroundMode: nextBackgroundMode });
  }

  function updateBackgroundMode(backgroundMode: BackgroundMode) {
    if (!supportsBackgroundMode(value.aspectRatio, backgroundMode)) {
      return;
    }

    onChange({ ...value, backgroundMode });
  }

  function updateQualityPreset(qualityPreset: ExportQualityPreset) {
    onChange({ ...value, qualityPreset });
  }

  const canUseBlur = supportsBackgroundMode(value.aspectRatio, "blur");
  const labels = getOutputLabels(language);

  return (
    <section
      className={embedded ? "settings-pane" : "control-group"}
      aria-labelledby={embedded ? undefined : "output-settings-title"}
    >
      {!embedded ? <span className="group-label">Output</span> : null}
      {!embedded ? <h2 id="output-settings-title">{labels.title}</h2> : null}

      <div className="ratio-grid ratio-grid-active">
        {aspectRatios.map((ratio) => (
          <button
            aria-pressed={!isGamingSelected && value.aspectRatio === ratio}
            className={!isGamingSelected && value.aspectRatio === ratio ? "active-option" : undefined}
            disabled={disabled}
            key={ratio}
            type="button"
            onClick={() => updateAspectRatio(ratio)}
          >
            {ratio}
          </button>
        ))}
        <button
          aria-pressed={isGamingSelected}
          className={isGamingSelected ? "active-option" : undefined}
          disabled={disabled || !onGamingSelect}
          type="button"
          onClick={onGamingSelect}
        >
          {labels.gaming}
        </button>
      </div>

      {canUseBlur && !isGamingSelected ? (
        <div className="background-options" aria-label="Mode background">
          <button
            aria-pressed={value.backgroundMode === "none"}
            className={value.backgroundMode === "none" ? "active-option" : undefined}
            disabled={disabled}
            type="button"
            onClick={() => updateBackgroundMode("none")}
          >
            {labels.noBackground}
          </button>
          <button
            aria-pressed={value.backgroundMode === "blur"}
            className={value.backgroundMode === "blur" ? "active-option" : undefined}
            disabled={disabled}
            type="button"
            onClick={() => updateBackgroundMode("blur")}
          >
            {labels.blurBackground}
          </button>
        </div>
      ) : null}

      {showQualityPresets ? (
        <QualityPresetButtons
          disabled={disabled}
          language={language}
          value={value.qualityPreset}
          onChange={updateQualityPreset}
        />
      ) : null}

    </section>
  );
}

export function QualityPresetButtons({
  disabled = false,
  language = "id",
  value,
  onChange,
}: {
  disabled?: boolean;
  language?: LanguageCode;
  value: ExportQualityPreset;
  onChange: (value: ExportQualityPreset) => void;
}) {
  const labels = getOutputLabels(language);

  return (
    <div className="background-options quality-options" aria-label="Preset kualitas export">
      {qualityPresets.map((preset) => (
        <button
          aria-pressed={value === preset.value}
          className={value === preset.value ? "active-option" : undefined}
          disabled={disabled}
          key={preset.value}
          type="button"
          title={labels.quality[preset.value].description}
          onClick={() => onChange(preset.value)}
        >
          <span>{labels.quality[preset.value].label}</span>
          <small>{labels.quality[preset.value].description}</small>
        </button>
      ))}
    </div>
  );
}

function getOutputLabels(language: LanguageCode) {
  return language === "id"
    ? {
        blurBackground: "Background blur",
        gaming: "Gaming",
        noBackground: "Tanpa background",
        title: "Format hasil",
        quality: {
          light: { label: "Ringan", description: "Resolusi lebih kecil dan proses lebih ramah device low-end." },
          standard: { label: "Standar", description: "Kualitas lebih rapi untuk export normal." },
        },
      }
    : {
        blurBackground: "Blur background",
        gaming: "Gaming",
        noBackground: "No background",
        title: "Output format",
        quality: {
          light: { label: "Light", description: "Lower resolution and friendlier for low-end devices." },
          standard: { label: "Standard", description: "Cleaner quality for normal exports." },
        },
      };
}
