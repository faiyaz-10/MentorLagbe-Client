"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, BookmarkX } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import type { Tuition } from "@/lib/types";
import { TuitionCard } from "@/components/tuition-card";
import { EmptyState } from "@/components/empty-state";
import { SkeletonCards } from "@/components/skeleton";

export default function SavedTuitionsPage() {
  const [items, setItems] = useState<Tuition[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  useEffect(() => { apiFetch<{ data: Tuition[] }>("/users/bookmarks").then((result) => setItems(result.data || [])).catch((error) => toast.error(error instanceof Error ? error.message : "Could not load saved tuitions.")).finally(() => setLoading(false)); }, []);
  async function remove(id: string) {
    setBusyId(id);
    try { await apiFetch(`/users/bookmarks/${id}`, { method: "DELETE" }); setItems((current) => current.filter((item) => item.id !== id)); toast.success("Removed from saved tuitions."); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Could not remove this tuition."); }
    finally { setBusyId(null); }
  }
  return <><div className="dashboard-heading"><div><span className="eyebrow"><i/> YOUR SHORTLIST</span><h1>Saved tuitions</h1><p>Keep the opportunities you like close at hand.</p></div><Link href="/tuitions" className="button button-dark button-small">Explore more <ArrowUpRight size={14}/></Link></div>{loading ? <SkeletonCards count={3} /> : items.length ? <div className="browse-grid">{items.map((item) => <div key={item.id} className="saved-card-wrap"><TuitionCard tuition={item}/><button className="saved-remove" onClick={() => remove(item.id)} disabled={busyId === item.id}><BookmarkX size={14}/> {busyId === item.id ? "Removing…" : "Remove saved item"}</button></div>)}</div> : <div className="dashboard-panel"><EmptyState title="Your shortlist is waiting" description="Save a tuition from its details page to keep it here. Free members can save up to five listings." actionHref="/tuitions" actionLabel="Browse tuitions"/></div>}</>;
}
