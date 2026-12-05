import path from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

const fixtureVideo = path.join(process.cwd(), "tests", "fixtures", "sample.mp4");
const directVideoUrl = "https://cdn.example.test/video.mp4";

async function mockDirectVideoUrl(page: Page) {
  await page.route("**/video.mp4", async (route) => {
    await route.fulfill({
      path: fixtureVideo,
      contentType: "video/mp4",
      headers: { "access-control-allow-origin": "*" },
    });
  });
}

async function uploadVideo(page: Page) {
  await page.locator('input[type="file"]').setInputFiles(fixtureVideo);
  await page.waitForFunction(() => {
    const video = document.querySelector("video") as HTMLVideoElement | null;
    return Boolean(video?.videoWidth && video.videoHeight && video.readyState >= 2);
  });
  await dismissKeyboardHints(page);
}

async function dismissKeyboardHints(page: Page) {
  const hintsModal = page.locator(".keyboard-hints-dialog");
  if (await hintsModal.isVisible({ timeout: 2000 }).catch(() => false)) {
    await hintsModal.locator("button", { hasText: /Mengerti|Got it/i }).click();
    await expect(hintsModal).toBeHidden();
  }
}

async function openSourceDialog(page: Page) {
  await page.getByRole("button", { name: /Upload video untuk mulai|Upload video to start/i }).click();
}

// ─── Alur utama ──────────────────────────────────────────────

test("alur file lokal sampai export menampilkan download", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "Export runtime cukup diuji di desktop Chromium.");

  await page.goto("/");
  await uploadVideo(page);

  await expect(page.getByText("sample.mp4").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Format hasil" })).toBeVisible();

  await page.getByRole("button", { name: "16:9" }).click();

  const prosesButton = page.getByRole("button", { name: "Proses klip" });
  await expect(prosesButton).toBeEnabled({ timeout: 15_000 });
  await prosesButton.click();

  await expect(page.getByText("Klip berhasil dibuat").last()).toBeVisible({ timeout: 45_000 });
  await expect(page.locator(".progress-summary").getByText("100%", { exact: true })).toBeVisible();
  const downloadLink = page.getByRole("link", { name: "Download klip" });
  await expect(downloadLink).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await downloadLink.click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("sample-16x9-0s-1s-standard.mp4");
});

// ─── Source dialog ───────────────────────────────────────────

test("URL YouTube ditolak sebagai platform belum didukung", async ({ page }) => {
  await page.goto("/");
  await openSourceDialog(page);

  await page.getByRole("button", { name: "Direct URL" }).click();
  await page.getByRole("textbox", { name: "Direct video URL" }).fill("https://youtube.com/watch?v=test");
  await page.getByRole("button", { name: "Preview URL" }).click();

  await expect(
    page.locator(".source-dialog .error-message"),
  ).toBeVisible();
});

test("path lokal di Direct URL diarahkan ke File lokal", async ({ page }) => {
  await page.goto("/");
  await openSourceDialog(page);

  await page.getByRole("button", { name: "Direct URL" }).click();
  await page.getByRole("textbox", { name: "Direct video URL" }).fill("C:\\videos\\sample.mp4");
  await page.getByRole("button", { name: "Preview URL" }).click();

  await expect(page.locator(".source-dialog .error-message")).toBeVisible();
});

test("direct URL CORS-valid bisa diexport", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "Export direct URL cukup diuji di desktop Chromium.");

  await mockDirectVideoUrl(page);
  await page.goto("/");
  await openSourceDialog(page);

  await page.getByRole("button", { name: "Direct URL" }).click();
  await page.getByRole("textbox", { name: "Direct video URL" }).fill(directVideoUrl);
  await page.getByRole("button", { name: "Preview URL" }).click();

  await dismissKeyboardHints(page);
  await page.getByRole("button", { name: "16:9" }).click();
  await page.getByRole("button", { name: "Proses klip" }).click();

  await expect(page.getByText("Klip berhasil dibuat").last()).toBeVisible({ timeout: 45_000 });
  const downloadLink = page.getByRole("link", { name: "Download klip" });
  const downloadPromise = page.waitForEvent("download");
  await downloadLink.click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("video-16x9-0s-1s-standard.mp4");
});

// ─── Output settings ────────────────────────────────────────

test("background blur aktif saat ratio mendukung", async ({ page }) => {
  await page.goto("/");
  await uploadVideo(page);

  await page.getByRole("button", { name: "1:1" }).click();
  const blurButton = page.getByRole("button", { name: "Background blur" });

  await expect(blurButton).toBeEnabled();
  await blurButton.click();
  await expect(blurButton).toHaveClass(/active-option/);
});

test("quality preset bisa diubah", async ({ page }) => {
  await page.goto("/");
  await uploadVideo(page);

  const ringanButton = page.getByRole("button", { name: "Ringan" });
  await expect(ringanButton).toBeVisible();
  await ringanButton.click();
  await expect(ringanButton).toHaveClass(/active-option/);
});

// ─── Batch clipping ─────────────────────────────────────────

test("batch clipping lokal membuat beberapa hasil", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "Batch export cukup diuji di desktop Chromium.");
  test.skip(true, "Fixture video cuma 1 detik, batch butuh durasi > 2 detik.");

  await page.goto("/");
  await uploadVideo(page);
});

// ─── Watermark ───────────────────────────────────────────────

test("watermark toggle menyembunyikan pengaturan", async ({ page }) => {
  await page.goto("/");
  await uploadVideo(page);

  const watermarkSection = page.locator(".watermark-settings");
  const watermarkToggle = watermarkSection.locator(".watermark-toggle");

  await expect(watermarkToggle.locator("input")).not.toBeChecked();

  const uploadLabel = watermarkSection.locator(".upload-zone");
  await expect(uploadLabel).toBeHidden();

  await watermarkToggle.click();
  await expect(watermarkToggle.locator("input")).toBeChecked();
  await expect(uploadLabel).toBeVisible();

  await watermarkToggle.click();
  await expect(watermarkToggle.locator("input")).not.toBeChecked();
  await expect(uploadLabel).toBeHidden();
});

// ─── Config visibility ──────────────────────────────────────

test("config panel tersembunyi sebelum upload video", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator(".control-panel")).toBeHidden();
  await expect(page.getByRole("heading", { name: "Format hasil" })).toBeHidden();
  await expect(page.getByRole("button", { name: "Proses klip" })).toBeHidden();
});

test("config panel muncul setelah upload video", async ({ page }) => {
  await page.goto("/");
  await uploadVideo(page);

  await expect(page.locator(".control-panel")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Format hasil" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Proses klip" })).toBeVisible();
});

// ─── Theme & language ───────────────────────────────────────

test("theme toggle berfungsi", async ({ page }) => {
  await page.goto("/");

  const toggleLabel = page.locator(".theme-toggle");
  const checkbox = toggleLabel.locator("input");

  await expect(checkbox).not.toBeChecked();

  await toggleLabel.click();
  await expect(checkbox).toBeChecked();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await toggleLabel.click();
  await expect(checkbox).not.toBeChecked();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("language toggle berfungsi", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /Potong video cepat/ })).toBeVisible();

  await page.getByRole("button", { name: "Ganti bahasa" }).click();
  await expect(page.getByRole("heading", { name: /Cut videos fast/ })).toBeVisible();

  await page.getByRole("button", { name: "Ganti bahasa" }).click();
  await expect(page.getByRole("heading", { name: /Potong video cepat/ })).toBeVisible();
});

// ─── Keyboard hints ─────────────────────────────────────────

test("keyboard hints modal muncul sekali saat upload pertama", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile-chrome", "Keyboard hints tidak tampil di mobile.");

  await page.goto("/");

  await page.locator('input[type="file"]').setInputFiles(fixtureVideo);
  await expect(page.locator(".keyboard-hints-dialog")).toBeVisible({ timeout: 5000 });
  await expect(page.getByRole("heading", { name: "Pintasan Keyboard" })).toBeVisible();

  await page.locator(".keyboard-hints-dialog").locator("button", { hasText: "Mengerti" }).click();
  await expect(page.locator(".keyboard-hints-dialog")).toBeHidden();
});

// ─── Range inputs ───────────────────────────────────────────

test("range klip muncul setelah video diupload", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator(".control-panel")).toBeHidden();

  await uploadVideo(page);

  await expect(page.locator(".control-panel")).toBeVisible();
  await expect(page.getByLabel("Menit").first()).toBeVisible();
  await expect(page.getByLabel("Detik").first()).toBeVisible();
});

// ─── FFmpeg preload ─────────────────────────────────────────

test("FFmpeg dipreload setelah metadata video tersedia", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "Preload FFmpeg cukup diuji di desktop Chromium.");

  await page.goto("/");
  await uploadVideo(page);

  await expect(page.getByRole("button", { name: "Proses klip" })).toBeEnabled({ timeout: 45_000 });
});

// ─── Mobile ─────────────────────────────────────────────────

test("mobile viewport menampilkan hero dan preview", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-chrome", "Test ini khusus mobile viewport.");

  await page.goto("/");

  await expect(page.getByRole("heading", { name: /Potong video cepat/ })).toBeVisible();
  await expect(page.locator(".video-stage")).toBeVisible();
  await expect(page.locator(".control-panel")).toBeHidden();
});

test("mobile: config muncul setelah upload", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-chrome", "Test ini khusus mobile viewport.");

  await page.goto("/");
  await uploadVideo(page);

  await expect(page.locator(".control-panel")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Format hasil" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Proses klip" })).toBeVisible();
});

// ─── Source dialog aksesbilitas ─────────────────────────────

test("source dialog bisa ditutup dengan tombol", async ({ page }) => {
  await page.goto("/");
  await openSourceDialog(page);

  const dialog = page.locator(".source-dialog");
  await expect(dialog).toBeVisible();

  await dialog.locator("button", { hasText: "Tutup" }).click();
  await expect(dialog).toBeHidden();
});

test("source dialog menampilkan pilihan file lokal dan direct URL", async ({ page }) => {
  await page.goto("/");
  await openSourceDialog(page);

  await expect(page.getByRole("button", { name: "File lokal" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Direct URL" })).toBeVisible();
});

// ─── Regresi P0 ──────────────────────────────────────────────

test("direct URL bisa diketik karakter per karakter tanpa kehilangan fokus", async ({ page }) => {
  await page.goto("/");
  await openSourceDialog(page);

  await page.getByRole("button", { name: "Direct URL" }).click();
  const urlInput = page.getByRole("textbox", { name: "Direct video URL" });
  await urlInput.click();
  await page.keyboard.type("https://example.com/clip.mp4");

  await expect(urlInput).toHaveValue("https://example.com/clip.mp4");
  await expect(urlInput).toBeFocused();
});

test("error validasi rentang waktu tampil saat start >= end", async ({ page }) => {
  await page.goto("/");
  await uploadVideo(page);

  const startSecondsInput = page.getByLabel("Detik").first();
  await startSecondsInput.fill("5");

  await expect(page.getByRole("button", { name: "Proses klip" })).toBeDisabled();
  await expect(page.locator(".range-error-message")).toBeVisible();
  await expect(page.locator(".range-error-message")).toContainText("lebih besar dari waktu mulai");
});

test("tombol ganti video dan reset tersedia setelah video dimuat", async ({ page }) => {
  await page.goto("/");
  await uploadVideo(page);

  const changeButton = page.getByRole("button", { name: "Ganti video" });
  const resetButton = page.getByRole("button", { name: "Reset" });
  await expect(changeButton).toBeVisible();
  await expect(resetButton).toBeVisible();

  await changeButton.click();
  await expect(page.locator(".source-dialog")).toBeVisible();
  await page.locator(".source-dialog button", { hasText: "Tutup" }).click();
  await expect(page.locator(".source-dialog")).toBeHidden();

  await resetButton.click();
  await expect(page.locator(".control-panel")).toBeHidden();
  await expect(page.getByRole("button", { name: "Upload video untuk mulai" })).toBeVisible();
});

test("tombol Space tetap mengaktifkan tombol yang sedang fokus", async ({ page }) => {
  await page.goto("/");
  await uploadVideo(page);

  const ratio169 = page.getByRole("button", { name: "16:9" });
  await ratio169.focus();
  await page.keyboard.press("Space");

  await expect(ratio169).toHaveClass(/active-option/);
  await expect(ratio169).toHaveAttribute("aria-pressed", "true");
});

// ─── Regresi P1 ──────────────────────────────────────────────

test("pintasan keyboard I menyinkronkan nilai input waktu mulai", async ({ page }) => {
  await page.goto("/");
  await uploadVideo(page);

  const startSecondsInput = page.getByLabel("Detik").first();
  await startSecondsInput.fill("5");
  await startSecondsInput.blur();
  await expect(startSecondsInput).toHaveValue("05");

  await page.keyboard.press("i");
  await expect(startSecondsInput).toHaveValue("00");
});

test("tombol hapus range batch tersedia di semua baris dan bisa menghapus baris terakhir", async ({ page }) => {
  await page.goto("/");
  await uploadVideo(page);

  await page.getByRole("button", { name: "Tambah range batch" }).click();
  await expect(page.locator(".time-range-row")).toHaveCount(2);
  await expect(page.locator(".remove-range-button")).toHaveCount(2);

  await page.getByRole("button", { name: "Hapus range 2" }).click();
  await expect(page.locator(".time-range-row")).toHaveCount(1);
});

test("toggle tema dan watermark memiliki aria-label yang aksesibel", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("checkbox", { name: "Aktifkan mode gelap" })).toBeVisible();

  await uploadVideo(page);
  await expect(page.getByRole("checkbox", { name: "Aktifkan watermark gambar" })).toBeVisible();
});

test("query parameter ?lang=en langsung memuat antarmuka bahasa Inggris", async ({ page }) => {
  await page.goto("/?lang=en");
  await expect(page.getByRole("heading", { name: /Cut videos fast/ })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

// ─── Regresi Code Review (TDD) ───────────────────────────────

test("drag crop tetap aktif meski pointer sempat keluar batas preview", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "Drag mouse keluar batas preview diuji di desktop Chromium.");

  await page.goto("/");
  await uploadVideo(page);

  const shell = page.locator(".video-preview-shell");
  const overlay = page.locator(".crop-overlay");
  await expect(overlay).toBeVisible();
  await shell.scrollIntoViewIfNeeded();

  const shellBox = await shell.boundingBox();
  const overlayBox = await overlay.boundingBox();
  expect(shellBox).not.toBeNull();
  expect(overlayBox).not.toBeNull();

  const startX = overlayBox!.x + overlayBox!.width / 2;
  const startY = overlayBox!.y + overlayBox!.height / 2;

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  // Seret melewati sisi kanan preview agar memicu pointerleave pada shell
  await page.mouse.move(shellBox!.x + shellBox!.width + 80, startY, { steps: 10 });
  const leftAfterExit = await overlay.evaluate((el) => parseFloat((el as HTMLElement).style.left));

  // Tanpa melepas tombol mouse, seret kembali ke kiri jauh
  await page.mouse.move(shellBox!.x + 10, startY, { steps: 10 });
  const leftAfterReturn = await overlay.evaluate((el) => parseFloat((el as HTMLElement).style.left));
  await page.mouse.up();

  expect(leftAfterReturn).toBeLessThan(leftAfterExit - 5);
});

test("ArrowLeft/ArrowRight tidak mengubah waktu video saat dialog modal terbuka, tetapi bekerja setelah dialog ditutup", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "Modal keyboard hints hanya muncul otomatis di desktop Chromium.");

  await page.goto("/");
  await page.locator('input[type="file"]').setInputFiles(fixtureVideo);
  await page.waitForFunction(() => {
    const video = document.querySelector("video") as HTMLVideoElement | null;
    return Boolean(video?.videoWidth && video.videoHeight && video.readyState >= 2);
  });

  const hintsModal = page.locator(".keyboard-hints-dialog");
  await expect(hintsModal).toBeVisible();

  await page.evaluate(() => {
    const video = document.querySelector("video") as HTMLVideoElement;
    video.currentTime = 0.5;
  });

  await page.keyboard.press("ArrowLeft");
  const timeWhileModalOpen = await page.evaluate(() => (document.querySelector("video") as HTMLVideoElement).currentTime);
  expect(timeWhileModalOpen).toBeCloseTo(0.5, 1);

  await hintsModal.locator("button", { hasText: "Mengerti" }).click();
  await expect(hintsModal).toBeHidden();

  await page.keyboard.press("ArrowLeft");
  const timeAfterModalClosed = await page.evaluate(() => (document.querySelector("video") as HTMLVideoElement).currentTime);
  expect(timeAfterModalClosed).toBe(0);
});
