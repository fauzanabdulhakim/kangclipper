import { useState } from "react";
import type { ReactNode } from "react";
import type { BatchClipItem, ClipRange, LanguageCode } from "@/types/video";
import { validateClipRange } from "@/lib/video/video-validation";

export type ClipControlsProps = {
  range: ClipRange;
  durationSeconds?: number;
  canProcess?: boolean;
  batchClips?: BatchClipItem[];
  isProcessing?: boolean;
  language?: LanguageCode;
  maxBatchClips?: number;
  outputSlot?: ReactNode;
  processingSlot?: ReactNode;
  watermarkSlot?: ReactNode;
  onAddBatchClip?: (range: ClipRange) => void;
  onProcess: () => void;
  onProcessBatch?: () => void;
  onBatchClipRangeChange?: (id: string, range: ClipRange) => void;
  onRangeChange: (range: ClipRange) => void;
  onRemoveRangeAt?: (index: number, id: string) => void;
  onRemoveBatchClip?: (id: string) => void;
};

export function ClipControls({
  range,
  durationSeconds,
  canProcess = true,
  batchClips = [],
  isProcessing = false,
  language = "id",
  maxBatchClips = 5,
  outputSlot,
  processingSlot,
  watermarkSlot,
  onAddBatchClip,
  onBatchClipRangeChange,
  onProcess,
  onProcessBatch,
  onRangeChange,
  onRemoveRangeAt,
  onRemoveBatchClip,
}: ClipControlsProps) {
  const labels = getClipLabels(language);
  const hasDuration = typeof durationSeconds === "number" && Number.isFinite(durationSeconds);
  const rangeDisabled = isProcessing || !hasDuration;
  const rangeRows = [{ id: "primary", range, status: undefined, errorMessage: undefined }, ...batchClips];
  const totalTimeSeconds = Number(rangeRows.reduce((totalSeconds, item) => {
    if (!Number.isFinite(item.range.startSeconds) || !Number.isFinite(item.range.endSeconds)) {
      return totalSeconds;
    }

    return totalSeconds + Math.max(0, item.range.endSeconds - item.range.startSeconds);
  }, 0).toFixed(1));
  const primaryValidation = validateClipRange(range, durationSeconds);
  const canAddBatchClip = hasDuration
    && !isProcessing
    && canProcess
    && rangeRows.length < maxBatchClips;
  const isBatchMode = rangeRows.length > 1;
  const canProcessBatch = isBatchMode && areAllRangesValid() && !isProcessing && canProcess;
  const canProcessCurrent = isBatchMode
    ? canProcessBatch
    : primaryValidation.valid && !isProcessing && hasDuration && canProcess;

  function validateRow(itemRange: ClipRange) {
    if (!Number.isFinite(itemRange.startSeconds) || !Number.isFinite(itemRange.endSeconds)) {
      return {
        valid: false,
        message: labels.incompleteRange,
      };
    }

    return validateClipRange(itemRange, durationSeconds);
  }

  function areAllRangesValid() {
    return rangeRows.every((item) => validateRow(item.range).valid);
  }

  function updateRange(key: keyof ClipRange, value: string) {
    const nextValue = parseTimeInput(value);

    if (nextValue === undefined) {
      return;
    }

    onRangeChange({
      ...range,
      [key]: nextValue,
    });
  }

  function updateBatchRange(id: string, itemRange: ClipRange, key: keyof ClipRange, value: string) {
    const nextValue = parseTimeInput(value);

    if (nextValue === undefined) {
      return;
    }

    onBatchClipRangeChange?.(id, {
      ...itemRange,
      [key]: nextValue,
    });
  }

  function updateRangePart(key: keyof ClipRange, currentFormattedValue: string, part: "minutes" | "seconds", value: string) {
    const nextFormattedValue = updateTimeInputPart(currentFormattedValue, part, value);
    updateRange(key, nextFormattedValue);
  }

  function updateBatchRangePart(
    id: string,
    itemRange: ClipRange,
    key: keyof ClipRange,
    currentFormattedValue: string,
    part: "minutes" | "seconds",
    value: string,
  ) {
    const nextFormattedValue = updateTimeInputPart(currentFormattedValue, part, value);
    updateBatchRange(id, itemRange, key, nextFormattedValue);
  }

  return (
    <section className="control-group" aria-labelledby="clip-controls-title">
      <h2 id="clip-controls-title">{labels.title}</h2>
      <div className="time-range-list">
        {rangeRows.map((item, index) => {
          // Langsung format dari props range agar sinkron dengan shortcut I/O & penghapusan baris
          const formattedStart = formatTimeInput(item.range.startSeconds);
          const formattedEnd = formatTimeInput(item.range.endSeconds);
          const rowValidation = validateRow(item.range);
          const isLatestRow = index === rangeRows.length - 1;
          const canRemoveRow = rangeRows.length > 1;

          return (
            <div className="time-range-item" key={item.id}>
              <div className="time-range-row">
                <label>
                  <span>{rangeRows.length === 1 ? labels.startTime : `${labels.startTime} ${index + 1}`}</span>
                  <TimeSegmentInput
                    disabled={rangeDisabled}
                    value={formattedStart}
                    onPartChange={(part, value) => item.id === "primary"
                      ? updateRangePart("startSeconds", formattedStart, part, value)
                      : updateBatchRangePart(item.id, item.range, "startSeconds", formattedStart, part, value)}
                  />
                </label>
                <label>
                  <span>{rangeRows.length === 1 ? labels.endTime : `${labels.endTime} ${index + 1}`}</span>
                  <TimeSegmentInput
                    disabled={rangeDisabled}
                    value={formattedEnd}
                    onPartChange={(part, value) => item.id === "primary"
                      ? updateRangePart("endSeconds", formattedEnd, part, value)
                      : updateBatchRangePart(item.id, item.range, "endSeconds", formattedEnd, part, value)}
                  />
                </label>
                <div className="range-row-actions">
                  {isLatestRow ? (
                    <button
                      aria-label={labels.addRange}
                      className="add-range-button"
                      disabled={!canAddBatchClip}
                      type="button"
                      onClick={() => onAddBatchClip?.(item.range)}
                    >
                      +
                    </button>
                  ) : null}
                  {canRemoveRow ? (
                    <button
                      aria-label={`${labels.removeRange} ${index + 1}`}
                      className="remove-range-button"
                      disabled={isProcessing}
                      type="button"
                      onClick={() => onRemoveRangeAt ? onRemoveRangeAt(index, item.id) : onRemoveBatchClip?.(item.id)}
                    >
                      ×
                    </button>
                  ) : null}
                </div>
              </div>
              {hasDuration && !rowValidation.valid && rowValidation.message ? (
                <p className="error-message range-error-message" role="alert">
                  {rowValidation.message}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="time-total" aria-live="polite">
        <span>{labels.totalTime}</span>
        <strong>{hasDuration ? formatTimeInput(totalTimeSeconds) : "-"}</strong>
      </div>

      {watermarkSlot}

      {outputSlot}

      <button
        className="export-button"
        disabled={!canProcessCurrent}
        type="button"
        onClick={() => isBatchMode ? onProcessBatch?.() : onProcess()}
      >
        {isProcessing ? labels.processing : isBatchMode ? labels.processBatch : labels.processClip}
      </button>

      {processingSlot}
    </section>
  );
}

function getClipLabels(language: LanguageCode) {
  return language === "id"
    ? { addRange: "Tambah range batch", endTime: "End time", incompleteRange: "Isi waktu mulai dan selesai terlebih dahulu.", processing: "Memproses...", processBatch: "Proses batch", processClip: "Proses klip", removeRange: "Hapus range", startTime: "Start time", title: "Pilih waktu potong", totalTime: "Total time" }
    : { addRange: "Add batch range", endTime: "End time", incompleteRange: "Please fill in both start and end times.", processing: "Processing...", processBatch: "Process batch", processClip: "Process clip", removeRange: "Remove range", startTime: "Start time", title: "Choose clip time", totalTime: "Total time" };
}

function TimeSegmentInput({
  disabled,
  onPartChange,
  value,
}: {
  disabled: boolean;
  value: string;
  onPartChange: (part: "minutes" | "seconds", value: string) => void;
}) {
  const [focusedPart, setFocusedPart] = useState<"minutes" | "seconds">();
  const { minutes, seconds } = getTimeInputParts(value);
  const displayMinutes = focusedPart === "minutes" ? stripLeadingZeroes(minutes) : minutes.padStart(2, "0");
  const displaySeconds = focusedPart === "seconds" ? stripLeadingZeroes(seconds) : seconds.padStart(2, "0");

  return (
    <div className="time-segment-input">
      <input
        aria-label="Menit"
        disabled={disabled}
        inputMode="numeric"
        maxLength={3}
        value={displayMinutes}
        onChange={(event) => onPartChange("minutes", event.target.value)}
        onBlur={() => setFocusedPart(undefined)}
        onFocus={(event) => {
          setFocusedPart("minutes");
          event.currentTarget.select();
        }}
      />
      <span aria-hidden="true">:</span>
      <input
        aria-label="Detik"
        disabled={disabled}
        inputMode="numeric"
        maxLength={2}
        value={displaySeconds}
        onChange={(event) => onPartChange("seconds", event.target.value)}
        onBlur={() => setFocusedPart(undefined)}
        onFocus={(event) => {
          setFocusedPart("seconds");
          event.currentTarget.select();
        }}
      />
    </div>
  );
}

function stripLeadingZeroes(value: string) {
  const strippedValue = value.replace(/^0+(?=\d)/, "");

  return strippedValue || "0";
}

function updateTimeInputPart(value: string, part: "minutes" | "seconds", nextValue: string) {
  const parts = getTimeInputParts(value);
  const cleanValue = nextValue.replace(/\D/g, "");
  const minutes = part === "minutes" ? cleanValue : parts.minutes;
  const seconds = part === "seconds"
    ? Math.min(59, Number(cleanValue.slice(0, 2) || 0)).toString()
    : parts.seconds;

  return `${minutes || "0"}:${seconds || "0"}`;
}

function getTimeInputParts(value: string) {
  if (value.includes(":")) {
    const [minutes = "0", seconds = "0"] = value.split(":");

    return {
      minutes,
      seconds,
    };
  }

  const seconds = parseTimeInput(value) ?? 0;
  const minutesPart = Math.floor(seconds / 60);
  const secondsPart = Math.floor(seconds % 60);

  return {
    minutes: minutesPart.toString().padStart(2, "0"),
    seconds: secondsPart.toString().padStart(2, "0"),
  };
}

function parseTimeInput(value: string) {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return undefined;
  }

  if (!trimmedValue.includes(":")) {
    const seconds = Number(trimmedValue);

    return Number.isFinite(seconds) ? seconds : undefined;
  }

  const [minutesValue, secondsValue = "0"] = trimmedValue.split(":");
  const minutes = Number(minutesValue);
  const seconds = Number(secondsValue);

  if (!Number.isFinite(minutes) || !Number.isFinite(seconds)) {
    return undefined;
  }

  return minutes * 60 + seconds;
}

function formatTimeInput(value: number) {
  if (!Number.isFinite(value)) {
    return "00:00";
  }

  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60);

  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}
