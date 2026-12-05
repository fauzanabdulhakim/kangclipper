import type { ClipResult, LanguageCode } from "@/types/video";

export type ProcessingStatusProps = {
  isProcessing: boolean;
  progress: number;
  message?: string;
  errorMessage?: string;
  result?: ClipResult;
  batchResults?: ClipResult[];
  language?: LanguageCode;
  onCancel?: () => void;
};

export function ProcessingStatus({
  isProcessing,
  progress,
  message,
  errorMessage,
  result,
  batchResults = [],
  language = "id",
  onCancel,
}: ProcessingStatusProps) {
  const displayProgressPercent = Math.round(Math.max(0, Math.min(1, progress)) * 100);
  const singleDownloadResult = result ?? (batchResults.length === 1 ? batchResults[0] : undefined);

  if (!isProcessing && !message && !errorMessage) {
    return null;
  }

  return (
    <section className="control-group processing-card" aria-live="polite">
      {errorMessage ? <p className="error-message" role="alert">{errorMessage}</p> : null}
      {message ? <p>{message}</p> : null}
      {isProcessing || message ? (
        <div className="progress-summary">
          <span>Progress</span>
          <strong>{displayProgressPercent}%</strong>
        </div>
      ) : null}
      {isProcessing || message ? (
        <div
          aria-label={`Progress pemrosesan ${displayProgressPercent}%`}
          className="progress-track"
          role="progressbar"
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={displayProgressPercent}
        >
          <span style={{ width: `${displayProgressPercent}%` }} />
        </div>
      ) : null}
      {isProcessing && onCancel ? (
        <button className="secondary-button processing-download" type="button" onClick={onCancel}>
          {language === "id" ? "Batalkan proses" : "Cancel export"}
        </button>
      ) : null}
      {!isProcessing && displayProgressPercent === 100 && batchResults.length > 1 ? (
        <button className="primary-action processing-download" type="button" onClick={() => downloadBatchResults(batchResults)}>
          {language === "id" ? "Download batch" : "Download batch"}
        </button>
      ) : null}
      {!isProcessing && displayProgressPercent === 100 && batchResults.length <= 1 && singleDownloadResult ? (
        <a className="primary-action processing-download" download={singleDownloadResult.fileName} href={singleDownloadResult.objectUrl}>
          {language === "id" ? "Download klip" : "Download clip"}
        </a>
      ) : null}
    </section>
  );
}

function downloadBatchResults(results: ClipResult[]) {
  results.forEach((result, index) => {
    window.setTimeout(() => {
      const link = document.createElement("a");
      link.download = result.fileName;
      link.href = result.objectUrl;
      document.body.appendChild(link);
      link.click();
      link.remove();
    }, index * 250);
  });
}
