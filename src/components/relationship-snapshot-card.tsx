import type { RelationshipSnapshotCopy } from "@/lib/types";

import { SectionCard } from "@/components/section-card";

export function RelationshipSnapshotCard({
  snapshot,
}: {
  snapshot: RelationshipSnapshotCopy;
}) {
  return (
    <SectionCard className="p-6">
      <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-secondary-accent/85">
        Relationship snapshot
      </p>
      <h2 className="font-display mt-3 text-2xl font-semibold tracking-tight text-foreground">
        {snapshot.title}
      </h2>

      <div className="mt-5 space-y-3">
        {snapshot.lines.map((line) => (
          <p key={line} className="text-sm leading-7 text-foreground/82">
            {line}
          </p>
        ))}
      </div>

      <div className="mt-6 rounded-[18px] border border-[rgba(0,229,255,0.18)] bg-[linear-gradient(180deg,rgba(0,229,255,0.08),rgba(124,92,255,0.08))] px-4 py-4">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-secondary-accent/90">
          Keep in mind
        </p>
        <p className="mt-3 text-sm leading-7 text-foreground">{snapshot.keepInMind}</p>
      </div>
    </SectionCard>
  );
}
