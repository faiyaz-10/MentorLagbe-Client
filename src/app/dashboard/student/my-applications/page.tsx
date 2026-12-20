"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatDate, formatMoney } from "@/lib/api";
import type { Application } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { SkeletonPanelRows } from "@/components/skeleton";

export default function StudentApplicationsPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  async function load() { try { const result = await apiFetch<{ data: Application[] }>("/applications/me"); setApps(result.data || []); } catch (error) { toast.error(error instanceof Error ? error.message : "Could not load applications."); } finally { setLoading(false); } }
  useEffect(() => { load(); }, []);
  async function cancel(id: string) {
    if (!window.confirm("Cancel this pending application?")) return;
    setBusyId(id);
    try { await apiFetch(`/applications/${id}`, { method: "DELETE" }); await load(); toast.success("Application cancelled."); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Could not cancel application."); }
    finally { setBusyId(null); }
  }
  return <><div className="dashboard-heading"><div><span className="eyebrow"><i/> YOUR LEARNING JOURNEY</span><h1>My applications</h1><p>All your tuition requests, gathered in one place.</p></div><Link href="/tuitions" className="button button-dark button-small">Find another tuition <ArrowUpRight size={14}/></Link></div>
    <section className="dashboard-panel"><div className="panel-heading"><div><h2>Application history</h2><p>Cancel a request while it is still pending.</p></div><span className="detail-chip">{apps.length} total</span></div>{loading ? <SkeletonPanelRows rows={4} /> : apps.length ? <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Tuition</th><th>Tutor</th><th>Monthly fee</th><th>Applied date</th><th>Status</th><th>Action</th></tr></thead><tbody>{apps.map((app) => <tr key={app.id}><td><div className="table-primary"><div className="table-thumb table-thumb-text">{app.subject?.slice(0,1)}</div><div className="table-primary-text"><Link href={`/tuitions/${app.tuitionId}`}><strong>{app.tuitionTitle}</strong></Link><small>{app.subject}</small></div></div></td><td><div className="table-primary-text"><strong>{app.tutorName || "Mentor"}</strong><small>{app.tutorEmail}</small></div></td><td>{formatMoney(app.monthlyFee)}</td><td>{formatDate(app.appliedAt)}</td><td><StatusBadge status={app.status}/>{app.priority && <small className="priority-inline">Pro priority</small>}</td><td>{app.status === "pending" ? <button className="table-action danger" onClick={() => cancel(app.id)} disabled={busyId === app.id}><Trash2 size={12}/> {busyId === app.id ? "Cancelling…" : "Cancel"}</button> : app.status === "accepted" ? <Link href={`/tuitions/${app.tuitionId}#reviews`} className="table-action" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Star size={12}/> Review</Link> : <span>—</span>}</td></tr>)}</tbody></table></div> : <EmptyState title="No applications yet" description="Your applications will appear here after you apply to a tuition." actionHref="/tuitions" actionLabel="Explore tuitions"/>}</section>
  </>;
}
