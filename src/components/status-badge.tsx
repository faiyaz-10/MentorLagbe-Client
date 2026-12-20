export function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  return <span className={`status-badge status-${normalized}`}>{status.charAt(0).toUpperCase() + status.slice(1)}</span>;
}
