import type { SuggestedNextMessage } from "@/lib/types";

import { SectionCard } from "@/components/section-card";

export function SuggestedNextMessageCard({
  message,
}: {
  message: SuggestedNextMessage;
}) {
  return (
    <SectionCard className="p-6">
      <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-primary-accent/85">
        Suggested next message
      </p>
      <h2 className="font-display mt-3 text-2xl font-semibold tracking-tight text-foreground">
        {message.actionLabel}
      </h2>

      <div className="glass-panel-soft mt-5 rounded-[18px] border border-[rgba(124,92,255,0.22)] px-5 py-5">
        <p className="whitespace-pre-line text-sm leading-7 text-foreground">
          {message.draft}
        </p>
      </div>

      <p className="mt-4 text-sm leading-6 text-muted">{message.rationale}</p>
    </SectionCard>
  );
}
