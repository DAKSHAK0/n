import type { ReactNode } from "react";

import { SectionCard } from "@/components/section-card";

export function InsightListCard({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <SectionCard className="p-6">
      <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-secondary-accent/85">
        {eyebrow}
      </p>
      <h2 className="font-display mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-[2rem]">
        {title}
      </h2>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-muted">{description}</p>
      <div className="mt-6">{children}</div>
    </SectionCard>
  );
}
