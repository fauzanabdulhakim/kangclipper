export const directVideoFetchTimeoutMs = 60_000;
export const maxDirectVideoBytes = 500 * 1024 * 1024;

export async function fetchDirectVideoFile(url: string) {
  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), directVideoFetchTimeoutMs);

  let response: Response;

  try {
    response = await fetch(url, { mode: "cors", signal: controller.signal });
  } catch (error) {
    globalThis.clearTimeout(timeoutId);
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error(
        "Waktu unduh Direct URL habis. Periksa koneksi atau gunakan file lokal agar lebih cepat.",
      );
    }
    throw new Error(
      "Direct URL tidak bisa diakses browser. Server sumber mungkin memblokir CORS. Gunakan file lokal atau URL lain.",
    );
  }

  try {
    if (!response.ok) {
      throw new Error(`Direct URL gagal dimuat. Server mengembalikan status ${response.status}.`);
    }

    const contentType = response.headers.get("content-type") ?? "";

    if (contentType && !contentType.toLowerCase().startsWith("video/")) {
      throw new Error("Direct URL tidak mengarah ke file video. Gunakan URL .mp4/.webm langsung.");
    }

    const contentLengthHeader = response.headers.get("content-length");
    if (contentLengthHeader) {
      const contentLength = Number(contentLengthHeader);
      if (Number.isFinite(contentLength) && contentLength > maxDirectVideoBytes) {
        throw new Error("Ukuran video Direct URL melebihi batas 500 MB untuk pemrosesan di browser.");
      }
    }

    const blob = await response.blob();

    if (blob.size === 0) {
      throw new Error("Direct URL menghasilkan file kosong. Gunakan URL video lain.");
    }

    if (blob.size > maxDirectVideoBytes) {
      throw new Error("Ukuran video Direct URL melebihi batas 500 MB untuk pemrosesan di browser.");
    }

    const fileName = createFileNameFromUrl(url, contentType);

    return new File([blob], fileName, {
      type: blob.type || contentType || "video/mp4",
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error(
        "Waktu unduh Direct URL habis. Periksa koneksi atau gunakan file lokal agar lebih cepat.",
      );
    }
    throw error;
  } finally {
    globalThis.clearTimeout(timeoutId);
  }
}

function createFileNameFromUrl(url: string, contentType: string) {
  const parsedUrl = new URL(url);
  const rawName = parsedUrl.pathname.split("/").filter(Boolean).pop() ?? "direct-video";
  const hasExtension = /\.[a-zA-Z0-9]+$/.test(rawName);
  const extension = getExtensionFromContentType(contentType);
  const fileName = hasExtension ? rawName : `${rawName}.${extension}`;

  return fileName.replace(/[^a-zA-Z0-9._-]+/g, "-");
}

function getExtensionFromContentType(contentType: string) {
  if (contentType.includes("webm")) {
    return "webm";
  }

  if (contentType.includes("quicktime")) {
    return "mov";
  }

  return "mp4";
}
