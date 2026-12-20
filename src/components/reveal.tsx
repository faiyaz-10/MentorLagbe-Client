"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

const ease = [0.22, 1, 0.36, 1] as const;
const viewport = { once: true, margin: "-70px" } as const;

export function Reveal({ children, delay = 0, className = "", variant = "up" }: {
  children: ReactNode;
  delay?: number;
  className?: string;
  variant?: "up" | "scale" | "fade";
}) {
  if (variant === "scale") {
    return (
      <motion.div className={className} initial={{ opacity: 0, scale: 0.94, y: 14 }} whileInView={{ opacity: 1, scale: 1, y: 0 }} viewport={viewport} transition={{ duration: 0.7, ease, delay }}>
        {children}
      </motion.div>
    );
  }
  if (variant === "fade") {
    return (
      <motion.div className={className} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={viewport} transition={{ duration: 0.7, ease, delay }}>
        {children}
      </motion.div>
    );
  }
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={viewport} transition={{ duration: 0.65, ease, delay }}>
      {children}
    </motion.div>
  );
}

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease }}>
      {children}
    </motion.div>
  );
}
