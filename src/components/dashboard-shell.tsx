"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowLeft, ArrowUpRight, BookOpen, Bookmark, BriefcaseBusiness, ChevronLeft, CircleUserRound, CreditCard, FilePlus2, LayoutDashboard, LogOut, Menu, ShieldCheck, Users, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getInitials, getRoleHome } from "@/lib/api";
import { ThemeToggle } from "@/components/theme-toggle";
import { Brand } from "@/components/brand";
import { toast } from "sonner";

const navByRole = {
  student: [
    { label: "Overview", href: "/dashboard/student", icon: LayoutDashboard },
    { label: "My applications", href: "/dashboard/student/my-applications", icon: BookOpen },
    { label: "Saved tuitions", href: "/dashboard/student/saved", icon: Bookmark },
    { label: "Profile settings", href: "/dashboard/profile", icon: CircleUserRound },
    { label: "Plans & billing", href: "/pricing", icon: CreditCard },
  ],
  tutor: [
    { label: "Overview", href: "/dashboard/tutor", icon: LayoutDashboard },
    { label: "Post a tuition", href: "/dashboard/tutor/post-tuition", icon: FilePlus2 },
    { label: "My tuitions", href: "/dashboard/tutor/my-tuitions", icon: BriefcaseBusiness },
    { label: "Applicants", href: "/dashboard/tutor/applicants", icon: Users },
    { label: "Profile settings", href: "/dashboard/profile", icon: CircleUserRound },
    { label: "Plans & billing", href: "/pricing", icon: CreditCard },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "User management", href: "/dashboard/admin/users", icon: Users },
    { label: "Tuition moderation", href: "/dashboard/admin/tuitions", icon: ShieldCheck },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
    { label: "Profile settings", href: "/dashboard/profile", icon: CircleUserRound },
  ],
};

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as unknown as { name?: string; role?: string; plan?: string; image?: string } | undefined;
  const role = user?.role || "student";
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isPending && !session) router.replace(`/sign-in?redirect=${encodeURIComponent(pathname)}`);
  }, [isPending, session, router, pathname]);

  const routeRole = pathname.startsWith("/dashboard/") ? pathname.split("/")[2] : "";
  const isRoleMismatch = Boolean(user && ["student", "tutor", "admin"].includes(routeRole) && routeRole !== role);

  useEffect(() => {
    if (isRoleMismatch) router.replace(getRoleHome(role));
  }, [isRoleMismatch, role, router]);

  const nav = useMemo(() => navByRole[role as keyof typeof navByRole] || navByRole.student, [role]);
  async function signOut() {
    try {
      await authClient.signOut();
      toast.success("You have been signed out.");
      router.replace("/");
      router.refresh();
    } catch {
      toast.error("Could not sign out. Please try again.");
    }
  }

  if (isPending || !session || !user || isRoleMismatch) return <div className="dashboard-loading"><div className="loading-mark"><span /></div><p>{isRoleMismatch ? "Redirecting to your workspace…" : "Preparing your learning space…"}</p></div>;

  return (
    <div className="dashboard-layout">
      <aside className={`dashboard-sidebar ${collapsed ? "sidebar-collapsed" : ""} ${mobileOpen ? "sidebar-mobile-open" : ""}`}>
        <div className="sidebar-brand-row"><Brand /><button className="sidebar-collapse" onClick={() => setCollapsed((value) => !value)} title={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}><ChevronLeft size={17} /></button><button className="sidebar-mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close sidebar"><X size={18} /></button></div>
        <div className="sidebar-workspace"><span className="workspace-dot" /><span>PERSONAL WORKSPACE</span></div>
        <div className="sidebar-nav">
          <span className="sidebar-group-label">WORKSPACE</span>
          {nav.map((item) => {
            const Icon = item.icon;
            const isOverview = item.label === "Overview";
            const active = pathname === item.href || (!isOverview && item.href !== "/dashboard/profile" && item.href !== "/pricing" && pathname.startsWith(`${item.href}/`));
            return <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={`sidebar-link ${active ? "sidebar-link-active" : ""}`} aria-current={active ? "page" : undefined} title={collapsed ? item.label : undefined}><Icon size={18} /><span>{item.label}</span>{active && <i />}</Link>;
          })}
        </div>
        <div className="sidebar-bottom-card"><div className="sidebar-bottom-icon"><Activity size={18} /></div><strong>Small steps add up.</strong><p>Keep your momentum going. Your next milestone is closer than you think.</p><Link href="/tuitions">Explore learning <ArrowUpRight size={14} /></Link></div>
        <div className="sidebar-user"><div className="sidebar-user-avatar">{user.image ? <img src={user.image} alt="" /> : getInitials(user.name)}</div><div className="sidebar-user-info"><strong>{user.name}</strong><div className="sidebar-user-badges"><span className="sidebar-role-pill">{role}</span><span className={`sidebar-plan-pill ${user.plan === "pro" ? "is-pro" : ""}`}>{user.plan || "free"}</span></div></div><button onClick={signOut} className="sidebar-signout" title="Sign out" aria-label="Sign out"><LogOut size={17} /></button></div>
      </aside>
      {mobileOpen && <button className="sidebar-backdrop" aria-label="Close sidebar" onClick={() => setMobileOpen(false)} />}
      <main className={`dashboard-main ${collapsed ? "dashboard-main-wide" : ""}`}>
        <header className="dashboard-topbar"><div className="topbar-left"><button className="dashboard-mobile-toggle" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={19} /></button><span className="topbar-crumb">Workspace <b>/</b> <strong>{nav.find((item) => item.href === pathname)?.label || (pathname.includes("profile") ? "Profile settings" : "Dashboard")}</strong></span></div><div className="topbar-right"><ThemeToggle /><Link href="/" className="topbar-home"><ArrowLeft size={15} /> Back to site</Link><Link href="/dashboard/profile" className="topbar-user-pill" aria-label="Open profile settings"><span className="topbar-avatar">{user.image ? <img src={user.image} alt="" /> : getInitials(user.name)}</span><span className="topbar-user-meta"><strong>{user.name?.split(" ")[0]}</strong><span className={`role-badge role-badge-${role}`}>{role}</span></span></Link></div></header>
        <div className="dashboard-content">{children}</div>
      </main>
    </div>
  );
}
