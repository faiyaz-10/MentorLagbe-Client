"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getRoleHome } from "@/lib/api";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  useEffect(() => {
    if (!isPending && session)
      router.replace(getRoleHome((session.user as { role?: string }).role));
  }, [isPending, session, router]);
  return (
    <div className="dashboard-loading">
      <div className="loading-mark">
        <span />
      </div>
      <p>Opening your dashboard…</p>
    </div>
  );
}
