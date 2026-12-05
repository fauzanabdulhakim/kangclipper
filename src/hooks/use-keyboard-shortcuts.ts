import { useEffect, type RefObject } from "react";
import { useSettingsStore } from "@/stores/settings-store";

const interactiveElementSelector = 'button, a[href], select, summary, [role="button"], [role="link"], [role="checkbox"], [role="switch"]';

export function useKeyboardShortcuts(videoRef: RefObject<HTMLVideoElement | null>) {
  const isSourceDialogOpen = useSettingsStore((s) => s.isSourceDialogOpen);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      const target = event.target as HTMLElement | null;
      if (!target) return;

      const tagName = target.tagName.toLowerCase();
      const isEditing = tagName === "input" || tagName === "textarea" || tagName === "select" || target.isContentEditable;

      if (isEditing) return;

      if (isSourceDialogOpen) {
        if (event.key === "Escape") {
          event.preventDefault();
          useSettingsStore.getState().setIsSourceDialogOpen(false);
        }
        return;
      }

      // Jangan jalankan pintasan video jika ada dialog modal aktif (mis. KeyboardHintsModal)
      if (document.querySelector('[role="dialog"]')) {
        return;
      }

      const videoElement = videoRef.current;
      // Jangan cegat tombol global jika belum ada video yang dimuat
      if (!videoElement) {
        return;
      }

      const isInteractiveElement = Boolean(target.closest(interactiveElementSelector));
      const isSliderElement = Boolean(target.closest('[role="slider"]'));

      switch (event.key) {
        case " ":
          // Jangan cegat Space saat fokus berada di tombol/kontrol interaktif (WCAG 2.1.1)
          if (isInteractiveElement) return;
          event.preventDefault();
          if (videoElement.paused) {
            void videoElement.play();
          } else {
            videoElement.pause();
          }
          break;

        case "k":
          event.preventDefault();
          if (videoElement.paused) {
            void videoElement.play();
          } else {
            videoElement.pause();
          }
          break;

        case "ArrowLeft":
          if (isSliderElement) return;
          event.preventDefault();
          videoElement.currentTime = Math.max(0, videoElement.currentTime - (event.shiftKey ? 5 : 1));
          break;

        case "ArrowRight":
          if (isSliderElement || !Number.isFinite(videoElement.duration)) return;
          event.preventDefault();
          videoElement.currentTime = Math.min(
            videoElement.duration,
            videoElement.currentTime + (event.shiftKey ? 5 : 1),
          );
          break;

        case "i":
        case "I":
          if (!Number.isFinite(videoElement.duration)) return;
          event.preventDefault();
          {
            const { range, setRange } = useSettingsStore.getState();
            setRange({ ...range, startSeconds: Math.max(0, videoElement.currentTime) });
          }
          break;

        case "o":
        case "O":
          if (!Number.isFinite(videoElement.duration)) return;
          event.preventDefault();
          {
            const { range, setRange } = useSettingsStore.getState();
            setRange({ ...range, endSeconds: Math.min(videoElement.duration, videoElement.currentTime) });
          }
          break;

        default:
          break;
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [videoRef, isSourceDialogOpen]);
}
