import { motion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Gentle on-scroll reveal for marketing sections (opacity + 12px rise, once).
 * Automatically honours MotionConfig reducedMotion="user".
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.35, delay, ease: [0.2, 0, 0, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
