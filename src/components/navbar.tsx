"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronDown, Menu, ShieldCheck, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { getInitials, getRoleHome } from "@/lib/api";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  { href: "/", label: "Home" },
  { href: "/tuitions", label: "Browse Tuitions" },
  { href: "/pricing", label: "Pricing" },
  { href: "/how-it-works", label: "How it works" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as unknown as { name?: string; role?: string; plan?: string; image?: string } | undefined;
  const role = user?.role || "student";

  useEffect(() => {
    if (!profileOpen && !mobileOpen) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { setProfileOpen(false); setMobileOpen(false); } };
    const onPointer = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest(".profile-menu-wrap")) setProfileOpen(false);
      if (!target?.closest(".mobile-nav") && !target?.closest(".mobile-menu-toggle")) setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => { window.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onPointer); };
  }, [profileOpen, mobileOpen]);

  async function signOut() {
    try {
      await authClient.signOut();
      toast.success("You have been signed out.");
      setProfileOpen(false);
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not sign out. Please try again.");
    }
  }

  return (
    <header className="site-header">
      <div className="nav-shell">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => <Link key={link.href} href={link.href} className={pathname === link.href ? "nav-link active" : "nav-link"} aria-current={pathname === link.href ? "page" : undefined}>{link.label}</Link>)}
        </nav>
        <div className="nav-actions">
          <ThemeToggle />
          {!isPending && user ? (
            <div className="profile-menu-wrap">
              <button className="profile-trigger" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen} aria-haspopup="menu" aria-label="Account menu">
                {user.image ? <img src={user.image} alt="Profile" className="avatar avatar-sm" /> : <span className="avatar avatar-sm avatar-fallback">{getInitials(user.name)}</span>}
                <span className="profile-trigger-copy"><strong>{user.name?.split(" ")[0]}</strong><span className={`role-badge role-badge-${role}`}><ShieldCheck size={10}/>{role}</span></span>
                <ChevronDown size={15} />
              </button>
              {profileOpen && <div className="profile-dropdown">
                <Link href={getRoleHome(role)} onClick={() => setProfileOpen(false)}>Dashboard <ArrowUpRight size={15} /></Link>
                <Link href="/dashboard/profile" onClick={() => setProfileOpen(false)}>Update profile <ArrowUpRight size={15} /></Link>
                <button onClick={signOut}>Sign out</button>
              </div>}
            </div>
          ) : !isPending ? (
            <div className="auth-actions"><Link className="nav-signin" href="/sign-in">Sign in</Link><Link className="button button-dark button-nav" href="/sign-up">Get started <ArrowUpRight size={15} /></Link></div>
          ) : <span className="nav-loading" />}
          <button className="mobile-menu-toggle" aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen} onClick={() => setMobileOpen((open) => !open)}>{mobileOpen ? <X size={19} /> : <Menu size={19} />}</button>
        </div>
      </div>
      {mobileOpen && <div className="mobile-nav" role="navigation" aria-label="Mobile navigation">
        {links.map((link) => <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)} aria-current={pathname === link.href ? "page" : undefined} className={pathname === link.href ? "active" : undefined}>{link.label}</Link>)}
        {user ? <><Link href={getRoleHome(role)} onClick={() => setMobileOpen(false)}>Dashboard</Link><Link href="/dashboard/profile" onClick={() => setMobileOpen(false)}>Update profile</Link><button onClick={signOut}>Sign out</button></> : <><Link href="/sign-in" onClick={() => setMobileOpen(false)}>Sign in</Link><Link href="/sign-up" onClick={() => setMobileOpen(false)}>Create account</Link></>}
      </div>}
    </header>
  );
}
