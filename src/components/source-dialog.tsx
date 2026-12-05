"use client";

import type { FormEvent } from "react";
import { FocusTrap } from "@/components/focus-trap";
import { getAppCopy } from "@/lib/i18n/copy";
import type { LanguageCode } from "@/types/video";

export type SourceDialogProps = {
  open: boolean;
  isDirectMode: boolean;
  directUrl: string;
  inputError?: string;
  language: LanguageCode;
  onClose: () => void;
  onChooseLocalFile: () => void;
  onEnableDirectMode: () => void;
  onDirectUrlChange: (url: string) => void;
  onDirectUrlSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function SourceDialog({
  open,
  isDirectMode,
  directUrl,
  inputError,
  language,
  onClose,
  onChooseLocalFile,
  onEnableDirectMode,
  onDirectUrlChange,
  onDirectUrlSubmit,
}: SourceDialogProps) {
  if (!open) return null;

  const copy = getAppCopy(language);

  return (
    <div className="source-dialog-backdrop" role="presentation" onClick={onClose}>
      <FocusTrap active onEscape={onClose}>
        <section
          aria-labelledby="source-dialog-title"
          aria-modal="true"
          className="source-dialog"
          role="dialog"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="source-dialog-titlebar">
            <span className="macos-dots" aria-hidden="true"><i /><i /><i /></span>
            <button aria-label={copy.closeSourceAria} type="button" onClick={onClose}>
              {copy.close}
            </button>
          </div>
          <h2 id="source-dialog-title">{copy.sourceTitle}</h2>
          {!isDirectMode ? (
            <div className="source-dialog-actions">
              <button className="primary-action" type="button" onClick={onChooseLocalFile}>
                {copy.fileLocal}
              </button>
              <button className="secondary-button" type="button" onClick={onEnableDirectMode}>
                {copy.directUrl}
              </button>
            </div>
          ) : (
            <form className="url-form" onSubmit={onDirectUrlSubmit}>
              <label>
                <span>{copy.directUrlLabel}</span>
                <input
                  autoFocus
                  placeholder="https://example.com/video.mp4"
                  type="url"
                  value={directUrl}
                  onChange={(e) => onDirectUrlChange(e.target.value)}
                />
              </label>
              <button className="primary-action" type="submit">{copy.previewUrl}</button>
              {inputError ? <p className="error-message" role="alert">{inputError}</p> : null}
            </form>
          )}
        </section>
      </FocusTrap>
    </div>
  );
}
