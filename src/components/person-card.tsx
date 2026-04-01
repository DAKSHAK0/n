"use client";

import { motion } from "framer-motion";
import Link from "next/link";

import type { PersonListItem } from "@/lib/types";
import { compactLabel, formatDate, getInitials, truncateText } from "@/lib/utils";

export function PersonCard({
  person,
  index = 0,
}: {
  person: PersonListItem;
  index?: number;
}) {
  const identityLine =
    compactLabel(person.role, person.company) || "Role and company coming soon";

  return (
    <motion.article
      data-cursor="card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.36,
        delay: index * 0.04,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -6, scale: 1.02 }}
      className="glass-panel rounded-[20px] p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="glass-panel-soft flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-semibold text-foreground/80">
            {getInitials(person.full_name)}
          </div>

          <div>
            <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
              {person.full_name}
            </h3>
            <p className="mt-1 text-sm text-muted">{identityLine}</p>
          </div>
        </div>

        <span className="glass-panel-soft rounded-full px-3 py-1 text-xs font-medium text-muted">
          Added {formatDate(person.created_at)}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {person.tags.length > 0 ? (
          person.tags.map((tag) => (
            <span
              key={tag.id}
              className="rounded-full border border-[rgba(0,229,255,0.22)] bg-[rgba(0,229,255,0.08)] px-3 py-1 text-xs font-medium text-[#BFF9FF]"
            >
              {tag.name}
            </span>
          ))
        ) : (
          <span className="glass-panel-soft rounded-full px-3 py-1 text-xs font-medium text-muted">
            No tags yet
          </span>
        )}
      </div>

      <p className="mt-5 min-h-12 text-sm leading-6 text-foreground/74">
        {person.notes
          ? truncateText(person.notes, 120)
          : "No relationship notes yet. Add context to make this contact more useful later."}
      </p>

      <div className="mt-6 flex items-center justify-between">
        <p className="text-sm text-muted">
          {person.location || "Location not added"}
        </p>

        <Link
          href={`/people/${person.id}`}
          data-cursor="interactive"
          className="button-secondary inline-flex min-w-[126px] items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold transition"
        >
          Open profile
        </Link>
      </div>
    </motion.article>
  );
}
