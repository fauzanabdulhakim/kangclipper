import { WatermarkPreview } from "@/components/video-preview";
import type { GamingLayoutSettings, LanguageCode, VideoDimensions, WatermarkSettings } from "@/types/video";

export type GamingLayoutControlsProps = {
  disabled?: boolean;
  embedded?: boolean;
  language?: LanguageCode;
  value?: GamingLayoutSettings;
  onChange: (value: GamingLayoutSettings) => void;
};

const layoutOrders = [
  { label: "Gameplay atas", value: "gameplay-top" as const },
  { label: "Facecam atas", value: "facecam-top" as const },
];

export function GamingLayoutControls({
  disabled = false,
  embedded = false,
  language = "id",
  value,
  onChange,
}: GamingLayoutControlsProps) {
  const canAdjust = Boolean(value && !disabled);

  function update(nextValue: Partial<GamingLayoutSettings>) {
    if (!value) {
      return;
    }

    onChange({ ...value, ...nextValue });
  }

  return (
    <section className={embedded ? "settings-pane" : "control-group"} aria-label="Gaming Layout">
      {!embedded ? <span className="group-label">Gaming Layout</span> : null}

      <div className="background-options gaming-layout-options" aria-label="Susunan Gaming Layout">
        {layoutOrders.map((layout) => (
          <button
            aria-pressed={value?.layoutOrder === layout.value}
            className={value?.layoutOrder === layout.value ? "active-option" : undefined}
            disabled={!canAdjust}
            key={layout.value}
            type="button"
            onClick={() => update({ layoutOrder: layout.value })}
          >
            {language === "id" ? layout.label : layout.value === "gameplay-top" ? "Gameplay top" : "Facecam top"}
          </button>
        ))}
      </div>

    </section>
  );
}

export function GamingCompositionPreview({
  dimensions,
  objectUrl,
  value,
  watermark,
  watermarkUrl,
}: {
  dimensions?: VideoDimensions;
  objectUrl?: string;
  value?: GamingLayoutSettings;
  watermark?: WatermarkSettings;
  watermarkUrl?: string;
}) {
  if (!value?.enabled) {
    return null;
  }

  return (
    <section className="video-stage gaming-preview-stage" aria-label="Preview hasil gaming">
      <div className="stage-header">
        <span className="macos-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>Preview Gaming 1080x1920</span>
      </div>
      <div
        className={`gaming-composition-preview ${value.layoutOrder}`}
        aria-label="Preview komposisi final Gaming Layout"
      >
        <div className={value.layoutOrder === "facecam-top" ? "game-slot bottom" : "game-slot top"}>
          <RegionVideo
            dimensions={dimensions}
            label="Gameplay"
            objectUrl={objectUrl}
            region={value.gameplayRegion}
          />
        </div>
        <div className={value.layoutOrder === "facecam-top" ? "face-slot top" : "face-slot bottom"}>
          <RegionVideo
            dimensions={dimensions}
            label="Facecam"
            objectUrl={objectUrl}
            region={value.facecamRegion}
          />
        </div>
        <WatermarkPreview value={watermark} objectUrl={watermarkUrl} />
      </div>
    </section>
  );
}

function RegionVideo({
  dimensions,
  label,
  objectUrl,
  region,
}: {
  dimensions?: VideoDimensions;
  label: string;
  objectUrl?: string;
  region: GamingLayoutSettings["gameplayRegion"];
}) {
  if (!dimensions || !objectUrl) {
    return <span>{label}</span>;
  }

  return (
    <div className="gaming-region-crop-preview" aria-label={`Preview ${label}`}>
      <video
        aria-hidden="true"
        muted
        playsInline
        preload="metadata"
        src={objectUrl}
        style={{
          height: `${(dimensions.height / region.height) * 100}%`,
          left: `${-(region.x / region.width) * 100}%`,
          top: `${-(region.y / region.height) * 100}%`,
          width: `${(dimensions.width / region.width) * 100}%`,
        }}
      />
      <strong>{label}</strong>
    </div>
  );
}
