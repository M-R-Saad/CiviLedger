import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";

const EXPO = [0.16, 1, 0.3, 1] as const;

/** Route entrance: short fade + rise. Product surfaces stay quick. */
export function PageTransition({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Stagger container for cards, stats, or list sections. */
export function StaggerGrid({
  children,
  className = "",
  stagger = 0.05,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
  ...rest
}: {
  children: ReactNode;
  className?: string;
} & Omit<HTMLMotionProps<"div">, "children" | "className">) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 14 },
        show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EXPO } },
      }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
