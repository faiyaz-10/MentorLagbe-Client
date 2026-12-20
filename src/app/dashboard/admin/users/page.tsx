"use client";

import { useEffect, useState } from "react";
import { Search, UserCog } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiFetch, formatDate, getInitials } from "@/lib/api";
import type { User } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { SkeletonPanelRows } from "@/components/skeleton";

export default function AdminUsersPage() {
  const { data: session } = authClient.useSession();
  const currentEmail = String(session?.user?.email || "").toLowerCase();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      try {
        const result = await apiFetch<{ data: User[] }>(`/admin/users?search=${encodeURIComponent(search)}`);
        if (active) setUsers(result.data || []);
      } catch (error) {
        if (active) toast.error(error instanceof Error ? error.message : "Could not load users.");
      } finally {
        if (active) setLoading(false);
      }
    }, 220);
    return () => { active = false; window.clearTimeout(timer); };
  }, [search]);

  async function changeRole(user: User, role: string) {
    if (role === user.role) return;
    if ((role === "admin" || user.role === "admin") && !window.confirm(`Change ${user.name}'s role from ${user.role} to ${role}?`)) return;
    setBusyId(user.id);
    try {
      await apiFetch(`/admin/users/${user.id}/role`, { method: "PATCH", body: JSON.stringify({ role }) });
      setUsers((items) => items.map((item) => item.id === user.id ? { ...item, role: role as User["role"] } : item));
      toast.success(`${user.name}'s role was updated to ${role}.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update user role.");
    } finally {
      setBusyId(null);
    }
  }

  return <><div className="dashboard-heading"><div><span className="eyebrow"><i/> COMMUNITY MANAGEMENT</span><h1>User management</h1><p>Review accounts and maintain the right access for each role.</p></div><span className="detail-chip"><UserCog size={13} style={{ verticalAlign: "-2px", marginRight: 5 }}/> {users.length} members</span></div>
    <section className="dashboard-panel"><div className="panel-heading"><div><h2>Platform members</h2><p>Role updates are applied immediately on the server.</p></div><div className="dashboard-search"><Search size={14}/><input placeholder="Search name or email" value={search} onChange={(event) => { setSearch(event.target.value); setLoading(true); }}/></div></div>{loading ? <SkeletonPanelRows rows={5} /> : users.length ? <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Member</th><th>Joined</th><th>Plan</th><th>Current role</th><th>Change role</th></tr></thead><tbody>{users.map((user) => { const isSelf = currentEmail && user.email.toLowerCase() === currentEmail; return <tr key={user.id}><td><div className="table-primary"><div className="table-thumb member-thumb">{user.image ? <img src={user.image} alt=""/> : getInitials(user.name)}</div><div className="table-primary-text"><strong>{user.name}{isSelf ? " (You)" : ""}</strong><small>{user.email}</small></div></div></td><td>{formatDate(user.createdAt)}</td><td><StatusBadge status={user.plan}/></td><td><StatusBadge status={user.role}/></td><td><select className="filter-select role-select" value={user.role} disabled={Boolean(isSelf) || busyId === user.id} title={isSelf ? "You cannot change your own role" : `Change ${user.name}'s role`} aria-label={`Role for ${user.name}`} onChange={(event) => changeRole(user, event.target.value)}><option value="student">Student</option><option value="tutor">Tutor</option><option value="admin">Admin</option></select></td></tr>; })}</tbody></table></div> : <EmptyState title="No users found" description="Try another name or email address."/>}</section>
  </>;
}
