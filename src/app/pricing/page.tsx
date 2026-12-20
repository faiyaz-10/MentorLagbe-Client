"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Bookmark, Check, Infinity, ShieldCheck, Sparkles, Users } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { SectionHeading } from "@/components/section-heading";

export default function PricingPage() {
  const router = useRouter();
  const [audience, setAudience] = useState<"student" | "tutor">("student");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const { data: session } = authClient.useSession();
  const user = session?.user as { role?: string; plan?: string } | undefined;
  const isPro = user?.plan === "pro";
  const price = audience === "tutor" ? 15 : 10;

  async function checkout() {
    if (checkoutLoading) return;
    if (!user) { router.push("/sign-in?redirect=%2Fpricing"); return; }
    if (user.role === "admin") { toast.error("Pro subscriptions are available for student and tutor accounts."); return; }
    if (user.role !== audience) { toast.error(`Switch to a ${audience} account to purchase this plan.`); return; }
    if (isPro) { toast.info("Your account is already on the Pro plan."); return; }
    setCheckoutLoading(true);
    try {
      const result = await apiFetch<{ data: { url?: string } }>("/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ targetRole: audience }),
      });
      if (!result.data?.url) throw new Error("Checkout URL was not returned. Please try again.");
      window.location.assign(result.data.url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not start checkout.");
      setCheckoutLoading(false);
    }
  }

  return <>
    <section className="page-hero"><div className="page-hero-inner"><div className="breadcrumbs"><Link href="/">Home</Link><span>·</span><strong>Plans & pricing</strong></div><span className="eyebrow"><i/> A plan that grows with you</span><h1>More room for <span className="text-highlight">what's possible.</span></h1><p>Start free, get a feel for the platform, and upgrade when you need more ways to learn or teach. No complicated tiers.</p></div></section>
    <section className="pricing-section"><SectionHeading eyebrow="Simple, transparent pricing" title="Choose your learning journey" description="Pick the plan that matches the way you use MentorLagbe. Every plan starts with the essentials." align="center"/>
      <div className="plan-switcher"><button className={audience === "student" ? "active" : ""} onClick={() => setAudience("student")}>I'm a student</button><button className={audience === "tutor" ? "active" : ""} onClick={() => setAudience("tutor")}>I'm a tutor</button></div>
      <div className="pricing-grid">
        <article className="pricing-card"><span className="plan-badge">A good place to begin</span><h3>Free</h3><p>Everything you need to start finding your rhythm.</p><div className="price-line"><strong>$0</strong><span>forever</span></div><ul className="plan-features"><li><Check size={15}/> Browse approved tuition listings</li><li><Check size={15}/>{audience === "student" ? "Apply to tuition opportunities" : "Create up to 2 tuition listings"}</li><li><Check size={15}/>{audience === "student" ? "Save up to 5 favourite tuitions" : "Manage applicants and schedules"}</li><li><Check size={15}/> Personal dashboard and profile</li><li><Check size={15}/> Secure account and support</li></ul>{isPro && user?.role === audience ? <button className="button button-outline" disabled>Included in your Pro plan</button> : <Link href="/sign-up" className="button button-outline">Start for free <ArrowUpRight size={15}/></Link>}</article>
        <article className="pricing-card pro-card"><span className="plan-badge"><Sparkles size={12}/> More freedom, more focus</span><h3>Pro {audience === "tutor" ? "Tutor" : "Student"}</h3><p>{audience === "tutor" ? "A professional home for your teaching practice." : "More flexibility to save, explore and book."}</p><div className="price-line"><strong>${price}</strong><span>/ month · billed monthly</span></div><ul className="plan-features"><li><Infinity size={15}/>{audience === "student" ? "Unlimited saved tuitions" : "Unlimited tuition listings"}</li><li><BadgeCheck size={15}/>{audience === "tutor" ? "Pro tutor profile badge" : "Priority placement in tutor applicant queues"}</li><li><Users size={15}/>{audience === "tutor" ? "Reach more serious learners" : "Organise every saved opportunity"}</li><li><ShieldCheck size={15}/> Secure Stripe subscription</li><li><Bookmark size={15}/> Keep your learning workspace organised</li></ul>{isPro && user?.role === audience ? <button className="button" disabled><Check size={15}/> Pro is active</button> : <button className="button" onClick={checkout} disabled={checkoutLoading}>{checkoutLoading ? "Opening secure checkout…" : `Upgrade to Pro · $${price}/mo`} <ArrowUpRight size={15}/></button>}</article>
      </div>
      <p className="pricing-footnote">Payments are processed securely by Stripe. Subscription upgrades become active only after the payment is confirmed by the server.</p>
    </section>
  </>;
}
