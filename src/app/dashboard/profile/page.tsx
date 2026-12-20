"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Save, UserRound } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { UploadField } from "@/components/upload-field";
import type { User } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";
import { SkeletonPanelRows } from "@/components/skeleton";

export default function ProfilePage() {
  const { data: session, refetch } = authClient.useSession();
  const [profile, setProfile] = useState<Partial<User>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  useEffect(() => {
    let active = true;
    apiFetch<{ data: User }>("/users/me")
      .then((result) => { if (active) setProfile(result.data); })
      .catch((error) => { if (active) toast.error(error instanceof Error ? error.message : "Could not load profile."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  function update(key: keyof User, value: string) { setProfile((current) => ({ ...current, [key]: value })); }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploading) return toast.error("Please wait for the image upload to finish.");
    const name = String(profile.name || "").trim();
    const phone = String(profile.phone || "").trim();
    const image = String(profile.image || "").trim();
    if (name.length < 2) return toast.error("Your name must contain at least two characters.");
    if (phone && !/^[0-9+\-\s()]{7,30}$/.test(phone)) return toast.error("Enter a valid phone number.");
    if (image && !/^https?:\/\//i.test(image)) return toast.error("Profile image must be a valid HTTP/HTTPS URL.");
    setSaving(true);
    try {
      const result = await apiFetch<{ data: User }>("/users/me", { method: "PATCH", body: JSON.stringify({ name, phone, bio: profile.bio || "", image }) });
      if (result.data) setProfile(result.data);
      await refetch();
      toast.success("Your profile has been updated.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not update profile."); }
    finally { setSaving(false); }
  }
  const role = (session?.user as { role?: string; plan?: string } | undefined)?.role || profile.role || "student";
  return <><div className="dashboard-heading"><div><span className="eyebrow"><i/> YOUR PERSONAL SPACE</span><h1>Profile settings</h1><p>Keep your details current so the right learning connections can find you.</p></div><StatusBadge status={profile.plan || "free"}/></div>
    {loading ? <SkeletonPanelRows rows={5} /> : <div className="profile-layout-grid"><section className="dashboard-form-card"><div className="panel-heading"><div><h2>Personal information</h2><p>Your email address is linked to your secure account.</p></div><UserRound size={18} color="var(--green)"/></div><form className="dashboard-form" onSubmit={save}><div className="form-grid"><div className="form-control-wrap" style={{ gridColumn: "1 / -1" }}><label>Full name</label><input className="field-control" value={profile.name || ""} onChange={(event) => update("name", event.target.value)} required minLength={2} maxLength={80}/></div><div className="form-control-wrap"><label>Email address</label><input className="field-control" value={profile.email || ""} disabled/><span className="form-help">Email is managed by your authentication account.</span></div><div className="form-control-wrap"><label>Phone number</label><input className="field-control" value={profile.phone || ""} onChange={(event) => update("phone", event.target.value)} placeholder="+880 17xx-xxxxxx" maxLength={30}/></div><div className="form-control-wrap" style={{ gridColumn: "1 / -1" }}><label>Short bio</label><textarea className="form-textarea" maxLength={500} value={profile.bio || ""} onChange={(event) => update("bio", event.target.value)} placeholder="Tell the community a little about yourself…"/></div></div><UploadField value={profile.image || ""} onChange={(value) => update("image", value)} label="Profile picture" hint="Upload via ImgBB (JPG, PNG, WEBP, GIF · 8MB max)" onUploadingChange={setUploading} allowUrlFallback/><div className="form-footer"><button className="button button-dark" type="submit" disabled={saving || uploading}>{saving ? "Saving changes…" : uploading ? "Uploading image…" : "Save profile changes"} <Save size={15}/></button></div></form></section>
      <aside className="activity-callout" style={{ alignSelf: "start" }}><span><BadgeCheck size={18}/></span><h3>Your account at a glance</h3><p>These details help MentorLagbe tailor the workspace to your role.</p><div className="profile-summary-list"><div><small>Account type</small><strong style={{ textTransform: "capitalize" }}>{role}</strong></div><div><small>Subscription plan</small><strong style={{ textTransform: "capitalize" }}>{profile.plan || "Free"}</strong></div><div><small>Account email</small><strong>{profile.email || "—"}</strong></div></div><Link href="/pricing">View plan options <ArrowUpRight size={14}/></Link></aside></div>}
  </>;
}
