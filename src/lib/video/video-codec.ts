const unsupportedCodecMarkers = [
  {
    marker: "av01",
    message:
      "Video ini memakai codec AV1. FFmpeg WASM browser sering gagal memproses AV1. Re-encode video ke MP4 H.264/AAC lalu coba lagi.",
  },
];

export async function detectUnsupportedVideoCodec(file: File) {
  const headerText = await readFileHeaderText(file);
  const normalizedHeader = headerText.toLowerCase();

  return unsupportedCodecMarkers.find(({ marker }) => normalizedHeader.includes(marker));
}

async function readFileHeaderText(file: File) {
  const header = file.slice(0, Math.min(file.size, 4 * 1024 * 1024));
  const bytes = new Uint8Array(await header.arrayBuffer());

  return new TextDecoder("latin1").decode(bytes);
}
