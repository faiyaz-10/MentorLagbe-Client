import type { LucideIcon } from "lucide-react";

export function StatCard({ label, value, note, icon: Icon, tone = "mint" }: { label: string; value: string | number; note: string; icon: LucideIcon; tone?: "mint" | "peach" | "lavender" | "blue" }) {
  return <div className="stat-card"><div className={`stat-card-icon stat-tone-${tone}`}><Icon size={19} /></div><div className="stat-card-main"><span>{label}</span><strong>{value}</strong><small>{note}</small></div></div>;
}
