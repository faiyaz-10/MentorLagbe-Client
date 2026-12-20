import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <section className="not-found-page">
      <div className="not-found-art">
        <Compass size={38} />
        <span>404</span>
      </div>
      <span className="eyebrow">
        <i /> WRONG TURN
      </span>
      <h1>This page took a little detour.</h1>
      <p>
        The page you’re looking for may have moved, or it might not exist
        anymore.
      </p>
      <Link href="/" className="button button-dark">
        <ArrowLeft size={16} /> Back to home
      </Link>
    </section>
  );
}
