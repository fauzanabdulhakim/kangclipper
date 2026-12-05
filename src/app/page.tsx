"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useShallow } from "zustand/react/shallow";
import { ClipControls } from "@/components/clip-controls";
import { DropZone } from "@/components/drop-zone";
import { ErrorBoundary } from "@/components/error-boundary";
import { GamingCompositionPreview, GamingLayoutControls } from "@/components/gaming-layout-controls";
import { KeyboardHintsModal } from "@/components/keyboard-hints-modal";
import { OutputSettingsControl, QualityPresetButtons } from "@/components/output-settings";
import { ProcessingStatus } from "@/components/processing-status";
import { SeoContentSection } from "@/components/seo-content-section";
import { SourceDialog } from "@/components/source-dialog";
import { ToastProvider, useToast } from "@/components/toast-provider";
import { VideoPreview } from "@/components/video-preview";
import { WatermarkSettingsControl } from "@/components/watermark-settings";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { getAppCopy } from "@/lib/i18n/copy";
import { createProcessingErrorMessage } from "@/lib/video/processing-error";
import { validateDirectVideoUrl, validateVideoFile } from "@/lib/video/video-validation";
import { useProcessingStore } from "@/stores/processing-store";
import { useSettingsStore } from "@/stores/settings-store";
import { useVideoStore } from "@/stores/video-store";
import type {
  ClipRange,
  ExportQualityPreset,
  GamingLayoutSettings,
  ResizeHandle,
  VideoDimensions,
} from "@/types/video";

const maxBatchClipItems = 5;
const defaultSeoCopy = getAppCopy("id");
const structuredDataJson = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "KangClipper",
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Web Browser",
      browserRequirements: "Requires modern browser with WebAssembly support",
      url: "https://kangclipper.my.id/",
      image: "https://kangclipper.my.id/og-image.png",
      screenshot: "https://kangclipper.my.id/og-image.png",
      description:
        "Potong video online cepat langsung di browser. Mendukung crop multi-rasio, batch clipping, watermark, background blur, dan format gaming tanpa login.",
      inLanguage: ["id", "en"],
      offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
      featureList: [
        "Potong video online",
        "Batch clipping",
        "Crop video multi-rasio (16:9, 9:16, 1:1, 3:4, 4:3)",
        "Watermark gambar kustom",
        "Background blur 2 layer untuk rasio 1:1, 3:4, dan 4:3",
        "Format gaming gameplay dan facecam",
        "Editor 100% browser-only tanpa login",
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: defaultSeoCopy.seoFaqs.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    },
  ],
});

export default function Home() {
  return (
    <ToastProvider>
      <ErrorBoundary>
        <HomeContent />
      </ErrorBoundary>
    </ToastProvider>
  );
}

function HomeContent() {
  const { addToast } = useToast();

  // Selector granular dengan useShallow agar perubahan state tidak relevan tidak memicu re-render berlebih
  const video = useVideoStore(
    useShallow((s) => ({
      videoFile: s.videoFile,
      directUrl: s.directUrl,
      isDirectUrlPreview: s.isDirectUrlPreview,
      objectUrl: s.objectUrl,
      durationSeconds: s.durationSeconds,
      videoDimensions: s.videoDimensions,
      crop: s.crop,
      gamingLayout: s.gamingLayout,
      inputError: s.inputError,
      ffmpegStatus: s.ffmpegStatus,
      setVideoFile: s.setVideoFile,
      setDirectUrl: s.setDirectUrl,
      setIsDirectUrlPreview: s.setIsDirectUrlPreview,
      setObjectUrl: s.setObjectUrl,
      setDurationSeconds: s.setDurationSeconds,
      setVideoDimensions: s.setVideoDimensions,
      setCrop: s.setCrop,
      setGamingLayout: s.setGamingLayout,
      setInputError: s.setInputError,
      initCropForDimensions: s.initCropForDimensions,
      initGamingForDimensions: s.initGamingForDimensions,
      moveCrop: s.moveCrop,
      resizeCropFromCornerHandle: s.resizeCropFromCornerHandle,
      moveGamingRegion: s.moveGamingRegion,
      resizeGamingRegion: s.resizeGamingRegion,
      resizeGamingRegionFromHandle: s.resizeGamingRegionFromHandle,
      selectGamingRegion: s.selectGamingRegion,
      resetVideoSource: s.resetVideoSource,
    })),
  );
  const settings = useSettingsStore(
    useShallow((s) => ({
      range: s.range,
      outputSettings: s.outputSettings,
      subtitle: s.subtitle,
      watermark: s.watermark,
      watermarkObjectUrl: s.watermarkObjectUrl,
      themeMode: s.themeMode,
      language: s.language,
      isSourceDialogOpen: s.isSourceDialogOpen,
      isSourceDialogDirectMode: s.isSourceDialogDirectMode,
      setRange: s.setRange,
      setOutputSettings: s.setOutputSettings,
      setWatermark: s.setWatermark,
      setThemeMode: s.setThemeMode,
      setIsSourceDialogOpen: s.setIsSourceDialogOpen,
      setIsSourceDialogDirectMode: s.setIsSourceDialogDirectMode,
      updateQualityPreset: s.updateQualityPreset,
      toggleLanguage: s.toggleLanguage,
    })),
  );
  const processing = useProcessingStore(
    useShallow((s) => ({
      isProcessing: s.isProcessing,
      progress: s.progress,
      processingMessage: s.processingMessage,
      processingError: s.processingError,
      hasStartedProcessing: s.hasStartedProcessing,
      processingRunId: s.processingRunId,
      clipResult: s.clipResult,
      thumbnail: s.thumbnail,
      batchClips: s.batchClips,
      setBatchClips: s.setBatchClips,
      setProcessingError: s.setProcessingError,
      clearClipResult: s.clearClipResult,
      clearThumbnail: s.clearThumbnail,
      clearBatchClipResults: s.clearBatchClipResults,
      resetProcessing: s.resetProcessing,
      cancelProcessing: s.cancelProcessing,
      handleProcessClip: s.handleProcessClip,
      handleProcessBatch: s.handleProcessBatch,
    })),
  );

  const videoElementRef = useRef<HTMLVideoElement | null>(null);
  const previewFileInputRef = useRef<HTMLInputElement | null>(null);
  const [showKeyboardHintsModal, setShowKeyboardHintsModal] = useState(false);
  const hasVideoLoaded = Boolean(video.objectUrl);
  const watermarkObjectUrl = settings.watermarkObjectUrl;

  useKeyboardShortcuts(videoElementRef);

  // Hydrate pengaturan dari localStorage setelah mount (mencegah SSR mismatch)
  useEffect(() => {
    useSettingsStore.getState().hydrateFromStorage();
  }, []);

  // Sinkronisasi atribut lang dokumen saat bahasa berubah
  useEffect(() => {
    document.documentElement.lang = settings.language;
  }, [settings.language]);

  const copy = getAppCopy(settings.language);

  // Pembersihan Object URL agar tidak bocor di memori browser
  useEffect(() => {
    return () => {
      if (video.objectUrl && video.objectUrl.startsWith("blob:")) {
        URL.revokeObjectURL(video.objectUrl);
      }
    };
  }, [video.objectUrl]);

  useEffect(() => {
    return () => { if (processing.clipResult?.objectUrl) URL.revokeObjectURL(processing.clipResult.objectUrl); };
  }, [processing.clipResult]);

  useEffect(() => {
    return () => { if (processing.thumbnail?.objectUrl) URL.revokeObjectURL(processing.thumbnail.objectUrl); };
  }, [processing.thumbnail]);

  useEffect(() => {
    return () => {
      // Bersihkan Object URL melalui action store agar state tidak menyimpan revoked blob URL saat remount
      useProcessingStore.getState().clearBatchClipResults();
      useSettingsStore.getState().clearWatermarkObjectUrl();
    };
  }, []);

  // Sinkronisasi tema ke atribut data-theme
  useEffect(() => {
    document.documentElement.dataset.theme = settings.themeMode;
  }, [settings.themeMode]);

  // Preload FFmpeg WASM secara lazy (dynamic import) hanya setelah metadata video tersedia
  useEffect(() => {
    const currentStatus = useVideoStore.getState().ffmpegStatusRef;
    if (!video.durationSeconds || currentStatus === "loading" || currentStatus === "ready") return;

    let isActive = true;
    const { setFfmpegStatus } = useVideoStore.getState();
    const { setProcessingError: setError, setProcessingMessage: setMessage } = useProcessingStore.getState();

    setFfmpegStatus("loading");
    setError(undefined);
    setMessage("Memuat FFmpeg WASM di background...");

    import("@/lib/video/ffmpeg-client")
      .then(({ getFfmpeg }) => getFfmpeg())
      .then(() => {
        if (!isActive) return;
        setFfmpegStatus("ready");
        setMessage("FFmpeg WASM siap dipakai.");
      })
      .catch((error) => {
        if (!isActive) return;
        setFfmpegStatus("error");
        setError(createProcessingErrorMessage(error));
        setMessage(undefined);
      });

    return () => { isActive = false; };
  }, [video.durationSeconds]);

  const batchResults = useMemo(() => {
    return processing.batchClips.flatMap((item) => (item.result ? [item.result] : []));
  }, [processing.batchClips]);

  function handleFirstVideoLoad() {
    const alreadyShown = localStorage.getItem("kangclipper-keyboard-hints-shown");
    const isMobile = window.matchMedia("(max-width: 880px)").matches;
    if (!alreadyShown && !isMobile) {
      setShowKeyboardHintsModal(true);
      localStorage.setItem("kangclipper-keyboard-hints-shown", "1");
    }
  }

  function handleFileSelect(file: File | null) {
    const validationMessage = validateVideoFile(file);

    video.setDurationSeconds(undefined);
    video.setVideoDimensions(undefined);
    video.setCrop(undefined);
    video.setGamingLayout(undefined);
    processing.clearClipResult();
    processing.clearThumbnail();
    processing.clearBatchClipResults();
    processing.setProcessingError(undefined);

    if (validationMessage) {
      video.setVideoFile(null);
      video.setObjectUrl(undefined);
      video.setInputError(validationMessage);
      addToast(validationMessage, "error");
      return;
    }

    video.setInputError(undefined);
    processing.setProcessingError(undefined);
    video.setIsDirectUrlPreview(false);
    video.setVideoFile(file);

    if (video.objectUrl && video.objectUrl.startsWith("blob:")) URL.revokeObjectURL(video.objectUrl);
    video.setObjectUrl(file ? URL.createObjectURL(file) : undefined);
    addToast(copy.toastVideoLoaded, "success");
    handleFirstVideoLoad();
  }

  function handleDropFile(file: File) {
    handleFileSelect(file);
    settings.setIsSourceDialogOpen(false);
    settings.setIsSourceDialogDirectMode(false);
  }

  function handlePreviewFileSelect(event: ChangeEvent<HTMLInputElement>) {
    handleFileSelect(event.target.files?.[0] ?? null);
    event.target.value = "";
    settings.setIsSourceDialogOpen(false);
    settings.setIsSourceDialogDirectMode(false);
  }

  function handleSourceDialogDirectSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationMessage = validateDirectVideoUrl(video.directUrl);
    if (validationMessage) {
      video.setInputError(validationMessage);
      addToast(validationMessage, "error");
      return;
    }
    handleDirectUrlSubmit();
    settings.setIsSourceDialogOpen(false);
    settings.setIsSourceDialogDirectMode(false);
  }

  function handleChooseLocalFile() {
    previewFileInputRef.current?.click();
  }

  function handleResetVideo() {
    if (processing.isProcessing) return;
    processing.resetProcessing();
    video.resetVideoSource();
    settings.setRange({ startSeconds: 0, endSeconds: 5 });
    addToast(copy.toastSessionReset, "info");
  }

  function handleCloseSourceDialog() {
    settings.setIsSourceDialogOpen(false);
    settings.setIsSourceDialogDirectMode(false);
  }

  function handleDirectUrlSubmit() {
    const validationMessage = validateDirectVideoUrl(video.directUrl);

    processing.clearClipResult();
    processing.clearThumbnail();
    processing.clearBatchClipResults();
    video.setDurationSeconds(undefined);
    video.setVideoDimensions(undefined);
    video.setCrop(undefined);
    video.setGamingLayout(undefined);

    if (validationMessage) {
      video.setInputError(validationMessage);
      video.setObjectUrl(undefined);
      video.setIsDirectUrlPreview(false);
      addToast(validationMessage, "error");
      return;
    }

    video.setInputError(undefined);
    processing.setProcessingError(undefined);
    video.setIsDirectUrlPreview(true);
    video.setObjectUrl(video.directUrl.trim());
    handleFirstVideoLoad();
  }

  function handleLoadedMetadata(nextDurationSeconds: number, dimensions: VideoDimensions) {
    video.setDurationSeconds(nextDurationSeconds);
    video.setVideoDimensions(dimensions);
    video.initCropForDimensions(dimensions, settings.outputSettings.aspectRatio);
    video.initGamingForDimensions(dimensions);
    settings.setRange({
      startSeconds: 0,
      endSeconds: Math.min(5, Math.max(0.1, nextDurationSeconds)),
    });
  }

  function handleOutputSettingsChange(nextSettings: typeof settings.outputSettings) {
    settings.setOutputSettings(nextSettings);
    processing.clearClipResult();
    processing.clearThumbnail();
    if (video.videoDimensions) {
      video.setCrop(undefined);
      video.initCropForDimensions(video.videoDimensions, nextSettings.aspectRatio);
    }
  }

  function handleRegularOutputSettingsChange(nextSettings: typeof settings.outputSettings) {
    handleOutputSettingsChange(nextSettings);
    if (video.gamingLayout) {
      video.setGamingLayout({ ...video.gamingLayout, enabled: false });
    }
  }

  function handleGamingFormatSelect() {
    if (video.gamingLayout) {
      video.setGamingLayout({ ...video.gamingLayout, enabled: true });
    }
  }

  function handleQualityPresetChange(qualityPreset: ExportQualityPreset) {
    settings.updateQualityPreset(qualityPreset);
  }

  function handleCropMove(deltaX: number, deltaY: number) {
    if (!video.videoDimensions) return;
    video.moveCrop(deltaX, deltaY);
  }

  function handleCropResizeFromHandle(handle: ResizeHandle, deltaX: number, deltaY: number) {
    if (!video.videoDimensions) return;
    video.resizeCropFromCornerHandle(handle, deltaX, deltaY, settings.outputSettings.aspectRatio);
  }

  function handleGamingRegionMove(deltaX: number, deltaY: number) {
    if (!video.videoDimensions) return;
    video.moveGamingRegion(deltaX, deltaY);
  }

  function handleGamingRegionSelect(region: GamingLayoutSettings["activeRegion"]) {
    video.selectGamingRegion(region);
  }

  function handleGamingRegionResize(scale: number) {
    if (!video.videoDimensions) return;
    video.resizeGamingRegion(scale);
  }

  function handleGamingRegionResizeFromHandle(handle: ResizeHandle, deltaX: number, deltaY: number) {
    if (!video.videoDimensions) return;
    video.resizeGamingRegionFromHandle(handle, deltaX, deltaY);
  }

  async function handleProcessClip() {
    await processing.handleProcessClip({
      videoFile: video.videoFile,
      directUrl: video.directUrl,
      isDirectUrlPreview: video.isDirectUrlPreview,
      crop: video.crop,
      gamingLayout: video.gamingLayout,
      range: settings.range,
      outputSettings: settings.outputSettings,
      subtitle: settings.subtitle,
      watermark: settings.watermark,
      ffmpegStatus: video.ffmpegStatus,
    });
    const latestError = useProcessingStore.getState().processingError;
    if (latestError) addToast(latestError, "error");
  }

  async function handleProcessBatch() {
    await processing.handleProcessBatch({
      videoFile: video.videoFile,
      directUrl: video.directUrl,
      isDirectUrlPreview: video.isDirectUrlPreview,
      crop: video.crop,
      gamingLayout: video.gamingLayout,
      range: settings.range,
      outputSettings: settings.outputSettings,
      subtitle: settings.subtitle,
      watermark: settings.watermark,
      ffmpegStatus: video.ffmpegStatus,
    });
    const latestError = useProcessingStore.getState().processingError;
    if (latestError) addToast(latestError, "error");
  }

  function handleAddBatchClip(previousRange: ClipRange) {
    processing.setBatchClips((items) => {
      if (items.length >= maxBatchClipItems - 1) return items;
      const nextStartSeconds = Math.max(0, previousRange.endSeconds);
      const nextEndSeconds = Math.min(video.durationSeconds ?? nextStartSeconds + 5, nextStartSeconds + 5);
      return [
        ...items,
        {
          id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          range: { startSeconds: nextStartSeconds, endSeconds: nextEndSeconds },
          status: "idle" as const,
        },
      ];
    });
  }

  function handleBatchClipRangeChange(id: string, nextRange: ClipRange) {
    processing.setBatchClips((items) =>
      items.map((item) => {
        if (item.id !== id) return item;
        if (item.result?.objectUrl) URL.revokeObjectURL(item.result.objectUrl);
        return { ...item, range: nextRange, status: "idle" as const, errorMessage: undefined, result: undefined };
      }),
    );
  }

  function handleRemoveBatchClip(id: string) {
    processing.setBatchClips((items) => {
      const item = items.find((current) => current.id === id);
      if (item?.result?.objectUrl) URL.revokeObjectURL(item.result.objectUrl);
      return items.filter((current) => current.id !== id);
    });
  }

  function handleRemoveRangeAt(index: number, id: string) {
    if (index === 0) {
      const firstBatchClip = processing.batchClips[0];
      if (!firstBatchClip) return;
      settings.setRange(firstBatchClip.range);
      handleRemoveBatchClip(firstBatchClip.id);
      return;
    }
    handleRemoveBatchClip(id);
  }

  const canProcess = Boolean(video.videoFile || video.isDirectUrlPreview);
  const completedBatchResults = useMemo(() => {
    if (processing.batchClips.length === 0) return [];
    return [...(processing.clipResult ? [processing.clipResult] : []), ...batchResults];
  }, [processing.batchClips.length, processing.clipResult, batchResults]);

  return (
    <main className="app-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: structuredDataJson,
        }}
      />

      <section className="hero-panel" aria-labelledby="hero-title">
        <div className="hero-card">
          <div className="hero-titlebar" aria-hidden="true">
            <span className="macos-dots"><i /><i /><i /></span>
          </div>
          <div className="header-preferences" aria-label="Pengaturan bahasa dan tema">
            <button aria-label="Ganti bahasa" className="language-icon-button" type="button" onClick={settings.toggleLanguage}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={settings.language === "id" ? "Bendera Indonesia" : "United Kingdom flag"} height={24} src={settings.language === "id" ? "/flags/id.svg" : "/flags/gb.svg"} width={34} />
            </button>
            <label className="theme-toggle">
              <input
                aria-label={copy.toggleDarkModeAria}
                checked={settings.themeMode === "dark"}
                type="checkbox"
                onChange={(e) => settings.setThemeMode(e.target.checked ? "dark" : "light")}
              />
              <i aria-hidden="true" />
            </label>
          </div>
          <div className="hero-copy">
            <h1 id="hero-title" suppressHydrationWarning>{copy.title}</h1>
            <p suppressHydrationWarning>{copy.description}</p>
          </div>
          <div className="illustration-card" aria-hidden="true">
            <div className="video-frame">
              <div className="crop-box"><span /><span /><span /><span /></div>
              <div className="timeline-bar">
                <span className="timeline-handle" />
                <span className="timeline-range" />
                <span className="timeline-handle end" />
              </div>
            </div>
            <div className="floating-badge">9:16</div>
            <div className="floating-badge alt">Crop Preview</div>
          </div>
        </div>
      </section>

      <section id="editor-preview" className={`editor-grid ${hasVideoLoaded ? "editor-grid--with-config" : ""}`} aria-label="Fondasi editor">
        <div className="preview-column">
          <DropZone dropLabel={copy.dropOverlay} onFileDrop={handleDropFile} className="video-stage-drop-wrapper">
            <VideoPreview
              durationSeconds={video.durationSeconds}
              crop={video.crop}
              dimensions={video.videoDimensions}
              fileName={video.videoFile?.name}
              gamingLayout={video.gamingLayout}
              isDirectUrlPreview={video.isDirectUrlPreview}
              isProcessing={processing.isProcessing}
              language={settings.language}
              objectUrl={video.objectUrl}
              watermark={settings.watermark}
              watermarkUrl={watermarkObjectUrl}
              onChangeVideoClick={() => {
                settings.setIsSourceDialogDirectMode(false);
                settings.setIsSourceDialogOpen(true);
              }}
              onCropMove={processing.isProcessing ? undefined : handleCropMove}
              onCropResizeFromHandle={processing.isProcessing ? undefined : handleCropResizeFromHandle}
              onError={() => {
                video.setInputError(copy.videoLoadErrorInline);
                addToast(copy.toastVideoError, "error");
              }}
              onGamingRegionMove={processing.isProcessing ? undefined : handleGamingRegionMove}
              onGamingRegionResize={processing.isProcessing ? undefined : handleGamingRegionResize}
              onGamingRegionResizeFromHandle={processing.isProcessing ? undefined : handleGamingRegionResizeFromHandle}
              onGamingRegionSelect={processing.isProcessing ? undefined : handleGamingRegionSelect}
              onLoadedMetadata={handleLoadedMetadata}
              onEmptyPreviewClick={() => settings.setIsSourceDialogOpen(true)}
              onResetVideoClick={handleResetVideo}
              onVideoElement={(element) => { videoElementRef.current = element; }}
            />
          </DropZone>
          <GamingCompositionPreview
            dimensions={video.videoDimensions}
            objectUrl={video.objectUrl}
            value={video.gamingLayout}
            watermark={settings.watermark}
            watermarkUrl={watermarkObjectUrl}
          />
        </div>

        {hasVideoLoaded ? (
          <aside className="control-panel" aria-label="Panel kontrol">
            <div className="config-titlebar" aria-hidden="true">
              <span className="macos-dots"><i /><i /><i /></span>
            </div>
            <ClipControls
              batchClips={processing.batchClips}
              canProcess={canProcess}
              durationSeconds={video.durationSeconds}
              isProcessing={processing.isProcessing}
              language={settings.language}
              key={video.durationSeconds ?? "no-duration"}
              maxBatchClips={maxBatchClipItems}
              watermarkSlot={(
                <WatermarkSettingsControl
                  disabled={processing.isProcessing}
                  language={settings.language}
                  value={settings.watermark}
                  onChange={settings.setWatermark}
                />
              )}
              outputSlot={(
                <section className="output-tab-card" aria-labelledby="output-settings-title">
                  <h2 id="output-settings-title">{copy.outputTitle}</h2>
                  <OutputSettingsControl
                    disabled={processing.isProcessing}
                    embedded
                    isGamingSelected={Boolean(video.gamingLayout?.enabled)}
                    language={settings.language}
                    showQualityPresets={!video.gamingLayout?.enabled}
                    value={settings.outputSettings}
                    onChange={handleRegularOutputSettingsChange}
                    onGamingSelect={handleGamingFormatSelect}
                  />
                  {video.gamingLayout?.enabled ? (
                    <GamingLayoutControls disabled={processing.isProcessing} embedded language={settings.language} value={video.gamingLayout} onChange={video.setGamingLayout} />
                  ) : null}
                  {video.gamingLayout?.enabled ? (
                    <QualityPresetButtons disabled={processing.isProcessing} language={settings.language} value={settings.outputSettings.qualityPreset} onChange={handleQualityPresetChange} />
                  ) : null}
                </section>
              )}
              processingSlot={(
                processing.hasStartedProcessing ? (
                  <ProcessingStatus
                    batchResults={completedBatchResults}
                    errorMessage={processing.processingError}
                    isProcessing={processing.isProcessing}
                    key={processing.processingRunId}
                    language={settings.language}
                    message={processing.processingMessage}
                    progress={processing.progress}
                    result={processing.clipResult}
                    onCancel={processing.cancelProcessing}
                  />
                ) : null
              )}
              range={settings.range}
              onAddBatchClip={handleAddBatchClip}
              onBatchClipRangeChange={handleBatchClipRangeChange}
              onProcessBatch={handleProcessBatch}
              onProcess={handleProcessClip}
              onRangeChange={settings.setRange}
              onRemoveBatchClip={handleRemoveBatchClip}
              onRemoveRangeAt={handleRemoveRangeAt}
            />
          </aside>
        ) : null}
      </section>

      <SeoContentSection copy={copy} />

      <footer className="site-footer">
        <div>
          <div className="footer-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="Logo KangClipper" height={42} src="/logo.svg" width={42} />
            <strong>KangClipper</strong>
          </div>
          <p suppressHydrationWarning>{copy.footerDesc}</p>
        </div>
        <span suppressHydrationWarning>
          © {new Date().getFullYear()} {copy.footerCredit}
        </span>
      </footer>

      <input accept="video/*" className="visually-hidden-file" ref={previewFileInputRef} type="file" onChange={handlePreviewFileSelect} />

      <SourceDialog
        directUrl={video.directUrl}
        inputError={video.inputError}
        isDirectMode={settings.isSourceDialogDirectMode}
        language={settings.language}
        open={settings.isSourceDialogOpen}
        onChooseLocalFile={handleChooseLocalFile}
        onClose={handleCloseSourceDialog}
        onDirectUrlChange={video.setDirectUrl}
        onDirectUrlSubmit={handleSourceDialogDirectSubmit}
        onEnableDirectMode={() => settings.setIsSourceDialogDirectMode(true)}
      />

      <KeyboardHintsModal
        language={settings.language}
        open={showKeyboardHintsModal}
        onClose={() => setShowKeyboardHintsModal(false)}
      />
    </main>
  );
}
