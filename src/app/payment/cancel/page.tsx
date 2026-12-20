import Link from "next/link";
import { ArrowLeft, RefreshCw, ShieldCheck } from "lucide-react";

export default function PaymentCancelPage() {
  return <section className="status-page"><div className="status-illustration cancel"><ShieldCheck size={36}/></div><span className="eyebrow"><i/> CHECKOUT CANCELLED</span><h1>No worries. Your account is unchanged.</h1><p>Your checkout was cancelled before the payment was confirmed. You can continue using your Free plan and upgrade whenever it feels right.</p><div className="error-actions"><Link href="/pricing" className="button button-dark"><RefreshCw size={15}/> Return to plans</Link><Link href="/" className="button button-outline"><ArrowLeft size={15}/> Back to home</Link></div></section>;
}
