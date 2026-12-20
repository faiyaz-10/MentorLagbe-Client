import Link from "next/link";
import { BookOpenCheck } from "lucide-react";

export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link href="/" className={`brand ${inverse ? "brand-inverse" : ""}`} aria-label="MentorLagbe home">
      <span className="brand-mark"><BookOpenCheck size={21} strokeWidth={2.3} /></span>
      <span className="brand-word">Mentor<span>Lagbe</span><i>.</i></span>
    </Link>
  );
}
