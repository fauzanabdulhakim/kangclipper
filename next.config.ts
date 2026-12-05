import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  turbopack: {
    // @ffmpeg/ffmpeg memakai new URL(classWorkerURL, import.meta.url) dinamis untuk worker opsional
    ignoreIssue: [
      {
        path: /node_modules[\\/]@ffmpeg[\\/]ffmpeg[\\/]dist[\\/]esm[\\/]classes\.js$/,
        title: /Module not found/,
      },
    ],
  },
  ...(process.env.ANALYZE === "true" && {
    // Bundle analyzer diaktifkan via ANALYZE=true npm run build
  }),
};

export default nextConfig;
