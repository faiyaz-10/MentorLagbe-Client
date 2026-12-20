"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Edit3, Eye, EyeOff, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatDate, formatMoney } from "@/lib/api";
import type { Tuition } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { TuitionForm } from "@/components/tuition-form";
import { SkeletonPanelRows } from "@/components/skeleton";

export default function MyTuitionsPage() {
  const [items, setItems] = useState<Tuition[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Tuition | null>(null);
  const [busy, setBusy] = useState(false);
  const [rowBusyId, setRowBusyId] = useState<string | null>(null);
  async function load() {
    try {
      const result = await apiFetch<{ data: Tuition[] }>("/tutor/tuitions");
      setItems(result.data || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not load tuitions.",
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  useEffect(() => {
    if (!editing) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setEditing(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [editing]);
  async function update(values: Record<string, string>) {
    if (!editing) return;
    setBusy(true);
    try {
      await apiFetch(`/tutor/tuitions/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          ...values,
          monthlyFee: Number(values.monthlyFee),
          daysPerWeek: Number(values.daysPerWeek),
        }),
      });
      toast.success("Tuition updated and sent for review.");
      setEditing(null);
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update tuition.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function toggle(item: Tuition) {
    setRowBusyId(item.id);
    try {
      await apiFetch(`/tutor/tuitions/${item.id}/active`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      await load();
      toast.success(item.isActive ? "Tuition closed." : "Tuition reopened.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not change listing status.",
      );
    } finally {
      setRowBusyId(null);
    }
  }
  async function remove(item: Tuition) {
    if (!window.confirm(`Delete “${item.title}” and its applications?`)) return;
    setRowBusyId(item.id);
    try {
      await apiFetch(`/tutor/tuitions/${item.id}`, { method: "DELETE" });
      await load();
      toast.success("Tuition deleted.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not delete tuition.",
      );
    } finally {
      setRowBusyId(null);
    }
  }
  return (
    <>
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">
            <i /> YOUR TEACHING PORTFOLIO
          </span>
          <h1>My tuitions</h1>
          <p>
            Edit your listings, check approval status or close a tuition when
            it's full.
          </p>
        </div>
        <Link
          href="/dashboard/tutor/post-tuition"
          className="button button-dark button-small"
        >
          <Plus size={15} /> New tuition
        </Link>
      </div>
      <section className="dashboard-panel">
        {loading ? (
          <SkeletonPanelRows rows={4} />
        ) : items.length ? (
          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Tuition</th>
                  <th>Monthly fee</th>
                  <th>Submitted</th>
                  <th>Approval</th>
                  <th>Visibility</th>
                  <th>Manage</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="table-primary">
                        <img
                          src={item.bannerImage}
                          alt=""
                          className="table-thumb"
                        />
                        <div className="table-primary-text">
                          <strong>{item.title}</strong>
                          <small>
                            {item.subject} · {item.classLevel}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>{formatMoney(item.monthlyFee)}</td>
                    <td>{formatDate(item.createdAt)}</td>
                    <td>
                      <StatusBadge status={item.approvalStatus} />
                    </td>
                    <td>
                      <span
                        className={`status-badge ${item.isActive ? "status-approved" : "status-free"}`}
                      >
                        {item.isActive ? "Active" : "Closed"}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="table-action"
                          title="Edit"
                          aria-label={`Edit ${item.title}`}
                          disabled={rowBusyId === item.id}
                          onClick={() => setEditing(item)}
                        >
                          <Edit3 size={12} />
                        </button>
                        <button
                          className="table-action"
                          title={item.isActive ? "Close" : "Reopen"}
                          aria-label={
                            item.isActive
                              ? `Close ${item.title}`
                              : `Reopen ${item.title}`
                          }
                          disabled={rowBusyId === item.id}
                          onClick={() => toggle(item)}
                        >
                          {item.isActive ? (
                            <EyeOff size={12} />
                          ) : (
                            <Eye size={12} />
                          )}
                        </button>
                        <button
                          className="table-action danger"
                          title="Delete"
                          aria-label={`Delete ${item.title}`}
                          disabled={rowBusyId === item.id}
                          onClick={() => remove(item)}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No tuition listings yet"
            description="Create your first tuition and let learners discover your teaching experience."
            actionHref="/dashboard/tutor/post-tuition"
            actionLabel="Post a tuition"
          />
        )}
      </section>
      {editing && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setEditing(null);
          }}
        >
          <div
            className="modal-card tuition-edit-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-tuition-title"
          >
            <div className="modal-header">
              <div>
                <span className="eyebrow">
                  <i /> UPDATE YOUR LISTING
                </span>
                <h2 id="edit-tuition-title">Edit tuition details</h2>
                <p>Changes will be sent for admin review again.</p>
              </div>
              <button
                className="modal-close"
                aria-label="Close modal"
                onClick={() => setEditing(null)}
              >
                <X size={16} />
              </button>
            </div>
            <TuitionForm
              initial={editing}
              onSubmit={update}
              submitLabel="Save changes"
              busy={busy}
              onCancel={() => setEditing(null)}
            />
          </div>
        </div>
      )}
    </>
  );
}
