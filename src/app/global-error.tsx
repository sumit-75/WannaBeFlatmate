"use client";

import { useEffect } from "react";
import Link from "next/link";
import { APP_NAME } from "@/lib/constants";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Global error boundary caught:", error);
  }, [error]);

  return (
    <html lang="en" className="dark">
      <head>
        <title>{`Something went wrong | ${APP_NAME}`}</title>
        <meta name="color-scheme" content="dark" />
      </head>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          backgroundColor: "#121011",
          color: "#f5f4f4",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <main
          style={{
            maxWidth: "460px",
            width: "100%",
            borderRadius: "12px",
            border: "1px solid rgba(128,128,128,0.28)",
            padding: "24px",
          }}
        >
          <h1 style={{ margin: "0 0 8px", fontSize: "20px", fontWeight: 700 }}>
            Something went wrong
          </h1>
          <p
            style={{
              margin: "0 0 20px",
              fontSize: "14px",
              lineHeight: 1.5,
              opacity: 0.8,
            }}
          >
            {APP_NAME} encountered an unexpected application error. Try reloading
            or return to the home page.
          </p>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => retry()}
              style={{
                padding: "8px 16px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: "#d94f36",
                color: "#ffffff",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            <Link
              href="/"
              style={{
                padding: "8px 16px",
                borderRadius: "8px",
                border: "1px solid rgba(128,128,128,0.35)",
                color: "inherit",
                textDecoration: "none",
                fontSize: "14px",
                fontWeight: 500,
              }}
            >
              Go home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
