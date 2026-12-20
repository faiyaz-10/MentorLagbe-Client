"use client";

import { useEffect } from "react";

/** Last-resort boundary: catches failures in the root layout itself. */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f4f7f5",
          color: "#0b1a14",
          fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
          padding: 24,
        }}
      >
        <main style={{ maxWidth: 460, textAlign: "center" }}>
          <div
            style={{
              width: 58,
              height: 58,
              margin: "0 auto 20px",
              borderRadius: 18,
              display: "grid",
              placeItems: "center",
              background: "linear-gradient(145deg,#e6f6ed,#d7efe3)",
              color: "#073224",
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            !
          </div>
          <h1
            style={{
              fontFamily: "'Sora', sans-serif",
              fontSize: 30,
              letterSpacing: "-.04em",
              margin: "0 0 10px",
            }}
          >
            Something went wrong
          </h1>
          <p
            style={{
              color: "#5a6d63",
              fontSize: 15,
              lineHeight: 1.65,
              margin: "0 0 22px",
            }}
          >
            The application hit an unexpected error while loading. Your account
            and data are safe.
          </p>
          <button
            onClick={() => reset()}
            style={{
              border: 0,
              cursor: "pointer",
              borderRadius: 999,
              padding: "14px 26px",
              fontWeight: 700,
              fontSize: 14,
              color: "#fff",
              background: "linear-gradient(135deg,#10875f,#0a5f43)",
            }}
          >
            Reload the app
          </button>
        </main>
      </body>
    </html>
  );
}
