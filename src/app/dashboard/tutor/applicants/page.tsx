"use client";

import { useEffect, useState } from "react";
import { Mail, MessageSquareText, Phone, UserRound } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatDate, formatMoney } from "@/lib/api";
import type { Application } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { SkeletonPanelRows } from "@/components/skeleton";

export default function TutorApplicantsPage() {
  const [items, setItems] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  async function load() {
    try {
      const result = await apiFetch<{ data: Application[] }>(
        "/tutor/applicants",
      );
      setItems(result.data || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not load applicants.",
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function updateStatus(id: string, status: "accepted" | "rejected") {
    if (status === "rejected" && !window.confirm("Decline this application?"))
      return;
    setBusyId(id);
    try {
      await apiFetch(`/tutor/applicants/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await load();
      toast.success(`Application ${status}.`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update application.",
      );
    } finally {
      setBusyId(null);
    }
  }
  const filtered =
    filter === "all" ? items : items.filter((item) => item.status === filter);
  return (
    <>
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">
            <i /> YOUR LEARNER COMMUNITY
          </span>
          <h1>Manage applicants</h1>
          <p>
            Get to know the learners interested in your tuition opportunities.
          </p>
        </div>
        <span className="detail-chip">{items.length} applicants</span>
      </div>
      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h2>Applications received</h2>
            <p>
              Accept or reject pending applications after reviewing their note
              and schedule.
            </p>
          </div>
          <select
            className="filter-select"
            style={{ width: 140, minHeight: 36 }}
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">All applicants</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        {loading ? (
          <SkeletonPanelRows rows={4} />
        ) : filtered.length ? (
          <div className="applicant-list">
            {filtered.map((item) => (
              <article className="applicant-card" key={item.id}>
                <div className="applicant-head">
                  <div className="applicant-avatar">
                    <UserRound size={18} />
                  </div>
                  <div className="applicant-info">
                    <strong>{item.studentName}</strong>
                    <span>
                      {item.studentEmail} · Applied {formatDate(item.appliedAt)}
                    </span>
                  </div>
                  {item.priority && (
                    <span className="priority-flag">PRO PRIORITY</span>
                  )}
                  <StatusBadge status={item.status} />
                </div>
                <div className="applicant-tuition">
                  <span>Applied for</span>
                  <strong>{item.tuitionTitle}</strong>
                  <small>
                    {item.subject} · {formatMoney(item.monthlyFee)} / month
                  </small>
                </div>
                <div className="applicant-meta">
                  <span>
                    <Phone size={13} /> {item.studentPhone}
                  </span>
                  <span>
                    <Mail size={13} /> {item.studentEmail}
                  </span>
                  <span>
                    <MessageSquareText size={13} /> {item.preferredSchedule}
                  </span>
                </div>
                {item.studentNote && (
                  <p className="applicant-note">“{item.studentNote}”</p>
                )}
                {item.status === "pending" && (
                  <div className="applicant-actions">
                    <button
                      className="button button-outline button-small"
                      disabled={busyId === item.id}
                      onClick={() => updateStatus(item.id, "rejected")}
                    >
                      Decline
                    </button>
                    <button
                      className="button button-dark button-small"
                      disabled={busyId === item.id}
                      onClick={() => updateStatus(item.id, "accepted")}
                    >
                      {busyId === item.id ? "Updating…" : "Accept applicant"}
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No applications in this view"
            description="New learner applications will appear here as soon as someone applies."
          />
        )}
      </section>
    </>
  );
}
