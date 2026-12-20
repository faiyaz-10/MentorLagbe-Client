"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, CheckCircle2, Clock3, LoaderCircle, RefreshCw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { API_URL, formatDate, formatMoney, getRoleHome } from "@/lib/api";
import type { Payment } from "@/lib/types";

type VerifyState = "checking" | "pending" | "success" | "expired" | "error";

function PaymentSuccessContent() {
  const params = useSearchParams();
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();
  const [status, setStatus] = useState<VerifyState>("checking");
  const [message, setMessage] = useState("We're confirming your payment securely with Stripe.");
  const [payment, setPayment] = useState<Payment | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [checkingManual, setCheckingManual] = useState(false);
  const toastedRef = useRef(false);
  const sessionId = params.get("session_id")?.trim() || "";

  const verify = useCallback(async (isRetry = false) => {
    if (!sessionId) {
      setStatus("error");
      setMessage("We couldn't find a checkout reference. Please contact support if your card was charged.");
      return;
    }
    if (isRetry) setCheckingManual(true);
    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;
      if (!token) throw new Error("Your session is not ready. Please sign in again.");

      const response = await fetch(`${API_URL}/api/payments/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
        cache: "no-store",
        body: JSON.stringify({ sessionId }),
      });

      const payload = await response.json().catch(() => ({})) as {
        status?: string;
        data?: Payment;
        message?: string;
      };

      if (response.status === 202 || payload.status === "pending") {
        setStatus("pending");
        setMessage(payload.message || "Your payment is still being confirmed by Stripe. We'll check again shortly.");
        return;
      }
      if (response.status === 410 || payload.status === "expired") {
        setStatus("expired");
        setMessage(payload.message || "This checkout session expired. No payment was completed.");
        return;
      }
      if (!response.ok) {
        setStatus("error");
        setMessage(payload.message || "Payment verification could not be completed yet.");
        return;
      }

      setPayment(payload.data || null);
      await refetch();
      setStatus("success");
      setMessage(payload.message || "Your payment is confirmed and your Pro plan is now active.");
      if (!toastedRef.current) {
        toastedRef.current = true;
        toast.success("Welcome to MentorLagbe Pro!");
      }
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Payment verification could not be completed.");
    } finally {
      if (isRetry) setCheckingManual(false);
    }
  }, [sessionId, refetch]);

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      const target = sessionId ? `/payment/success?session_id=${encodeURIComponent(sessionId)}` : "/payment/success";
      router.replace(`/sign-in?redirect=${encodeURIComponent(target)}`);
      return;
    }
    verify(false);
  }, [isPending, session, sessionId, router, verify]);

  // Gracefully poll if Stripe confirmation/webhook is slightly delayed (max 5 auto-retries).
  useEffect(() => {
    if (status !== "pending" || attempt >= 5) return;
    const timer = window.setTimeout(() => {
      setAttempt((prev) => prev + 1);
      verify(false);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [status, attempt, verify]);

  const role = (session?.user as { role?: string } | undefined)?.role;
  const heading =
    status === "checking" ? "Almost there."
    : status === "pending" ? "Confirming your payment…"
    : status === "success" ? "You're officially Pro."
    : status === "expired" ? "Checkout session expired."
    : "We couldn't verify that yet.";

  const eyebrow =
    status === "checking" ? "SECURE PAYMENT CHECK"
    : status === "pending" ? "AWAITING STRIPE CONFIRMATION"
    : status === "success" ? "PAYMENT CONFIRMED"
    : status === "expired" ? "SESSION EXPIRED"
    : "PAYMENT NEEDS ATTENTION";

  return (
    <section className="status-page">
      <div className={`status-illustration ${status === "error" || status === "expired" ? "cancel" : "success"}`}>
        {status === "checking" ? <LoaderCircle className="spin" size={34} />
          : status === "pending" ? <Clock3 size={34} />
          : status === "success" ? <CheckCircle2 size={38} />
          : <ShieldCheck size={36} />}
      </div>
      <span className="eyebrow"><i /> {eyebrow}</span>
      <h1>{heading}</h1>
      <p>{message}</p>

      {status === "success" && payment && (
        <div className="payment-receipt" aria-label="Payment receipt">
          <div><span>Plan</span><strong>{payment.planName}</strong></div>
          <div><span>Amount paid</span><strong>{formatMoney(payment.amount, payment.currency || "USD")}</strong></div>
          <div><span>Transaction ID</span><strong className="payment-receipt-id">{payment.transactionId}</strong></div>
          <div><span>Paid on</span><strong>{formatDate(payment.paidAt)}</strong></div>
        </div>
      )}

      {status === "success" ? (
        <Link className="button button-dark" href={getRoleHome(role)}>
          Go to your dashboard <ArrowUpRight size={16} />
        </Link>
      ) : status === "pending" ? (
        <div className="error-actions">
          <button type="button" className="button button-dark" onClick={() => verify(true)} disabled={checkingManual}>
            <RefreshCw size={15} className={checkingManual ? "spin" : undefined} />
            {checkingManual ? "Checking…" : "Check status again"}
          </button>
          <Link href={getRoleHome(role)} className="button button-outline">Go to dashboard</Link>
        </div>
      ) : status === "expired" ? (
        <div className="error-actions">
          <Link href="/pricing" className="button button-dark">Choose a plan <ArrowUpRight size={15} /></Link>
          <Link href={getRoleHome(role)} className="button button-outline">Back to dashboard</Link>
        </div>
      ) : status === "error" ? (
        <div className="error-actions">
          {sessionId && (
            <button type="button" className="button button-dark" onClick={() => verify(true)} disabled={checkingManual}>
              <RefreshCw size={15} className={checkingManual ? "spin" : undefined} />
              {checkingManual ? "Retrying…" : "Retry verification"}
            </button>
          )}
          <Link href="/pricing" className={`button ${sessionId ? "button-outline" : "button-dark"}`}>Back to plans <ArrowUpRight size={15} /></Link>
          <a href="mailto:hello@mentorlagbe.com" className="button button-outline">Contact support</a>
        </div>
      ) : (
        <span className="form-help">Keep this page open while we validate your transaction.</span>
      )}
    </section>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<section className="status-page"><div className="status-illustration"><span className="loading-mark"><span /></span></div><h1>Checking your payment…</h1><p>Preparing your secure payment confirmation.</p></section>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
