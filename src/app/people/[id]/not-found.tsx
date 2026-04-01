import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { SectionCard } from "@/components/section-card";

export default function NotFound() {
  return (
    <AppShell>
      <SectionCard className="p-10 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.28em] text-stone-500">
          Missing profile
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-stone-950">
          That person could not be found.
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-stone-600">
          The record may have been removed or the link is no longer valid.
        </p>
        <Link
          href="/people"
          className="mt-6 inline-flex rounded-full bg-stone-950 px-5 py-3 text-sm font-medium text-white transition hover:bg-stone-800"
        >
          Back to people
        </Link>
      </SectionCard>
    </AppShell>
  );
}
