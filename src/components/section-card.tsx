"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function SectionCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      data-cursor="card"
      className={`glass-panel rounded-[20px] ${className}`}
    >
      {children}
    </motion.section>
  );
}
