"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, BookOpen, GraduationCap, LoaderCircle, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { getRoleHome } from "@/lib/api";
import { Brand } from "@/components/brand";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"student" | "tutor">("student");
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const nextErrors: { name?: string; email?: string; password?: string } = {};
    if (cleanName.length < 2) nextErrors.name = "Please enter your full name (at least 2 characters).";
    else if (cleanName.length > 80) nextErrors.name = "Full name must be 80 characters or fewer.";
    if (!cleanEmail) nextErrors.email = "Email address is required.";
    else if (!EMAIL_RE.test(cleanEmail)) nextErrors.email = "Enter a valid email address.";
    if (!password) nextErrors.password = "Password is required.";
    else if (password.length < 8) nextErrors.password = "Password must be at least 8 characters long.";
    else if (password.length > 128) nextErrors.password = "Password must be 128 characters or fewer.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      const result = await authClient.signUp.email({ name: cleanName, email: cleanEmail, password, role });
      if (result.error) {
        const msg = result.error.message || "";
        throw new Error(/already|exist|duplicate/i.test(msg) ? "An account with this email already exists." : (msg || "Unable to create your account."));
      }
      toast.success("Welcome to MentorLagbe! Your account is ready.");
      router.replace(getRoleHome(role));
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not create your account.";
      toast.error(/failed to fetch|network/i.test(message) ? "Unable to reach the server. Please try again." : message);
    } finally {
      setLoading(false);
    }
  }

  return <section className="auth-page"><div className="auth-shell"><aside className="auth-visual"><Brand inverse/><div><span className="eyebrow" style={{ color: "#b8d9c2" }}><i/> A COMMUNITY THAT GETS IT</span><h2>Big goals. Better support. Your pace.</h2><p>Join a thoughtful learning community where finding help and sharing knowledge feels simple.</p><img className="auth-visual-image" src="https://images.unsplash.com/photo-1529390079861-591de354faf5?w=900&auto=format&fit=crop&q=85" alt="Students studying together"/></div><div className="auth-visual-bottom">“The right person can change the way you see what's possible.”</div></aside>
    <div className="auth-form-panel"><span className="eyebrow"><i/> LET'S GET STARTED</span><h1>Create your account</h1><p>One small step towards a more focused learning journey.</p><form className="auth-form" onSubmit={submit} noValidate>
      <label className="form-label">I’m joining as</label><div className="role-picker" role="group" aria-label="Account role"><button type="button" className={`role-option ${role === "student" ? "active" : ""}`} aria-pressed={role === "student"} onClick={() => setRole("student")}><GraduationCap size={19}/><span><strong>Student</strong><small>Find a tutor or mentor</small></span></button><button type="button" className={`role-option ${role === "tutor" ? "active" : ""}`} aria-pressed={role === "tutor"} onClick={() => setRole("tutor")}><BookOpen size={19}/><span><strong>Tutor</strong><small>Share your expertise</small></span></button></div>
      <label className="form-label">Full name<input className="field-control" value={name} onChange={(event) => { setName(event.target.value); if (errors.name) setErrors((prev) => ({ ...prev, name: undefined })); }} placeholder="Your full name" autoComplete="name" aria-invalid={Boolean(errors.name)} required minLength={2} maxLength={80}/></label>
      {errors.name && <p className="form-error" role="alert">{errors.name}</p>}
      <label className="form-label">Email address<input className="field-control" type="email" value={email} onChange={(event) => { setEmail(event.target.value); if (errors.email) setErrors((prev) => ({ ...prev, email: undefined })); }} placeholder="you@example.com" autoComplete="email" aria-invalid={Boolean(errors.email)} required/></label>
      {errors.email && <p className="form-error" role="alert">{errors.email}</p>}
      <label className="form-label">Password<div className="password-wrap"><input className="field-control" type={showPassword ? "text" : "password"} value={password} onChange={(event) => { setPassword(event.target.value); if (errors.password) setErrors((prev) => ({ ...prev, password: undefined })); }} placeholder="At least 8 characters" autoComplete="new-password" aria-invalid={Boolean(errors.password)} required minLength={8} maxLength={128}/><button type="button" className="password-toggle" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)}>{showPassword ? "Hide" : "Show"}</button></div></label>
      {errors.password && <p className="form-error" role="alert">{errors.password}</p>}
      <p className="form-help"><ShieldCheck size={12} style={{ verticalAlign: "-2px", marginRight: 4 }}/> Your account starts on the Free plan. You can upgrade at any time.</p>
      <button className="button button-dark" type="submit" disabled={loading}>{loading ? <><LoaderCircle className="spin" size={16}/> Creating account…</> : <>Create my account <ArrowUpRight size={16}/></>}</button>
    </form><div className="auth-switch">Already part of the community? <Link href="/sign-in">Sign in</Link></div></div></div></section>;
}
