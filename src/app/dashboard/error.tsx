"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function DashboardError({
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
    <div>
      <div
        className="dashboard-panel"
        style={{ textAlign: "center", padding: "46px 24px" }}
      >
        <span className="empty-icon" style={{ margin: "0 auto 16px" }}>
          <AlertTriangle size={22} />
        </span>
        <h2
          style={{
            font: "800 22px var(--display)",
            letterSpacing: "-.6px",
            margin: "0 0 8px",
          }}
        >
          This panel could not load
        </h2>
        <p
          style={{
            color: "var(--muted)",
            fontSize: 14,
            margin: "0 auto 20px",
            maxWidth: 420,
          }}
        >
          Your data is safe. Try loading the panel again — if it keeps failing,
          confirm the API is running.
        </p>
        <button className="button button-dark" onClick={() => reset()}>
          <RefreshCw size={15} /> Reload panel
        </button>
      </div>
    </div>
  );
}
