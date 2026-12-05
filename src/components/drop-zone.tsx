"use client";

import { useCallback, useRef, useState } from "react";
import type { DragEvent, ReactNode } from "react";

type DropZoneProps = {
  onFileDrop: (file: File) => void;
  disabled?: boolean;
  dropLabel?: string;
  children: ReactNode;
  className?: string;
};

export function DropZone({
  onFileDrop,
  disabled = false,
  dropLabel = "Lepaskan video di sini",
  children,
  className = "",
}: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const dragCounter = useRef(0);

  const handleDragEnter = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
      if (disabled) return;

      dragCounter.current += 1;
      if (event.dataTransfer.types.includes("Files")) {
        setIsDragOver(true);
      }
    },
    [disabled],
  );

  const handleDragLeave = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
      if (disabled) return;

      dragCounter.current -= 1;
      if (dragCounter.current === 0) {
        setIsDragOver(false);
      }
    },
    [disabled],
  );

  const handleDragOver = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
    },
    [],
  );

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
      setIsDragOver(false);
      dragCounter.current = 0;
      if (disabled) return;

      const file = event.dataTransfer.files[0];
      if (file) {
        onFileDrop(file);
      }
    },
    [disabled, onFileDrop],
  );

  return (
    <div
      className={`${className} ${isDragOver ? "drop-zone-active" : ""}`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {children}
      {isDragOver && (
        <div className="drop-overlay" aria-hidden="true">
          <span>{dropLabel}</span>
        </div>
      )}
    </div>
  );
}
