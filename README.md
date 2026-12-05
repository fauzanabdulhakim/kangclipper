# KangClipper

Browser-only web video editor for trimming, interactive multi-ratio cropping, batch clipping, image watermarking, background blur, and vertical gaming layouts without login.

Live application: https://kangclipper.my.id

## Overview

KangClipper runs entirely on the client side using FFmpeg WebAssembly (WASM). Source videos are processed locally in the user's browser with no server uploads, no backend API, no database, and no account required.

## Key Features

- **100% Client-Side Processing**: Trimming, cropping, and encoding run locally via `@ffmpeg/ffmpeg` WASM. Files never leave the user's device.
- **Flexible Video Input**: Supports local file selection, drag-and-drop onto the video stage, and CORS-enabled direct video URLs (`http`/`https`).
- **Precision Trimming & Batch Clipping**: Set exact `MM:SS` start and end points or queue multiple clip segments in a single session.
- **Interactive Multi-Ratio Crop**: Drag and resize the crop overlay directly on the video preview for `16:9`, `9:16`, `1:1`, `3:4`, and `4:3` outputs.
- **2-Layer Background Blur**: Fill the canvas with a blurred version of the source video behind the main frame for `1:1`, `3:4`, and `4:3` aspect ratios.
- **Gaming Layout (Gameplay + Facecam)**: Select gameplay and facecam regions independently to compose vertical gaming clips.
- **Custom Image Watermark**: Overlay PNG, JPG, or WebP logos with configurable opacity, scale, and 7 anchor positions.
- **Quality Presets & Keyboard Shortcuts**: Switch between Standard and Light encoding presets, cancel active renders cleanly, and navigate faster with keyboard shortcuts (`Space`, Arrow keys, `I`, `O`, `Esc`).
- **Bilingual UI & Theme Modes**: Supports Indonesian and English interfaces with both Light and Dark themes.

## Intentional Scope & Limitations

- **No third-party platform downloading**: YouTube, TikTok, Instagram, and similar platform URLs are not supported by design to preserve the browser-only architecture and respect platform Terms of Service. Use local video files you have rights to or CORS-enabled direct video URLs.
- **Browser memory limits**: Because rendering runs locally via single-thread FFmpeg WASM, very long or high-bitrate 4K videos may exceed browser memory on low-spec devices. Standard MP4 (H.264/AAC) provides the best speed and reliability.

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 16.5 (App Router, static export, Turbopack), React 19, TypeScript 6 |
| State Management | Zustand 5 |
| Video Engine | `@ffmpeg/ffmpeg` 0.12.15, `@ffmpeg/core` 0.12.10 (lazy-loaded single-thread WASM) |
| Typography | Bricolage Grotesque, Plus Jakarta Sans, JetBrains Mono (self-hosted via `next/font/google`) |
| Testing | Vitest (unit tests) and Playwright (Chromium and Mobile Chrome E2E) |
| Hosting Output | Static export (`out/`) compatible with any static hosting provider |

## Local Development

### Prerequisites

- Node.js 22+ and npm

### Setup & Run

```bash
git clone https://github.com/fauzanabdulhakim/kangclipper.git
cd kangclipper
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. `npm install` automatically copies the FFmpeg WASM core files into `public/ffmpeg/` via `scripts/sync-ffmpeg.mjs`.

### Verification & Build Commands

```bash
# Lint
npm run lint

# Typecheck
npx tsc --noEmit

# Unit tests
npm test

# End-to-end tests (install browser once via: npx playwright install chromium)
npm run test:e2e

# Production static export (outputs to out/)
npm run build
```

## Project Structure

```text
kangclipper/
├── public/                 # Static assets, icons, PWA manifest, and security _headers
├── scripts/                # Utility scripts (FFmpeg WASM asset sync)
├── src/
│   ├── app/                # Next.js App Router pages, layout, metadata, and global styles
│   ├── components/         # Modular UI components
│   ├── hooks/              # Custom React hooks
│   ├── lib/
│   │   ├── i18n/           # Bilingual Indonesian and English copy
│   │   └── video/          # Validation, crop framing, FFmpeg WASM rendering, and unit tests
│   └── stores/             # Zustand state stores (video, settings, processing)
├── tests/e2e/              # Playwright E2E test suite
├── docs/                   # Product, technical, design, and architecture documentation
└── next.config.ts          # Static export configuration
```

## Security & Privacy

- All media processing happens strictly inside the user's browser; no files are transmitted to external servers.
- Production security headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`) are defined in `public/_headers`.
- To report a security issue or bug, please open an issue in this repository.

## License

Released under the [MIT License](./LICENSE).
