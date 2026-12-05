import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  {
    ignores: [
      ".netlify/**",
      ".next/**",
      "out/**",
      ".kilo/**",
      "playwright-report/**",
      "test-results/**",
      "public/ffmpeg/**",
    ],
  },
  ...nextVitals,
  ...nextTs,
  {
    files: ["server.js"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
];

export default eslintConfig;
