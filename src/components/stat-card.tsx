"use client";

import { motion } from "framer-motion";

export function StatCard({
  label,
  value,
  description,
}: {
  label: string;
  value: number;
  description: string;
}) {
  return (
    <motion.div
      data-cursor="card"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className="glass-panel rounded-[20px] p-6"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted">
        {label}
      </p>
      <p className="font-display mt-4 text-4xl font-semibold tracking-tight text-foreground">
        {value}
      </p>
      <div className="mt-5 h-px w-full bg-[linear-gradient(90deg,rgba(124,92,255,0.42),rgba(0,229,255,0.08),transparent)]" />
      <p className="mt-4 text-sm leading-6 text-muted">{description}</p>
    </motion.div>
  );
}
