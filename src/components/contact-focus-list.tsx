"use client";

import { motion } from "framer-motion";
import Link from "next/link";

import { formatFollowUpRelativeDate } from "@/lib/follow-up-dates";
import type { AttentionQueueItem } from "@/lib/types";
import { compactLabel, formatRelativeDate } from "@/lib/utils";

import { EmptyState } from "@/components/empty-state";
import { IntelligenceChip } from "@/components/intelligence-chip";

export function ContactFocusList({
  items,
  emptyTitle,
  emptyDescription,
}: {
  items: AttentionQueueItem[];
  emptyTitle: string;
  emptyDescription: string;
}) {
  if (items.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.06,
          },
        },
      }}
      className="space-y-3"
    >
      {items.map((item) => (
        <motion.div
          key={item.personId}
          variants={{
            hidden: { opacity: 0, y: 18 },
            visible: { opacity: 1, y: 0 },
          }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          <Link
            href={`/people/${item.personId}`}
            data-cursor="interactive"
            className="glass-panel-soft block rounded-[18px] px-5 py-4 transition hover:-translate-y-1 hover:border-[rgba(0,229,255,0.28)] hover:shadow-[0_24px_42px_-28px_rgba(0,0,0,0.85),0_0_24px_rgba(0,229,255,0.08)]"
          >
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="font-display text-base font-semibold text-foreground">
                    {item.fullName}
                  </h3>
                  <IntelligenceChip
                    value={item.intelligence.healthLabel}
                    kind="health"
                  />
                  <IntelligenceChip value={item.intelligence.trend} kind="trend" />
                </div>
                <p className="mt-2 text-sm text-muted">
                  {compactLabel(item.role, item.company) || "No role or company yet"}
                </p>
              </div>

              <div className="text-sm text-muted">
                Priority {item.intelligence.priorityScore}
              </div>
            </div>

            <p className="mt-3 text-sm leading-6 text-foreground/82">
              {item.intelligence.reason}
            </p>

            <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium uppercase tracking-[0.16em] text-muted/80">
              <span>Health {item.intelligence.healthScore}</span>
              <span>
                Last touch {formatRelativeDate(item.intelligence.metrics.lastInteractionDate)}
              </span>
              <span>
                {item.intelligence.metrics.nextFollowUpDate
                  ? `Follow-up ${formatFollowUpRelativeDate(item.intelligence.metrics.nextFollowUpDate)}`
                  : "No follow-up scheduled"}
              </span>
            </div>
          </Link>
        </motion.div>
      ))}
    </motion.div>
  );
}
