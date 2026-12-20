"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <section className="not-found-page">
      <div className="not-found-art warning-art">
        <AlertTriangle size={38} />
      </div>
      <span className="eyebrow">
        <i /> A SMALL SETBACK
      </span>
      <h1>Something didn’t go as planned.</h1>
      <p>
        We couldn’t load this page. Your progress is safe — try again or head
        back home.
      </p>
      <div className="error-actions">
        <button className="button button-dark" onClick={() => reset()}>
          <RefreshCw size={16} /> Try again
        </button>
        <Link href="/" className="button button-outline">
          <ArrowLeft size={16} /> Back to home
        </Link>
      </div>
    </section>
  );
}
