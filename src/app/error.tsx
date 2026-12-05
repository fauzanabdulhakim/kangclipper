"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[KangClipper Error Boundary]", error);
  }, [error]);

  return (
    <main
      style={{
        display: "grid",
        minHeight: "100vh",
        placeItems: "center",
        padding: "32px",
        textAlign: "center",
      }}
    >
      <div>
        <h1 style={{ fontSize: "2rem", marginBottom: "16px" }}>Terjadi kesalahan</h1>
        <p style={{ color: "var(--muted)", marginBottom: "24px", maxWidth: "480px" }}>
          Aplikasi mengalami error tak terduga. Coba refresh halaman atau muat ulang aplikasi.
        </p>
        <button
          onClick={reset}
          style={{
            background: "var(--mango)",
            border: "0",
            borderRadius: "999px",
            color: "var(--text)",
            cursor: "pointer",
            fontWeight: 900,
            minHeight: "46px",
            padding: "0 32px",
          }}
        >
          Muat ulang aplikasi
        </button>
      </div>
    </main>
  );
}
