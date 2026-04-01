import { AppShell } from "@/components/app-shell";
import { SectionCard } from "@/components/section-card";

export default function PersonProfileLoading() {
  return (
    <AppShell>
      <div className="animate-pulse space-y-6">
        <SectionCard className="p-8">
          <div className="h-10 w-32 rounded-full bg-white/8" />
          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:justify-between">
            <div className="flex gap-4">
              <div className="h-16 w-16 rounded-[24px] bg-white/12" />
              <div className="space-y-3">
                <div className="h-3 w-28 rounded-full bg-white/10" />
                <div className="h-12 w-72 rounded-2xl bg-white/12" />
                <div className="h-4 w-56 rounded-full bg-white/8" />
                <div className="flex gap-2">
                  <div className="h-7 w-20 rounded-full bg-white/8" />
                  <div className="h-7 w-16 rounded-full bg-white/8" />
                  <div className="h-7 w-24 rounded-full bg-white/8" />
                </div>
              </div>
            </div>
            <div className="glass-panel-soft h-32 w-full max-w-sm rounded-[24px] bg-white/6" />
          </div>

          <div className="mt-8 grid gap-4 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="glass-panel-soft h-44 rounded-[24px] bg-white/6" />
            ))}
          </div>
        </SectionCard>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-6">
            {Array.from({ length: 3 }).map((_, index) => (
              <SectionCard key={index} className="p-6">
                <div className="h-3 w-28 rounded-full bg-white/10" />
                <div className="mt-4 h-8 w-48 rounded-2xl bg-white/12" />
                <div className="mt-4 h-4 w-full rounded-full bg-white/8" />
                <div className="mt-2 h-4 w-5/6 rounded-full bg-white/8" />
                <div className="mt-2 h-4 w-4/6 rounded-full bg-white/8" />
                <div className="mt-5 h-24 rounded-[24px] bg-white/6" />
              </SectionCard>
            ))}
          </div>

          <div className="space-y-6">
            {Array.from({ length: 4 }).map((_, index) => (
              <SectionCard key={index} className="p-6">
                <div className="h-3 w-24 rounded-full bg-white/10" />
                <div className="mt-4 h-8 w-40 rounded-2xl bg-white/12" />
                <div className="mt-5 h-24 rounded-[24px] bg-white/6" />
              </SectionCard>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
