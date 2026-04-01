"use client";

import { AppShell } from "@/components/app-shell";
import { SectionCard } from "@/components/section-card";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <AppShell>
      <SectionCard className="p-10 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.32em] text-alert-accent/80">
          Load error
        </p>
        <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight text-foreground">
          The CRM hit a problem loading this page.
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted">
          Check your Supabase environment variables and database schema, then try
          again.
        </p>
        <button
          type="button"
          onClick={reset}
          data-cursor="interactive"
          className="button-primary mt-6 rounded-full px-5 py-3 text-sm font-medium transition"
        >
          Try again
        </button>
      </SectionCard>
    </AppShell>
  );
}
