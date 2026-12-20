"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  CircleDollarSign,
  ClipboardList,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatDate, formatMoney } from "@/lib/api";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { SkeletonDashboard } from "@/components/skeleton";
import type { User, Payment } from "@/lib/types";

type AdminStats = {
  totalUsers: number;
  totalTutors: number;
  pendingTuitions: number;
  approvedTuitions: number;
  totalRevenue: number;
  recentUsers: User[];
  recentPayments: Payment[];
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    apiFetch<{ data: AdminStats }>("/admin/stats")
      .then((result) => {
        if (active) setStats(result.data);
      })
      .catch((error) => {
        if (active)
          toast.error(
            error instanceof Error
              ? error.message
              : "Could not load admin overview.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  if (loading) return <SkeletonDashboard panels={2} />;
  return (
    <>
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">
            <i /> PLATFORM OPERATIONS
          </span>
          <h1>Admin overview</h1>
          <p>A clear picture of the MentorLagbe community and its activity.</p>
        </div>
        <Link
          href="/dashboard/admin/tuitions"
          className="button button-dark button-small"
        >
          Review new listings <ArrowUpRight size={14} />
        </Link>
      </div>
      <div className="stat-grid stat-grid-5">
        <StatCard
          label="Total users"
          value={stats?.totalUsers ?? "—"}
          note="Across all account roles"
          icon={Users}
        />
        <StatCard
          label="Total tutors"
          value={stats?.totalTutors ?? "—"}
          note="Teaching on the platform"
          icon={BadgeCheck}
          tone="mint"
        />
        <StatCard
          label="Pending tuitions"
          value={stats?.pendingTuitions ?? "—"}
          note="Waiting for moderation"
          icon={ClipboardList}
          tone="peach"
        />
        <StatCard
          label="Approved tuitions"
          value={stats?.approvedTuitions ?? "—"}
          note="Cleared by moderation"
          icon={CheckCircle2}
          tone="blue"
        />
        <StatCard
          label="Total Stripe revenue"
          value={stats ? formatMoney(stats.totalRevenue, "USD") : "—"}
          note="Verified paid subscriptions"
          icon={CircleDollarSign}
          tone="lavender"
        />
      </div>
      <div className="dashboard-two-col">
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent members</h2>
              <p>Latest registrations across the community.</p>
            </div>
            <Link className="panel-link" href="/dashboard/admin/users">
              Manage users <ArrowUpRight size={14} />
            </Link>
          </div>
          {stats?.recentUsers?.length ? (
            <div className="dashboard-list">
              {stats.recentUsers.map((user) => (
                <div className="dashboard-list-item" key={user.id}>
                  <div className="dashboard-list-main">
                    <strong>{user.name}</strong>
                    <small>{user.email}</small>
                  </div>
                  <div className="dashboard-list-side">
                    <StatusBadge status={user.role} />
                    <small style={{ display: "block", marginTop: 4 }}>
                      {user.plan} plan
                    </small>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No members to show" />
          )}
        </section>
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent payments</h2>
              <p>Latest verified Pro subscriptions.</p>
            </div>
            <Link className="panel-link" href="/dashboard/admin/transactions">
              All transactions <ArrowUpRight size={14} />
            </Link>
          </div>
          {stats?.recentPayments?.length ? (
            <div className="dashboard-list">
              {stats.recentPayments.map((payment) => (
                <div
                  className="dashboard-list-item"
                  key={payment.stripeSessionId}
                >
                  <div className="dashboard-list-main">
                    <strong>{payment.userName}</strong>
                    <small>
                      {payment.planName} · {formatDate(payment.paidAt)}
                    </small>
                  </div>
                  <div className="dashboard-list-side">
                    <strong>
                      {formatMoney(payment.amount, payment.currency || "USD")}
                    </strong>
                    <small>
                      <StatusBadge status={payment.paymentStatus || "paid"} />
                    </small>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No payments recorded yet"
              description="Completed subscriptions will appear here."
            />
          )}
        </section>
      </div>
    </>
  );
}
