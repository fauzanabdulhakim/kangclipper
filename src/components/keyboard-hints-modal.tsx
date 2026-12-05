"use client";

import { FocusTrap } from "@/components/focus-trap";
import { getAppCopy } from "@/lib/i18n/copy";
import type { LanguageCode } from "@/types/video";

export type KeyboardHintsModalProps = {
  open: boolean;
  language: LanguageCode;
  onClose: () => void;
};

export function KeyboardHintsModal({ open, language, onClose }: KeyboardHintsModalProps) {
  if (!open) return null;

  const copy = getAppCopy(language);

  return (
    <div className="source-dialog-backdrop" role="presentation" onClick={onClose}>
      <FocusTrap active onEscape={onClose}>
        <section
          aria-labelledby="keyboard-hints-title"
          aria-modal="true"
          className="source-dialog keyboard-hints-dialog"
          role="dialog"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="source-dialog-titlebar">
            <span className="macos-dots" aria-hidden="true"><i /><i /><i /></span>
            <button aria-label={copy.close} type="button" onClick={onClose}>×</button>
          </div>
          <div className="keyboard-hints-content">
            <h2 id="keyboard-hints-title">{copy.keyboardHintsTitle}</h2>
            <p>{copy.keyboardHintsDesc}</p>
            <div className="keyboard-hints-list">
              {copy.keyboardHintsRows.map((row) => (
                <div className="keyboard-hint-row" key={row.key}>
                  <kbd>{row.key}</kbd>
                  <span>{row.desc}</span>
                </div>
              ))}
            </div>
            <button className="primary-action" type="button" onClick={onClose}>
              {copy.gotIt}
            </button>
          </div>
        </section>
      </FocusTrap>
    </div>
  );
}
