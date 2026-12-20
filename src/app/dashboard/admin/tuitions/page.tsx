"use client";

import { useEffect, useState } from "react";
import { Check, Filter, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatDate, formatMoney } from "@/lib/api";
import type { Tuition } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { SkeletonPanelRows } from "@/components/skeleton";

export default function AdminTuitionsPage() {
  const [items, setItems] = useState<Tuition[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("pending");
  const [busyId, setBusyId] = useState<string | null>(null);
  async function load() { setLoading(true); try { const result = await apiFetch<{ data: Tuition[] }>(`/admin/tuitions?status=${status === "all" ? "" : status}`); setItems(result.data || []); } catch (error) { toast.error(error instanceof Error ? error.message : "Could not load tuition listings."); } finally { setLoading(false); } }
  useEffect(() => { load(); }, [status]);
  async function review(item: Tuition, approvalStatus: "approved" | "rejected") {
    setBusyId(item.id);
    try {
      await apiFetch(`/admin/tuitions/${item.id}/review`, { method: "PATCH", body: JSON.stringify({ approvalStatus }) });
      if (status === "all") {
        setItems((current) => current.map((row) => row.id === item.id ? { ...row, approvalStatus } : row));
      } else {
        setItems((current) => current.filter((row) => row.id !== item.id));
      }
      toast.success(`“${item.title}” ${approvalStatus}.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not review tuition.");
    } finally {
      setBusyId(null);
    }
  }
  return <><div className="dashboard-heading"><div><span className="eyebrow"><i/> QUALITY & TRUST</span><h1>Tuition moderation</h1><p>Review listings before they become visible to students and parents.</p></div><span className="detail-chip"><Filter size={13} style={{ verticalAlign: "-2px", marginRight: 5 }}/> Admin review queue</span></div>
    <section className="dashboard-panel"><div className="panel-heading"><div><h2>Submitted tuition listings</h2><p>Only approved and active listings appear on the public browse page.</p></div><select className="filter-select" style={{ width: 150, minHeight: 38 }} value={status} onChange={(event) => setStatus(event.target.value)}><option value="pending">Pending review</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="all">All listings</option></select></div>
      {loading ? <SkeletonPanelRows rows={4} /> : items.length ? <div className="moderation-list">{items.map((item) => <article className="moderation-card" key={item.id}><img src={item.bannerImage} alt=""/><div className="moderation-copy"><div className="moderation-top"><div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}><StatusBadge status={item.approvalStatus}/><span className={`status-badge ${item.isActive ? "status-approved" : "status-free"}`}>{item.isActive ? "Active" : "Closed"}</span></div><span>{formatDate(item.createdAt)}</span></div><h3>{item.title}</h3><p>{item.subject} · {item.classLevel} · {item.mode}</p><small>By {item.tutorName} · {item.tutorEmail}</small><div className="moderation-price">{formatMoney(item.monthlyFee)} / month <span>· {item.daysPerWeek} days / week</span></div>{item.description && <p className="moderation-description">{item.description}</p>}{item.approvalStatus === "pending" && <div className="applicant-actions"><button className="button button-outline button-small" disabled={busyId === item.id} onClick={() => review(item, "rejected")}><X size={13}/> Reject listing</button><button className="button button-dark button-small" disabled={busyId === item.id} onClick={() => review(item, "approved")}><Check size={13}/> {busyId === item.id ? "Saving…" : "Approve listing"}</button></div>}</div></article>)}</div> : <EmptyState title="Nothing in this review queue" description="New tutor submissions will be displayed here."/>}
    </section></>;
}
