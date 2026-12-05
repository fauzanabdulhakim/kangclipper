import { useState } from "react";
import type { ChangeEvent } from "react";
import type { LanguageCode, WatermarkPosition, WatermarkSettings } from "@/types/video";
import { validateWatermarkFile } from "@/lib/video/video-validation";

export type WatermarkSettingsProps = {
  disabled?: boolean;
  language?: LanguageCode;
  value: WatermarkSettings;
  onChange: (value: WatermarkSettings) => void;
};

const watermarkPositions: Array<{ label: string; value: WatermarkPosition }> = [
  { label: "Kiri atas", value: "top-left" },
  { label: "Kiri tengah", value: "middle-left" },
  { label: "Kiri bawah", value: "bottom-left" },
  { label: "Tengah", value: "center" },
  { label: "Kanan atas", value: "top-right" },
  { label: "Kanan tengah", value: "middle-right" },
  { label: "Kanan bawah", value: "bottom-right" },
];

const englishWatermarkPositionLabels: Record<WatermarkPosition, string> = {
  center: "Center",
  "bottom-left": "Left bottom",
  "bottom-right": "Right bottom",
  "middle-left": "Left middle",
  "middle-right": "Right middle",
  "top-left": "Left top",
  "top-right": "Right top",
};

export function WatermarkSettingsControl({ disabled = false, language = "id", value, onChange }: WatermarkSettingsProps) {
  const [fileError, setFileError] = useState<string | undefined>();
  const labels = language === "id"
    ? { opacity: "Opacity", size: "Ukuran", title: "Watermark gambar", toggleLabel: "Aktifkan watermark gambar", upload: "Upload watermark", help: "Support PNG, JPG, JPEG, WebP, GIF, BMP, dan AVIF (maks 15 MB, non-SVG)." }
    : { opacity: "Opacity", size: "Size", title: "Image watermark", toggleLabel: "Enable image watermark", upload: "Upload watermark", help: "Supports PNG, JPG, JPEG, WebP, GIF, BMP, and AVIF (max 15 MB, non-SVG)." };

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;

    const validationMessage = validateWatermarkFile(file);
    if (validationMessage) {
      setFileError(validationMessage);
      event.target.value = "";
      return;
    }

    setFileError(undefined);
    onChange({ ...value, file, fileName: file.name });
  }

  function toggleEnabled() {
    onChange({ ...value, enabled: !value.enabled });
  }

  return (
    <section className="watermark-settings" aria-labelledby="watermark-title">
      <div className="watermark-header">
        <h2 id="watermark-title">{labels.title}</h2>
        <label className="theme-toggle watermark-toggle">
          <input
            aria-label={labels.toggleLabel}
            checked={value.enabled}
            disabled={disabled}
            type="checkbox"
            onChange={toggleEnabled}
          />
          <i aria-hidden="true" />
        </label>
      </div>

      {value.enabled ? (
        <>
          <label className="upload-zone compact-upload">
            <input
              accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif,.png,.jpg,.jpeg,.webp,.gif,.bmp,.avif"
              disabled={disabled}
              type="file"
              onChange={handleFileChange}
            />
            <strong>{value.fileName ?? labels.upload}</strong>
            <small>{labels.help}</small>
          </label>
          {fileError ? <p className="error-message" role="alert">{fileError}</p> : null}

          <label className="watermark-opacity">
            <span>{labels.opacity}: {Math.round(value.opacity * 100)}%</span>
            <input
              disabled={disabled || !value.file}
              max="1"
              min="0.1"
              step="0.05"
              type="range"
              value={value.opacity}
              onChange={(event) => onChange({ ...value, opacity: Number(event.target.value) })}
            />
          </label>

          <label className="watermark-opacity">
            <span>{labels.size}: {Math.round(value.size * 100)}%</span>
            <input
              disabled={disabled || !value.file}
              max="0.4"
              min="0.08"
              step="0.01"
              type="range"
              value={value.size}
              onChange={(event) => onChange({ ...value, size: Number(event.target.value) })}
            />
          </label>

          <div className="background-options watermark-position-grid" aria-label="Posisi watermark">
            {watermarkPositions.map((position) => (
              <button
                aria-pressed={value.position === position.value}
                className={value.position === position.value ? "active-option" : undefined}
                disabled={disabled || !value.file}
                key={position.value}
                type="button"
                onClick={() => onChange({ ...value, position: position.value })}
              >
                {language === "id" ? position.label : englishWatermarkPositionLabels[position.value]}
              </button>
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}
