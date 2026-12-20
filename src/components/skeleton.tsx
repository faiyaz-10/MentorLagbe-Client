import type { CSSProperties } from "react";

/** Shared shimmer primitives used by every route-level loading state. */
export function SkeletonBlock({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <span className={`skeleton ${className}`} style={{ display: "block", borderRadius: 10, ...style }} aria-hidden="true" />;
}

export function SkeletonCard() {
  return (
    <div className="tuition-card skeleton-card">
      <SkeletonBlock className="skeleton-image" style={{ borderRadius: 0 }} />
      <div className="skeleton-body">
        <SkeletonBlock className="skeleton-line short" />
        <SkeletonBlock className="skeleton-line" />
        <SkeletonBlock className="skeleton-line medium" />
        <SkeletonBlock className="skeleton-line short" />
      </div>
    </div>
  );
}

export function SkeletonCards({ count = 6, columnsClass = "browse-grid" }: { count?: number; columnsClass?: string }) {
  return <div className={columnsClass}>{Array.from({ length: count }).map((_, index) => <SkeletonCard key={index} />)}</div>;
}

export function SkeletonPanelRows({ rows = 4 }: { rows?: number }) {
  return (
    <div className="dashboard-panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <SkeletonBlock style={{ width: 40, height: 40, borderRadius: 12, flexShrink: 0 }} />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
            <SkeletonBlock style={{ width: "42%", height: 11 }} />
            <SkeletonBlock style={{ width: "68%", height: 9 }} />
          </div>
          <SkeletonBlock style={{ width: 72, height: 22, borderRadius: 99 }} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonDashboard({ panels = 1 }: { panels?: number }) {
  return (
    <>
      <div className="dashboard-heading">
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
          <SkeletonBlock style={{ width: 110, height: 9 }} />
          <SkeletonBlock style={{ width: "34%", minWidth: 180, height: 24, borderRadius: 12 }} />
          <SkeletonBlock style={{ width: "52%", maxWidth: 420, height: 10 }} />
        </div>
      </div>
      <div className="stat-grid">{Array.from({ length: 4 }).map((_, index) => <SkeletonBlock key={index} className="stat-card" style={{ height: 133 }} />)}</div>
      {Array.from({ length: panels }).map((_, index) => <SkeletonPanelRows key={index} />)}
    </>
  );
}

export function RouteLoading({ label = "Loading…" }: { label?: string }) {
  return <div className="route-loading"><div className="loading-mark"><span /></div><p>{label}</p></div>;
}
