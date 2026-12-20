"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, LoaderCircle, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { getRoleHome, safeRedirectPath } from "@/lib/api";
import { Brand } from "@/components/brand";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const nextErrors: { email?: string; password?: string } = {};
    if (!cleanEmail) nextErrors.email = "Email address is required.";
    else if (!EMAIL_RE.test(cleanEmail)) nextErrors.email = "Enter a valid email address.";
    if (!password) nextErrors.password = "Password is required.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      const result = await authClient.signIn.email({ email: cleanEmail, password });
      if (result.error) {
        const msg = result.error.message || "";
        // Avoid revealing whether a specific email exists on invalid credentials.
        throw new Error(/invalid|not found|credential|password|email/i.test(msg) ? "Invalid email or password." : (msg || "Unable to sign in."));
      }
      const sessionResult = await authClient.getSession();
      const role = (sessionResult.data?.user as { role?: string } | undefined)?.role;
      toast.success("You’re signed in. Welcome back!");
      router.replace(safeRedirectPath(searchParams.get("redirect"), getRoleHome(role)));
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to sign in.";
      toast.error(/failed to fetch|network/i.test(message) ? "Unable to reach the server. Please try again." : message);
    } finally {
      setLoading(false);
    }
  }

  return <section className="auth-page"><div className="auth-shell"><aside className="auth-visual"><Brand inverse/><div><span className="eyebrow" style={{ color: "#b8d9c2" }}><i/> GOOD TO HAVE YOU BACK</span><h2>Your next breakthrough is still ahead.</h2><p>Pick up where you left off, follow your applications and keep your learning momentum alive.</p><img className="auth-visual-image" src="https://images.unsplash.com/photo-1509062522246-3755977927d7?w=900&auto=format&fit=crop&q=85" alt="Teacher in a bright classroom"/></div><div className="auth-visual-bottom">“Consistency is the quiet thing that makes progress visible.”</div></aside>
    <div className="auth-form-panel"><span className="eyebrow"><i/> WELCOME BACK</span><h1>Sign in to MentorLagbe</h1><p>Your learning space is ready when you are.</p><form className="auth-form" onSubmit={submit} noValidate>
      <label className="form-label">Email address<input className="field-control" type="email" value={email} onChange={(event) => { setEmail(event.target.value); if (errors.email) setErrors((prev) => ({ ...prev, email: undefined })); }} placeholder="you@example.com" autoComplete="email" aria-invalid={Boolean(errors.email)} required/></label>
      {errors.email && <p className="form-error" role="alert">{errors.email}</p>}
      <label className="form-label">Password<div className="password-wrap"><input className="field-control" type={showPassword ? "text" : "password"} value={password} onChange={(event) => { setPassword(event.target.value); if (errors.password) setErrors((prev) => ({ ...prev, password: undefined })); }} placeholder="Your password" autoComplete="current-password" aria-invalid={Boolean(errors.password)} required/><button type="button" className="password-toggle" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)}>{showPassword ? "Hide" : "Show"}</button></div></label>
      {errors.password && <p className="form-error" role="alert">{errors.password}</p>}
      <button className="button button-dark" type="submit" disabled={loading}>{loading ? <><LoaderCircle className="spin" size={16}/> Signing in…</> : <>Sign in <ArrowUpRight size={16}/></>}</button>
    </form><div className="auth-switch">New to MentorLagbe? <Link href="/sign-up">Create an account</Link></div><p className="form-help" style={{ textAlign: "center", marginTop: 25 }}><LockKeyhole size={12} style={{ verticalAlign: "-2px", marginRight: 4 }}/> Your session is protected by secure authentication.</p></div></div></section>;
}

export default function SignInPage() {
  return <Suspense fallback={<div className="route-loading"><div className="loading-mark"><span /></div><p>Opening your sign-in page…</p></div>}><SignInContent /></Suspense>;
}
