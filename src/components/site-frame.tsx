"use client";

import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export function SiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const dashboard = pathname.startsWith("/dashboard");
  return (
    <MotionConfig reducedMotion="user">
      {!dashboard && <Navbar />}
      <main id="top" className={dashboard ? "dashboard-route" : "site-route"}>{children}</main>
      {!dashboard && <Footer />}
    </MotionConfig>
  );
}
