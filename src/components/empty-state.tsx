import Link from "next/link";
import { ArrowUpRight, SearchX } from "lucide-react";

export function EmptyState({ title = "Nothing here yet", description = "There is no information to show right now.", actionHref, actionLabel }: { title?: string; description?: string; actionHref?: string; actionLabel?: string }) {
  return <div className="empty-state"><div className="empty-icon"><SearchX size={24} /></div><h3>{title}</h3><p>{description}</p>{actionHref && actionLabel && <Link href={actionHref} className="button button-dark button-small">{actionLabel} <ArrowUpRight size={15} /></Link>}</div>;
}
