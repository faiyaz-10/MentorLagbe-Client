"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/** Thin aurora progress rail pinned under the floating header. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 26, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="scroll-progress"
    />
  );
}
