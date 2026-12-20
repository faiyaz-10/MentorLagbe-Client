"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Crown, Info } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { TuitionForm } from "@/components/tuition-form";
import { authClient } from "@/lib/auth-client";
import type { Tuition, User } from "@/lib/types";

export default function PostTuitionPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const sessionUser = session?.user as { plan?: string } | undefined;
  const [plan, setPlan] = useState<string>(sessionUser?.plan || "free");
  const [postedCount, setPostedCount] = useState<number>(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<{ data: Tuition[] }>("/tutor/tuitions"),
      apiFetch<{ data: User }>("/users/me"),
    ])
      .then(([tuitionResult, userResult]) => {
        if (!active) return;
        setPostedCount((tuitionResult.data || []).length);
        setPlan(userResult.data?.plan || "free");
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const limitReached = plan !== "pro" && postedCount >= 2;

  async function create(values: Record<string, string>) {
    setBusy(true);
    try {
      await apiFetch("/tutor/tuitions", { method: "POST", body: JSON.stringify({ ...values, monthlyFee: Number(values.monthlyFee), daysPerWeek: Number(values.daysPerWeek) }) });
      toast.success("Your tuition was submitted for admin review.");
      router.push("/dashboard/tutor/my-tuitions");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not create tuition.";
      if (/upgrade to pro/i.test(message)) {
        toast.error(message, { action: { label: "Upgrade to Pro", onClick: () => router.push("/pricing") } });
      } else {
        toast.error(message);
      }
    } finally { setBusy(false); }
  }
  return <><div className="dashboard-heading"><div><span className="eyebrow"><i/> SHARE YOUR EXPERTISE</span><h1>Post a tuition</h1><p>Create a clear listing so the right learners can find you.</p></div><Link href="/dashboard/tutor/my-tuitions" className="button button-outline button-small"><ArrowLeft size={14}/> My tuitions</Link></div>
    {limitReached && (
      <div className="role-notice" style={{ marginBottom: 20, marginTop: 0, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><Crown size={16}/> You have reached the Free plan limit of 2 tuition posts. Upgrade to Pro Tutor ($15/mo) for unlimited listings and a Pro profile badge.</span>
        <Link href="/pricing" className="button button-dark button-small">Upgrade to Pro <ArrowUpRight size={14}/></Link>
      </div>
    )}
    <div className="post-tuition-grid"><section className="dashboard-form-card"><div className="panel-heading"><div><h2>Tuition details</h2><p>Fields marked as required must be completed.</p></div><span className="status-badge status-pending">Admin review</span></div><TuitionForm onSubmit={create} submitLabel="Submit for review" busy={busy}/></section><aside className="activity-callout" style={{ alignSelf: "start" }}><span><Info size={18}/></span><h3>Before you publish</h3><p>Clear, specific listings help learners understand whether your tuition is right for them.</p><ul className="form-tip-list"><li>Use a meaningful title with subject and class.</li><li>Explain topics and teaching approach.</li><li>Choose a realistic monthly fee and weekly schedule.</li><li>Use a relevant, high-quality banner image.</li></ul><div className="plan-limit-note"><strong>{plan === "pro" ? "Pro plan" : "Free plan"}</strong><span>{plan === "pro" ? "Unlimited tuition posts" : `${postedCount} / 2 tuition posts used`}</span><Link href="/pricing">Compare plans →</Link></div></aside></div>
  </>;
}
