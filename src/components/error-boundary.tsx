"use client";

import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";

type ErrorBoundaryProps = {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
};

type ErrorBoundaryState = {
  hasError: boolean;
  error?: Error;
};

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[ErrorBoundary]", error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div style={{ padding: "24px", textAlign: "center" }}>
          <p style={{ color: "var(--error)", fontWeight: 700 }}>
            Komponen mengalami error. Coba refresh halaman.
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            style={{
              background: "var(--mango)",
              border: "0",
              borderRadius: "999px",
              color: "var(--text)",
              cursor: "pointer",
              fontWeight: 900,
              marginTop: "12px",
              minHeight: "38px",
              padding: "0 24px",
            }}
          >
            Coba lagi
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
