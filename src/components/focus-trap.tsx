"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

type FocusTrapProps = {
  children: ReactNode;
  active: boolean;
  onEscape?: () => void;
};

export function FocusTrap({ children, active, onEscape }: FocusTrapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  // Simpan callback onEscape di ref agar perubahan identitas fungsi tidak memicu ulang focus trap
  const onEscapeRef = useRef(onEscape);

  useEffect(() => {
    onEscapeRef.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    if (!active) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const container = containerRef.current;
    if (!container) return;

    const focusableSelectors = 'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';
    const focusableElements = container.querySelectorAll<HTMLElement>(focusableSelectors);
    const firstFocusable = focusableElements[0];

    let rafId: number | undefined;
    if (firstFocusable) {
      rafId = requestAnimationFrame(() => {
        // Hanya pindahkan fokus jika belum berada di dalam container dialog
        if (container && !container.contains(document.activeElement)) {
          firstFocusable.focus();
        }
      });
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onEscapeRef.current?.();
        return;
      }

      if (event.key !== "Tab") return;

      const currentFocusable = container?.querySelectorAll<HTMLElement>(focusableSelectors);
      if (!currentFocusable || currentFocusable.length === 0) return;

      const first = currentFocusable[0];
      const last = currentFocusable[currentFocusable.length - 1];

      if (event.shiftKey) {
        if (document.activeElement === first || !container?.contains(document.activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last || !container?.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      if (rafId !== undefined) cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [active]);

  return (
    <div ref={containerRef}>
      {children}
    </div>
  );
}
