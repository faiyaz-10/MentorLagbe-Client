"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, BookOpen, CalendarCheck2, Clock3, GraduationCap, Sparkles, XCircle } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatDate, formatMoney } from "@/lib/api";
import type { Application, User } from "@/lib/types";
import { authClient } from "@/lib/auth-client";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { SkeletonDashboard } from "@/components/skeleton";

export default function StudentDashboardPage() {
  const { data: session } = authClient.useSession();
  const sessionUser = session?.user as { name?: string; plan?: string } | undefined;
  const [me, setMe] = useState<User | null>(null);
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<{ data: Application[] }>("/applications/me"),
      apiFetch<{ data: User }>("/users/me"),
    ])
      .then(([appResult, userResult]) => {
        if (!active) return;
        setApps(appResult.data || []);
        setMe(userResult.data || null);
      })
      .catch((error) => {
        if (active) toast.error(error instanceof Error ? error.message : "Could not load your overview.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const plan = me?.plan || sessionUser?.plan || "free";
  const displayName = (me?.name || sessionUser?.name || "there").split(" ")[0];
  const accepted = apps.filter((app) => app.status === "accepted").length;
  const pending = apps.filter((app) => app.status === "pending").length;
  const rejected = apps.filter((app) => app.status === "rejected").length;
  if (loading) return <SkeletonDashboard panels={1} />;
  return <>
    <div className="dashboard-heading"><div><span className="eyebrow"><i/> YOUR LEARNING OVERVIEW</span><h1>Good to see you, {displayName}.</h1><p>Here's how your learning journey is moving along. Every small step counts.</p></div><Link href="/tuitions" className="button button-dark button-small">Find a tuition <ArrowUpRight size={15}/></Link></div>
    <div className="stat-grid stat-grid-5"><StatCard label="Total applications" value={apps.length} note="Your learning opportunities" icon={BookOpen}/><StatCard label="Pending" value={pending} note="Waiting for tutor review" icon={Clock3} tone="peach"/><StatCard label="Accepted" value={accepted} note="Ready for the next step" icon={CalendarCheck2} tone="mint"/><StatCard label="Rejected" value={rejected} note="Explore more options" icon={XCircle} tone="blue"/><StatCard label="Current plan" value={plan === "pro" ? "Pro" : "Free"} note={plan === "pro" ? "Unlimited saved tuitions" : "Save up to 5 tuitions"} icon={GraduationCap} tone="lavender"/></div>
    <div className="dashboard-two-col"><section className="dashboard-panel"><div className="panel-heading"><div><h2>Recent applications</h2><p>Stay up to date with your tuition requests.</p></div><Link className="panel-link" href="/dashboard/student/my-applications">View all <ArrowUpRight size={14}/></Link></div>{apps.length ? <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Tuition</th><th>Applied</th><th>Status</th></tr></thead><tbody>{apps.slice(0, 5).map((app) => <tr key={app.id}><td><strong>{app.tuitionTitle}</strong><br/><span>{app.subject} · {formatMoney(app.monthlyFee)}</span></td><td>{formatDate(app.appliedAt)}</td><td><StatusBadge status={app.status}/></td></tr>)}</tbody></table></div> : <EmptyState title="Your first application starts here" description="Explore approved tuition listings and apply to a learning opportunity that fits." actionHref="/tuitions" actionLabel="Browse tuitions"/>}</section>
      <div className="activity-callout"><span><Sparkles size={18}/></span><h3>Keep your curiosity moving.</h3><p>Save interesting tuition listings and build a shortlist you can come back to whenever you're ready.</p><Link href="/dashboard/student/saved">View saved tuitions <ArrowUpRight size={14}/></Link><div style={{ borderTop: "1px solid #dbe8dd", marginTop: 19, paddingTop: 15 }}><div className="panel-heading" style={{ marginBottom: 8 }}><h2 style={{ fontSize: 15 }}>Your plan</h2><StatusBadge status={plan === "pro" ? "pro" : "free"}/></div><p style={{ marginBottom: 10 }}>{plan === "pro" ? "You have unlimited bookmarks. Keep exploring." : "Free members can save up to 5 tuitions."}</p><Link href="/pricing">See Pro benefits <ArrowUpRight size={14}/></Link></div></div>
    </div>
  </>;
}
