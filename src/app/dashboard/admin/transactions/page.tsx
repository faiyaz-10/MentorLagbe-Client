"use client";

import { useEffect, useState } from "react";
import { CreditCard, Download, Search } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatDate, formatMoney } from "@/lib/api";
import type { Payment } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { SkeletonPanelRows } from "@/components/skeleton";

function safeCsvCell(value: unknown) {
  const raw = String(value ?? "");
  const escaped = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${escaped.replace(/"/g, '""')}"`;
}

export default function AdminTransactionsPage() {
  const [items, setItems] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (roleFilter !== "all") params.set("role", roleFilter);
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (sort !== "newest") params.set("sort", sort);
      try {
        const result = await apiFetch<{ data: Payment[] }>(`/admin/payments?${params.toString()}`);
        if (active) setItems(result.data || []);
      } catch (error) {
        if (active) toast.error(error instanceof Error ? error.message : "Could not load transactions.");
      } finally {
        if (active) setLoading(false);
      }
    }, 200);
    return () => { active = false; window.clearTimeout(timer); };
  }, [search, roleFilter, statusFilter, sort]);

  function exportCsv() {
    const rows = [["User", "Email", "Role", "Plan", "Amount", "Currency", "Transaction ID", "Payment Date", "Status"], ...items.map((item) => [item.userName, item.userEmail, item.userRole, item.planName, item.amount, item.currency, item.transactionId, formatDate(item.paidAt), item.paymentStatus])];
    const csv = rows.map((row) => row.map(safeCsvCell).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "mentorlagbe-transactions.csv"; anchor.click(); URL.revokeObjectURL(url);
  }
  const paidItems = items.filter((item) => item.paymentStatus === "paid");
  const total = paidItems.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  return <><div className="dashboard-heading"><div><span className="eyebrow"><i/> BILLING & REVENUE</span><h1>Transactions</h1><p>All completed Pro subscriptions recorded through Stripe.</p></div><button className="button button-outline button-small" onClick={exportCsv} disabled={!items.length}><Download size={14}/> Export CSV</button></div>
    <div className="stat-grid transactions-stat-grid"><div className="stat-card"><div className="stat-card-icon stat-tone-mint"><CreditCard size={19}/></div><div className="stat-card-main"><span>Successful payments</span><strong>{paidItems.length}</strong><small>Verified paid records matching filters</small></div></div><div className="stat-card"><div className="stat-card-icon stat-tone-lavender"><CreditCard size={19}/></div><div className="stat-card-main"><span>Total revenue</span><strong>{formatMoney(total, "USD")}</strong><small>Verified Stripe subscription revenue</small></div></div></div>
    <section className="dashboard-panel"><div className="panel-heading" style={{ flexWrap: "wrap" }}><div><h2>Payment records</h2><p>Stripe checkout session and transaction references.</p></div><div className="transactions-toolbar"><div className="dashboard-search"><Search size={14}/><input placeholder="Search user, email or ID" value={search} onChange={(event) => setSearch(event.target.value)}/></div><select className="filter-select" style={{ width: 130, minHeight: 40 }} value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} aria-label="Filter by role"><option value="all">All roles</option><option value="student">Student</option><option value="tutor">Tutor</option></select><select className="filter-select" style={{ width: 130, minHeight: 40 }} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status"><option value="all">All statuses</option><option value="paid">Paid</option></select><select className="filter-select" style={{ width: 150, minHeight: 40 }} value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort transactions"><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="amount_desc">Highest amount</option><option value="amount_asc">Lowest amount</option></select></div></div>{loading ? <SkeletonPanelRows rows={4} /> : items.length ? <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Subscriber</th><th>Role</th><th>Plan</th><th>Amount</th><th>Transaction ID</th><th>Paid on</th><th>Status</th></tr></thead><tbody>{items.map((item) => <tr key={item.stripeSessionId}><td><div className="table-primary"><div className="table-thumb member-thumb"><CreditCard size={15}/></div><div className="table-primary-text"><strong>{item.userName}</strong><small>{item.userEmail}</small></div></div></td><td style={{ textTransform: "capitalize" }}>{item.userRole}</td><td><strong>{item.planName}</strong></td><td><strong>{formatMoney(item.amount, item.currency || "USD")}</strong></td><td><span className="transaction-id">{item.transactionId}</span></td><td>{formatDate(item.paidAt)}</td><td><StatusBadge status={item.paymentStatus}/></td></tr>)}</tbody></table></div> : <EmptyState title="No transactions recorded yet" description="Successful Stripe Pro subscriptions matching your filters will show up here."/>}</section>
  </>;
}
