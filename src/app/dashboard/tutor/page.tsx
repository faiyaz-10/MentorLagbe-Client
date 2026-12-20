"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, BookOpenCheck, FilePlus2, Users, WalletCards } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatMoney } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { Application, Tuition, User } from "@/lib/types";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { SkeletonDashboard } from "@/components/skeleton";

export default function TutorDashboardPage() {
  const { data: session } = authClient.useSession();
  const sessionUser = session?.user as { name?: string; plan?: string } | undefined;
  const [me, setMe] = useState<User | null>(null);
  const [tuitions, setTuitions] = useState<Tuition[]>([]);
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<{ data: Tuition[] }>("/tutor/tuitions"),
      apiFetch<{ data: Application[] }>("/tutor/applicants"),
      apiFetch<{ data: User }>("/users/me"),
    ])
      .then(([tuitionResult, appResult, userResult]) => {
        if (!active) return;
        setTuitions(tuitionResult.data || []);
        setApps(appResult.data || []);
        setMe(userResult.data || null);
      })
      .catch((error) => {
        if (active) toast.error(error instanceof Error ? error.message : "Could not load your tutor overview.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const plan = me?.plan || sessionUser?.plan || "free";
  const displayName = (me?.name || sessionUser?.name || "mentor").split(" ")[0];
  const approved = tuitions.filter((item) => item.approvalStatus === "approved" && item.isActive).length;
  const pending = tuitions.filter((item) => item.approvalStatus === "pending").length;
  if (loading) return <SkeletonDashboard panels={1} />;
  return <><div className="dashboard-heading"><div><span className="eyebrow"><i/> TUTOR WORKSPACE</span><h1>Welcome back, {displayName}.</h1><p>Your teaching space is ready. Here's a quick view of your tuition activity.</p></div><Link href="/dashboard/tutor/post-tuition" className="button button-dark button-small"><FilePlus2 size={14}/> Post a tuition</Link></div>
    <div className="stat-grid"><StatCard label="Total tuitions posted" value={tuitions.length} note="Your complete listing portfolio" icon={BookOpenCheck}/><StatCard label="Active & approved" value={approved} note={`${pending} waiting for review`} icon={FilePlus2} tone="mint"/><StatCard label="Applicants received" value={apps.length} note="Learners interested in your work" icon={Users} tone="peach"/><StatCard label="Current plan" value={plan === "pro" ? "Pro" : "Free"} note={plan === "pro" ? "Unlimited tuition posts" : `${Math.max(0, 2 - tuitions.length)} free posts remaining`} icon={WalletCards} tone="lavender"/></div>
    <div className="dashboard-two-col"><section className="dashboard-panel"><div className="panel-heading"><div><h2>Your latest tuitions</h2><p>See what is live and what is still being reviewed.</p></div><Link href="/dashboard/tutor/my-tuitions" className="panel-link">Manage all <ArrowUpRight size={14}/></Link></div>{tuitions.length ? <div className="dashboard-list">{tuitions.slice(0, 5).map((item) => <div className="dashboard-list-item" key={item.id}><div className="dashboard-list-main"><strong>{item.title}</strong><small>{item.subject} · {formatMoney(item.monthlyFee)} / month</small></div><div className="dashboard-list-side"><StatusBadge status={item.approvalStatus}/><small style={{ display: "block", marginTop: 5 }}>{item.isActive ? "Active" : "Closed"}</small></div></div>)}</div> : <EmptyState title="Your first tuition starts here" description="Create a listing to share your subject expertise with learners." actionHref="/dashboard/tutor/post-tuition" actionLabel="Post a tuition"/>}</section>
      <div className="activity-callout"><span><Users size={18}/></span><h3>Every connection starts with a clear listing.</h3><p>Keep your tuition details up to date and respond to learner applications from one simple workspace.</p><Link href="/dashboard/tutor/applicants">Review applicants <ArrowUpRight size={14}/></Link><div style={{ borderTop: "1px solid #dbe8dd", marginTop: 19, paddingTop: 15 }}><h3 style={{ marginTop: 0, fontSize: 15 }}>Your plan</h3><p>{plan === "pro" ? "You're on Pro. You can publish unlimited tuition listings." : "Free tutors can publish up to 2 listings. Upgrade for unlimited posts and a Pro profile badge."}</p><Link href="/pricing">Explore Pro <ArrowUpRight size={14}/></Link></div></div>
    </div>
  </>;
}
